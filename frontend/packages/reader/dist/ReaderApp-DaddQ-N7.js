var vf = Object.defineProperty;
var La = (e) => {
  throw TypeError(e);
};
var kf = (e, t, n) => t in e ? vf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ht = (e, t, n) => kf(e, typeof t != "symbol" ? t + "" : t, n), Ca = (e, t, n) => t.has(e) || La("Cannot " + n);
var wn = (e, t, n) => (Ca(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Oa = (e, t, n) => t.has(e) ? La("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Da = (e, t, n, r) => (Ca(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Re } from "react/jsx-runtime";
import { useState as _, useEffect as C, useMemo as W, useCallback as $, useRef as A, useLayoutEffect as Le, memo as hn, createContext as Kt, useContext as Tt, Fragment as Xr, forwardRef as Sf, useImperativeHandle as _s, useSyncExternalStore as Xt, Component as Tf, Suspense as Zn, lazy as mn, useId as ol } from "react";
import { pdfjs as zn, Page as Ef, Document as Mf } from "react-pdf";
import { requireAdapter as pn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as xf, resolveReaderDownloadUrls as Rf, READER_PROGRESS_COPY as bt, trimString as _r, READER_DOWNLOAD_ACTIONS as Pf, disabledReason as If } from "./runtime/state.js";
import { r as Nf, b as Af } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Wo, isFinishedJobStatus as Hn } from "@retainpdf/domain/job";
import { n as sl, d as _f, f as mo, k as Ba, b as $f, c as Lf, j as We, p as tt, g as $s, l as nt, i as Vr, e as al, r as Cf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Of } from "@retainpdf/api/documents";
import { isReaderTransportError as Df, createReaderTransportError as Bf, versionBeforeStudy as Ff, rememberBeforeStudy as zf } from "./contracts.js";
import { toast as qo, Toaster as Hf } from "sonner";
import { BackIcon as il, BAR_ICON as xe, UpIcon as Uf, ITEM_ICON as Ae, DownIcon as jf, HistoryIcon as Wf, DoneIcon as $r, LoadingIcon as qf, CloseIcon as xt, SourceIcon as cl, CompareIcon as ll, TranslatedIcon as ul, StudyIcon as Kf, LiveIcon as Xf, ArrowDownIcon as Vf, FinishedIcon as Yf, MoreIcon as dl, StickyIcon as fl, AskIcon as Ls, ImportantOnIcon as Qn, ImportantIcon as Un, DeleteIcon as Yr, EditIcon as Gf, AttachPageIcon as Jf, AnnotateIcon as er, CropIcon as Zf, VersionsIcon as Qf, HighlightIcon as eh, CopyIcon as Cs, HtmlPageIcon as th, UndoIcon as hl, InkIcon as Fa, MarkdownIcon as nh, QuizIcon as rh, PinnedIcon as Gr, PinIcon as ml, SearchIcon as pl, SMALL_ICON as Jr, CaretIcon as Ko, CARET_ICON as Lr, CaretRightIcon as oh, PrevIcon as Os, NextIcon as gl, ZoomOutIcon as yl, PlusIcon as bl, BoardIcon as wl, PlayIcon as sh, TraceIcon as ah, HelpIcon as vl, BookmarkedIcon as ih, BookmarkIcon as ch, SpreadIcon as lh, BookIcon as uh, DocDarkIcon as dh, StackIcon as fh, RedoIcon as hh, LampIcon as mh, ClosedBookIcon as ph } from "@retainpdf/icons";
import { Button as Q, Textarea as tr, IconButton as Dt, Input as nr, SegmentedControl as po } from "@retainpdf/ui";
import { e as kl, m as gh, a as Sl, c as yh } from "./markdown-math-B8jhIfTG.js";
import { createPortal as gn, flushSync as bh } from "react-dom";
import { recordsOf as wh, buildMaterial as za, createIndexedDbStore as vh } from "@retainpdf/quiz";
const kh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Sh = "", Th = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ds = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, JP = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, ZP = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, wt = () => pn("defaultReaderDataPort"), Ha = () => pn("defaultReaderPageConfigPort"), Ua = {
  get apiPrefix() {
    return wt().apiPrefix;
  },
  fetchProtected: (...e) => wt().fetchProtected(...e),
  loadMarkdownPayload: (e) => wt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => wt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => wt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => wt().loadJobPayload(e),
  loadReaderPayload: (e, t) => wt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => wt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return wt().liveTranslation;
  }
}, Tl = {
  messageTargetOrigin: () => Ha().messageTargetOrigin(),
  readerJobId: () => Ha().readerJobId()
}, El = () => {
  var e;
  return ((e = at()) == null ? void 0 : e.liveTranslation) ?? null;
}, dn = () => {
  var t;
  const e = at();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ze = () => {
  const e = at();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => pn("fetchDocumentByJobId")(...n),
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
}, Eh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Mh = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, xh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Rh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? xf(...e);
}, Ph = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Rf(...e);
}, Ih = (...e) => pn("downloadProtectedResource")(...e), Nh = (...e) => pn("failDownloadToast")(...e), QP = (e, t) => pn("resolveMarkdownAssetUrl")(e, t), ja = "/api/v1", Ml = 2 * 1024 * 1024, Ah = [500, 2e3];
function xl(e, { onFailure: t, retryDelays: n = Ah } = {}) {
  const r = new zn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), s) return;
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
let Wa = !1;
function Rl() {
  if (Wa)
    return;
  const e = dn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (zn.GlobalWorkerOptions.workerSrc = e, Wa = !0);
}
const _h = 48 * 1024 * 1024;
function $h(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Lh = 2, st = /* @__PURE__ */ new Map();
function Xo(e, t) {
  st.delete(e), st.set(e, t);
}
function qa(e) {
  if (st.size < Lh) return;
  const t = st.keys().next().value;
  t && st.delete(t);
}
async function Ch(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Bs(e, t = dn().fetchProtected, n = {}) {
  var u, d, f, p, k, y, m, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (st.has(r)) {
    const v = st.get(r);
    return Xo(r, v), v;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (k = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || k.call(p, "abort", s);
  }
  if (!a.ok) {
    const v = new Error(`读取 PDF 失败 (${a.status})`);
    v.status = a.status;
    const g = await Ch(a);
    throw g && (v.reason = g), v;
  }
  const i = Oh(r, a, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return qa(), st.set(r, v), v;
  }
  (m = (y = n.signal) == null ? void 0 : y.addEventListener) == null || m.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return st.has(r) ? Xo(r, l) : (qa(), st.set(r, l)), l;
}
function Oh(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < _h ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Dh = { file: null, loading: !1, error: "" }, Bh = { file: null, loading: !0, error: "" };
function Fh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = _(null);
  if (C(() => {
    if (t || !n) return;
    const a = st.get(n);
    if (a) {
      Xo(n, a);
      return;
    }
    const i = new AbortController();
    return Bs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Dh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = st.get(n);
  return s ? { file: s, loading: !1, error: "" } : Bh;
}
async function Pl(e, t) {
  Rl();
  const n = await Bs(Ds(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = dn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ml,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await zn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = zn.getDocument({ ...o, range: xl(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function zh() {
  const e = () => {
    var r;
    return Nf(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = _(e);
  return C(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...p) {
          const k = f.apply(this, p);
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
function Hh() {
  const e = zh(), t = W(() => xh(Tl), [e]), n = W(() => Mh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Uh(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: s,
    sessionJobIdRef: a,
    switchToSourceMode: i
  } = e, [c, l] = _({
    documentId: "",
    jobId: ""
  }), [u, d] = _({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", p = u.documentId === t ? u.jobId : "", k = n || f, [y, m] = _({
    jobId: "",
    documentId: ""
  }), b = y.jobId === k ? y.documentId : "", w = t || b, v = !!t && !k, [g, S] = _(null), E = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === w ? g : null, M = v || !!E, P = $((R) => {
    const T = `${R.documentId || ""}`.trim();
    if (!T || s.current && s.current !== T) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: T
      });
    else if (!s.current)
      return;
    const x = `${R.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: T,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  C(() => {
    S((R) => R && R.sessionIdentity !== r ? null : R);
  }, [r]);
  const I = $((R) => {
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
        m((T) => T.jobId === R.jobId && T.documentId === R.documentId ? T : { jobId: R.jobId, documentId: R.documentId });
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
    rejectedDocumentJobId: p,
    sessionJobId: k,
    resolvedJobDocument: y,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: g,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: M,
    refreshCommittedDocument: P,
    applyIdentityEvent: I
  };
}
function Ka(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function jh(e) {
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
function Xa(e, t) {
  return Ds(Wo(e, t));
}
function Il(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Wh(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Il(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Vo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Th.progress,
        stage: n,
        percent: e,
        text: t
      },
      Tl.messageTargetOrigin()
    );
  } catch {
  }
}
function Cr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Vo({ percent: t, text: n, stage: r });
}
function qh(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = _(null), [l, u] = _(null), [d, f] = _(""), [p, k] = _(0), y = d === n ? i : null, m = d === n ? l : null, b = Ka(y), w = Hn(b), v = $(() => {
    k((I) => I + 1);
  }, []), g = $((I) => {
    c(I.jobPayload), u(I.manifestPayload), f(I.sessionIdentity);
  }, []), S = $((I) => {
    c(null), u(null), f(I);
  }, []), E = A(""), M = A(""), P = $(async () => {
    const I = o.current;
    if (!I || E.current === I) return;
    const R = Ze().loadJobPayload;
    if (typeof R != "function") return;
    const T = s.current.value;
    E.current = I;
    try {
      const x = await R(I);
      if (a.current || s.current.value !== T || o.current !== I || !x || typeof x != "object")
        return;
      const N = Ka(x);
      c(x), f(r.current), !Hn(N) && M.current === I && (M.current = ""), N === "succeeded" && M.current !== I && (M.current = I, k((D) => D + 1));
    } catch {
    } finally {
      E.current === I && (E.current = "");
    }
  }, []);
  return C(() => {
    M.current = "";
  }, [n]), C(() => {
    if (!t || w || !y) return;
    const I = window.setInterval(() => {
      document.visibilityState !== "hidden" && P();
    }, 1e3);
    return () => window.clearInterval(I);
  }, [w, P, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: v,
    refreshJobStatus: P,
    publishPayload: g,
    clearPayload: S
  };
}
function Yo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Kh(e, t) {
  e(t), Yo(t);
}
function Xh(e) {
  const [t, n] = _(e ? "source" : "compare"), r = $((s) => {
    e && s !== "source" || (n(s), Yo(s));
  }, [e]), o = $((s) => {
    Kh(n, s);
  }, []);
  return C(() => (e && document.documentElement.classList.add("reader-source-only"), Yo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Va(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Vh(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Va(n.active_job_id),
    activeVersionId: Va(n.active_version_id)
  };
}
function Yh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Gh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Jh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Zh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Qh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Zh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function em(e) {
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
async function Go(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Cr(a, r, n, "download");
  const i = await Bs(t, dn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Cr(a, o, n, "download"), i);
}
async function tm(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Cr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Go({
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
    Go({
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
function nm(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function rm({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Of,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(nm(o.href, t, s)), !0);
}
function om(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const ze = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Fs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [ze(t[0]), ze(t[1]), ze(t[2])];
};
function vn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Nl(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(ze(t.index));
  if (n < 0 || !(ze(t.width) > 0) || !(ze(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(ze) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Fs(c.fill) }] : [];
  }), o = Ya(t.blocks), s = go(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: go([c.cover])[0] ?? null, rules: go(c.rules), blocks: Ya(c.blocks) }] : [];
  });
  return { index: n, width: ze(t.width), height: ze(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function go(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(ze) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Fs(n.fill) }] : [];
  });
}
function Ya(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = ze(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: ze(l.x),
          tex: l.tex,
          display: !!l.display,
          w: ze(l.w),
          h: ze(l.h),
          d: ze(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: ze(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: ze(a.x), baseline: ze(a.baseline), width: ze(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Fs(n.color), lines: o }];
  });
}
function sm(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Nl(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function am(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: ze(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return sm(s, o);
}
const im = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), cm = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function lm(e) {
  const t = `${e || ""}`.trim();
  return im.has(t) ? t : "not_kept";
}
const Ga = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, um = (e) => `RPR ${e}`;
async function Jo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ga(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: lm(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const w = b, v = Math.floor(ze(w.index));
    v >= 0 && c.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: um(`${w.family}`), weight: ze(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(ze(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, k = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: p,
    loadPage(b) {
      const w = c.get(b);
      if (!w) return Promise.resolve(null);
      let v = k.get(b);
      return v || (v = n(w).then(async (g) => g.ok ? Nl(Ga(await g.json())) : null).catch(() => null), k.set(b, v)), v;
    },
    loadMath(b) {
      let w = y.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), y.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function dm(e, t = fetch) {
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
function Al(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ja = /* @__PURE__ */ new Set();
async function fm(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ja.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ja.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function _l(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await fm(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function hm() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const mm = 5e3, pm = 360;
function $l() {
  try {
    const e = Ua.fetchProtected;
    return {
      apiPrefix: Ua.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ds(t) : t, n))
    };
  } catch {
    return null;
  }
}
function gm(e, t) {
  const [n, r] = _({ status: "idle" }), [o, s] = _(0), a = A(hm()).current, i = A($l()).current;
  C(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const k = await am(a);
        d = k ? dm(k) : null;
      } else {
        const k = await Jo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!k.source) {
          if (u) {
            const y = cm.has(k.reason || "");
            r((m) => m.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: k.reason || "not_kept", generate: k.generate });
          }
          return;
        }
        d = k.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await _l(f.fonts, (k) => f.loadFont(k));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Al(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = $(() => {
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
      if (u += 1, u > pm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Jo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, mm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const ym = 3e3, bm = ["erase", "tables"];
function wm(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function vm(e) {
  return !!(e && e.fonts.length && bm.every((t) => e.features.has(t)));
}
async function km(e, { signal: t, waitMs: n = ym } = {}) {
  const r = $l();
  if (!e || !r || wm()) return null;
  const o = (async () => {
    const c = (await Jo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !vm(c) || t != null && t.aborted ? null : await _l(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Al(c.fonts) } : null;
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
const cr = {
  regions: null,
  metadata: null
};
function Sm(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: k,
    sessionEpochRef: y,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [w, v] = _(""), [g, S] = _(""), [E, M] = _(null), [P, I] = _(null), [R, T] = _(null), [x, N] = _(!1), [D, O] = _(""), [z, H] = _([]), [U, Y] = _(!1), [ee, G] = _(() => ({
    source: null,
    translated: null
  })), [ae, de] = _(
    cr
  ), [ge, pe] = _({
    loading: !0,
    percent: 4,
    text: bt.boot,
    stage: "progress",
    failed: !1
  });
  return C(() => {
    const fe = new AbortController(), _e = y.current.value, re = em({
      sessionEpochRef: y,
      closingRef: m,
      abort: fe,
      sessionEpoch: _e
    });
    b.current = fe;
    const ue = Ze();
    if (m.current)
      return fe.abort(), () => {
        b.current === fe && (b.current = null);
      };
    let ke = !1;
    function q(X, le) {
      re.markFailed(), Y(!0), pe({
        loading: !1,
        percent: 100,
        text: X,
        stage: "failed",
        failed: !0
      }), Vo({ percent: 100, text: le, stage: "failed" });
    }
    function ne() {
      N(!0), ke || Y(!0), pe({
        loading: !1,
        percent: 100,
        text: bt.ready,
        stage: "ready",
        failed: !1
      }), Vo({ percent: 100, text: bt.ready, stage: "ready" });
    }
    function oe() {
      return l != null && l.documentId ? Xa(
        l.documentId,
        l.revision
      ) : kh() ? Sh : ue.resolveResourceUrl(Wo(r));
    }
    async function ye() {
      var ie;
      let X = { activeJobId: "", activeVersionId: "" };
      try {
        const he = await ((ie = ue.fetchDocument) == null ? void 0 : ie.call(ue, r));
        he && (X = Vh(he));
      } catch {
      }
      const le = Yh({
        link: X,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (le.kind === "follow-active-job") {
        if (re.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: le.jobId
        }), le.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: le.activeVersionId,
          sessionIdentity: c
        }), p("source")) : p("compare");
        return;
      }
      if (le.kind === "open-committed-source") {
        if (re.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: le.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const K = oe();
      if (re.isInactive()) return;
      v(K), S(""), O(""), f(c);
      const Z = await Go({
        url: K,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: re,
        setBoot: pe
      });
      if (!re.isInactive()) {
        if (!Z) {
          q("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(Z), ne();
      }
    }
    async function F() {
      var ot;
      const X = !l, le = !!(X && ue.loadSessionSnapshot && ue.loadReaderOptionalArtifacts), K = le ? ue.loadReaderOptionalArtifacts(t) : null, Z = await ((ot = ue.loadSessionSnapshot) == null ? void 0 : ot.call(ue, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: X && !le
      })), ie = Z ? {
        jobPayload: Z.sourcePayload,
        manifestPayload: Z.manifestPayload,
        readerMetadata: Z.readerMetadata,
        regionsPayload: Z.regions,
        readerErrors: Z.readerErrors
      } : await ue.loadReaderPayload(t, {
        includeOptionalArtifacts: X
      });
      if (re.isInactive()) return;
      let he = null;
      if (n && !r)
        if (Z && Z.linkedDocument !== void 0)
          he = Z.linkedDocument;
        else {
          try {
            he = await ue.fetchDocumentByJobId(ja, t);
          } catch {
          }
          if (re.isInactive()) return;
        }
      const Se = jh(ie.jobPayload) || `${(he == null ? void 0 : he.document_id) || ""}`.trim();
      Se && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Se
      });
      const Pe = Gh({
        payloadDocumentId: Se,
        linkedActiveJobId: `${(he == null ? void 0 : he.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(he == null ? void 0 : he.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Pe.kind === "restore-committed-source") {
        if (re.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Pe.documentId,
          revision: Pe.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const Ce = ue.resolveReaderSourcePdf(ie.manifestPayload), V = ue.resolveReaderTranslatedPdfUrl(ie.jobPayload, ie.manifestPayload), ce = typeof Ce == "string" ? Ce : ue.resolveReaderArtifactUrl(Ce), be = r || Se, Ie = l != null && l.documentId ? Xa(
        l.documentId,
        l.revision
      ) : ce || (be ? ue.resolveResourceUrl(Wo(be)) : ""), Te = l ? "" : V || "";
      v(Ie || ""), S(Te), O(Wh(ie.jobPayload, t)), d({
        jobPayload: ie.jobPayload || null,
        manifestPayload: ie.manifestPayload || null,
        sessionIdentity: c
      });
      let Be = null;
      const $e = () => (Be = Te ? km(t, { signal: re.signal }) : Promise.resolve(null), tm({
        sourceFinal: Ie || "",
        translatedFinal: Be.then((et) => et ? "" : Te),
        fence: re,
        setBoot: pe
      })), Ke = !!(Ie || Te), je = K && Ke ? $e() : null;
      je == null || je.catch(() => {
      });
      const ct = (et) => {
        re.isInactive() || (H(l ? [] : sl(et.regionsPayload)), G(l ? { source: null, translated: null } : _f(et.readerMetadata)), de(l ? cr : et.readerErrors ?? cr), Y(!0));
      };
      if (K ? (ke = !0, K.then(ct)) : ct(ie), !Ke) {
        q(bt.failed, bt.failed);
        return;
      }
      const Xe = await (je ?? $e());
      if (Xe.status !== "inactive") {
        if (Xe.status === "incomplete") {
          q("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Xe.sourceBytes), I(Xe.translatedBytes), T(await Be ?? null), ne();
      }
    }
    async function B() {
      N(!1), M(null), I(null), T(null), H([]), Y(!1), G({ source: null, translated: null }), de(cr), Cr(pe, 8, bt.metadata, "metadata");
      try {
        if (a) {
          await ye();
          return;
        }
        if (!t) {
          q(bt.failed, bt.failed);
          return;
        }
        await F();
      } catch (X) {
        if (re.isClosedOrStale() || (X == null ? void 0 : X.name) === "AbortError") return;
        re.markFailed();
        const le = Number(X == null ? void 0 : X.status), K = `${(X == null ? void 0 : X.reason) || ""}`, Z = Qh({ status: le, reason: K, sessionJobId: t });
        if (Z && (await rm({
          apiPrefix: ja,
          documentId: Z,
          expiredJobId: t
        }) || re.isClosedOrStale()))
          return;
        if (Jh({
          status: le,
          reason: K,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const ie = X instanceof Error ? X.message : bt.failed;
        q(ie, ie);
      }
    }
    return B(), () => {
      fe.abort(), b.current === fe && (b.current = null);
    };
  }, [t, r, o, s, a, i, l, k, n, c, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: g,
    sourceFile: E,
    translatedFile: P,
    translatedLayout: R,
    assetsReady: x,
    title: D,
    regions: z,
    regionsSettled: U,
    readerMetadata: ee,
    readerErrors: ae,
    boot: ge
  };
}
function Tm() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Hh(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = $(() => u.current(), []), f = Uh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: k,
    sourceOnly: y,
    sourceViewOnly: m
  } = f, { mode: b, setMode: w, switchSessionMode: v } = Xh(m);
  u.current = () => {
    v("source");
  }, i.current = s, c.current = k, l.current = p;
  const g = qh({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: E,
    jobStatus: M,
    jobTerminal: P,
    jobRefreshRevision: I,
    refreshJobArtifacts: R,
    refreshJobStatus: T
  } = g, x = Sm({
    sessionJobId: p,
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
    switchSessionMode: v,
    jobRefreshRevision: I,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), N = $(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), D = W(
    () => ({
      fetchProtected: Ze().fetchProtected,
      jobId: p,
      jobPayload: S,
      manifestPayload: E,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: m
    }),
    [p, S, E, x.sourceUrl, x.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: M,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: P,
    documentId: k,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
    setMode: w,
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
    refreshJobStatus: T,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: N
  };
}
const Or = 300, Ll = 282, Em = 560, Mm = 248, xm = 16, Rm = (e) => e - Or >= Em;
function Pm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + xm) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const Im = 160, Nm = 8, Am = 0;
function _m(e = !1) {
  const t = A(null), [n, r] = _(null), [o, s] = _(Am), a = $((l) => {
    t.current = l, r(l);
  }, []);
  C(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < Im || s((p) => Math.abs(p - f) < Nm ? p : f);
    }, d = new ResizeObserver((f) => {
      var p, k;
      u(((k = (p = f[0]) == null ? void 0 : p.contentRect) == null ? void 0 : k.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = Rm(o), c = e && i ? Or : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function $m(e) {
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
const yo = { source: 0, translated: 0 };
function Lm(e, t) {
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
  const [d, f] = _(() => ({
    identity: l,
    pages: yo
  })), [p, k] = _(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : yo, m = p.identity === l ? p.tick : 0, b = $m({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = b, v = $((T, x) => {
    u.current === l && f((N) => {
      const D = N.identity === l ? N.pages : yo;
      return D[x] === T && N.identity === l ? N : {
        identity: l,
        pages: { ...D, [x]: T }
      };
    });
  }, [l]), g = A(null), S = $(() => {
    g.current && clearTimeout(g.current);
    const T = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === T && k((x) => ({
        identity: T,
        tick: x.identity === T ? x.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  C(() => (g.current && (clearTimeout(g.current), g.current = null), f((T) => T.identity === l && T.pages.source === 0 && T.pages.translated === 0 ? T : { identity: l, pages: { source: 0, translated: 0 } }), k((T) => T.identity === l && T.tick === 0 ? T : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const E = W(
    () => Math.max(y.source, y.translated),
    [y]
  ), M = w === "translated" ? y.translated : y.source || y.translated, P = t == null ? void 0 : t.userZoom, I = t == null ? void 0 : t.shellWidth, R = `${l}-${m}-${P}-${n}-${y.source}-${y.translated}-${I}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: E,
    primaryNumPages: M,
    metricsTick: m,
    onNumPages: v,
    onMetrics: S,
    rowSyncRevision: R
  };
}
const De = "data-reader-page", Oe = "data-reader-pane", Zr = "data-natural-height", Cl = "reader-react-root", zs = "reader-react-grid", Hs = "reader-react-scroll-shell", dt = "reader-react-pdf-pane", Ol = "reader-react-pdf-page", Dr = "reader-react-pdf-page-placeholder", Us = "reader-react-pdf-page-slot";
function Et(e, t) {
  const n = e != null ? `[${De}="${e}"]` : `[${De}]`;
  return t ? `${n}[${Oe}="${t}"]` : n;
}
function rr() {
  return `.${Us}[${De}]`;
}
function Qr(e) {
  return Number(e.getAttribute(De));
}
const Dl = 0.25, eo = 1, Cm = 0.05, Ct = 0.5, Om = 16, Dm = 8, js = Om + Dm, Bm = 720;
function Ws() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function qs(e) {
  return Number.isFinite(e) && e < Bm;
}
const Fm = 964, zm = 857, Hm = 306;
function Bl({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return Ct;
  const r = Math.max(zm, Math.min(Fm, t - Hm)), o = Math.min(Math.max(r + js, e * Ct), n);
  return yt(o / e);
}
function Um(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? Ct : qs(t) ? eo : Bl({ basis: t, stage: t });
}
function yt(e) {
  return Number.isFinite(e) ? Math.min(eo, Math.max(Dl, e)) : Ct;
}
function Br(e, t) {
  const n = yt(Number(e) + t * Cm);
  return Math.round(n * 100) / 100;
}
function jm(e) {
  return Math.round(yt(e) * 100);
}
function Fl(e) {
  const n = (Number(e) || 0) - js;
  return Math.max(160, Math.floor(n));
}
function zl(e, t = Ct) {
  const n = yt(t);
  return Fl((Number(e) || 0) * n);
}
function Wm(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Oe}]`)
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
const qm = 8;
function Km(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < qm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ks = 200, Xs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Za = "wove";
function Xm(e) {
  var t;
  return (t = Xs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Vm = 960;
function Ym(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Gm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Vm ? "off" : e;
}
function Hl(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Jm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Qa(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Jm(Hl(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Zm = [
  "markdown",
  "annotations",
  "whiteboard"
], Qm = Zm;
function Ul(e) {
  return Qm.includes(e);
}
const ep = "retainpdf:reader:view:v1:", ei = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), tp = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function jl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Zo(e) {
  return `${e || ""}`.trim();
}
function np({
  documentId: e,
  jobId: t
}) {
  const n = Zo(e);
  if (n) return `document:${n}`;
  const r = Zo(t);
  return r ? `job:${r}` : "";
}
function Wl(e) {
  const t = Zo(e);
  return t ? `${ep}${t}` : "";
}
function rp(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function op(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ei.has(t) || !ei.has(n) || t === n))
    return { left: t, right: n };
}
function sp(e) {
  return e === null ? null : Ul(e) ? e : void 0;
}
function ap(e) {
  return tp.has(e) ? e : void 0;
}
const Qo = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function ti(e) {
  const t = Qo(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function ql(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = rp(t.anchor), r = Qo(t.pageZoom) ?? ti(t), o = Qo(t.pairZoom) ?? ti(t), s = ap(t.mode), a = Ym(t.spread), i = Xm(t.bookPaper), c = Number(t.bookZoom), l = op(t.splitLayout), u = sp(t.assistantPanel);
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
function Ge(e, t = jl()) {
  const n = Wl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ql(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = jl()) {
  const r = Wl(e);
  if (!r || !n) return null;
  const o = Ge(e, n), s = ql({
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
function ni(e) {
  const t = Ge(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function ip(e, t, n = "") {
  const [r, o] = _(() => ni(n)), [s, a] = _(() => ({
    paired: e === "compare",
    zoom: Um(e, Ws())
  })), i = s.paired ? r.pair : r.page, c = i ?? s.zoom, l = A({ zoom: c, frame: s, scope: n });
  l.current.zoom = c, l.current.frame = s;
  const u = A(1);
  C(() => {
    l.current.scope !== n && (l.current.scope = n, u.current = 1, o(ni(n)));
  }, [n]);
  const d = $((y) => {
    a((m) => m.paired === y.paired && Math.abs(m.zoom - y.zoom) < 5e-4 ? m : y);
  }, []), f = $((y, m) => {
    const { zoom: b, frame: { paired: w, zoom: v }, scope: g } = l.current, S = y ?? v;
    y !== null && Math.abs(S - b) < 5e-4 || (u.current = m ? S / (b || 1) : 1, l.current.zoom = S, _t(g, w ? { pairZoom: y ?? void 0 } : { pageZoom: y ?? void 0 }), o((E) => w ? { ...E, pair: y } : { ...E, page: y }));
  }, []), p = $((y, m) => f(yt(y), (m == null ? void 0 : m.keepScroll) !== !1), [f]), k = $(() => f(null, !0), [f]);
  return Le(() => {
    const y = u.current;
    Math.abs(y - 1) < 1e-3 || (u.current = 1, Wm(t == null ? void 0 : t.current, y));
  }, [c, t]), { userZoom: c, autoZoom: i === null ? s.zoom : null, onZoomChange: p, resetZoom: k, setZoomFrame: d };
}
function cp(e, t) {
  const [n, r] = _(() => {
    var u;
    return ((u = Ge(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, C(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ge(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = $((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, _t(s.current, { spread: u }), r(u));
  }, []), l = $(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const lp = 160, up = 3e-3, ri = 50, dp = 16, fp = 800;
function hp(e, t = 0) {
  const n = t === 1 ? dp : t === 2 ? fp : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-ri, Math.min(ri, r));
  return Math.exp(-o * up);
}
function mp(e, t, n = 0) {
  return yt(e * hp(t, n));
}
function pp(e) {
  return Math.round(yt(e) * 100) / 100;
}
function gp(e, t, n) {
  const r = yt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return yt(t) / r;
  const s = (o + js) / r;
  return Fl(s * yt(t)) / o;
}
function yp(e) {
  return Array.from(e.querySelectorAll(rr()));
}
function bp(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function wp(e, t, n) {
  let r = null;
  for (const a of yp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = bp(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(De) || "",
    pane: o.getAttribute(Oe) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function vp(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Kl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${rr()}[${De}="${t.page}"][${Oe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (vp(n, e).scrollLeft += s);
}
function kp(e, t, n, r) {
  const o = e.querySelector(`.${zs}`);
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
const Sp = 600, Tp = 1e3;
function Ep(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Kl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Tp);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Mp(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const s = A(null), a = A(null), i = A(null);
  C(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = pp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        kn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, kn(f.grid));
      }, Sp), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var p, k;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, kn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: wp(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = mp(d.target, u.deltaY, u.deltaMode);
      const f = gp(d.start, d.target, ((k = d.anchor) == null ? void 0 : k.pageWidth) ?? 0);
      d.grid = kp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, lp);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), kn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Le(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), kn(c.grid), !(!e || !c.anchor) && (Kl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Ep(e, c.anchor)));
  }, [t, e]);
}
function xp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: $((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Vs = 56;
function Xl(e, t = Vs) {
  return e.getBoundingClientRect().top + t;
}
function Vl(e, t) {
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
  const o = Qr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function on(e, t, n = Vs) {
  if (!e)
    return null;
  const r = Et(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Xl(e, n), i = Vl(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function zt(e, t, n = "auto", r, o = Vs) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Et(s, r))), i || (i = e.querySelector(Et(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Rp(e, t, n = "smooth", r) {
  return zt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function es(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    zt(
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
function Pp(e, t, n) {
  return es(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Yl(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function lt(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Ip(e, t, n = !0, r = "", o) {
  const [s, a] = _(1);
  return C(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Et(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const m = Xl(i), b = Vl(y, m);
      b && a(b.page);
    }, p = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, k = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(k, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return k(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const Np = `canvas, .react-pdf__Page, .${Ol}, .${Dr}`, oi = /* @__PURE__ */ new WeakMap();
function Ap(e) {
  const t = Number(e.getAttribute(Zr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = oi.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Np), oi.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function _p(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function $p(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(rr()).forEach((r) => {
    const o = Qr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Ap(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Lp(e, t, n = "", r) {
  const [o, s] = _(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, Le(() => {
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
      const g = $p(v);
      _p(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, p = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const k = window.setTimeout(p, 100), y = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(k), window.clearTimeout(y), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Cp = [0, 48, 140, 320, 560], Op = 700, Dp = [80, 200, 400], Bp = 500, Fp = 50, zp = /* @__PURE__ */ new Set([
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
]), Hp = 180, si = [0, 48, 140, 320, 700, 1200];
function Up(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((x = Ge(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), k = A(null), y = A(s), m = A(""), b = A(n);
  b.current = n;
  const w = $(() => {
    var N;
    (N = d.current) == null || N.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = $(() => {
    !l.current && c.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), c.current = null, l.current = !1);
  }, [w]), g = $((N = !1) => {
    k.current != null && (clearTimeout(k.current), k.current = null);
    const D = () => {
      k.current = null, _t(y.current, {
        anchor: lt(i.current)
      });
    };
    N ? D() : k.current = setTimeout(D, Hp);
  }, []), S = $((N) => {
    i.current = lt(N), c.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, l.current = !1;
    }, Fp);
  }, []);
  C(() => {
    if (!o)
      return;
    let N = !1, D = null, O = null, z = null;
    const H = () => {
      if (N) return;
      const U = e.current;
      if (!U) {
        z = setTimeout(H, 50);
        return;
      }
      D = U, O = () => {
        if (l.current)
          return;
        const Y = on(D, b.current);
        Y && (i.current = Y, g());
      }, D.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return H(), () => {
      N = !0, z != null && clearTimeout(z), D && O && D.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, g]), C(() => {
    if (!o) return;
    const N = e.current;
    if (!N) return;
    const D = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || zp.has(O.key) && v();
    };
    return N.addEventListener("wheel", v, { passive: !0 }), N.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", D), () => {
      N.removeEventListener("wheel", v), N.removeEventListener("touchmove", v), window.removeEventListener("keydown", D);
    };
  }, [o, e, v]), Le(() => {
    var D;
    if (y.current === s) return;
    g(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), y.current = s, m.current = "";
    const N = (D = Ge(s)) == null ? void 0 : D.anchor;
    i.current = N ? lt(N) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, w]), C(() => {
    var D;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const N = lt(
      ((D = Ge(s)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = N, c.current = N, l.current = !0, w(), d.current = es(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: si,
        onDone: () => S(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(N);
    }, Math.max(...si) + 160), () => w();
  }, [o, a, s, e, S, w]), C(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const N = c.current ? lt(c.current) : lt(i.current);
    return l.current = !0, c.current = N, i.current = N, w(), d.current = es(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Cp,
        onDone: () => S(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(N);
    }, Op), () => {
      w();
    };
  }, [r, o, n, e, S, w]), C(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), g(!0);
  }, [w, g]);
  const E = $(() => {
    const N = on(
      e.current,
      b.current
    );
    return lt(N || i.current);
  }, [e]), M = $(() => {
    l.current = !0;
    const N = on(
      e.current,
      b.current
    ), D = lt(N ?? i.current);
    return i.current = D, c.current = D, g(), D;
  }, [e, g]), P = $((N, D, O) => {
    const z = O || b.current, H = Yl(N, D || 1), U = { page: H, fraction: 0 };
    i.current = U, l.current = !0, c.current = U, g(), w(), Rp(e.current, H, "smooth", z), d.current = Pp(
      () => e.current,
      H,
      {
        behavior: "auto",
        pane: z,
        delaysMs: Dp,
        onDone: () => S(U)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(U);
    }, Bp);
  }, [e, S, w, g]), I = $(() => lt(i.current), []), R = $(() => l.current, []), T = $(() => {
    if (!l.current || !c.current)
      return;
    const N = lt(c.current);
    zt(
      e.current,
      N,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: M,
    goToPage: P,
    getAnchor: I,
    isRestoring: R,
    repinIfRestoring: T
  };
}
function jp(e, t) {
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
function Gl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Wp = [0, 80, 200, 400, 800], qp = 120, Kp = 400;
function Xp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const p = A(i);
  p.current = i;
  const k = A(n);
  k.current = n, C(() => {
    var g, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Eh(), m = jp(y, f.current);
    if (m == null && (y != null && y.blockId) && !u) return;
    const b = Gl(y, m, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (g = k.current) == null || g.call(k);
      return;
    }
    t.current = b, y && ((S = p.current) == null || S.call(p, y, m));
    const w = [];
    let v = 0;
    for (const E of Wp)
      v = Math.max(v, E), w.push(
        setTimeout(() => {
          d.current(m);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = k.current) == null || E.call(k);
      }, v + qp)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function Vp(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Yp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Kp,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(s);
  u.current = s;
  const d = A(l);
  d.current = l;
  const f = A(0);
  C(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const k = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = Af(k, o, u.current);
      if (f.current = o, y === null) return;
      const m = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Gl(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Vp)(y);
    }, a);
    return () => clearTimeout(p);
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
function Gp(e) {
  const t = A(""), [n, r] = _(!1), o = $(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Xp(s, t, o), Yp(e, t, n);
}
const Sn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Jp(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ai(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Jl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ai(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ai(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Zp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Jl(r, t, n);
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
function Qp(e) {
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
function eg(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function tg(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function ng(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function rg(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const ii = [250, 500, 1e3, 2e3, 4e3], bo = [80, 160, 320, 640, 1e3, 1500], ci = [250, 500, 1e3, 2e3, 4e3, 5e3];
function ts(e, t) {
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
function Ys(e) {
  return Df(e) ? `${e.code || ""}`.trim() : "";
}
function lr(e, t) {
  const n = Ys(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function og(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Jl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Bf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Ys(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = bo[Math.min(a, bo.length - 1)];
    if (await ts(i, r), a >= bo.length + 2) throw s;
  }
}
function sg({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = _(Sn), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Hn(l) ? l : "";
  return C(() => {
    if (!n || !c) {
      i.current = "", a.current = Sn, s(Sn);
      return;
    }
    const d = r === void 0 ? El() : r, f = i.current === c;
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
    const p = new AbortController();
    let k = !1;
    const y = {
      ...f ? a.current : Sn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const m = (v) => {
      p.signal.aborted || s((g) => {
        const S = v(g);
        return a.current = S, S;
      });
    }, b = async () => {
      let v = 0;
      for (; !p.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: p.signal });
          k = !0, m((S) => ({
            ...S,
            layoutByPage: Jp(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const S = Ys(g);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: lr(g, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          m((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: l,
            error: lr(g, "正在等待 OCR 版面数据")
          })), await ts(ii[Math.min(v, ii.length - 1)], p.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !k || p.signal.aborted) return;
      let v = 0;
      for (; !p.signal.aborted; ) {
        u || m((g) => ({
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
            signal: p.signal,
            onEvent: async (g) => {
              if (g.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await og(
                  c,
                  g,
                  a.current,
                  p.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || p.signal.aborted) throw E;
                m((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, g.seq),
                  error: lr(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((E) => {
                const M = Zp(E, g, S);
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
          if ((g == null ? void 0 : g.name) === "AbortError" || p.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: lr(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await ts(ci[Math.min(v, ci.length - 1)], p.signal).catch(() => {
        }), v += 1;
      }
    })(), () => p.abort();
  }, [n, r, c, u]), o;
}
function ag(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function ig(e, t = !0) {
  const [n, r] = _(() => /* @__PURE__ */ new Map());
  return C(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Ze().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(ag(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const cg = 4500;
function lg(e) {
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
const ug = /* @__PURE__ */ new Set(["book", "translate"]);
function Zl(e) {
  return !!(e.jobId && e.sourceUrl && ug.has(e.workflow));
}
function dg(e) {
  return !!(Zl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function fg(e = !1) {
  const t = Tm(), n = Zl({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = dg({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = A({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Hn(s) && (o.current.running = !0);
  const a = sg({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = _m(e), p = ig(t.jobId, !t.sourceOnly), k = np({
    documentId: t.documentId,
    jobId: t.jobId
  }), y = `${k}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: b, onZoomChange: w, resetZoom: v, setZoomFrame: g } = ip(t.mode, i, k);
  Mp(c, m, w);
  const S = Lm(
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
    { userZoom: m, shellWidth: l, identityKey: y }
  ), E = A(null), { spread: M, toggleSpread: P } = cp(k, () => {
    var re;
    return (re = E.current) == null ? void 0 : re.call(E);
  }), I = Gm(M, S.compareMode, l), R = I === "off" ? t.mode : `${t.mode}:${I}`, {
    beginModeSwitch: T,
    goToPage: x,
    repinIfRestoring: N
  } = Up(i, {
    primaryPane: S.primaryPane,
    mode: R,
    enabled: !t.boot.loading,
    persistenceKey: k,
    restoreReady: S.primaryNumPages > 0
  });
  E.current = T, C(() => {
    N();
  }, [l, N]);
  const D = Lp(
    i,
    S.compareMode,
    S.rowSyncRevision,
    N
  ), O = Ip(
    i,
    S.primaryNumPages,
    !t.boot.loading,
    `${R}-${m}-${S.metricsTick}`,
    S.primaryPane
  ), z = $((re, ue) => {
    var q, ne;
    const ke = Math.max(
      Number(S.hudNumPages) || 0,
      Number(S.primaryNumPages) || 0,
      Number((q = S.numPagesByPane) == null ? void 0 : q.source) || 0,
      Number((ne = S.numPagesByPane) == null ? void 0 : ne.translated) || 0
    );
    x(re, ke, ue);
  }, [x, S.hudNumPages, S.primaryNumPages, S.numPagesByPane]), [H, U] = _(null), Y = A(null), ee = $((re) => {
    Y.current && clearTimeout(Y.current), U(re), re && (Y.current = setTimeout(() => U(null), cg));
  }, []);
  C(() => () => {
    Y.current && clearTimeout(Y.current);
  }, []);
  const G = $((re) => {
    const ue = mo(t.regions, re);
    return ue ? Ba(ue, S.primaryPane).page : null;
  }, [t.regions, S.primaryPane]), ae = $((re, ue) => {
    const ke = ue || S.primaryPane, q = typeof re == "object" && re ? `${re.block_id || ""}`.trim() : "", ne = typeof re == "object" && re ? `${re.image_url || ""}`.trim() : "", oe = typeof re == "object" && re ? re.page_idx != null ? Number(re.page_idx) + 1 : re.page != null ? Number(re.page) : null : typeof re == "number" ? re + 1 : null, ye = $f(t.regions, ne, oe) || mo(t.regions, q) || (typeof re == "object" ? Lf(t.regions, re) : null);
    let F = ye ? Ba(ye, ke).page : null;
    F == null && (F = lg(re)), !(F == null || F < 1) && (ee(ye), z(F, ke));
  }, [ee, z, S.primaryPane, t.regions]);
  Gp({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: S.hudNumPages || 0,
    currentPage: O,
    goToPage: z,
    resolveBlockPage: G,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (re) => {
      ee(mo(t.regions, re.blockId));
    }
  });
  const { setModeKeepingPage: de } = xp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: T
  });
  C(() => {
    ee(null);
  }, [y, ee]);
  const ge = !t.boot.loading && !t.boot.failed, pe = W(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), fe = W(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), _e = W(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: m,
    autoZoom: b,
    resetZoom: v,
    setZoomFrame: g,
    onZoomChange: w,
    spread: M,
    layoutSpread: I,
    toggleSpread: P,
    shell: pe,
    panes: S,
    sessionFiles: fe,
    rowHeights: D,
    goToPage: z,
    activeRegion: H,
    jumpToAnchor: ae,
    setModeKeepingPage: de,
    download: t.download,
    showHud: ge,
    viewStateKey: k,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: p
  }), [t, pe, S, fe, D, z, H, ae, de, ge, m, b, w, v, g, M, I, P, k, a, r, p]);
  return W(() => ({
    ..._e,
    currentPage: O
  }), [_e, O]);
}
const hg = [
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
], mg = [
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
function pg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of hg)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function gg(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const yg = ".reader-notes-panel";
function jn(e) {
  return e instanceof Element ? !!e.closest(yg) : !1;
}
function bg(e) {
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
    zoomBook: p,
    enabled: k = !0
  } = e;
  C(() => {
    if (!k)
      return;
    const y = (m) => {
      var v, g;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || gg(m.target) || jn(m.target))
        return;
      const b = m.key, w = pg(b);
      if (w) {
        if (w.mode) {
          if (n && w.mode !== "source")
            return;
          m.preventDefault(), r(w.mode);
          return;
        }
        if (w.action === "spread") {
          if (!f || t === "compare" || m.repeat) return;
          m.preventDefault(), f();
          return;
        }
        if (w.action === "doc-dark") {
          if (!u || m.repeat) return;
          m.preventDefault(), u();
          return;
        }
        if (!(w.requiresPages && c <= 0)) {
          if (m.preventDefault(), p && w.action.startsWith("zoom-")) {
            w.action === "zoom-reset" ? (v = p.current) == null || v.zoomReset() : (g = p.current) == null || g.zoomBy(w.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (w.action) {
            case "zoom-in":
              s(Br(o, 1));
              return;
            case "zoom-out":
              s(Br(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              l(Qa(i, 1, d, c));
              return;
            case "prev-page":
              l(Qa(i, -1, d, c));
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
    k,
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
    p
  ]);
}
const wg = "retainpdf:soft-reader-close";
function vg() {
  return new URL("./index.html", window.location.href).href;
}
function kg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: wg },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Sg(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Tg() {
  if (!(typeof window > "u") && !kg()) {
    if (Sg(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(vg());
  }
}
function Eg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Mg({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Eg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Tg();
  }, children: [
    /* @__PURE__ */ h(il, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const xg = 3e3, Rg = 8;
async function Pg(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Ig(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Ng(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = xg;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Ig(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = c ? `${c}.${u}` : `${u}`, k = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: k, dest: d.dest }), l.push(k), i < Rg && Array.isArray(d.items) && d.items.length && (k.children = o(d.items, i + 1, p));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Pg(e, i);
  })), s;
}
function Gs(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Ag(e, t) {
  let n = null;
  for (const r of Gs(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function _g(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Qr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const St = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), $g = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Lg = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Cg = {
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
}, li = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function ui(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => li(o ?? s ?? "", $g)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => li(o ?? s ?? "", Lg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Cg[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Og(e) {
  return St(e.translatedBlockText) || St(e.translated.text) || St(e.source.text);
}
const Dg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Bg(e) {
  const t = [];
  for (const n of e) {
    if (!Dg(n)) continue;
    const r = ui(Og(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = ui(St(n.source.text));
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
const Fg = 24, zg = 60;
function di(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Fg), o = Math.min(e.length, n + t.length + zg), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Hg(e, t, n = 200) {
  const r = St(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = St(s.translatedBlockText) || St(s.translated.text), c = i ? di(i, r) : null, l = c ?? di(St(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function ur(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function In(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return ur(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${ur(e.slice(s, a))}<mark class="reader-find-mark">${ur(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + ur(e.slice(s));
}
function Ug(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const jg = /^data-[a-z0-9-]+$/;
function fi(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Wg(e, t, n = "") {
  if (!t.length) return In(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += In(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => jg.test(c)).map(([c, l]) => ` ${c}="${fi(l)}"`).join("");
    o += `<mark class="${fi(a.className)}"${i}>${In(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + In(e.slice(s), n);
}
function He(e) {
  return typeof e == "string" ? e : "";
}
function qg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Kg(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Xg(e) {
  return {
    source: He(e == null ? void 0 : e.source_text) || He(e == null ? void 0 : e.unit_source_text),
    translated: He(e == null ? void 0 : e.protected_translated_text) || He(e == null ? void 0 : e.translated_text)
  };
}
const Vg = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ql(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Yg(e) {
  const t = Ql(e).sort((r, o) => He(r.ts).localeCompare(He(o.ts)));
  return t.length ? [
    { text: He(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: He(r.new_text),
      label: Vg[He(r.source)] || He(r.source) || "修订",
      ts: He(r.ts),
      reason: He(r.reason)
    }))
  ].reverse() : [];
}
function Gg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Jg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return He(r.finished_at) || He(n.finished_at) || "";
}
function Zg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ql(e).sort((s, a) => He(s.ts).localeCompare(He(a.ts)));
  for (const s of o) {
    const a = new Date(He(s.ts)).getTime(), i = He(s.reader_item_id) || He(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, He(s.new_text));
  }
  return n;
}
const Qg = {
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
function ey(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Qg[He(n.kind)] || He(n.kind) || "问题", o = He(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const ty = /* @__PURE__ */ new Set(["text", "formula"]);
function to(e) {
  return ty.has(e);
}
function eu(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || to(We(n));
}
function ny(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !to(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const ry = 300, oy = 72;
function sy(e, t) {
  if (e.width >= ry && e.height >= oy)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const tu = "retainpdf:reader:copies:v1:", nu = 30, ay = 2e3;
function ru() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function ou(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, ay), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function ns(e, t = ru()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(tu + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => ou(r) ?? []).slice(0, nu) : [];
  } catch {
    return [];
  }
}
function iy(e, t, { storage: n = ru(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = ns(e, n), s = ou({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, nu);
  try {
    e && (n == null || n.setItem(tu + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const rs = /* @__PURE__ */ new Set();
function no(e) {
  for (const t of [...rs]) t(e);
}
function cy(e) {
  return rs.add(e), () => {
    rs.delete(e);
  };
}
const ly = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function uy(e, t, n) {
  return e.flatMap((r) => {
    if (!ly.has(We(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function hi(e, t, n) {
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
async function su(e) {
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
function dy(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const au = "reader-text-hover-words";
function fy(e, { pane: t, touch: n, canEdit: r, canZoom: o, showId: s = !1 }) {
  if (!e) return [];
  const { region: a } = e.highlight, i = We(a), c = s ? ["id"] : [];
  return r && t === "translated" && to(i) && c.push("edit"), n && $s(a, t) && c.push("copy"), o && (n || i !== "text") && c.push("zoom"), c;
}
function hy({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, onEdit: i, onZoom: c }) {
  const [l, u] = _(null), d = (e == null ? void 0 : e.itemId) || "";
  if (C(() => u(null), [d]), C(() => {
    if (!l) return;
    const w = window.setTimeout(() => u(null), 1200);
    return () => window.clearTimeout(w);
  }, [l]), !e) return null;
  const { region: f, box: p } = e.highlight, k = We(f), y = r || e.rect, m = async (w, v) => {
    await su(v) && (w === "copy" && no({ text: v, page: p.page, pane: t }), u(w));
  }, b = {
    id: { text: d, label: `复制翻译编号 ${d}`, act: () => {
      m("id", d);
    } },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => i == null ? void 0 : i(d) },
    copy: { text: "复制", label: k === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      m("copy", $s(f, t));
    } },
    zoom: { text: "放大", label: k === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => c == null ? void 0 : c(d) }
  };
  return /* @__PURE__ */ L("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": d, "data-reader-text-hover-kind": k, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: y.left, top: y.top, height: y.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: au, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((w) => /* @__PURE__ */ h(
      Q,
      {
        className: "reader-text-hover-word",
        "data-word": w,
        "aria-label": l === w ? "已复制" : b[w].label,
        title: b[w].label,
        onPointerDown: (v) => v.stopPropagation(),
        onClick: (v) => {
          v.preventDefault(), v.stopPropagation(), b[w].act();
        },
        children: l === w ? "✓" : b[w].text
      },
      w
    )) }) : null
  ] });
}
function my(e, t) {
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
function py(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = tt(
      my(e, s),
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
const gy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', yy = 256, Tn = /* @__PURE__ */ new Map();
function by(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function iu(e) {
  const t = `${e || ""}`, { text: n, slots: r } = kl(t, { bareLatex: !0 }), o = by(n), s = gh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = Tn.get(t);
  if (!a && (a = Sl(o, r), Tn.set(t, a), Tn.size > yy)) {
    const i = Tn.keys().next().value;
    i !== void 0 && Tn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function wo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function vt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function wy(e, t) {
  const n = e.typography, r = vt(t) || 1, o = vt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = wo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = vt(n == null ? void 0 : n.fit_min_font_size_pt), u = vt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), p = o ? o * r : c, k = vt(n == null ? void 0 : n.leading_em), y = [
    vt(n == null ? void 0 : n.padding_top_pt) || 0,
    vt(n == null ? void 0 : n.padding_right_pt) || 0,
    vt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    vt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || gy,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: k ? 1 + k : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (wo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : wo(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function vy(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: k } = e(d), y = p <= t + 0.5 && k <= n + 0.5;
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
const ky = 512, En = /* @__PURE__ */ new Map();
let os = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  os += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  os += 1;
}));
function Sy(e, t, n, r) {
  return [
    os,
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
function Js({ item: e, pageScale: t }) {
  const n = A(null), r = W(
    () => iu(e.translatedText),
    [e.translatedText]
  ), [o, s] = _(r.fallbackHtml), a = W(
    () => wy(e, t),
    [e, t]
  );
  C(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Le(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, k, y] = a.padding, m = Math.max(1, e.rect.width - y - p), b = Math.max(1, e.rect.height - f - k), w = Sy(o, m, b, a);
    let v = En.get(w);
    if (v === void 0 && (v = vy(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), En.set(w, v), En.size > ky)) {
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
function Ty({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => py(e, t, n, r),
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
        Js,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Ey = hn(Ty);
function My({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ L("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ h(
        Js,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: We(s.highlight.region),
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
const xy = hn(My), Nn = 28, mi = 22, pi = 10, At = 2, Wn = (e) => e.left + e.width, ss = (e) => e.top + e.height, vo = (e, t) => Math.min(Wn(e), Wn(t)) - Math.max(e.left, t.left) > 1 && Math.min(ss(e), ss(t)) - Math.max(e.top, t.top) > 1, Ry = (e) => e.height > 40 && e.height > e.width * 2.5;
function Py({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((l) => !vo(l, e)), ...n.filter((l) => l.width > 0 && l.height > 0 && !Ry(l) && !vo(l, e))], a = (l) => !s.some((u) => vo({ left: l, top: e.top, width: Nn, height: o * mi }, u)), i = Math.max(At, e.left - pi - Nn);
  if (i + Nn + At <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const c = Math.min(r - At - Nn, Wn(e) + pi);
  return c >= Wn(e) + At && a(c) ? { side: "right", left: c, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - mi) };
}
function Iy(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - At || o > ss(e) + At ? !1 : t === "left" ? r >= n && r <= e.left + At : r >= Wn(e) - At && r <= n + Nn;
}
const ko = (e) => e.left + e.width, So = (e) => e.top + e.height;
function Ny(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > ko(e) || d < e.top || d > So(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, ko(l)), i = Math.max(i, So(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(ko(e) + r, a + n) - c.left, c.height = Math.min(So(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Ay(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function _y(e, t, n, r, o) {
  const [s, a] = _(null);
  return Le(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, c = i ? Ay(i) : [], l = We(t.highlight.region) === "figure", u = c.length && !l ? Ny(t.rect, c) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: Py({ frame: u, others: d, glyphs: c, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function ro(e) {
  return e.isComposing || e.keyCode === 229;
}
function $y({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = _(null), [i, c] = _(!1), [l, u] = _([]), [d, f] = _(""), [p, k] = _(""), [y, m] = _(!1), [b, w] = _(null), [v, g] = _([]), S = r.drafts, E = r.generation, M = $(async (T, x) => {
    if (e)
      try {
        u(Yg(await e.fetchRevisions(T, x)));
      } catch {
        u([]);
      }
  }, [e]);
  C(() => {
    if (a(null), u([]), w(null), g([]), k(""), !e || !t || !n) return;
    let T = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (T) return;
      const N = x == null ? void 0 : x.item;
      if (!N) throw new Error("找不到这一段的译文。");
      const D = `${(x == null ? void 0 : x.item_id) || n}`, { source: O, translated: z } = Xg(N);
      a({ readerItemId: n, itemId: D, source: O, current: z }), f(S.get(n) ?? z);
    }).catch((x) => {
      T || w({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      T || c(!1);
    }), M(t, n), () => {
      T = !0;
    };
  }, [e, t, n, M]);
  const P = $((T) => {
    f(T), n && S.set(n, T);
  }, [n, S]), I = $(async (T, x) => {
    if (!e || !s || y) return !1;
    const N = T ?? d;
    if (!N.trim()) return !1;
    m(!0), w(null), g([]);
    try {
      const D = await e.revise(t, s.itemId, {
        translated_text: N,
        source: "user",
        reason: (x ?? p).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(O) && (E.current = O), S.delete(s.readerItemId), a({ ...s, current: N }), f(N), k(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, N), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, s.readerItemId), !0;
    } catch (D) {
      const O = D;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), g(ey(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, y, d, p, t, o, M, S, E]), R = $(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: P,
    reason: p,
    setReason: k,
    saving: y,
    status: b,
    issues: v,
    save: I,
    discardDraft: R
  };
}
const cu = "reader-inline-edit";
function Ly({ text: e }) {
  const [t, n] = _("");
  return C(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = iu(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ L("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Cy({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var R;
  const a = e.itemId, i = $y({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = _(!1), [u, d] = _(!1), f = A(null), p = sy(e.rect, t), k = W(() => ny(o), [o]), y = k.indexOf(a), { loaded: m } = i, b = i.saving || i.loading, w = n.blockedReason, v = !m || i.draft === m.current, { close: g, select: S } = n, E = $((T) => {
    const x = k[y + T];
    x && (S(x), s == null || s(x));
  }, [k, y, S, s]), M = $(() => {
    i.discardDraft(), g();
  }, [i, g]), P = $(async (T, x) => {
    await i.save(T, x) && g();
  }, [i, g]);
  C(() => {
    const T = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), E(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", T), () => window.removeEventListener("keydown", T);
  }, [E]), Le(() => {
    const T = f.current;
    if (!T) return;
    T.style.height = "auto";
    const x = p.mode === "inline" ? p.minHeight : 0;
    T.style.height = `${Math.max(x, T.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const I = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ L(Re, { children: [
    p.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${cu} is-${p.mode}`,
        style: I,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (T) => T.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ h(
            Q,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((T) => !T),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            tr,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (T) => i.setDraft(T.target.value),
              onKeyDown: (T) => {
                T.key === "Enter" && (T.metaKey || T.ctrlKey) ? (T.preventDefault(), v || P()) : T.key === "Escape" && (T.preventDefault(), M());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(Ly, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Dt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(Uf, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Dt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= k.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(jf, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              nr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !m,
                onChange: (T) => i.setReason(T.target.value),
                onKeyDown: (T) => {
                  ro(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), v || P()) : T.key === "Escape" && (T.preventDefault(), M()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              Q,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((T) => !T),
                children: [
                  /* @__PURE__ */ h(Wf, { ...Ae, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(Q, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  P();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((T) => /* @__PURE__ */ h("li", { children: T }, T)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((T, x) => {
            const N = T.text === m.current, D = [Gg(T.ts), T.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": T.label, "data-current": N ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  D,
                  N ? "（现在用的）" : "",
                  T.reason ? ` · ${T.reason}` : ""
                ] }),
                N ? null : /* @__PURE__ */ h(
                  Q,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      P(T.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: T.text })
            ] }, `${T.ts}:${x}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const gi = 6e3;
function lu(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function uu(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > gi && (a *= gi / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function or({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = A(null), [i, c] = _({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return C(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), k = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = uu(n, p, r, k), m = a.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = y.canvasWidth, m.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const w = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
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
        /* @__PURE__ */ h("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Oy = 1600, oo = { left: 0, top: 0, width: 1, height: 1 };
function du(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Dy(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function By(e, t, n = oo, r = Oy) {
  const o = await e.getPage(t), s = uu(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, du(a);
}
async function Fy(e, t = oo) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), du(a);
}
function zy(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function fu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Mn = /* @__PURE__ */ new Map(), Hy = 512;
function yi(e) {
  let t = Mn.get(e);
  if (!t && (t = yh(e, !1).then(fu), Mn.set(e, t), Mn.size > Hy)) {
    const n = Mn.keys().next().value;
    n !== void 0 && Mn.delete(n);
  }
  return t;
}
function Uy(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const bi = "rgb(40, 110, 215)", jy = 70, Wy = 1400, qy = 520, Ky = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Xy(e) {
  if (Ky() || typeof e.animate != "function") return;
  const t = Uy(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: bi }, { color: bi, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Vy(e, t, n) {
  return !t || !n ? yi(e) : n(t).then((r) => fu(r) ?? yi(e));
}
function Yy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const g of v.items) "tex" in g && m.set(g.tex, g.svg);
    return [...m];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  C(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await Vy(b, w, a)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const p = Date.now() - o < 1500, k = A(null);
  C(() => {
    const m = k.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const g of b) g.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((g) => {
      for (const S of g) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), v.unobserve(E);
        const M = E.querySelectorAll(".reader-layout-line").length, P = setTimeout(() => {
          w.delete(P), E.setAttribute("data-risen", "done");
        }, Math.min(M * jy, Wy) + qy + 100);
        w.add(P);
      }
    }, { threshold: 0.2 });
    for (const g of b) v.observe(g);
    return () => {
      v.disconnect();
      for (const g of w) clearTimeout(g);
    };
  }, [s, e]);
  const y = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Xy(m.currentTarget);
  };
  return /* @__PURE__ */ L(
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
        e.erase.map((m, b) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: vn(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: vn(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: vn(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, w) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: vn(b.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const w = vn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: m.lines.map((v, g) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? Gy(v, c).map(([S, E], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: v.baseline - m.fontSize * 0.9,
                    width: E - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                v.items.map((S, E) => {
                  const M = `${g}:${E}`;
                  if ("tex" in S) {
                    const P = d.get(S.tex);
                    if (!P) return null;
                    const I = om(S, v.baseline, m.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: I.y,
                        width: I.width,
                        height: I.height,
                        viewBox: P.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": v.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: P.inner }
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
                l ? Jy(v, l, e.index + 1).map(({ mark: S, x0: E, x1: M }, P) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: v.baseline - m.fontSize * 0.9, width: M - E, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: M, y1: v.baseline + m.fontSize * 0.18, y2: v.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${P}`
                )) : null
              ] }, g))
            },
            `${m.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Gy(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Zs(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(hu(e, a, a + n.length));
  return s;
}
function Zs(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function hu(e, t, n) {
  const { starts: r } = Zs(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Jy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Zs(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = hu(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Qs({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = _(null), p = e.pages.has(t);
  C(() => {
    if (!p) return;
    let g = !0;
    return e.loadPage(t).then((S) => {
      g && f({ source: e, page: t, data: S });
    }), () => {
      g = !1;
    };
  }, [e, t, p]);
  const k = W(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), y = W(() => (g) => e.loadMath(g), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Re, { children: [
    i && w ? /* @__PURE__ */ h(or, { pdf: i, page: w, region: oo, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Yy,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: k,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const mu = Kt(null), pu = Kt(null);
function Zy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(mu.Provider, { value: e, children: /* @__PURE__ */ h(pu.Provider, { value: t, children: n }) });
}
function Qe() {
  return Tt(mu);
}
function yn() {
  return Tt(pu);
}
const gu = 1.414;
function Qy({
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
  hoveredRegionId: p,
  onHoverRegion: k,
  liveTranslationLayout: y,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var Pe, Ce;
  const v = Qe(), g = v == null ? void 0 : v.revisedBlocks, S = v == null ? void 0 : v.blockEdit, E = S == null ? void 0 : S.pendingEdits, M = v == null ? void 0 : v.editBlock, P = (v == null ? void 0 : v.findTerm) || "", I = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", R = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, T = !!(R != null && R.source.pages.has(e)), x = v == null ? void 0 : v.textMarks, N = W(
    () => x ? ({ str: V }) => Wg(V, x(V, { page: e, pane: I }), P) : P ? ({ str: V }) => In(V, P) : void 0,
    [P, x, e, I]
  ), D = A(c ?? gu), [O, z] = _(D.current);
  C(() => {
    c != null && Math.abs(c - D.current) >= 1e-3 && (D.current = c, z(c));
  }, [c]);
  const H = A(u);
  H.current = u;
  const U = A(null), Y = A((V) => {
    var ce;
    U.current = V, (ce = H.current) == null || ce.call(H, V);
  }).current, ee = A(null), G = A(`${t}@${n}`);
  Le(() => {
    const V = `${t}@${n}`;
    G.current !== V && (G.current = V, o && tb(U.current, ee.current));
  }, [o, n, t]), C(() => {
    o || To(ee.current);
  }, [o]), C(() => () => To(ee.current), []);
  const ae = Math.max(120, Math.floor(t * O)), de = Math.max(ae, Math.ceil(a || 0)), ge = tt(d, t, ae), pe = W(
    () => uy(f, t, ae),
    [ae, f, t]
  ), [fe, _e] = _(null), re = typeof k == "function", ue = re ? p ?? null : fe, ke = (V) => {
    re ? V !== (p ?? null) && (k == null || k(V)) : _e((ce) => ce === V ? ce : V);
  }, q = W(
    () => pe.find((V) => V.itemId === ue) || null,
    [ue, pe]
  ), ne = r === "translated" && ((Pe = S == null ? void 0 : S.target) == null ? void 0 : Pe.itemId) || "", oe = W(
    () => ne && pe.find((V) => V.itemId === ne) || null,
    [ne, pe]
  ), [ye, F] = _(!1), [B] = _(() => dy()), X = o && !(v != null && v.pointerTaken) && (q == null ? void 0 : q.itemId) !== (oe == null ? void 0 : oe.itemId) ? q : null, le = r === "translated" ? "translated" : "source", K = fy(X, { pane: le, touch: ye, canEdit: !!M, canZoom: !!(v != null && v.zoomBlock), showId: B }), Z = _y(U, X, pe, t, K.length), ie = (V) => {
    var Be, $e, Ke, je;
    if (V.pointerType === "touch") return;
    if (F(!1), v != null && v.pointerTaken) {
      ke(null);
      return;
    }
    if (V.buttons !== 0) {
      ke(null);
      return;
    }
    if (($e = (Be = V.target) == null ? void 0 : Be.closest) != null && $e.call(Be, `.${au}`) || (je = (Ke = V.target) == null ? void 0 : Ke.closest) != null && je.call(Ke, `.${cu}`)) return;
    const ce = V.currentTarget.getBoundingClientRect(), be = V.clientX - ce.left, Ie = V.clientY - ce.top;
    if (K.length && Z && Iy(Z.rect, Z.place, be, Ie)) return;
    const Te = hi(pe, be, Ie);
    ke((Te == null ? void 0 : Te.itemId) || null);
  }, he = (V) => {
    if (V.pointerType === "mouse") return;
    F(!0);
    const ce = V.currentTarget.getBoundingClientRect(), be = hi(
      pe,
      V.clientX - ce.left,
      V.clientY - ce.top
    );
    ke((be == null ? void 0 : be.itemId) || null);
  }, Se = (V) => {
    !Number.isFinite(V) || V <= 0 || Math.abs(D.current - V) < 1e-3 || (D.current = V, z(V), l == null || l(e, V));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: Y,
      [De]: e,
      [Oe]: r,
      [Zr]: ae,
      className: Us,
      onPointerMoveCapture: ie,
      onPointerDown: he,
      onDoubleClick: (V) => {
        const ce = v == null ? void 0 : v.zoomBlock;
        !ce || v != null && v.pointerTaken || !q || We(q.highlight.region) === "figure" && (V.preventDefault(), ce(q.itemId));
      },
      onPointerLeave: (V) => {
        V.pointerType === "mouse" && ke(null);
      },
      style: {
        width: t,
        height: de,
        minHeight: de
      },
      children: [
        o ? /* @__PURE__ */ h(
          Ef,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !T,
            customTextRenderer: N,
            renderAnnotationLayer: !1,
            className: Ol,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Dr,
                style: { width: t, height: ae }
              }
            ),
            onLoadSuccess: (V) => {
              try {
                const ce = V.getViewport({ scale: 1 });
                if (ce.width > 0) {
                  const be = ce.height / ce.width;
                  Se(be);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              To(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Dr,
            style: { width: t, height: ae },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ge ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ge,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ h(
          Ey,
          {
            layoutPage: y,
            pageState: m,
            width: t,
            height: ae
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(xy, { targets: pe, edits: E, width: t, excludeId: oe == null ? void 0 : oe.itemId }) : null,
        o && oe && S ? /* @__PURE__ */ h(
          Cy,
          {
            target: oe,
            page: { width: t, height: ae },
            edit: S,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: pe.filter((V) => g.has(V.itemId)).map((V) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": V.itemId,
            style: { left: V.rect.left, top: V.rect.top, height: V.rect.height }
          },
          V.itemId
        )) }) : null,
        o && R && T ? /* @__PURE__ */ h(
          Qs,
          {
            source: R.source,
            page: e,
            width: t,
            height: ae,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: P,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (Ce = v == null ? void 0 : v.pageLayers) == null ? void 0 : Ce.map((V) => /* @__PURE__ */ h(Xr, { children: V.render({ page: e, width: t, height: ae, pane: I, active: o }) }, V.id)),
        /* @__PURE__ */ h(
          hy,
          {
            target: X,
            pane: le,
            words: K,
            rect: Z == null ? void 0 : Z.rect,
            place: Z == null ? void 0 : Z.place,
            touch: ye,
            revisedCount: q && (g == null ? void 0 : g.get(q.itemId)) || 0,
            onEdit: M,
            onZoom: v == null ? void 0 : v.zoomBlock
          }
        )
      ]
    }
  );
}
const eb = hn(Qy);
function tb(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function To(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Eo = 5, nb = "120% 0px", rb = 120, ob = "25% 0px";
let wi = 1;
const vi = /* @__PURE__ */ new WeakMap();
function sb(e) {
  if (!e) return 0;
  const t = vi.get(e);
  if (t) return t;
  const n = wi;
  return wi += 1, vi.set(e, n), n;
}
function ab() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ib = Sf(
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
    onOutline: p,
    onDocument: k,
    onMissingPart: y,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: g = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: M,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: I = "",
    paneAction: R
  }, T) {
    Rl();
    const { file: x, loading: N, error: D } = Fh(n, r), O = `${n}\0${sb(x)}`, z = A(O);
    z.current = O;
    const [H, U] = _(null), Y = W(() => {
      const se = $h(x);
      if (!se) return null;
      if ("ranged" in se) {
        const we = xl(se.ranged, {
          onFailure: () => U({ identity: O, retry: we.retry })
        });
        return { range: we };
      }
      return se;
    }, [x, n]), ee = (H == null ? void 0 : H.identity) === O ? H : null, [G, ae] = _(0), de = G > 0;
    C(() => {
      if (!(!ee || !y))
        return y(t, { opened: de, retry: () => {
          U(null), ee.retry();
        } }), () => y(t, null);
    }, [ee, y, de, t]);
    const [ge, pe] = _(""), [fe, _e] = _(null), [re, ue] = _(480), ke = A(null), q = A(0), ne = W(() => ab(), []), oe = W(() => ({
      cMapUrl: dn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: dn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ml,
      disableAutoFetch: !0
    }), []);
    _s(T, () => fe, [fe]), C(() => {
      const se = (J) => {
        q.current = J, ue(J);
      }, we = (J) => {
        const me = Km(J, q.current);
        if (me !== "ignore") {
          if (ke.current && clearTimeout(ke.current), me === "immediate") {
            se(J);
            return;
          }
          ke.current = setTimeout(() => se(J), Ks);
        }
      }, ve = !!(c && c >= 80);
      we(ve ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const te = !ve && i && typeof ResizeObserver < "u" ? new ResizeObserver((J) => {
        var me, Ee;
        we(((Ee = (me = J[0]) == null ? void 0 : me.contentRect) == null ? void 0 : Ee.width) ?? i.clientWidth);
      }) : null;
      return te && i && te.observe(i), () => {
        te == null || te.disconnect(), ke.current && clearTimeout(ke.current);
      };
    }, [c, i, s]);
    const ye = W(
      () => zl(re, o),
      [re, o]
    ), [F, B] = _(() => /* @__PURE__ */ new Map()), [X, le] = _(() => /* @__PURE__ */ new Set()), [K, Z] = _(() => /* @__PURE__ */ new Set()), ie = A(/* @__PURE__ */ new Map()), he = A(null), Se = A(null), [Pe, Ce] = _(() => /* @__PURE__ */ new Set()), V = A(/* @__PURE__ */ new Map()), ce = $((se, we) => {
      B((ve) => {
        if (ve.get(se) === we) return ve;
        const j = new Map(ve);
        return j.set(se, we), j;
      });
    }, []), be = $((se, we) => {
      const ve = ie.current, j = ve.get(se), te = [he.current, Se.current];
      if (j)
        for (const J of te)
          try {
            J == null || J.unobserve(j);
          } catch {
          }
      if (we) {
        ve.set(se, we);
        for (const J of te)
          try {
            J == null || J.observe(we);
          } catch {
          }
      } else
        ve.delete(se);
    }, []), Ie = A(/* @__PURE__ */ new Map()), Te = $((se) => {
      const we = Ie.current;
      let ve = we.get(se);
      return ve || (ve = (j) => be(se, j), we.set(se, ve)), ve;
    }, [be]);
    C(() => {
      if (typeof IntersectionObserver > "u") return;
      const se = V.current, we = new IntersectionObserver(
        (ve) => {
          const { entering: j, leaving: te } = _g(ve, (J) => ie.current.get(J));
          if ((j.length || te.length) && le((J) => {
            let me = null;
            for (const Ee of j)
              J.has(Ee) || (me = me || new Set(J), me.add(Ee));
            for (const Ee of te)
              J.has(Ee) && (me = me || new Set(J), me.delete(Ee));
            return me || J;
          }), j.length) {
            for (const J of j) {
              const me = se.get(J);
              me && (clearTimeout(me), se.delete(J));
            }
            Z((J) => {
              let me = null;
              for (const Ee of j)
                J.has(Ee) || (me = me || new Set(J), me.add(Ee));
              return me || J;
            });
          }
          for (const J of te)
            se.has(J) || se.set(J, setTimeout(() => {
              se.delete(J), Z((me) => {
                if (!me.has(J)) return me;
                const Ee = new Set(me);
                return Ee.delete(J), Ee;
              });
            }, rb));
        },
        { root: i, rootMargin: nb, threshold: 0 }
      );
      he.current = we;
      for (const ve of ie.current.values())
        try {
          we.observe(ve);
        } catch {
        }
      return () => {
        we.disconnect(), he.current === we && (he.current = null);
        for (const ve of se.values()) clearTimeout(ve);
        se.clear();
      };
    }, [i]), C(() => {
      if (typeof IntersectionObserver > "u") return;
      const se = new IntersectionObserver(
        (we) => {
          Ce((ve) => {
            let j = null;
            for (const te of we) {
              const J = Qr(te.target);
              !Number.isFinite(J) || te.isIntersecting === ve.has(J) || (j = j || new Set(ve), te.isIntersecting ? j.add(J) : j.delete(J));
            }
            return j || ve;
          });
        },
        { root: i, rootMargin: ob, threshold: 0 }
      );
      Se.current = se;
      for (const we of ie.current.values())
        try {
          se.observe(we);
        } catch {
        }
      return () => {
        se.disconnect(), Se.current === se && (Se.current = null);
      };
    }, [i]);
    const Be = !!i && typeof IntersectionObserver < "u";
    Le(() => {
      ae(0), pe(""), le(/* @__PURE__ */ new Set()), Z(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), ie.current.clear();
      const se = V.current;
      for (const we of se.values()) clearTimeout(we);
      se.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const $e = $(
      (se) => {
        if (z.current !== O) return;
        const we = se.numPages;
        ae(we), pe(""), b == null || b(we, t), f == null || f({ numPages: we, pane: t }), k && typeof se.getPage == "function" && k(se, t), p && typeof se.getOutline == "function" && Ng(se).then((ve) => {
          z.current === O && p(ve, t);
        }, () => {
        });
      },
      [O, f, p, k, b, t]
    ), Ke = $(
      (se) => {
        if (z.current !== O) return;
        const we = (se == null ? void 0 : se.message) || "PDF 解析失败";
        pe(we), ae(0), b == null || b(0, t), m == null || m(se, t);
      },
      [O, m, b, t]
    ), je = W(
      () => G > 0 ? Array.from({ length: G }, (se, we) => we + 1) : [],
      [G]
    );
    C(() => {
      typeof IntersectionObserver < "u" || Z(new Set(je));
    }, [je]);
    const ct = W(
      () => nt(w, g, t),
      [w, g, t]
    ), Xe = W(() => {
      const se = /* @__PURE__ */ new Map();
      for (const we of v) {
        const ve = nt(we, g, t);
        if (!ve) continue;
        const j = se.get(ve.box.page) || [];
        j.push(ve), se.set(ve.box.page, j);
      }
      return se;
    }, [t, g, v]), ot = W(() => {
      const se = /* @__PURE__ */ new Set();
      if (!S) return se;
      for (const [we, ve] of Xe)
        ve.some((j) => j.itemId === S) && se.add(we);
      return se;
    }, [S, Xe]), et = W(() => {
      if (G === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(je);
      if (X.size === 0) {
        const j = Math.min(G, Eo * 2 + 1);
        return new Set(Array.from({ length: j }, (te, J) => J + 1));
      }
      const we = /* @__PURE__ */ new Set(), ve = l === "off" ? Eo : Eo * 2;
      for (const j of X)
        for (let te = -ve; te <= ve; te++) {
          const J = j + te;
          J >= 1 && J <= G && we.add(J);
        }
      return we;
    }, [G, je, i, s, X, l]), Rt = !n || !!D || !!ge, Me = n && (D || ge) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: _e,
        className: `reader-panel ${dt}${s ? "" : " is-hidden"}`,
        [Oe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (M == null ? void 0 : M.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          I ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: I })
          ] }) : null,
          Rt && !N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Me }) : null,
          N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Y && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${ye}px` },
              children: /* @__PURE__ */ h(
                Mf,
                {
                  file: Y,
                  loading: null,
                  error: null,
                  options: oe,
                  onLoadSuccess: $e,
                  onLoadError: Ke,
                  className: "reader-react-pdf-document",
                  children: je.map((se) => {
                    if (et.has(se))
                      return /* @__PURE__ */ h(
                        eb,
                        {
                          pane: t,
                          pageNumber: se,
                          width: ye,
                          devicePixelRatio: ne,
                          active: K.has(se),
                          textLayer: !Be || Pe.has(se),
                          syncedMinHeight: (u == null ? void 0 : u.get(se)) || 0,
                          onMetrics: d,
                          cachedAspect: F.get(se),
                          onAspectChange: ce,
                          sentinelRef: Te(se),
                          regionHighlight: (ct == null ? void 0 : ct.box.page) === se ? ct : null,
                          regionTargets: Xe.get(se),
                          hoveredRegionId: S && ot.has(se) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: M == null ? void 0 : M.layoutByPage.get(se - 1),
                          liveTranslationPage: M == null ? void 0 : M.pagesByPage.get(se - 1),
                          showLiveTranslation: P,
                          liveTranslationMissing: tg(M, se - 1)
                        },
                        `${t}-${se}`
                      );
                    const ve = F.get(se) ?? gu, j = Math.max(120, Math.floor(ye * ve)), te = Math.max(j, Math.ceil((u == null ? void 0 : u.get(se)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Te(se),
                        [De]: se,
                        [Oe]: t,
                        [Zr]: j,
                        className: `${Us} is-placeholder`,
                        style: {
                          width: ye,
                          height: te,
                          minHeight: te
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Dr,
                            style: { width: ye, height: j },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${se}`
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
), ki = hn(ib), cb = 2e3, lb = 6, ub = 500, Si = "reader-react-resizing";
function db(e, t, n = null, r = "") {
  const o = A({ basis: null, fit: null, layout: "" }), s = A(null);
  Le(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const c = s.current;
    c == null || c.stop();
    let l = c ? { pane: c.pane, progress: c.progress, started: c.started } : null;
    if (!l) {
      const M = fb(e), P = on(e, M);
      if (!P) return;
      l = { pane: M, progress: P, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = l;
    let p = 0, k = null, y = e.scrollHeight, m = y, b = 0, w = f;
    const v = /* @__PURE__ */ new WeakMap(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver((M) => {
      let P = !1;
      for (const I of M) {
        const R = Math.round(I.contentRect.height);
        v.has(I.target) && v.get(I.target) !== R && (P = !0), v.set(I.target, R);
      }
      P && zt(e, d, "auto", u);
    }), S = () => {
      var M;
      k && clearTimeout(k), cancelAnimationFrame(p), g == null || g.disconnect(), e.classList.remove(Si);
      for (const P of Ti) e.removeEventListener(P, S);
      ((M = s.current) == null ? void 0 : M.stop) === S && (s.current = null);
    }, E = () => {
      zt(e, d, "auto", u);
      const M = e.scrollHeight;
      b = M === m ? b + 1 : 0, m = M;
      const P = performance.now() - w;
      b >= lb && (M !== y || P > ub) || P > cb ? S() : p = requestAnimationFrame(E);
    };
    for (const M of Ti) e.addEventListener(M, S, { passive: !0 });
    for (const M of Array.from(e.children)) g == null || g.observe(M);
    e.classList.add(Si), s.current = { ...l, stop: S }, k = setTimeout(() => {
      k = null, w = performance.now(), y = e.scrollHeight, m = y, b = 0, p = requestAnimationFrame(E);
    }, Ks);
  }, [e, t, n, r]), C(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function fb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${De}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Oe) || null;
  }
  return null;
}
const Ti = ["wheel", "touchstart", "keydown", "pointerdown"], hb = 3;
function yu(e, t) {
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
      if (Math.hypot(l, u) < hb) return;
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
function mb(e) {
  C(() => {
    if (e)
      return yu(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${dt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function pb(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function gb(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(dt)) && ((n = e.hasAttribute) != null && n.call(e, Oe)));
}
function yb(e, t) {
  C(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!gb(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${dt}[${Oe}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = pb(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function bb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function wb(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Ei = 12;
function ea(e) {
  return Array.from(e.querySelectorAll(`.${dt}[${Oe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function vb(e) {
  const t = e.getBoundingClientRect();
  return ea(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Oe) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function kb(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Sb(e, t) {
  return e ? ea(e).find((n) => n.getAttribute(Oe) === t) ?? null : null;
}
function Tb({ shellEl: e }) {
  const [t, n] = _([]), r = A(0), o = $(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = vb(e);
      n((i) => kb(i, a) ? i : a);
    }));
  }, [e]);
  C(() => {
    if (!e) return;
    o();
    const a = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of ea(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(Eb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Eb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ei * 2), r = bb(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const p = Sb(t, e.pane);
    p && (p.scrollLeft = f);
  }, a = (f) => {
    var p, k;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (k = (p = f.currentTarget).setPointerCapture) == null || k.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || s(p.startScroll + wb(e, n, r.size, f.clientX - p.startX));
  }, c = (f) => {
    var p, k, y;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (y = (k = f.currentTarget).releasePointerCapture) == null || y.call(k, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), k = f.clientX - p.left, y = e.width * 0.8;
    s(e.scrollLeft + (k < r.offset ? -y : y));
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
      style: { left: e.left + Ei, width: n },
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
function bu(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Mb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function xb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: bu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h($r, { ...Ae, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(qf, { ...Ae, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        Q,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h($r, { ...Ae, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        Q,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(xt, { ...Ae, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Mi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Mb(t), s = [e === "compare" ? "对比" : "正在读", r, bu(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function Rb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = _({ source: null, translated: null });
  return Le(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Oe}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Oe}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Mi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Mi, { role: "reading", ...n }) }) : null
  ] });
}
const Pb = () => () => {
}, xi = () => null;
function Ib({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function wu(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function Nb(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Ab(e) {
  const t = Qe(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: c
  } = e, l = (c == null ? void 0 : c.visibleMode) ?? e.mode ?? "compare", u = (c == null ? void 0 : c.compareMode) ?? e.compareMode ?? l === "compare", d = (c == null ? void 0 : c.showSource) ?? e.showSource ?? !0, f = (c == null ? void 0 : c.showTranslated) ?? e.showTranslated ?? (l === "compare" || l === "translated"), p = (c == null ? void 0 : c.overlayOnSource) ?? e.overlayOnSource ?? !1, k = e.bindShell ?? (t == null ? void 0 : t.bindShell), y = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Ct, b = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", w = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, v = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, S = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, E = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, M = (t == null ? void 0 : t.compareVersion) ?? null, P = (M == null ? void 0 : M.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", I = (t == null ? void 0 : t.translatedLayout) ?? null, R = I ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", T = M ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, x = I ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, N = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), O = t == null ? void 0 : t.onPdfOutline, z = t == null ? void 0 : t.onPdfDocument, H = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Y = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), ee = (t == null ? void 0 : t.regionHover) ?? null, [G, ae] = _(null), de = Xt(
    ee ? ee.subscribe : Pb,
    ee ? () => ee.get().itemId : xi,
    ee ? () => ee.get().itemId : xi
  ), ge = ee ? de : G, pe = $((oe) => {
    ee ? ee.set(oe, "pdf") : ae(oe);
  }, [ee]), fe = Ib({
    mode: l,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: p
  }), re = Number.isFinite(w) && w > 0 ? wu(
    w,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !fe.compareMode && b === "off",
    typeof document > "u" ? w * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    l !== "compare" && b === "off" ? s : 0
  ) : null;
  db(y, re, a, `${fe.mode}:${b}`), yb(y, fe.compareMode), mb(y);
  const [ue, ke] = _({}), q = $((oe, ye) => {
    ke((F) => ({ ...F, [oe]: ye }));
  }, []), ne = [fe.showSource && ue.source, fe.showTranslated && ue.translated].filter((oe) => !!oe);
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: k,
        className: Hs,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(Vr).length,
        "data-reader-metadata-ready": Y ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${zs} reader-mode-${fe.mode}`,
              "data-reader-mode": fe.compareMode ? l : n ? "markdown-split" : r ? "assistant-split" : l,
              children: [
                g ? /* @__PURE__ */ h(
                  ki,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: T,
                    userZoom: m,
                    visible: fe.showSource,
                    scrollRoot: y,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: fe.compareMode ? v : void 0,
                    onMetrics: N,
                    emptyLabel: E ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: D,
                    onOutline: M ? void 0 : O,
                    onDocument: M ? void 0 : z,
                    onMissingPart: q,
                    activeRegion: H,
                    regions: (M == null ? void 0 : M.regions) ?? U,
                    readerMetadata: Y,
                    hoveredRegionId: ge,
                    onHoverRegion: pe,
                    liveTranslation: p ? i : void 0,
                    showLiveTranslation: p,
                    liveTranslationPendingLabel: p ? Nb(i) : "",
                    paneAction: p && fe.showTranslated ? /* @__PURE__ */ L(Re, { children: [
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
                  M ? `compare:${M.url}` : "source"
                ) : null,
                S ? /* @__PURE__ */ h(
                  ki,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: x,
                    userZoom: m,
                    visible: fe.showTranslated,
                    scrollRoot: y,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: fe.compareMode ? v : void 0,
                    onMetrics: N,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: D,
                    onOutline: I ? void 0 : O,
                    onDocument: I ? void 0 : z,
                    onMissingPart: q,
                    activeRegion: H,
                    regions: U,
                    readerMetadata: Y,
                    hoveredRegionId: ge,
                    onHoverRegion: pe,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  I ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Tb, { shellEl: y }),
          M ? /* @__PURE__ */ h(Rb, { shellEl: y, left: M.left, right: M.right }) : null
        ]
      }
    ),
    ne.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ne.every((oe) => oe.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Q, { variant: "ghost", size: "sm", onClick: () => ne.forEach((oe) => oe.retry()), children: "重试" })
    ] }) : null
  ] });
}
const _b = 72, dr = 1500, $b = 2e3, Lb = 1200;
function Cb(e, t) {
  return e - t < _b;
}
function Ob(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Db(e, t) {
  const [n, r] = _(!0), o = A(null), s = A(!1), a = A(!1), i = $(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = $((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  C(() => {
    var g;
    const u = (g = e.current) == null ? void 0 : g.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (S) => {
      S.pointerType !== "touch" && (Cb(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(dr)));
    }, k = () => {
      s.current && (s.current = !1, c(dr));
    }, y = (S) => {
      a.current = S.target instanceof Element && Ob(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var P;
      const E = S.relatedTarget;
      if (E instanceof Node && ((P = e.current) != null && P.contains(E))) return;
      const M = a.current;
      a.current = !1, M && !s.current && c(dr);
    }, b = () => {
      s.current || (r(!0), c(dr));
    }, w = () => {
      a.current = !1;
    }, v = e.current;
    return c($b), v == null || v.addEventListener("focusin", y), v == null || v.addEventListener("focusout", m), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", k), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", y), v == null || v.removeEventListener("focusout", m), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", k), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return C(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Lb)));
  }, [t, c]), n;
}
const Bb = [
  { id: "source", label: "原文", Icon: cl },
  { id: "compare", label: "对照", Icon: ll },
  { id: "translated", label: "译文", Icon: ul }
];
function Fb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function zb(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Hb({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = Bb.map(({ id: c, label: l, Icon: u }) => {
    const d = zb({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: Kf,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Ub({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Fb(e.state);
    return /* @__PURE__ */ L("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Xf, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ L(
        Q,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Vf, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    Q,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Yf, { ...xe, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function jb(e) {
  const t = Qe(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = A(null), i = Db(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Hb({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: p, pick: k }) => /* @__PURE__ */ L(Xr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${d ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": d,
              "aria-label": l,
              title: p,
              disabled: f,
              onClick: k,
              children: /* @__PURE__ */ h(u, { ...xe, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(Ub, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Wb({ children: e }) {
  const [t, n] = _(!1), r = A(null), o = () => n(!1);
  return C(() => {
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
  }, [t]), /* @__PURE__ */ L("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(dl, { ...xe, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Bt({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(Q, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(Q, { className: r, ...o, children: n });
}
const vu = [];
function qb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = vu;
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
function Ri(e, t) {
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
function Kb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Xb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Vb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Yb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Gb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Jb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Zb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const so = Kt(null), ku = Kt(null);
function Qb({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(so.Provider, { value: r, children: n });
}
function qe() {
  const e = Tt(so);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const ew = () => () => {
}, Pi = () => vu;
function tw(e) {
  return Xt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function sr() {
  var t;
  const e = (t = Tt(so)) == null ? void 0 : t.store;
  return Xt((e == null ? void 0 : e.subscribe) ?? ew, (e == null ? void 0 : e.getSnapshot) ?? Pi, (e == null ? void 0 : e.getSnapshot) ?? Pi);
}
function it(e) {
  var s;
  const t = (s = Tt(so)) == null ? void 0 : s.store, n = Tt(ku);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  C(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), C(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class nw extends Tf {
  constructor() {
    super(...arguments);
    ht(this, "state", { failed: !1 });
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
const rw = hn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Re, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(nw, { id: n, children: /* @__PURE__ */ h(ow, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function ow({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(ku.Provider, { value: r, children: n });
}
let fr = null;
function sw() {
  return fr || (fr = import("marked").catch((e) => {
    throw fr = null, e;
  })), fr;
}
function aw(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function iw(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, aw(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Su(e, t, { inline: n = !1 } = {}) {
  C(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await sw(), { text: a, slots: i } = kl(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Sl(c, i) : c;
        o && iw(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const $t = "draft";
function hr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function ta(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function cw({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [s, a] = _(null), [i, c] = _(null), [l, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [p, k] = _(0), y = $(() => k((T) => T + 1), []), m = A(t);
  m.current = t;
  const b = A(r);
  b.current = r, C(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let T = !0;
    return e.list(t).then(
      (x) => {
        T && (o(hr(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!T) return;
        const N = x instanceof Error ? x.message : String(x);
        u(N), f({ status: "failed", message: N });
      }
    ), () => {
      T = !1;
    };
  }, [e, t, n, p]);
  const w = (T) => {
    throw u(T instanceof Error ? T.message : String(T)), T;
  }, v = $(async (T, x, N, D = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const O = await e.create({ documentId: t, anchor: T, body: x, ...N ? { source: N } : {}, ...D ? { important: D } : {} }).catch(w);
    return m.current === t && o((z) => hr([...z.filter((H) => H.id !== O.id), O])), O;
  }, [e, t]), g = $(async (T, x) => {
    if (!e) return null;
    u("");
    const N = await e.update(t, T, { body: x }).catch(w);
    return m.current === t && o((D) => hr(D.map((O) => O.id === N.id ? N : O))), N;
  }, [e, t]), S = $(async (T, x) => {
    if (e) {
      if (T === $t) {
        if (!i) return;
        const N = await v(i, x);
        c(null), a({ id: N.id, editing: !1 });
        return;
      }
      await g(T, x), a({ id: T, editing: !1 });
    }
  }, [e, i, v, g]), E = $(async (T) => {
    if (T === $t) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, T).catch(w), o((x) => x.filter((N) => N.id !== T)), a((x) => (x == null ? void 0 : x.id) === T ? null : x));
  }, [e, t]), M = $(async (T, x) => {
    const N = b.current.find((O) => O.id === T);
    if (!e || !N) return;
    const D = (O) => o((z) => hr(z.map((H) => H.id === T ? { ...H, anchor: O } : H)));
    u(""), D(x);
    try {
      await e.update(t, T, { anchor: x });
    } catch (O) {
      if (m.current !== t) return;
      D(N.anchor), u(`便签没挪成：${O instanceof Error ? O.message : String(O)}`);
    }
  }, [e, t]), P = $(async (T, x) => {
    if (!e) return;
    const N = (D) => o((O) => O.map((z) => z.id === T ? { ...z, important: D } : z));
    N(x);
    try {
      await e.update(t, T, { important: x });
    } catch (D) {
      throw N(!x), D;
    }
  }, [e, t]), I = $((T) => {
    c(T), a({ id: $t, editing: !0 });
  }, []), R = $(() => {
    a(null), c(null);
  }, []);
  return W(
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
      create: v,
      save: S,
      updateBody: g,
      move: M,
      setImportant: P,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: I,
      close: R
    }),
    [e, r, s, i, l, d, y, v, S, g, M, P, E, I, R]
  );
}
const lw = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function uw(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(lw, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function na({ body: e, onCite: t }) {
  const n = A(null);
  return Su(n, W(() => uw(e), [e])), /* @__PURE__ */ h(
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
function as({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? $t, [c, l] = _((e == null ? void 0 : e.body) ?? ""), [u, d] = _(!1);
  C(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (p) => {
    d(!0);
    try {
      await p();
    } catch {
    } finally {
      d(!1);
    }
  };
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${ta(e.body)}` : "记一笔",
      onPointerDown: (p) => p.stopPropagation(),
      onKeyDown: (p) => {
        p.key === "Escape" && (p.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(fl, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(xt, { ...Ae, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (p) => {
          p.preventDefault(), c.trim() && f(() => r.save(i, c.trim()));
        }, children: [
          /* @__PURE__ */ h(
            tr,
            {
              autoFocus: !0,
              rows: 5,
              value: c,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (p) => l(p.target.value),
              onKeyDown: (p) => {
                p.key === "Enter" && (p.metaKey || p.ctrlKey) && (p.preventDefault(), c.trim() && f(() => r.save(i, c.trim())));
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Q, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Q, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Re, { children: [
          /* @__PURE__ */ h(na, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Ls, { ...Ae, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(Qn, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Un, { ...Ae, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Yr, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Gf, { ...Ae, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
const dw = 4e3, Tu = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function sn(e, t = dw) {
  const n = `${e || ""}`.trim();
  return n.length > t ? `${n.slice(0, t)}…` : n;
}
function Fr(e, t) {
  const n = e.sentences;
  if (!n) return `这一块的${t}：`;
  const r = n.from === n.to ? `第 ${n.from} 句` : `第 ${n.from}–${n.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${n.count} 句，只带了这几句）：` : "这几句的译文：";
}
function Eu(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function fw(e, t, n = "") {
  const r = [], o = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${n ? `《${n}》` : "一本书"}，${o}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", sn(e.selection)), e.sourceText && r.push("", Fr(e, "原文"), sn(e.sourceText)), e.translatedText && r.push("", Fr(e, "译文"), sn(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${Eu(e)}，第 ${e.page} 页）`), r.push(Tu), r.join(`
`);
}
function eI(e, t, n, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${n}，第 ${e} 页）`,
      Tu
    ].join(`
`)
  };
}
function hw(e) {
  return e.map((t, n) => {
    const r = [`另外一处（${n + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", sn(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(Fr(t, "原文"), sn(t.sourceText)), t.translatedText && r.push(Fr(t, "译文"), sn(t.translatedText))), t.itemId && r.push(`（${Eu(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function tI(e, t, n = "", r, o = [], s) {
  const a = e.sentences, i = a ? `第 ${a.from === a.to ? a.from : `${a.from}–${a.to}`} 句` : "", c = [`第 ${e.page} 页`, e.section, i].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [c, ...o.map((l) => l.page === e.page ? "同页另一段" : `第 ${l.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: fw(e, t, n),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...o.length ? { extra: hw(o) } : {},
    ...s ? { key: s } : {}
  };
}
function nI(e, t, n) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (o, s) => e.openSession({ ...o, jobId: t, ...n ? { conversationId: n.id } : {} }, s),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...n && r ? { conversationPreamble: () => r.contextText(n.id, n.documentId) } : {}
  };
}
function Mu(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function mw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const xu = 34, zr = 222, Ru = 372, Pu = 60, pw = 10, Ln = { from: 44, least: 96, most: 150 }, is = Ln.from + Ln.least, gw = 600, Hr = (e) => e === "wide" || e === "split";
function yw(e, t) {
  const n = Math.floor(e) - Ln.from, r = t ? e - Pu >= zr ? Math.min(Ru, Math.max(zr, Math.floor(e) - is)) : xu : 0;
  return n - r >= Ln.least ? Math.min(Ln.most, n - r) : 0;
}
function Pr(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - is >= zr ? is : Pu, o = Math.min(Ru, Math.floor(e) - r);
  return o >= zr ? { room: "wide", side: t, width: o } : Math.floor(e) - pw >= xu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function ra(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${dt}`);
  if (!e || !n) return Pr(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= gw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? Pr(o.left - s.left, "left") : Pr(s.right - o.right, "right", t);
}
function Ii(e, t = null) {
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
function bw(e, { at: t, gap: n, open: r }) {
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
function ww(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function vw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const kw = 16;
function Sw({ shellEl: e, comparing: t, pinned: n, fits: r }, { page: o, pane: s }) {
  var c;
  if (!e || (c = e.closest(".reader-stage")) != null && c.querySelector(":scope > .reader-book")) return !1;
  const a = e.querySelector(Et(o, t && n ? "translated" : s)) ?? (t ? null : e.querySelector(Et(o)));
  if (!a) return !1;
  if (Hr(ra(a).room)) return !0;
  const i = a.closest(`.${dt}`);
  return t || !r || !i || a.closest("[data-reader-spread]") ? !1 : i.clientWidth - a.getBoundingClientRect().width >= Ll + kw;
}
const Cn = "ask:live", Tw = 3 * 6e4, Ew = 1200, mr = (e) => `margin:${e}`, Ni = { running: !1, failed: !1, question: "", draft: "" };
function Mw({ ask: e, view: t, open: n, setOpen: r, resetKey: o, activePanel: s }) {
  const [a, i] = _(null), [c, l] = _(!1), [u, d] = _(Ni), [f, p] = _(null), k = A(0), y = A(/* @__PURE__ */ new Map()), m = A({ ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f });
  m.current = { ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f };
  const b = $((U, Y, ee = []) => {
    var _e;
    const { ask: G, view: ae, docked: de } = m.current;
    if (de || ((_e = G.view.conversation) == null ? void 0 : _e.kind) === "side" || !Sw(ae, U)) return null;
    const ge = ++k.current, pe = Y[0] ? { x: Y[0].x, y: Y[0].y } : U.point, fe = (re) => {
      const ue = { ...re, point: pe };
      return y.current.set(mr(ge), ue), ue;
    };
    return i({ serial: ge, anchor: fe(U), rects: Y, before: ee, stored: ee.flatMap(({ messageId: re }) => re ?? []), asked: !1, unsaved: !1 }), G.setPending(null), r(Cn), G.openMain(), (re) => i((ue) => (ue == null ? void 0 : ue.serial) === ge ? { ...ue, anchor: fe(re) } : ue);
  }, [r]), w = $(async () => {
    l(!0), await m.current.ask.openMain();
  }, []), v = $(() => {
    const { ask: U, live: Y } = m.current;
    Y && U.setPending(Y.anchor), i((ee) => ee != null && ee.unsaved ? ee : null), r(null), l(!0);
  }, [r]), g = $(() => {
    l(!1), m.current.ask.setPending(null), m.current.progress.running || m.current.ask.close();
  }, []), S = $(() => r(null), [r]), E = A(s);
  C(() => {
    const U = s !== null && E.current === null;
    E.current = s, U && m.current.docked && g();
  }, [s, g]), C(() => {
    i(null), y.current.clear();
  }, [o]);
  const M = n === Cn;
  C(() => {
    if (!(a != null && a.serial)) return;
    const U = setTimeout(() => {
      m.current.open === Cn && !m.current.host && !m.current.docked && v();
    }, Ew);
    return () => clearTimeout(U);
  }, [a == null ? void 0 : a.serial, v]);
  const { running: P, failed: I, draft: R } = u, T = a !== null && (a.asked ? !a.unsaved || I : !R);
  C(() => {
    T && !M && !P && i(null);
  }, [T, M, P]);
  const x = e.visible && !c && !a && !P, { close: N } = e;
  C(() => {
    if (!x) return;
    const U = setTimeout(N, Tw);
    return () => clearTimeout(U);
  }, [x, N]), C(() => {
    e.visible || d(Ni);
  }, [e.visible]);
  const D = a ? mr(a.serial) : null, O = $((U) => {
    i((Y) => Y && U.key === mr(Y.serial) ? { ...Y, asked: !0, unsaved: !0 } : Y);
  }, []), z = $((U, Y) => {
    var G, ae;
    const ee = (G = Y == null ? void 0 : Y.context) == null ? void 0 : G.key;
    return ee ? (i((de) => de && mr(de.serial) === ee ? { ...de, unsaved: !1, stored: [...de.stored, ...U.filter(({ role: ge }) => ge === "user").map(({ message_id: ge }) => ge)] } : de), ((ae = y.current.get(ee)) == null ? void 0 : ae.point) ?? null) : null;
  }, []), H = W(
    () => c ? null : { host: f, serial: k.current, onExpand: v },
    [c, f, v, a == null ? void 0 : a.serial]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live: a,
    mark: D,
    margin: H,
    progress: u,
    setProgress: d,
    setHost: p,
    docked: c,
    opened: M && !c,
    start: b,
    openDock: w,
    expand: v,
    closeDock: g,
    collapse: S,
    onAsked: O,
    onStored: z
  };
}
async function xw(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const Iu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim();
function Rw(e) {
  var o;
  const t = [], n = /* @__PURE__ */ new Map(), r = [...e].sort((s, a) => {
    var i, c;
    return (((i = s.stored) == null ? void 0 : i.seq) ?? 0) - (((c = a.stored) == null ? void 0 : c.seq) ?? 0);
  });
  for (const s of r) {
    const a = (o = s.stored) == null ? void 0 : o.conversationId, i = a ? n.get(a) : void 0, c = i == null ? void 0 : i[0].anchor;
    if (i && c && (c.itemId || c.selection) && Mu(c, s.anchor)) {
      i.push(s);
      continue;
    }
    const l = [s];
    t.push(l), a && n.set(a, l);
  }
  return t;
}
const Ir = /* @__PURE__ */ new Map(), Nu = (e, t) => `${e}:${t.messageId ?? t.threadId ?? t.key}`;
function Pw(e, t, n) {
  n && Ir.set(Nu(e, { messageId: t, key: 0 }), n);
}
function Au({ mark: e, port: t, documentId: n, onCite: r }) {
  const o = Nu(n, e), [s, a] = _(() => Ir.get(o) ?? null), [i, c] = _("");
  return C(() => {
    if (Ir.has(o)) return;
    let l = !0;
    return xw(t, n, e).then(
      (u) => {
        u && Ir.set(o, u), l && a(u);
      },
      (u) => {
        l && c(u instanceof Error ? u.message : String(u));
      }
    ), () => {
      l = !1;
    };
  }, [o]), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Iu(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(na, { body: s, onCite: r ?? void 0 }) }) : null,
    i || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: i ? `回答没读出来：${i}` : "这一问没有留下回答" }) : null
  ] });
}
function Iw({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onFollow: i, onCite: c }) {
  return Rw(e).map((l) => {
    var g;
    const [u] = l, { page: d, pane: f, itemId: p, point: k, selection: y } = u.anchor, m = `ask:${u.messageId ?? u.threadId ?? u.key}`, b = Iu(u), w = y.trim(), v = () => {
      s(null), a(l[l.length - 1]);
    };
    return {
      key: m,
      kind: "ask",
      page: d,
      pane: f,
      y: ((g = k ?? t(p, f, d)) == null ? void 0 : g.y) ?? 0,
      title: b,
      ...l.length > 1 ? { meta: `问了 ${l.length} 句` } : {},
      label: `问过：${b.slice(0, 80)}`,
      open: o === m,
      toggle: (S) => s(S ? m : null),
      body: () => /* @__PURE__ */ L(Re, { children: [
        w ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: w }) : null,
        l.map((S) => /* @__PURE__ */ h(Au, { mark: S, port: n, documentId: r, onCite: c }, S.key)),
        /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
          u.threadId ? null : /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => i(l), children: "接着问" }),
          /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "在右边那一栏看整段对话，滚到这一问", onClick: v, children: "展开到右边" })
        ] })
      ] }),
      away: v
    };
  });
}
function Nw({ place: e, setOpen: t, port: n, documentId: r, onCite: o }) {
  const { live: s, progress: a, opened: i, expand: c, setHost: l, docked: u } = e;
  if (!s) return [];
  const { page: d, pane: f, point: p } = s.anchor, k = s.rects[s.rects.length - 1], y = (s.asked ? a.question : a.draft) || "在这里提问";
  return [{
    key: Cn,
    kind: "ask",
    page: d,
    pane: f,
    y: (p == null ? void 0 : p.y) ?? 0,
    ...k ? { foot: { x: k.x, y: k.y + k.h } } : {},
    title: y,
    ...a.running && s.asked ? { meta: "在答" } : s.asked ? {} : { meta: "没发" },
    label: `正在问：${y.slice(0, 80)}`,
    fresh: !s.asked,
    open: i,
    // 右边那一栏开着时就在那里，点了不动。
    toggle: (m) => {
      u || t(m ? Cn : null);
    },
    body: () => /* @__PURE__ */ L(Re, { children: [
      s.before.map((m) => /* @__PURE__ */ h(Au, { mark: m, port: n, documentId: r, onCite: o }, m.key)),
      /* @__PURE__ */ h("div", { className: "reader-margin-live", ref: l })
    ] }),
    away: c
  }];
}
function Aw({ live: e, page: t, pane: n, width: r, height: o }) {
  if (e.anchor.page !== t || e.anchor.pane !== n || !e.rects.length) return null;
  const { selection: s, itemId: a } = e.anchor, i = !s && a ? "" : void 0;
  return /* @__PURE__ */ h("div", { className: "reader-ask-spot", "aria-hidden": !0, children: e.rects.map((c, l) => /* @__PURE__ */ h("span", { "data-block": i, style: { left: c.x * r, top: c.y * o, width: c.w * r, height: c.h * o } }, l)) });
}
const _w = "retainpdf:reader:favorites:v1:", $w = 500, oa = 2e3;
function sa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function _u(e) {
  const t = `${e || ""}`.trim();
  return t ? `${_w}${t}` : "";
}
function Lw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, oa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function On(e, t = sa()) {
  const n = _u(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Lw(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const cs = /* @__PURE__ */ new Set();
function Cw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return cs.add(n), () => {
    cs.delete(n);
  };
}
function $u(e, t, n) {
  const r = _u(e), o = t.slice(0, $w);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...cs]) s(e);
  return o;
}
function Ow(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, oa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Dw(e, t, { storage: n = sa(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Fw } = {}) {
  const s = On(e, n), a = `${t.text || ""}`.trim().slice(0, oa), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Ow(s, a, i) ? s : $u(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Bw(e, t, n = sa()) {
  return $u(e, On(e, n).filter((r) => r.id !== t), n);
}
function Fw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function zw(e) {
  const [t, n] = _(() => On(e));
  C(() => (n(On(e)), Cw(e, () => n(On(e)))), [e]);
  const r = $(
    (s) => n(Dw(e, s)),
    [e]
  ), o = $((s) => n(Bw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const xn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Hw(e, t) {
  const [n, r] = _([]), [o, s] = _(""), [a, i] = _({ status: "loading", message: "" }), [c, l] = _(0), u = $(() => l((y) => y + 1), []), d = A(0);
  C(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (m) => {
        y || (r(m), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (m) => {
        if (y) return;
        const b = (m == null ? void 0 : m.status) === 404;
        i(b ? { status: "ready", message: "" } : { status: "failed", message: xn(m) }), b || s(`高亮没读出来：${xn(m)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, c]), C(() => {
    if (!o) return;
    const y = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = $(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...y, important: y.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((b) => [...b, m]);
    try {
      const b = await e.create(t, y);
      return r((w) => w.map((v) => v.id === m.id ? b : v)), b;
    } catch (b) {
      return r((w) => w.filter((v) => v.id !== m.id)), s(xn(b)), null;
    }
  }, [e, t]), p = $(async (y, m) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    const b = (w) => r((v) => v.map((g) => g.id === y ? { ...g, important: w } : g));
    b(m);
    try {
      return await e.update(t, y, { important: m }), !0;
    } catch (w) {
      return b(!m), s(xn(w)), !1;
    }
  }, [e, t]), k = $(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let m;
    r((b) => (m = b.find((w) => w.id === y), b.filter((w) => w.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (b) {
      return (b == null ? void 0 : b.missing) === "highlight" ? !0 : (m && r((w) => [...w, m]), s(xn(b)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, setImportant: p, remove: k, error: o, load: a, reload: u }), [n, f, p, k, o, a, u]);
}
const Dn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Lu(e, t) {
  const n = Dn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Dn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Cu(e) {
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
function Uw({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Lu(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Dn(i.text),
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
      quote: Dn(i.anchor.selectedText),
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
      quote: Dn(i.text),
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
function jw(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Ww(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function qw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function rI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Ww(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(qw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const oI = "page", Kw = "retainpdf:reader:annotation-draft:v1:", Ai = /* @__PURE__ */ new Map();
function Xw(e) {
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
function Vw(e) {
  const t = Ai.get(e);
  if (t) return t;
  const n = `${Kw}${e}:`, r = e ? Xw(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ai.set(e, o), o;
}
const Mo = (e, t) => e.trim() === t.trim();
function Yw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = _({}), [u, d] = _({}), f = Vw(e), p = A({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const k = A(/* @__PURE__ */ new Map()), y = A(/* @__PURE__ */ new Map()), m = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), w = $((E) => {
    const { key: M } = E, P = () => y.current.has(M) ? y.current.get(M) : (p.current.annotations.find((x) => x.key === M) ?? E).note, I = async () => {
      const x = f.get(M);
      if (!x || b.current.has(M)) return;
      const N = P(), D = (N == null ? void 0 : N.body) ?? "";
      let O = x.text.trim(), z = !1;
      if (!(Mo(O, x.base) && !m.current.has(M)) && !Mo(O, D)) {
        if (D.trim() && !Mo(D, x.base) && D.trim() !== m.current.get(M) && (O = O ? `${D.trim()}

${O}` : D.trim(), z = !0), N)
          O ? y.current.set(M, await a(N.id, O)) : E.highlight && (await i(N), y.current.set(M, null));
        else if (O && E.highlight) {
          const { status: Y } = p.current.notesLoad;
          if (p.current.documentId === e && Y !== "ready") throw new Error(Y === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(M, await s(Cu(E.highlight), O));
        }
        m.current.set(M, O);
      }
      const U = f.get(M);
      U && U.text !== x.text ? f.set(M, { text: z ? `${O}

${U.text}` : U.text, base: O }) : f.set(M, null), z && d((Y) => ({ ...Y, [M]: (Y[M] ?? 0) + 1 }));
    }, R = (k.current.get(M) ?? Promise.resolve()).catch(() => {
    }).then(I).then(
      () => l((x) => {
        if (!(M in x)) return x;
        const { [M]: N, ...D } = x;
        return D;
      }),
      (x) => {
        throw l((N) => ({ ...N, [M]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    k.current.set(M, R);
    const T = () => {
      k.current.get(M) === R && (k.current.delete(M), y.current.delete(M));
    };
    return R.then(T, T), R;
  }, [e, f, s, a, i]), v = $(async (E) => {
    b.current.add(E.key);
    const M = k.current.get(E.key);
    if (!M) return E.note;
    let P = E.note;
    return await M.catch(() => {
    }).then(() => {
      y.current.has(E.key) && (P = y.current.get(E.key));
    }), P;
  }, []), g = $((E, M) => {
    if (!M) {
      b.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: P, ...I }) => I);
  }, [f]), S = t && o && r.status === "ready";
  return C(() => {
    if (S)
      for (const E of f.keys()) {
        const M = p.current.annotations.find((P) => P.key === E);
        M && w(M).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: w, close: v, closed: g }), [f, c, u, w, v, g]);
}
const Gw = 6e3;
function Jw(e) {
  const [t, n] = _(null), r = A(0), o = A(e);
  o.current = e, C(() => n(null), [e]), C(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Gw);
    return () => clearTimeout(i);
  }, [t]);
  const s = $((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), a = $(() => {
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
const qn = "annotations", Ou = Kt(null);
function Vt() {
  const e = Tt(Ou);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Zw() {
  var e;
  try {
    const t = Ze();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Qw({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = qe(), a = W(Zw, []), i = Hw(a.highlights, t), c = cw({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = zw(n), f = W(
    () => Uw({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), p = A(0), k = A({}), [y, m] = _(null), [b, w] = _(null), [v, g] = _(null), { removed: S, offerUndo: E, undo: M } = Jw(n), [P, I] = _(""), [R, T] = _(null), [x, N] = _(!1), D = W(() => ({ host: R, setHost: T, taken: x, setTaken: N }), [R, x]);
  C(() => {
    m(null), w(null), g(null), I("");
  }, [n]), C(() => {
    if (!P) return;
    const Z = setTimeout(() => I(""), 4e3);
    return () => clearTimeout(Z);
  }, [P]);
  const O = $((Z, ie) => {
    p.current += 1, m({ key: Z, from: ie, serial: p.current });
  }, []), { close: z, open: H } = c, U = $((Z) => {
    g(Z), Z && (z(), w(null));
  }, [z]);
  C(() => {
    (H || b) && g(null);
  }, [H, b]);
  const Y = W(() => ({ open: v, setOpen: U }), [v, U]), ee = $((Z) => {
    var Se;
    const ie = `highlight:${Z.id}`;
    z(), w(ie);
    const he = (Se = s == null ? void 0 : s.closest(".reader-stage")) != null && Se.querySelector(":scope > .reader-book") ? null : s;
    o !== qn && he && Hr(ra(he.querySelector(Et(Z.page, Z.pane))).room) || (O(ie, "page"), r(qn));
  }, [r, O, o, s, z]), G = !!(a.notes && t), { create: ae, updateBody: de, setImportant: ge, remove: pe } = c, fe = $(async (Z) => {
    await pe(Z.id);
    const ie = i.highlights.some((he) => Lu(Z, he)) ? "批注" : "笔记";
    E(ie, async () => {
      await ae(Z.anchor, Z.body, Z.source, Z.important);
    });
  }, [i.highlights, pe, ae, E]), _e = Yw({
    documentId: t,
    canWrite: G,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: ae,
    updateBody: de,
    removeNote: fe
  }), { add: re, setImportant: ue, remove: ke } = i, q = $(async ({ highlight: Z, note: ie }, he) => {
    Z && Z.important !== he && !await ue(Z.id, he) || !ie || ie.important === he || Z && he || await ge(ie.id, he).catch((Se) => I(`没标成：${Se instanceof Error ? Se.message : String(Se)}`));
  }, [ue, ge]), { drafts: ne, close: oe, closed: ye } = _e, F = $(async (Z) => {
    var Ce;
    const { key: ie, highlight: he, favorite: Se } = Z;
    if (Se) {
      d(Se.id), E("收藏", async () => u(Se));
      return;
    }
    let Pe = !1;
    try {
      const V = await oe(Z);
      if (!he) {
        V && await fe(V), Pe = !0;
        return;
      }
      const ce = ((Ce = ne.get(ie)) == null ? void 0 : Ce.text.trim()) || (V == null ? void 0 : V.body) || "";
      V && await pe(V.id);
      const be = (V == null ? void 0 : V.anchor) ?? Cu(he);
      Pe = await ke(he.id);
      let Ie = !Pe;
      if (!Pe && !V) return;
      E(Pe ? "高亮" : "批注", async () => {
        const { id: Te, createdAt: Be, ...$e } = he;
        if (!Ie && !await re($e)) throw new Error("高亮没存成");
        Ie = !0, ce && await ae(be, ce, V == null ? void 0 : V.source, V == null ? void 0 : V.important);
      });
    } catch (V) {
      throw I(`没删成：${V instanceof Error ? V.message : String(V)}`), V;
    } finally {
      ye(ie, Pe);
    }
  }, [d, u, fe, ke, pe, re, ae, E, ne, oe, ye]), B = $(async (Z) => {
    const ie = f.find(({ note: he }) => (he == null ? void 0 : he.id) === Z);
    ie != null && ie.note ? ie.highlight ? await fe(ie.note) : await F(ie) : await pe(Z);
  }, [f, pe, fe, F]), X = W(() => ({ ...c, remove: B }), [c, B]), le = !!(a.highlights && t), K = W(
    () => ({ canHighlight: le, canWrite: G, highlights: i, notes: X, annotations: f, focus: y, point: O, editing: b, setEditing: w, annotate: ee, saver: _e, setImportant: q, remove: F, removed: S, undo: M, offerUndo: E, top: D, margin: Y, problem: P, bridge: k }),
    [le, G, i, X, f, y, O, b, ee, _e, q, F, S, M, E, D, Y, P]
  );
  return /* @__PURE__ */ h(Ou.Provider, { value: K, children: e });
}
const ev = hn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Qw, { children: /* @__PURE__ */ h(rw, { extensions: t }) });
});
function Du([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function tv(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Bu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Du(o, t));
}
function nv(e, t, n = 0.06) {
  var k, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (k = e.sentenceBoxes) != null && k.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - p };
}
function rv(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const ov = 4200, sv = 314, av = 1.1;
function iv(e) {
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
function cv({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  C(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? nv(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(sv, Math.round(s.width * r.width * av));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(or, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Bu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: rv(i, s) }, c))
  ] });
}
function lv({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return C(() => {
    var l;
    if (!a) return;
    const i = (l = s.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ h("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function uv({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var g, S;
    const v = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((g = nt(v, r, "source")) == null ? void 0 : g.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === w.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (w, v) => {
    const g = w.itemId ? n.find((M) => M.itemId === w.itemId) : null, S = nt(g, r, "translated"), E = S && S.box.page === v ? tt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const k = $(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !s) return v;
    const g = w.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  C(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), ov);
    return () => clearTimeout(w);
  }, [c]), C(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = $((w) => {
    const v = tv(w, a);
    if (!v) return;
    const { pane: g, page: S } = v;
    o(S, g, "出处");
    const E = Date.now();
    if (g === "translated") {
      const M = p.current(w, S);
      M ? l({ pane: g, page: S, boxes: M, serial: E }) : k(w).then((P) => l({ pane: g, page: S, boxes: P && w.blockBox ? [Du(w.blockBox, P)] : [], serial: E }));
      return;
    }
    k(w).then((M) => l({ pane: g, page: S, boxes: Bu(w, M), serial: E }));
  }, [o, k, a]), m = $(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && y(v);
  }, [u, t, y]);
  return { citations: W(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const g of v) i.current.set(g.ref, g);
      return v.map(iv);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && y(v);
    },
    preview: s ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ h(cv, { pdf: s, citation: v, sizeOf: k }) : null;
    } : void 0
  } : void 0, [u, t, y, s, k]), flash: c, openRef: u && t ? m : null };
}
const dv = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, _i = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function fv(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(dv, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => hv(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function hv(e) {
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
    t += _i.test(o) || _i.test(s) ? r : ` ${r}`;
  }
  return t;
}
const mv = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function $i(e) {
  return mv.test(e);
}
function pv(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function gv(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && ($i(c.text) || pv(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) $i(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function yv(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Li(a) : null;
    i && bv(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Li(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function Li(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function bv(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const ls = ".textLayer, .reader-layout-page, .reader-html-page", pr = ".reader-layout-page", Ci = "svg.reader-layout-math";
function us(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function wv(e) {
  var t, n;
  return ((t = us(e.startContainer)) == null ? void 0 : t.closest(ls)) ?? ((n = us(e.endContainer)) == null ? void 0 : n.closest(ls)) ?? null;
}
const vv = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, kv = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Sv(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ci}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, p;
    if (l.matches(Ci))
      u = `$${l.getAttribute("data-tex") || ""}$`, p = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", m = l.firstChild;
      let b = 0, w = y.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = y.slice(b, w), p = l.getAttribute("y");
      let v = 0;
      try {
        v = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const k = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && k !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && vv.test(n) && kv.test(u) && (n += " ");
    }
    n += u, r = p, o = k, s = f;
  }
  return n;
}
function Tv(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = us(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(pr)) ?? (n != null && n.querySelector(pr) ? n : null);
  if (r) {
    const o = r.matches(pr) ? [r] : [...r.querySelectorAll(pr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Sv(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Fu(e) {
  return fv(Tv(e));
}
const Ev = 4e3;
function Mv(e, t, n) {
  if (e.length) {
    const o = Ag(e, n), s = o ? Gs(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Oi(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${De}]`)) ?? null;
  return r ? { text: Fu(e).slice(0, Ev), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function ao(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = nt(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = tt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function xv({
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
  const c = Number(e.getAttribute(De)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Oe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((k) => k.itemId === r) ?? null : null) ?? (d ? ao(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: Mv(a, s, (p == null ? void 0 : p.source.page) ?? c),
    point: d
  };
}
const Rv = 50, ds = 1, Pv = 200;
function Iv(e, t) {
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
function Di(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Bi(e, t, n) {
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
const Nv = 8;
function Fi(e, t) {
  const n = Di(e), r = Di(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Bi(n.chars, r, !1), a = Bi(n.chars, r, !0), i = Math.min(Nv, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function zi(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Av(e, t, n, r, o, s = 0) {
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
    for (const [d, f, p, k] of u.boxes) {
      const y = i < f ? f - i : i > k ? i - k : 0, m = a < d ? d - a : a > p ? a - p : 0, b = y * 4 + m;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function _v(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - ds), s = Math.min(r, n[1] + ds);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function $v(e, t, n) {
  if (e.selection) {
    const a = Fi(e.sourceText, e.selection);
    if (a) return zi(t, a, "source");
    const i = t.every((c) => c.translated) ? Fi(e.translatedText, e.selection) : null;
    return i ? zi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Av(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Lv = 1200;
function Hi(e, t, n = Lv) {
  return Promise.race([Cv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Cv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Pv) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Vr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + ds || i > Rv || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (k, y) => `${e.itemId}#${y + 1}`), l = Iv(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((k) => ({ ...k, translated: null })), d = nt(s, o, e.pane), f = d ? tt(d, 1, 1) : null, p = $v(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? _v(e, u, p) : e;
  } catch {
    return e;
  }
}
async function aa(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return By(s, t, r);
  const a = o ?? document.querySelector(`[${Oe}="${n}"] [${De}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Fy(a, r);
}
function Ov(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${De}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(De)) || 0, i = (o.closest(`[${Oe}]`) ?? o).getAttribute(Oe) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function zu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = _(null), s = A(null), a = A(null);
  C(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = a.current;
    d && (d.style.pointerEvents = "none");
    try {
      return Ov(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ L(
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
        const f = Dy(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ L("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
function Dv({ pdfDocuments: e, loadTranslatedPdf: t, currentPage: n, visibleMode: r, pending: o, anchorAt: s, openAsk: a, openDock: i }) {
  const c = A(e);
  c.current = e;
  const l = A(t);
  l.current = t;
  const u = $(async ({ page: P, pane: I, region: R, canvas: T }) => {
    const x = await aa({ ...c.current, loadTranslated: () => {
      var N;
      return ((N = l.current) == null ? void 0 : N.call(l)) ?? Promise.resolve(null);
    } }, { page: P, pane: I, region: R, canvas: T });
    return new File([x], zy(P, R), { type: "image/png" });
  }, []), [d, f] = _(null), p = A(o);
  p.current = o;
  const k = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Jf, { ...Ae, "aria-hidden": !0 }),
    run: () => {
      const P = p.current, I = (P == null ? void 0 : P.pane) || (r === "translated" ? "translated" : "source");
      return u({ page: (P == null ? void 0 : P.page) || n() || 1, pane: I, region: oo });
    }
  }], [u, n, r]), [y, m] = _(!1), [b, w] = _(""), v = $(async (P) => {
    m(!1), w("");
    try {
      const I = await u(P), R = s(P.point.target, P.point.x, P.point.y, "");
      f((O) => ({ id: ((O == null ? void 0 : O.id) || 0) + 1, files: [I] }));
      const { left: T, top: x, width: N, height: D } = P.region;
      R ? a({ ...R, itemId: null, sourceText: "", translatedText: "" }, [{ x: T, y: x, w: N, h: D }]) : i();
    } catch (I) {
      w(I instanceof Error ? I.message : String(I));
    }
  }, [u, s, a, i]), g = $(() => m(!1), []), S = $(() => {
    w(""), m((P) => !P);
  }, []), E = $(() => {
    w(""), m(!0);
  }, []);
  return { attachTools: k, attachRequest: d, cropping: y, startCrop: E, toggleCrop: S, cropOverlay: y || b ? /* @__PURE__ */ L(Re, { children: [
    y ? /* @__PURE__ */ h(zu, { onDone: (P) => void v(P), onCancel: g }) : null,
    b ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => w(""), children: [
      "截图没成：",
      b
    ] }) : null
  ] }) : null };
}
const Ui = 5e4, Bv = 2e4;
function xo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function sI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Fv(e, t = null) {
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
function zv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Hu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function aI(e, t) {
  var r;
  const n = Hu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function iI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Hv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Uv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Uv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function jv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Hv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: zv(o.selection, n),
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
function Wv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: xo(e.question.text, Ui), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: xo(e.answer.text, Ui),
      thought: e.answer.thought ? xo(e.answer.thought, Bv) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function qv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Kv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Xv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Vv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Yv = 50, Uu = 2, Ro = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Gv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ji(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Jv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = _(!1), [i, c] = _(Ro), [l, u] = _(!1), [d, f] = _(""), [p, k] = _("idle"), [y, m] = _(null), [b, w] = _(0), [v, g] = _([]), S = $((q) => {
    m(q), g([]);
  }, []), E = $((q) => g((ne) => [...ne, q].slice(-Uu)), []), [M, P] = _(() => /* @__PURE__ */ new Map()), I = A(/* @__PURE__ */ new Set()), R = A(/* @__PURE__ */ new Map()), T = (q) => {
    if (!q) return null;
    const ne = R.current.get(q);
    return ne || (x.current.records.some((oe) => oe.message_id === q) ? q : null);
  }, x = A(i);
  x.current = i;
  const N = A(t);
  N.current = t;
  const D = A(0), O = $(async (q, ne, oe, ye = []) => {
    if (!r) return;
    const F = await r.messages(q.conversation_id, { limit: Yv, ...oe ? { beforeSeq: oe } : {} }), B = [...F.messages, ...ye];
    D.current += 1;
    const X = {
      conversation: q,
      main: ne ?? q,
      records: B,
      compactions: F.compactions || [],
      hasMore: F.has_more,
      key: `${q.conversation_id}:${D.current}`,
      initial: jv(B, F.compactions || [], N.current.documentId)
    };
    x.current = X, c(X);
  }, [r]), z = $(async () => {
    a(!0);
    const q = x.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) === "main" && q.status !== "archived")) {
      u(!0), f("");
      try {
        const ne = await r.main(N.current.documentId || void 0);
        await O(ne, ne);
      } catch (ne) {
        f(ne instanceof Error ? ne.message : String(ne));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), H = $((q) => {
    S(q), z();
  }, [z]), U = A(t.documentId);
  C(() => {
    U.current !== t.documentId && (U.current = t.documentId, x.current = Ro, c(Ro), S(null), P(/* @__PURE__ */ new Map()), R.current.clear(), s && z());
  }, [t.documentId, s, z]);
  const Y = $(async () => {
    const q = x.current, ne = q.records[0];
    if (!(!q.conversation || !ne || !q.hasMore)) {
      u(!0);
      try {
        await O(q.conversation, q.main, ne.seq, q.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), ee = $(async (q) => {
    const ne = () => x.current.records.some((oe) => oe.message_id === q);
    for (let oe = 0; oe < 20 && !ne() && x.current.hasMore; oe += 1) await Y();
    for (const [oe, ye] of R.current) if (ye === q) return oe;
    return ne() ? q : null;
  }, [Y]), G = $(async (q) => {
    const oe = x.current.conversation;
    if (!r || !oe) return;
    for (const K of q.memoryIds) I.current.add(K);
    let ye = q.memoryIds;
    if (!ye.length && o && q.startedAt) {
      const K = Kv(
        await o.list({ source_conversation_id: oe.conversation_id, created_after: qv(q.startedAt) }).catch(() => []),
        I.current
      );
      for (const ie of K) I.current.add(ie.id);
      ye = K.map((ie) => ie.id);
      const Z = q.answerId;
      K.length && Z && P((ie) => new Map(ie).set(Z, K));
    }
    const F = Wv({ ...q, memoryIds: ye }, N.current.documentId, Gv(), T(q.editedFrom));
    let B;
    try {
      B = await r.append(oe.conversation_id, F);
    } catch (K) {
      if (oe.kind !== "side" || !/ask_conversation_not_open/.test(ji(K))) throw K;
      await r.reopen(oe.conversation_id), B = await r.append(oe.conversation_id, F);
    }
    const [X, le] = B.messages;
    q.questionId && X && R.current.set(q.questionId, X.message_id), q.answerId && le && R.current.set(q.answerId, le.message_id), c((K) => {
      var Z;
      return ((Z = K.conversation) == null ? void 0 : Z.conversation_id) === oe.conversation_id ? { ...K, conversation: B.conversation, records: [...K.records, ...B.messages] } : K;
    }), n == null || n(B.messages, q), B.compaction_due && oe.kind === "main" && r.compact(oe.conversation_id).then(() => w((K) => K + 1), () => {
    });
  }, [r, o, n]), ae = $(async (q) => {
    const ne = x.current.conversation, oe = T(q);
    if (!r || !ne || !oe) return null;
    try {
      await r.supersede(ne.conversation_id, oe);
    } catch (B) {
      if (!/ask_message_superseded/.test(ji(B))) throw B;
    }
    const ye = x.current.records.find((B) => B.message_id === oe), F = x.current.records.findIndex((B) => B.message_id === oe);
    return c((B) => ({ ...B, records: B.records.map((X, le) => le >= F && F >= 0 && !X.superseded_at ? { ...X, superseded_at: "now" } : X) })), (ye == null ? void 0 : ye.selection) ?? null;
  }, [r]), de = $((q) => {
    G(q).catch((ne) => f(`这一轮没存上：${ne instanceof Error ? ne.message : String(ne)}`));
  }, [G]), ge = $(async (q) => {
    var ye;
    const ne = x.current, oe = ne.main;
    if (!(!r || !oe || ((ye = ne.conversation) == null ? void 0 : ye.kind) !== "main")) {
      f("");
      try {
        const F = Xv(ne.records, q), B = await r.fork({
          parent_id: oe.conversation_id,
          ...F ? { forked_from_message_id: F } : {},
          title: Vv(q.text),
          ...N.current.documentId ? { document_id: N.current.documentId } : {}
        });
        await O(B, oe);
      } catch (F) {
        f(`开不了副对话：${F instanceof Error ? F.message : String(F)}`);
      }
    }
  }, [r, O]), pe = $(async (q) => {
    const ne = x.current.main;
    if (r)
      try {
        await O(await r.get(q), ne);
      } catch (oe) {
        f(`打不开副对话：${oe instanceof Error ? oe.message : String(oe)}`);
      }
  }, [r, O]), fe = $(async () => {
    const q = x.current.main;
    q && await O(q, q).catch(() => {
    });
  }, [O]), _e = $(async () => {
    const q = x.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) !== "side")) {
      k("busy");
      try {
        await r.close(q.conversation_id), k("idle"), await fe();
      } catch {
        k("failed");
      }
    }
  }, [r, fe]), re = $(async () => r != null && r.archived ? r.archived(N.current.documentId) : [], [r]), ue = $(async (q) => {
    f(""), S(null);
    try {
      await O(q, x.current.main);
    } catch (ne) {
      f(`打不开这个对话：${ne instanceof Error ? ne.message : String(ne)}`);
    }
  }, [O, S]), ke = $(async () => {
    const q = x.current.main;
    if (!r || !q) return;
    await r.archive(q.conversation_id);
    const ne = await r.main(N.current.documentId || void 0);
    await O(ne, ne);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: b,
    setPending: S,
    extras: v,
    addExtra: E,
    closingSide: p,
    notices: M,
    persistent: !!r,
    openMain: z,
    ask: H,
    close: $(() => a(!1), []),
    loadEarlier: Y,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: T,
    onTurn: de,
    rewrite: ae,
    fork: ge,
    openSide: pe,
    backToMain: fe,
    closeSide: _e,
    archiveMain: ke,
    listArchived: re,
    viewArchived: ue,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Wi(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Fv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text, stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Zv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = _([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  C(() => {
    var p, k;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((m) => [...m, ...y]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (y) => f(y.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (k = e.conversations) == null || k.bookMessages(t).then(
      (y) => f(y.map((m) => Wi(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = $((d, f = null) => {
    const p = d.filter((k) => !k.document_id || k.document_id === t).map((k) => Wi(k, c(), i.current)).filter((k) => !!k).map((k) => f ? { ...k, anchor: { ...k.anchor, point: f } } : k);
    p.length && s((k) => [...k.filter((y) => !p.some((m) => m.messageId === y.messageId)), ...p]);
  }, [t]), u = $((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function ju(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Wu(e.getRangeAt(0));
}
function Wu(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(ls);
    if (!c) continue;
    const l = c.closest(`.${dt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const p = Math.max(f.left, u.left), k = Math.min(f.right, u.right);
        k - p > 0.5 && r.push({ left: p, top: f.top, right: k, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return yv(r);
}
const gr = (e) => Math.min(1, Math.max(0, e));
function qu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = gr((r.left - a.left) / a.width), c = gr((r.top - a.top) / a.height), l = { x: i, y: c, w: gr((r.right - a.left) / a.width) - i, h: gr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Ht(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Zr)) || 0;
  return {
    page: Number(e.getAttribute(De)) || 0,
    pane: e.getAttribute(Oe) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function ar(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = ju(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${De}][${Oe}]`)) {
    const s = Ht(o);
    s && r.push(s);
  }
  return qu(n, r);
}
function Qv(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function e0(e, t, n) {
  var o;
  const r = Hu(e);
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
function t0({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(er, { ...Ae, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function n0({ saved: e, onShow: t, onDone: n }) {
  return C(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(er, { ...Ae, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(Q, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const r0 = mn(() => import("./ReaderAskPanel-BPm4A4qC.js"));
function o0({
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
  jumpToBlock: p,
  pdfDocuments: k,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: b,
  activePanel: w = null,
  panelHost: v = null,
  marginView: g,
  margin: S,
  bridge: E
}) {
  var we, ve;
  const M = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), P = $((j, te, J) => {
    const me = j ? s.find((ft) => ft.itemId === j) : null, Ee = me ? nt(me, a, te) : null, rt = Ee && Ee.box.page === J ? tt(Ee, 1, 1) : null;
    return rt ? { x: rt.left, y: rt.top } : null;
  }, [s, a]), I = Zv({ port: e, documentId: n, resetKey: l, pointOf: P }), R = A(null), T = Jv({ port: e, book: M, onAppended: (j, te) => {
    var Ee;
    const [J, me] = j;
    J && me && Pw(n, J.message_id, me.text), I.addRecords(j, (Ee = R.current) == null ? void 0 : Ee.call(R, j, te));
  } }), x = Mw({ ask: T, view: g, open: S.open, setOpen: S.setOpen, resetKey: l, activePanel: w });
  R.current = x.onStored;
  const N = uv({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: k.source, visibleMode: b }), [D, O] = _(null), [z, H] = _(null), U = $(
    (j, te, J, me) => xv({
      pageElement: (j == null ? void 0 : j.closest(`[${De}]`)) ?? null,
      clientX: te,
      clientY: J,
      itemId: c(),
      selection: me,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), Y = $(() => {
    var te;
    const j = Oi(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : U(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [U]), ee = $((j) => {
    var Ee;
    if (j.selection) return ((Ee = ar().find(({ page: rt, pane: ft }) => rt === j.page && ft === j.pane)) == null ? void 0 : Ee.rects) ?? [];
    const te = j.itemId ? s.find((rt) => rt.itemId === j.itemId) : null, J = te ? nt(te, a, j.pane) : null, me = J && J.box.page === j.page ? tt(J, 1, 1) : null;
    return me ? [{ x: me.left, y: me.top, w: me.width, h: me.height }] : [];
  }, [s, a]), [G, ae] = _(null), [de, ge] = _(null), pe = A({ visible: x.docked, pending: T.pending, legacy: z });
  pe.current = { visible: x.docked, pending: T.pending, legacy: z };
  const fe = A(0), _e = $((j, te) => {
    var rt, ft;
    const J = ++fe.current, me = te ?? ee(j), Ee = z ? null : x.start(j, me);
    if (Ee) {
      (ft = (rt = globalThis.getSelection) == null ? void 0 : rt.call(globalThis)) == null || ft.removeAllRanges(), Hi(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then(Ee);
      return;
    }
    Hi(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((ho) => {
      J === fe.current && re(ho);
    });
  }, [e, r, s, a, T.ask, x.start, z, ee]), re = (j) => {
    const { visible: te, pending: J, legacy: me } = pe.current;
    if (te && !me && J && !Mu(J, j)) {
      ae(j);
      return;
    }
    ae(null), H(null), T.setPending(j), x.openDock();
  };
  C(() => {
    (!T.pending || !x.docked) && ae(null);
  }, [T.pending, x.docked]);
  const ue = W(() => G ? {
    label: mw(G),
    replace: () => {
      ae(null), T.setPending(G);
    },
    ...T.extras.length < Uu ? {
      add: () => {
        ae(null), T.addExtra(G);
      }
    } : {},
    dismiss: () => ae(null)
  } : null, [G, T.extras.length, T.setPending, T.addExtra]);
  C(() => {
    if (!e) return;
    const j = (te) => {
      var Ee;
      if (te.key !== "?" || te.metaKey || te.ctrlKey || te.altKey || te.defaultPrevented) return;
      const J = te.target;
      if ((Ee = J == null ? void 0 : J.closest) != null && Ee.call(J, "input, textarea, select, [contenteditable='true']")) return;
      const me = Y();
      me && (te.preventDefault(), te.stopImmediatePropagation(), _e(me));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, Y, _e]);
  const { attachTools: ke, attachRequest: q, cropping: ne, startCrop: oe, toggleCrop: ye, cropOverlay: F } = Dv({
    pdfDocuments: k,
    loadTranslatedPdf: y,
    currentPage: m,
    visibleMode: b,
    anchorAt: U,
    openAsk: _e,
    pending: x.docked ? T.pending : ((we = x.live) == null ? void 0 : we.anchor) ?? null,
    openDock: x.openDock
  }), B = $(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const te = await e.threads.get(n, j.threadId);
        H({ anchor: te.anchor || j.anchor, messages: te.messages || [], mark: j });
      } catch {
        H({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await X(j.messageId);
  }, [e, n]), X = async (j) => {
    H(null), await x.openDock();
    const te = j ? await T.locate(j) : null;
    te && ge((J) => ({ id: te, serial: ((J == null ? void 0 : J.serial) || 0) + 1 }));
  }, le = A(X);
  le.current = X;
  const K = $((j) => {
    const te = j[j.length - 1];
    if (!te) return;
    const { anchor: J } = te;
    x.start({ ...J, point: j[0].anchor.point ?? P(J.itemId, J.pane, J.page) }, J.selection ? [] : ee(J), j) || (S.setOpen(null), le.current(te.messageId));
  }, [x.start, P, ee, S.setOpen]), Z = $((j) => {
    var te;
    return void le.current((te = j.source) == null ? void 0 : te.messageId);
  }, []), ie = W(() => t.enabled ? t0({
    anchorOf: (j) => e0(j, P, b === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var me;
      const te = (me = T.view.conversation) == null ? void 0 : me.conversation_id, J = j ? T.storedIdOf(j) : null;
      return te && J ? { conversationId: te, messageId: J } : null;
    },
    save: (j, te, J) => {
      t.create(j, te, J).then(
        (me) => O((Ee) => ({ note: me, error: "", serial: ((Ee == null ? void 0 : Ee.serial) || 0) + 1 })),
        (me) => O((Ee) => ({ note: null, error: me instanceof Error ? me.message : String(me), serial: ((Ee == null ? void 0 : Ee.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, P, b, T.view.conversation, T.storedIdOf]), he = $((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), O(null);
  }, [u, t.setOpen]), Se = $((j) => {
    var me;
    if (!e) return [];
    const te = Oi(((me = globalThis.getSelection) == null ? void 0 : me.call(globalThis)) ?? null), J = U(j.target, j.clientX, j.clientY, te.element ? te.text : "");
    return J ? [{
      key: "ask",
      label: J.selection ? "问这段" : "在这里提问",
      hint: J.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: J.selection ? "提问" : void 0,
      onSelect: () => _e(J)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: oe
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !J.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Qv(J, o))
    }] : []] : [];
  }, [e, U, _e, oe, t.enabled, t.startDraft, o]), Pe = z ? {
    anchor: z.anchor,
    messages: z.messages,
    onClose: () => H(null),
    onDelete: e != null && e.threads && z.mark.threadId ? () => {
      e.threads.remove(n, z.mark.threadId).catch(() => {
      }), I.removeMark(z.mark.key), H(null);
    } : void 0
  } : null, Ce = W(() => f ? (j, te) => {
    f(j, te ?? void 0), requestAnimationFrame(() => p(j, "translated"));
  } : null, [f, p]), V = $((j) => eu(s, j), [s]), [ce, be] = _(0), Ie = $(({ mode: j, width: te }) => {
    be(j === "dock" ? Math.round(te) : 0);
  }, []), Te = !T.persistent || !!T.view.conversation || !!T.error, Be = x.docked && T.visible && Te || !!z, [$e, Ke] = _(0);
  C(() => {
    if (!Be) return;
    Ke(m());
    let j = 0;
    const te = () => {
      window.clearTimeout(j), j = window.setTimeout(() => Ke(m()), 200);
    };
    return document.addEventListener("scroll", te, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", te, { capture: !0 }), window.clearTimeout(j);
    };
  }, [Be, m]);
  const je = x.docked ? T.pending : ((ve = x.live) == null ? void 0 : ve.anchor) ?? null, ct = W(() => {
    var te, J;
    const j = je && ((J = (te = E.current).quiz) == null ? void 0 : J.call(te, je));
    return j ? [{ key: "quiz", label: "考考我", title: "就这一段出几道题", run: () => {
      x.docked ? T.setPending(null) : x.collapse(), j();
    } }] : [];
  }, [je, x.docked, x.collapse, T.setPending, E]), Xe = e && (T.visible && Te || z) ? /* @__PURE__ */ h(Zn, { fallback: null, children: /* @__PURE__ */ h(
    r0,
    {
      port: e,
      jobId: r,
      book: M,
      ask: T,
      legacy: Pe,
      onShowSelection: ({ page: j, pane: te }) => u(j, te, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: Ie,
      dockHost: v,
      place: x,
      starters: ct,
      onEditBlock: Ce,
      canEditBlock: V,
      attachTools: ke,
      attachRequest: q,
      reading: $e > 0 ? { page: $e, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: ue,
      focusMessage: de,
      extraAnswerActions: ie ? [ie] : void 0,
      citations: N.citations
    }
  ) }) : null, ot = $(() => O(null), []), et = F || D ? /* @__PURE__ */ L(Re, { children: [
    F,
    /* @__PURE__ */ h(n0, { saved: D, onShow: he, onDone: ot })
  ] }) : null, { closeDock: Rt, openDock: Me } = x, se = $(() => {
    if (Be) {
      H(null), Rt();
      return;
    }
    Me();
  }, [Be, Rt, Me]);
  return { marks: I.marks, pointOf: P, onMark: B, onFollow: K, place: x, menuItems: Se, panel: Xe, overlay: et, cropping: ne, toggleCrop: ye, toggle: se, showing: Be, reserveRight: Be ? ce : 0, enabled: !!e, backToConversation: Z, citationFlash: N.flash, openCitation: N.openRef };
}
const s0 = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function a0() {
  const e = qe(), t = W(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Vt(), { shellEl: s, notesPin: a, visibleMode: i } = e, c = W(() => ({ shellEl: s, comparing: i === "compare", pinned: !!(a != null && a.on), fits: !!(a != null && a.fits) }), [s, i, a == null ? void 0 : a.on, a == null ? void 0 : a.fits]), l = o0({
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
    panelHost: e.panelHost,
    marginView: c,
    margin: o,
    bridge: r
  }), { marks: u, pointOf: d, onMark: f, onFollow: p, place: k, menuItems: y, panel: m, overlay: b, cropping: w, toggleCrop: v, enabled: g, toggle: S, showing: E, reserveRight: M, backToConversation: P, citationFlash: I, openCitation: R } = l;
  C(() => {
    if (g)
      return Object.assign(r.current, { backToConversation: P, openCitation: R }), () => {
        Object.assign(r.current, { backToConversation: void 0, openCitation: void 0 });
      };
  }, [r, g, P, R]);
  const { documentId: T } = e, { live: x } = k, N = W(() => {
    if (!t) return [];
    const z = x ? u.filter(({ messageId: H }) => !H || !x.stored.includes(H)) : u;
    return [
      ...Nw({ place: k, setOpen: o.setOpen, port: t, documentId: T, onCite: R }),
      ...Iw({ marks: z, pointOf: d, port: t, documentId: T, open: o.open, setOpen: o.setOpen, onMark: f, onFollow: p, onCite: R })
    ];
  }, [u, x, k.progress, k.opened, k.docked, d, t, T, o, f, p, R]), D = k.opened ? x : null, O = W(() => g ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ls,
      pressed: E,
      onClick: S
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Zf,
      place: "bottom",
      pressed: w,
      onClick: v
    }],
    menuItems: y,
    margin: N,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: I || D ? ({ page: z, width: H, height: U, pane: Y }) => /* @__PURE__ */ L(Re, { children: [
      D ? /* @__PURE__ */ h(Aw, { live: D, page: z, pane: Y, width: H, height: U }) : null,
      /* @__PURE__ */ h(lv, { flash: I, page: z, pane: Y, width: H, height: U })
    ] }) : void 0,
    shortcuts: s0,
    reserveRight: M,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: w
  } : {}, [g, y, N, S, E, M, w, v, I, D]);
  return it(O), /* @__PURE__ */ L(Re, { children: [
    m,
    b
  ] });
}
const i0 = { id: "ask", title: "提问", Component: a0 };
function c0({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = _(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = A({ entry: e, flush: s });
  l.current = { entry: e, flush: s };
  const u = A(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return C(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      tr,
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
          var p;
          c(f.target.value), o.set(e.key, { text: f.target.value, base: ((p = o.get(e.key)) == null ? void 0 : p.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onKeyDown: (f) => {
          ro(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function l0({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var p;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (p = e.note) != null && p.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Re, { children: [
    f,
    /* @__PURE__ */ h(c0, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Re, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (k) => {
          var y, m;
          !u || k.target.closest("a, sup.reader-note-cite") || ((m = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : m.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(na, { body: e.body, onCite: (k) => {
          var y, m;
          return (m = (y = l.current).openCitation) == null ? void 0 : m.call(y, k);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var k, y;
        return (y = (k = l.current).backToConversation) == null ? void 0 : y.call(k, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function u0({ notes: e }) {
  const [t, n] = _(""), r = A(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save($t, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      tr,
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
          ro(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function d0() {
  const { activePanel: e } = qe(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = Vt(), { open: u, draft: d, setOpen: f, close: p } = n, k = e === qn;
  return W(() => {
    var v;
    if (!l) return [];
    const y = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l }, m = (g) => {
      var S, E;
      return (E = (S = c.current).backToConversation) == null ? void 0 : E.call(S, g);
    }, b = (g) => {
      var S, E;
      return (E = (S = c.current).openCitation) == null ? void 0 : E.call(S, g);
    }, w = t.flatMap((g) => {
      var H;
      const { key: S, note: E, page: M, pane: P, y: I } = g, R = !k && r === S, T = !k && !!s.failures[S], x = R || T;
      if (!E && !x) return [];
      const N = x || !!(E && (u == null ? void 0 : u.id) === E.id), D = () => {
        o((U) => U === S ? null : U), p();
      }, O = E ? ta(E.body, 80) : "正在写", z = (H = g.highlight) == null ? void 0 : H.rects.at(-1);
      return [{
        key: S,
        kind: "note",
        page: M,
        pane: P,
        y: I,
        title: O,
        ...z ? { foot: { x: z.x, y: z.y + z.h } } : null,
        label: `${E ? "笔记" : "批注"}：${O}`,
        open: N,
        toggle: (U) => {
          U ? E && (o(null), f({ id: E.id, editing: !1 })) : D();
        },
        body: (U) => {
          const Y = /* @__PURE__ */ h(
            l0,
            {
              entry: g,
              writing: x,
              focused: R,
              state: y,
              onDone: () => o((ee) => ee === S ? null : ee)
            }
          );
          return U ? E && !x ? /* @__PURE__ */ h(as, { note: E, anchor: E.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void a(g, !g.important) }, onBack: c.current.backToConversation ? m : void 0, onCite: b }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: Y }) : Y;
        }
      }];
    });
    return d && w.push({
      key: `note:${$t}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((v = d.point) == null ? void 0 : v.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === $t,
      toggle: (g) => {
        g || p();
      },
      body: (g) => g ? /* @__PURE__ */ h(as, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(u0, { notes: n })
    }), w;
  }, [t, n, u, d, f, p, r, o, s, a, i, c, l, k]);
}
function f0({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Q, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function ia(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const h0 = mn(() => import("./AnnotationsPanel-BfcQ9lgx.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Ku = { id: qn, label: "批注", short: "批注", Icon: er, needsJob: !1, width: 340 };
function m0() {
  const e = qe(), t = e.activePanel === Ku.id;
  if (!ia(t)) return null;
  const r = /* @__PURE__ */ h(Zn, { fallback: null, children: /* @__PURE__ */ h(h0, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? gn(r, e.panelHost) : r;
}
function p0() {
  const { activePanel: e, versionId: t } = qe(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Vt(), l = d0(), u = W(() => s ? {
    margin: l,
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, p;
          return (p = (f = c.current).backToConversation) == null ? void 0 : p.call(f, d);
        },
        onCite: (d) => {
          var f, p;
          return (p = (f = c.current).openCitation) == null ? void 0 : p.call(f, d);
        }
      }
    }
  } : {}, [s, l, a, t, i, c]);
  return it(u), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(m0, {}),
    /* @__PURE__ */ h(f0, { removed: n, onUndo: r }),
    o && e !== qn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const g0 = {
  id: "annotations",
  title: "批注",
  Component: p0,
  panels: [Ku]
};
function Ur() {
  try {
    return Ze().translationVersions ?? null;
  } catch {
    return null;
  }
}
function y0(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function b0(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Xu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function w0({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, s] = _(null), [a, i] = _(null);
  C(() => {
    r([]), i(null);
    const l = Ur();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : b0(n, t, o);
  return W(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function v0({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = _(null), [a, i] = _(""), [c, l] = _(""), u = A(0);
  C(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = $((k) => {
    const y = Ur(), m = n.find((w) => w.versionId === k);
    if (!y || !m || !e) return;
    const b = ++u.current;
    i(k), l(""), (async () => {
      const w = Ze(), v = await y.resolveJob(e, k);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const g = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: k, name: m.name, jobId: v, url: S, regions: y0(sl(g.regionsPayload)) };
    })().then((w) => {
      b === u.current && s(w);
    }).catch((w) => {
      b === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = $(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), p = $(async () => {
    var m, b;
    const k = Ur();
    if (!k || !o || !e) return;
    try {
      await k.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (m = globalThis.location) == null ? void 0 : m.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Xu(y, o.jobId))), s(null);
  }, [o, e]);
  return W(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: c,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, a, c, d, f, p]);
}
function k0(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Qf,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(xb, { compare: e, onDone: t })
  } : null;
}
function S0(e) {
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
function T0() {
  var i;
  const e = qe(), t = v0({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  C(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const s = t.clear;
  C(() => {
    n !== "compare" && s();
  }, [n, s]);
  const a = W(() => {
    const c = k0(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: S0(t) };
  }, [t]);
  return it(a), null;
}
const E0 = { id: "compare", title: "对比版本", Component: T0 };
function Ft(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = wv(n);
  if (!r) return null;
  const o = Fu(e);
  if (!o) return null;
  const s = r.closest(`[${De}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(De)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Oe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function M0(e) {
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
async function ca({ text: e, page: t, pane: n }) {
  const r = await M0(e);
  return r && no({ text: e, page: t, pane: n }), r;
}
const Vu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function x0() {
  const e = Ft();
  return e ? [{ key: "copy", label: "复制", hint: Vu ? "⌘C" : "Ctrl+C", onSelect: () => {
    ca(e);
  } }] : [];
}
const fs = "data-page-surface", hs = /* @__PURE__ */ new WeakMap();
function R0(e, t) {
  return hs.set(e, t), e.setAttribute(fs, ""), () => {
    hs.delete(e), e.removeAttribute(fs);
  };
}
function Ut(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${fs}]`);
  return t ? hs.get(t) ?? null : null;
}
function Kn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ut(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Rn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Po(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function P0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const I0 = 4e3, qi = 146;
function Yu(e, t) {
  const n = Ft();
  if (!n) return null;
  const r = ar().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, I0), s = r.map((i) => P0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const p = d.pane;
      if (s[f]) return s[f];
      const k = d.rects[0], y = ao(e.regions, e.metadata, p, d.page, { x: k.x + Math.min(k.w, 0.01), y: k.y + k.h / 2 });
      return t.add({
        page: d.page,
        pane: p,
        versionId: p === "translated" ? e.versionId : null,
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
function N0(e, t, n = null) {
  const r = Yu(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((l) => l == null ? void 0 : l.important);
  let c = [];
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: eh,
    onSelect: () => {
      o || (c = s());
    },
    // 浮条上先高亮，原地再问一声要不要标成重点；划过的那段浮条上直接是「重点」。
    then: {
      label: "重点",
      icon: Un,
      onSelect: () => {
        for (const l of c) l.then((u) => {
          if (u && !u.important) return t.setImportant(u.id, !0);
        });
      }
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: o ? i ? "取消重点" : "重点" : void 0,
    icon: i ? Qn : Un,
    onSelect: () => {
      for (const l of s(!0)) l.then((u) => {
        if (u && u.important === i) return t.setImportant(u.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: er,
    onSelect: () => void s()[0].then((l) => {
      l && n(l);
    })
  }] : []];
}
function A0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return C(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, k;
      o.current = u, a.current = u, (k = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || k.call(p, { block: "center", behavior: "smooth" });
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
function _0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = _(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        n ? /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(er, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(Qn, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Un, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ca(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Cs, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Yr, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function $0() {
  const e = qe(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = Vt(), [u, d] = _(null), f = A(0), p = A(!1);
  p.current = !!u;
  const { shellEl: k, versionId: y } = e;
  C(() => {
    if (!k || !r) return;
    const R = k.closest(".reader-stage") ?? k, T = (D) => {
      var ee, G, ae, de;
      if (D.button !== 0 || ((G = (ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) == null ? void 0 : G.isCollapsed) === !1) return;
      const O = Kn(D), z = (de = (ae = O.target) == null ? void 0 : ae.closest) == null ? void 0 : de.call(ae, `[${De}][${Oe}]`), H = z ? Ht(z) : null;
      if (!H) {
        Ut(O.target) && d(null);
        return;
      }
      const U = Rn(t.highlights, H.page, H.pane, y), Y = Po(U, (O.clientX - H.left) / H.width, (O.clientY - H.top) / H.height);
      d(Y ? { highlight: Y, left: Math.max(qi, Math.min(D.clientX, globalThis.innerWidth - qi)), top: Math.max(8, D.clientY - 42) } : null), Y && a(`highlight:${Y.id}`, "page");
    }, x = () => d(null), N = (D) => {
      D.key !== "Escape" || !p.current || (D.stopPropagation(), x());
    };
    return R.addEventListener("click", T), R.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", N), () => {
      R.removeEventListener("click", T), R.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", N);
    };
  }, [k, r, t.highlights, y, a]);
  const { highlights: m, add: b, setImportant: w, remove: v } = t, { regions: g, metadata: S } = e, E = $((R) => {
    var H, U;
    const T = N0({ regions: g, metadata: S, versionId: y }, { highlights: m, add: b, setImportant: w }, o ? i : null);
    if (T.length) return T;
    const x = Kn(R), N = (U = (H = x.target) == null ? void 0 : H.closest) == null ? void 0 : U.call(H, `[${De}][${Oe}]`), D = N ? Ht(N) : null, O = D ? Po(Rn(m, D.page, D.pane, y), (x.clientX - D.left) / D.width, (x.clientY - D.top) / D.height) : null, z = O ? n.find(({ highlight: Y }) => (Y == null ? void 0 : Y.id) === O.id) : null;
    return z ? [{
      key: "important",
      label: z.important ? "取消重点" : "标为重点",
      icon: z.important ? Qn : Un,
      onSelect: () => void c(z, !z.important)
    }] : [];
  }, [g, S, y, m, b, w, o, i, n, c]), M = W(() => ({
    mark: async () => {
      const R = Yu({ regions: g, metadata: S, versionId: y }, { highlights: m, add: b });
      return R ? (await Promise.all(R.mark())).filter((x, N) => !!x && !R.sames[N]) : [];
    },
    at: (R, T, x, N) => Po(Rn(m, R, T, y), x, N),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: T, note: x }) => (T == null ? void 0 : T.id) === R && x),
    remove: ({ id: R }) => v(R),
    restore: ({ id: R, createdAt: T, ...x }) => b(x)
  }), [g, S, y, m, b, v, n]), P = W(() => r ? {
    menuItems: E,
    pageLayer: ({ page: R, pane: T, width: x, height: N, active: D }) => D && T !== "compare" ? /* @__PURE__ */ h(A0, { highlights: Rn(m, R, T, y), width: x, height: N, focus: s, shown: f }) : null,
    book: {
      marker: M,
      paint: (R, T) => Rn(m, R, T, y).map(({ id: x, rects: N }) => ({
        kind: "highlight",
        id: x,
        rects: N,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, E, m, y, s, M]);
  it(P);
  const I = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ L(Re, { children: [
    u ? /* @__PURE__ */ h(
      _0,
      {
        picked: u,
        important: (I == null ? void 0 : I.important) ?? !1,
        onImportant: () => {
          d(null), I && c(I, !I.important);
        },
        onClose: () => d(null),
        onAnnotate: o ? () => {
          d(null), i(u.highlight);
        } : null,
        onRemove: () => {
          d(null), I && l(I).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const L0 = { id: "highlights", title: "高亮", Component: $0 }, C0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', yr = 1.5;
function O0(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function D0(e) {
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
function B0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((p, k) => (p.readingOrder ?? 0) - (k.readingOrder ?? 0));
    for (const p of d) {
      const k = O0(p, s);
      if (!k) continue;
      const y = nt(p, o, "source");
      if (!y || y.box.page !== e) continue;
      const m = tt(y, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: p.itemId,
          translatedText: k.content,
          status: "html",
          kind: k.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && k.kind !== "display_formula" ? { font_family: C0 } : void 0,
          rect: {
            left: m.left - yr,
            top: m.top - yr,
            width: m.width + yr * 2,
            height: m.height + yr * 2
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
      children: /* @__PURE__ */ h(Js, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const F0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ki = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function z0() {
  var E;
  const e = qe(), [t, n] = _(null), [r, o] = _(0), [s, a] = _(!1), i = W(() => D0(e.regions), [e.regions]), c = gm(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", p = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [k, y] = _(null);
  C(() => {
    if (y(null), !p) return;
    const M = new AbortController();
    return Pl(p, M.signal).then((P) => {
      !M.signal.aborted && P && y(P);
    }).catch((P) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", P);
    }), () => M.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: g } = e, S = W(() => {
    const M = (P) => {
      n(P), o(Date.now()), P && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: th,
        pressed: !!t,
        popup: (P) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          F0.filter((I) => I.value !== "translated" || m).map((I) => /* @__PURE__ */ h(
            Q,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === I.value,
              title: I.hint,
              onClick: () => {
                M(I.value), P();
              },
              children: I.label
            },
            I.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ki[d.reason] || Ki.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), P();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ L(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ L(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), P();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((I) => !I), t || M("translated"), P();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: P, width: I, height: R, pane: T, active: x }) => !x || T !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Qs,
        {
          source: l.source,
          page: P,
          width: I,
          height: R,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: k
        }
      ) : /* @__PURE__ */ h(
        B0,
        {
          page: P,
          width: I,
          height: R,
          regions: i.get(P) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, w, v, l, s, d, f, u, k, g]);
  return it(S), null;
}
const H0 = { id: "html-page", title: "HTML 页", Component: z0 };
function Gu(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function ms(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Gu(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const io = ["danger", "accent", "ok"], Ju = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function co(e) {
  return e != null && e.tool ? e.tool === "pen" ? io.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Zu(e, t) {
  !t || t === co(e) ? e.setTool(null) : io.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Qu = (e, t) => io.includes(e) ? ms(`var(--${e})`, t) : [0, 0, 0];
function U0({ tool: e, picture: t }) {
  const n = A(null);
  return C(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Qu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function ed({ ink: e, titles: t, onPick: n }) {
  const r = co(e);
  return /* @__PURE__ */ h(Re, { children: Ju.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    Q,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Zu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(U0, { tool: o, picture: s })
    },
    o
  )) });
}
function j0(e) {
  const t = co(e), [n, r] = _(null);
  return C(() => {
    var a;
    const o = (a = Ju.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Qu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function W0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function q0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(ed, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Q, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(hl, { ...xe, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Yr, { ...xe, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(xt, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Xi({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(q0, { ink: e, page: t, onPick: n }) });
}
function K0(e) {
  const t = A(e);
  t.current = e, C(() => {
    const n = (r) => {
      if (W0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const X0 = "danger", ps = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function td(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Vi = 0.015, gs = "retainpdf.reader.ink.v1:";
function Yi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(gs + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function V0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(gs + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(gs + e);
    } catch {
    }
}
function nd(e, t, n, r, o, s) {
  const a = Vi * Vi;
  return e.filter((i) => la(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function la(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function rd(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Y0(e) {
  const [t, n] = _(null), [r, o] = _(X0), [s, a] = _(() => Yi(e)), i = A(s), c = A([]);
  C(() => {
    const m = Yi(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = $((m) => {
    i.current = m, a(m), V0(e, m);
  }, [e]), u = $((m) => {
    const b = i.current, w = m(b);
    w !== b && (c.current = [...c.current.slice(-49), b], l(w));
  }, [l]), d = $((m) => {
    if (m.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...m, id: b }]), b;
  }, [u]), f = $((m) => {
    u((b) => [...b, ...m.filter((w) => !b.some(({ id: v }) => v === w.id))]);
  }, [u]), p = $((m) => {
    m.length && u((b) => b.filter((w) => !m.includes(w.id)));
  }, [u]), k = $((m) => {
    u((b) => b.some((w) => w.page === m) ? b.filter((w) => w.page !== m) : b);
  }, [u]), y = $(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: y, clearPage: k }),
    [t, r, s, d, f, p, y, k]
  );
}
const G0 = "reader-ink-layer";
function J0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Gi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: J0(e.points, t, n),
      style: { stroke: td(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Z0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = _(null), c = A(!1), l = o.strokes.filter((b) => la(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (b) => {
    const w = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (b.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, p = (b, w) => o.erase(nd(o.strokes, e, t, b, w, r / Math.max(1, n))), k = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), c.current = !0;
    const [w, v] = f(b);
    o.tool === "eraser" ? p(w, v) : i([[w, v]]);
  }, y = (b) => {
    if (!c.current || !o.tool) return;
    b.stopPropagation();
    const [w, v] = f(b);
    o.tool === "eraser" ? p(w, v) : i((g) => g ? rd(g, w, v) : [[w, v]]);
  }, m = (b) => {
    c.current && (c.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ps[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: G0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: k,
      onPointerMove: y,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((b) => /* @__PURE__ */ h(Gi, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Gi, { stroke: { tool: o.tool, color: d, width: ps[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Q0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function ek(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Fa,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Fa, { ...xe }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: td(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Xi, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Xi, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(Z0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => la(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Q0
  };
}
function tk() {
  const e = qe(), t = Y0(e.resetKey);
  K0(t);
  const n = j0(t), r = W(() => ek(t, n), [t, n]);
  return it(r), null;
}
const nk = { id: "ink", title: "画笔", Component: tk }, rk = mn(() => import("./ReaderMarkdownPanel-DQ6FTEQu.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), od = { id: "markdown", label: "Markdown", short: "MD", Icon: nh, needsJob: !0 };
function ok() {
  const e = qe(), t = e.activePanel === od.id;
  if (!ia(t)) return null;
  const r = /* @__PURE__ */ h(Zn, { fallback: null, children: /* @__PURE__ */ h(rk, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? gn(r, e.panelHost) : r;
}
const sk = {
  id: "markdown",
  title: "Markdown",
  Component: ok,
  panels: [od]
}, ak = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), ik = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), sd = (e) => `${e.subType || ""}`.toLowerCase();
function ad(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return We(e) === "formula" && r ? `$$${al(r)}$$` : r;
}
function Ji(e, t) {
  return e.flatMap((n) => {
    const r = sd(n);
    if (ak.has(r) || We(n) === "figure" && !n.source.text.trim()) return [];
    const o = ad(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...ik.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function cI(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: sd(t) || (t.headingLevel ? "heading" : t.regionType), text: ad(t, "source") }));
}
function id(e, t, n) {
  const r = nt(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function ck(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = id(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function ua(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = id(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function lk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = ua(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function lI(e, t, n) {
  const r = e.length ? Gs(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function uk({ body: e, inline: t = !1, className: n = "" }) {
  const r = A(null);
  return Su(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const dk = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function fk({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Re, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(uk, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function hk({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: dk(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(fk, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function mk({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const br = { questions: [], attempts: [] }, Io = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Jt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function pk(e, t, n) {
  const [r, o] = _(br), [s, a] = _("loading"), [i, c] = _(""), l = A(br), u = A(null), d = A(t);
  d.current = t;
  const f = $(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Jt(S, E)), a("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${Io(S)}`);
      }
    }
  }, [e, t]);
  C(() => {
    o(br), c(""), f();
  }, [f]);
  const p = $(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = br, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), p();
    }, (E) => {
      u.current = null, l.current = Jt(S, l.current), c(`没存下来：${Io(E)}`);
    }));
  }, [e]), k = $((S) => {
    o((E) => Jt(E, S)), l.current = Jt(l.current, S), p();
  }, [p]), y = A(r);
  y.current = r;
  const m = $((S) => {
    const E = new Set(S), M = (R) => ({ questions: R.questions.filter(({ id: T }) => !E.has(T)), attempts: R.attempts.filter(({ questionId: T }) => !E.has(T)) }), P = { questions: y.current.questions.filter(({ id: R }) => E.has(R)), attempts: y.current.attempts.filter(({ questionId: R }) => E.has(R)) };
    if (!e || !P.questions.length) return;
    const I = t;
    l.current = M(l.current), o(M), (async () => {
      try {
        await u.current;
        for (const R of S) await e.remove(R);
      } catch (R) {
        if (d.current !== I) return;
        o((T) => Jt(T, P)), c(`没删成：${Io(R)}`);
        return;
      }
      d.current === I && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(P), d.current === I && o((R) => Jt(P, R));
      });
    })();
  }, [e, t, n]), b = $(() => {
    s === "failed" && f(), p();
  }, [s, f, p]), w = $((S) => k({ questions: [...S] }), [k]), v = $((S) => k({ attempts: [S] }), [k]), g = W(() => wh(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: s, records: g, problem: i, retry: b, add: w, record: v, remove: m }), [r, s, g, i, b, w, v, m]);
}
const Zi = 12, gk = (e, t, n) => Math.max(t, Math.min(e, n));
function uI({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = gk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + Zi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - Zi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function yk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const bk = /[\p{L}\p{N}]/u;
function cd(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) bk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function wk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of cd(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function vk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => cd(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const wr = 12;
function No(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < wr * 2) return null;
  const o = e.indexOf(t.slice(0, wr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-wr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + wr] : null;
}
function kk(e, t, n = () => !0) {
  const r = vk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = wk(e), [a, ...i] = r;
  for (let c = 0, l = No(o, a, c); l; c = l[0] + 1, l = No(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const p = No(o, f, u);
      p && p[0] - u < 160 && (u = p[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Qi = 30, Sk = 120, ld = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function Tk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function ud(e, t) {
  var r;
  const n = ld(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Et(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Et(t.page, t.pane))) ?? null;
}
const ec = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ut(e);
  return o ? o.project(r) : r;
};
function tc(e, t, n = []) {
  const r = t && ud(e, t), o = r && Ht(r), s = o && ec(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => ec(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function Ek(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = qu(Wu(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = kk(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function Mk(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = _([]), o = A(0), s = $(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = $(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((k) => ua(k, t.current)), [d] = u;
    if (!d) return;
    tc(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (k) => {
      var v, g, S;
      const { shellEl: y } = t.current, m = ld(t.current), b = (v = tc(t.current, d, k)) == null ? void 0 : v.source;
      if (!y || !m || !b || m.querySelector(":scope > .reader-book")) return;
      const w = yk({ room: Tk(m), source: b, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      w && ((S = y.scrollTo) == null || S.call(y, { top: y.scrollTop + w, behavior: "smooth" }));
    }, p = u.map(() => null);
    for (let k = 0; k <= Qi; k += 1) {
      const y = k === Qi;
      if (u.forEach((m, b) => {
        if (p[b]) return;
        const w = ud(t.current, m), v = m.quote && w ? Ek(w, m) : m.quote ? null : [];
        if (v === null && !y) return;
        const g = v != null && v.length ? v : m.box ? [m.box] : [], S = w != null && w.closest(".reader-book") ? w.getAttribute(Oe) : m.pane;
        p[b] = { page: m.page, pane: S, rects: g }, b === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(p.filter((m) => !!(m != null && m.rects.length))), p.every(Boolean) || (k === 0 && f([]), await new Promise((m) => setTimeout(m, Sk)), o.current !== l)) return;
    }
  }, []);
  return C(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const xk = mn(() => import("./QuizCard-BG97w5KE.js")), Rk = mn(() => import("./QuizReview-CYA1Tn39.js")), Pk = "(max-width: 899px)";
function Ik() {
  try {
    const e = Ze();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? vh() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function Nk() {
  const e = qe(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l, bridge: u } = Vt(), d = W(Ik, []), f = pk(d.learning, t, i), p = Mk(e), [k, y] = _(null), m = A(0);
  C(() => y(null), [n]);
  const b = $((z) => {
    m.current += 1, y({ ...z, serial: m.current });
  }, []), w = $(() => y(null), []), v = $((z) => {
    const H = Ft(), U = H ? ar() : [], Y = z.target.closest(`[${De}]`), ee = Y && Ht(Y), G = (H == null ? void 0 : H.pane) ?? ((ee == null ? void 0 : ee.pane) === "translated" ? "translated" : "source");
    let ae = H ? ck(r, o, U) : [];
    if (!ae.length && ee) {
      const de = ao(r, o, G, ee.page, { x: (z.clientX - ee.left) / ee.width, y: (z.clientY - ee.top) / ee.height });
      ae = de ? [de.itemId] : [];
    }
    return za(Ji(r, G), ae, { pane: G, selection: H == null ? void 0 : H.text });
  }, [r, o]), { questions: g, records: S, status: E } = f, M = !!d.learning, P = $((z) => {
    const H = new Set(z == null ? void 0 : z.focus), U = g.filter((G) => G.focus.some((ae) => H.has(ae))), Y = [...U.filter(({ id: G }) => {
      var ae;
      return ((ae = S.get(G)) == null ? void 0 : ae.last) !== "right";
    }), ...U.filter(({ id: G }) => {
      var ae;
      return ((ae = S.get(G)) == null ? void 0 : ae.last) === "right";
    })].map(({ id: G }) => G);
    return {
      why: t ? r.length ? z ? E === "loading" ? "题库还没读好，等一下" : !Y.length && !d.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存",
      run: () => {
        var ae, de;
        if (!z) return;
        const G = z.blocks.find((ge) => ge.ref === z.focus[0]);
        (de = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null || de.removeAllRanges(), b({ kind: "ask", ids: Y, material: z, spot: G ? ua({ ref: G.ref, page: G.page, quote: "", pane: z.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    };
  }, [t, r, o, s, g, S, E, d, b]), I = $((z) => {
    if (!M || !z.target.closest(`[${De}]`)) return [];
    const { why: H, run: U } = P(r.length ? v(z) : null);
    return [{ key: "quiz", label: "考考我", icon: rh, disabled: H || void 0, onSelect: U }];
  }, [M, r, v, P]);
  C(() => {
    if (!M) return;
    const z = u.current;
    return z.quiz = ({ itemId: H, pane: U, selection: Y }) => {
      const { why: ee, run: G } = P(H ? za(Ji(r, U), [H], { pane: U, selection: Y || void 0 }) : null);
      return ee ? null : G;
    }, () => {
      z.quiz = void 0;
    };
  }, [M, r, P, u]);
  const R = W(() => lk(g, (z) => {
    const H = S.get(z);
    return H ? H.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [g, S, r, o, s]), T = $((z) => b({ kind: "review", ids: z.ids, material: null, spot: null }), [b]), x = W(() => hk({ dots: R, questions: g, open: l.open, setOpen: l.setOpen, onOpen: T }), [R, g, l, T]), { marks: N } = p, D = W(() => ({
    menuItems: I,
    margin: x,
    ...N.length ? {
      pageLayer: ({ page: z, pane: H, width: U, height: Y, active: ee }) => ee ? /* @__PURE__ */ h(mk, { marks: N.filter((G) => G.page === z && G.pane === H), width: U, height: Y }) : null
    } : {},
    ...N.length ? {
      book: { paint: (z, H) => N.filter((U) => U.page === z && U.pane === H).map(({ rects: U }, Y) => ({ kind: "highlight", id: `quiz-${Y}`, rects: U })) }
    } : {}
  }), [I, N, x]);
  it(D);
  const O = $((z) => {
    var H;
    (H = globalThis.matchMedia) != null && H.call(globalThis, Pk).matches && a(), b({ kind: "review", ids: z, material: null, spot: null });
  }, [b, a]);
  return /* @__PURE__ */ L(Zn, { fallback: null, children: [
    k ? /* @__PURE__ */ h(xk, { session: k, book: f, port: d.ask, source: p, onClose: w }, k.serial) : null,
    c.host && M && t ? gn(/* @__PURE__ */ h(Rk, { book: f, onStart: O, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Ak = { id: "quiz", title: "考考我", Component: Nk }, _k = "(max-width: 899px)", nc = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, _k).matches);
};
function $k() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = qe();
  return $((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Ao = "零一二三四五六七八九";
function Lk(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Ao.indexOf(n) : 1) * 10 + (o ? Ao.indexOf(o) : 0)) : n && !o ? String(Ao.indexOf(n)) : "";
}
const Ck = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Ok(e) {
  const t = e.trim();
  for (const n of Ck) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Lk(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function dd(e, t = []) {
  for (const n of e)
    t.push(n), dd(n.children, t);
  return t;
}
const Dk = 24, Pn = 28, rc = 15;
function fd(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const oc = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function sc(e, t) {
  const n = oc(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = oc(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function Bk(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!Ok(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Fk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: sc(a, t),
      page: a.page,
      depth: 1,
      children: dd(a.children).map((i) => ({ id: i.id, title: sc(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = Bk(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function lo(e, t) {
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
function zk(e, t) {
  const n = fd(e) > Dk, r = Math.max(1, Math.ceil(e.length / Pn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Pn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Pn / 2)), o.length - Pn);
  return o.slice(a, a + Pn);
}
function Hk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function Uk(e, t) {
  const n = lo(e, t);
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
function jk(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function Wk({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = W(() => Uk(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = A(null);
  return C(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ L("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: c, section: l, open: u, current: d }) => /* @__PURE__ */ L(
      Q,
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
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: jk(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const qk = [];
function hd(e) {
  var n;
  const t = ((n = Qe()) == null ? void 0 : n.regions) ?? qk;
  return W(() => Fk(e, Bg(t)), [e, t]);
}
function ac({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var I;
  const a = ((I = yn()) == null ? void 0 : I.currentPage) ?? 1, i = hd(e), c = W(() => lo(i, a), [i, a]), l = W(() => zk(i, c), [i, c]), u = fd(i), [d, f] = _(""), p = W(() => Hk(i, d), [i, d]), [k, y] = _(() => /* @__PURE__ */ new Set()), m = A(null), b = A(!1), w = () => {
    c.chapterId && !k.has(c.chapterId) && y((R) => new Set(R).add(c.chapterId)), b.current = !0;
  };
  if (C(() => {
    r && !o && w();
  }, [r, o]), Le(() => {
    var R, T, x;
    b.current && (b.current = !1, (x = (T = (R = m.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : T.scrollIntoView) == null || x.call(T, { block: "center" }));
  }), !i.length) return null;
  const v = (R) => y((T) => {
    const x = new Set(T);
    return x.has(R) ? x.delete(R) : x.add(R), x;
  }), g = (R, T) => {
    y((x) => x.has(T) ? x : new Set(x).add(T)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
  }, S = !!d.trim(), E = (R, T) => /* @__PURE__ */ L(
    Q,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(R.depth, 3),
      "aria-current": R.id === c.nodeId ? "location" : void 0,
      disabled: !R.itemId && R.page === null,
      title: R.page === null ? "这条书签没有指到页" : `${R.title}（第 ${R.page} 页）`,
      onClick: () => g(R, T),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: R.title }),
        R.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          R.page
        ] }) : null
      ]
    }
  ), M = r ? "取消固定" : "固定在左边", P = /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(ml, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    u > rc ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(pl, { ...Ae, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        nr,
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
      d ? /* @__PURE__ */ h(Q, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(xt, { ...Jr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: m, children: p.length ? p.map((R) => {
      const T = S || k.has(R.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          R.children.length ? /* @__PURE__ */ h(
            Q,
            {
              className: "reader-toc-caret",
              "aria-expanded": T,
              "aria-label": `${T ? "收起" : "展开"}「${R.title}」`,
              onClick: () => v(R.id),
              children: T ? /* @__PURE__ */ h(Ko, { ...Lr, "aria-hidden": !0 }) : /* @__PURE__ */ h(oh, { ...Lr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(R, R.id)
        ] }),
        T ? R.children.map((x) => /* @__PURE__ */ h("div", { children: E(x, R.id) }, x.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(Wk, { chapters: i, page: a, onJump: (R) => g(R, R.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : w,
      onKeyDown: (R) => {
        r && R.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (R) => {
        !r && !R.currentTarget.contains(R.relatedTarget) && w();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= rc ? "true" : void 0, children: P })
      ]
    }
  );
}
const Kk = 0.06, Xk = 600, Vk = 34;
function Yk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + Vk : t > 0 && e + t * Kk < n;
}
function Gk(e, t, n = !1) {
  return md(e, t, n).tight;
}
function md(e, t, n = !1) {
  const [r, o] = _(!1), [s, a] = _(0), i = A(0);
  return Le(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= Xk), a(0);
        return;
      }
      const p = [...l.querySelectorAll(rr())].slice(-3).map((y) => y.getBoundingClientRect()), k = Math.max(...p.map((y) => y.right));
      p.length && (o(Yk(f.right - k, p[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - k))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${zs}, .${dt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
function Jk(e, t, n) {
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
const ys = (e, t, n) => Math.min(n, Math.max(t, e));
function An(e, t, n) {
  return n > 0 ? ys((e - 1 + ys(t, 0, 1)) / n, 0, 1) : 0;
}
const kt = 7, Zk = 4, pd = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(An(e, t, n) * r));
function Qk(e, t, n) {
  const r = Math.floor(n / kt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = pd(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(Zk, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const Nr = 20;
function eS(e, t, n) {
  const r = Math.floor(n / kt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = pd(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * kt < Nr ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function tS(e, t, n) {
  const r = n > 0 ? kt / n : 0, o = (s) => ys(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const nS = 5, ic = { note: 0, ask: 1, highlight: 2 };
function rS(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || ic[s.entry.kind] - ic[a.entry.kind] || s.index - a.index).slice(0, nS).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function oS(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function sS(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(jw(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function aS(e, t) {
  const { nodeId: n } = lo(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function iS(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, lo(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function cS(e) {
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
const lS = { note: "批注", highlight: "高亮", ask: "问过" };
function bs({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ L("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ L(Q, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${lS[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(Qn, { ...Jr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
const uS = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function dS({ text: e }) {
  const [t, n] = _(!1);
  return C(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(Q, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void cS(e).then(n), children: t ? /* @__PURE__ */ h($r, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Cs, { ...Ae, "aria-hidden": !0 }) });
}
function fS({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: c, onOpenCopy: l, onClose: u }) {
  const d = A(null), f = a === "copied", p = W(() => iS(e, n), [e, n]), k = W(() => {
    const b = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: w }) => b.every((v) => w.toLowerCase().includes(v)));
  }, [t, o]), y = f ? k.length : e.length, m = !o.trim() && a === "all";
  return Le(() => {
    const b = d.current;
    if (!b) return;
    const w = m ? [...b.querySelectorAll("[data-page]")].find((v) => Number(v.dataset.page) >= r) : null;
    b.scrollTop = w ? w.offsetTop - b.offsetTop - 28 : 0;
  }, [m, a, r]), /* @__PURE__ */ L("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        nr,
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
      /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
        y,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: uS.map(({ value: b, label: w }) => /* @__PURE__ */ h(Q, { className: "reader-ruler-filter", "aria-pressed": a === b, onClick: () => i(b), children: w }, b)) }),
    /* @__PURE__ */ L("div", { className: "reader-ruler-list", ref: d, children: [
      f ? k.map((b) => /* @__PURE__ */ h(bs, { title: b.text.replace(/\s+/g, " "), page: b.page, onOpen: () => l(b), children: /* @__PURE__ */ h(dS, { text: b.text }) }, `${b.page}:${b.text}`)) : p.map((b) => /* @__PURE__ */ L("section", { children: [
        b.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: b.title }) : null,
        b.entries.map((w) => /* @__PURE__ */ h(bs, { kind: w.kind, title: w.title, page: w.page, important: w.important && a !== "important", onOpen: () => c(w) }, w.key))
      ] }, `${b.id}:${b.entries[0].key}`)),
      y ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function hS({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s, pinned: a = !1, onPin: i }) {
  var f;
  const { shown: c, more: l } = rS(e, t), u = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, d = aS(r, ((f = c[0]) == null ? void 0 : f.page) ?? t.from);
  return /* @__PURE__ */ L("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${u}的笔记`, children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: d || u }),
      d ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: u }) : null,
      i ? /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": a ? "取消固定" : "固定在右边", title: a ? "取消固定" : "固定在右边", "aria-pressed": a, onClick: i, children: a ? /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(ml, { ...Ae, "aria-hidden": !0 }) }) : null
    ] }),
    c.map((p) => /* @__PURE__ */ h(bs, { kind: p.kind, title: p.title, page: p.page, important: p.important, onOpen: () => o(p) }, p.key)),
    /* @__PURE__ */ L("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: l ? `这几页还有 ${l} 条` : c.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(Q, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function mS(e) {
  const [t, n] = _(() => ns(e));
  return C(() => (n(ns(e)), cy((r) => n(iy(e, r)))), [e]), t;
}
const pS = 80, gS = 220, vr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function yS() {
  const [e, t] = _(null), [n, r] = _(0);
  return Le(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function bS() {
  var r;
  const { shellEl: e } = qe(), t = ((r = yn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? gn(/* @__PURE__ */ h(wS, { shell: e, pageCount: t }), n) : null;
}
function wS({ shell: e, pageCount: t }) {
  var ye;
  const { resetKey: n, bookmarks: r, notesPin: o } = qe(), s = Qe(), a = ((ye = yn()) == null ? void 0 : ye.currentPage) ?? 1, { annotations: i, point: c, margin: l } = Vt(), u = sr(), d = hd(r), f = mS(n), p = $k(), k = W(
    () => Jk(i, u.flatMap(({ contribution: F }) => F.margin ?? []).filter(({ kind: F, fresh: B }) => F === "ask" && !B), (F) => ta(F, 80)),
    [i, u]
  ), [y, m] = _(null), [b, w] = _(""), [v, g] = _("all"), S = (y == null ? void 0 : y.kind) === "find", E = W(() => S ? sS(k, v, b) : k, [S, k, v, b]), M = S && v !== "copied" && (v !== "all" || !!b.trim()), P = A(null), [I, R] = yS(), { tight: T, gutter: x } = md(P, [s == null ? void 0 : s.userZoom, s == null ? void 0 : s.spread, s == null ? void 0 : s.mountSource, s == null ? void 0 : s.mountTranslated, s == null ? void 0 : s.shellWidth].join()), N = W(() => Qk(M ? E : k, t, R), [M, E, k, t, R]), D = u.some(({ contribution: F }) => {
    var B;
    return (B = F.margin) == null ? void 0 : B.length;
  }), O = S || T || o != null && o.on ? 0 : yw(x, D), z = W(() => O ? eS(k, t, R) : [], [O, k, t, R]), H = (y == null ? void 0 : y.kind) === "spot" ? tS(y.at, t, R) : null, U = A(void 0), Y = A(0), ee = (F, B) => {
    clearTimeout(U.current), U.current = setTimeout(F, B);
  }, G = $(() => {
    clearTimeout(U.current), m(null);
  }, []);
  C(() => () => clearTimeout(U.current), []), C(() => {
    m(null), w(""), g("all");
  }, [n]);
  const ae = !!y;
  C(() => {
    if (!ae) return;
    const F = (X) => {
      var le;
      (le = P.current) != null && le.contains(X.target) || G();
    }, B = (X) => {
      X.key === "Escape" && (X.stopPropagation(), G());
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", B, !0), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", B, !0);
    };
  }, [ae, G]);
  const de = !k.length && !f.length, ge = (F) => {
    const B = F.currentTarget.getBoundingClientRect();
    return B.height > 0 ? Math.min(1, Math.max(0, (F.clientY - B.top) / B.height)) : 0;
  }, pe = (F) => m((B) => de || (B == null ? void 0 : B.kind) === "find" ? B : { kind: "spot", at: F }), fe = (F) => {
    Y.current = ge(F), F.pointerType !== "mouse" ? F.buttons && pe(Y.current) : y ? pe(Y.current) : ee(() => pe(Y.current), pS);
  }, _e = (F) => {
    F.pointerType === "mouse" && (S ? clearTimeout(U.current) : ee(() => m((B) => (B == null ? void 0 : B.kind) === "spot" ? null : B), gS));
  }, re = (F) => {
    if (F.target !== F.currentTarget) return;
    const B = (H == null ? void 0 : H.from) ?? a, X = F.key === "ArrowDown" ? 1 : F.key === "ArrowUp" ? -1 : 0, le = X ? oS(k, X > 0 ? (H == null ? void 0 : H.to) ?? B : B, X) : null;
    if (X && le) pe(An(le, 0.5, t));
    else if (F.key === "Enter") p(B, void 0, "尺子");
    else if (!X) return;
    F.preventDefault(), F.stopPropagation();
  }, ue = $((F) => {
    p(F.page, F.pane, F.kind === "ask" ? "提问" : "批注"), F.annotation ? c(F.key, "list") : l.setOpen(F.key), nc() && G();
  }, [p, c, l, G]), ke = $((F) => {
    p(F.page, F.pane, "尺子"), nc() && G();
  }, [p, G]), [q, ne] = T ? [vr.tightShort, vr.tightLong] : [vr.short, vr.long], oe = (y == null ? void 0 : y.kind) === "spot" ? y.at : 0;
  return /* @__PURE__ */ L(
    "aside",
    {
      ref: P,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": T ? "true" : void 0,
      "data-open": y == null ? void 0 : y.kind,
      onPointerEnter: () => {
        y && clearTimeout(U.current);
      },
      onPointerLeave: _e,
      onBlur: (F) => {
        !S && !F.currentTarget.contains(F.relatedTarget) && !F.currentTarget.matches(":hover") && G();
      },
      children: [
        /* @__PURE__ */ L(
          "div",
          {
            ref: I,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${k.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (H == null ? void 0 : H.from) ?? a,
            "aria-valuetext": `第 ${(H == null ? void 0 : H.from) ?? a} 页`,
            onPointerMove: fe,
            onPointerDown: (F) => {
              var B, X;
              F.pointerType !== "mouse" && ((X = (B = F.currentTarget).setPointerCapture) == null || X.call(B, F.pointerId), pe(ge(F)));
            },
            onClick: (F) => {
              if (F.nativeEvent.pointerType === "touch") return;
              const { top: B, height: X } = F.currentTarget.getBoundingClientRect();
              X > 0 && p(Math.min(t, Math.floor(Math.min(1, Math.max(0, (F.clientY - B) / X)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: re,
            onWheel: (F) => {
              F.ctrlKey || e.scrollBy({ top: F.deltaY });
            },
            children: [
              N.map(({ row: F, weight: B, important: X }) => {
                const le = (y == null ? void 0 : y.kind) === "spot" && Math.abs((F + 0.5) * kt - oe * R) <= kt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": le || M ? "true" : void 0, "data-important": X ? "true" : void 0, style: { top: F * kt, width: M || X ? ne : q + Math.round((ne - q) * B) }, "aria-hidden": !0 }, F);
              }),
              T || z.some(({ row: F }) => Math.abs((F + 0.5) * kt - An(a, 0.5, t) * R) < Nr) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${An(a, 0.5, t) * 100}%` }, "aria-hidden": !0, children: a }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${An(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        z.map(({ entry: F, row: B, more: X }) => /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-name",
            title: X ? `${F.title}（这附近还有 ${X} 条重点）` : F.title,
            "aria-label": `重点：${F.title}，第 ${F.page} 页${X ? `，附近还有 ${X} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Nr, (B + 0.5) * kt - Nr / 2)), maxWidth: O },
            onClick: () => ue(F),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: F.title }),
              X ? /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
                "+",
                X
              ] }) : null
            ]
          },
          F.key
        )),
        H ? /* @__PURE__ */ h(hS, { entries: k, spot: H, at: oe, chapters: d, onOpen: ue, onFind: () => m({ kind: "find", from: H.from }), pinned: o == null ? void 0 : o.on, onPin: o != null && o.fits ? () => {
          o.set(!o.on), G();
        } : void 0 }) : null,
        (y == null ? void 0 : y.kind) === "find" ? /* @__PURE__ */ h(fS, { found: E, copies: f, chapters: d, from: y.from, query: b, onQuery: w, filter: v, onFilter: g, onOpen: ue, onOpenCopy: ke, onClose: G }) : null
      ]
    }
  );
}
function vS() {
  const e = Vt().annotations.some(({ important: t }) => t);
  return it(W(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(bS, {});
}
const kS = { id: "ruler", title: "全书的尺子", Component: vS };
function gd(e, t, n, r) {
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
const ws = "retainpdf:reader:study-words:v1", SS = 200, TS = 1e3, jr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Wr() {
  try {
    const e = JSON.parse(localStorage.getItem(ws) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function yd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(ws, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(ws);
  } catch {
  }
}
function bd(e, { clicks: t = [], seen: n = [] }) {
  const r = Wr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(jr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(jr(a)))].slice(-3e3)
  }, yd(r);
}
function ES(e, t) {
  const n = Wr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(jr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(jr(a))) }, yd(n);
}
let _o = null;
function MS(e) {
  return _o ?? (_o = (async () => {
    for (const t of Object.keys(Wr()))
      for (; ; ) {
        const n = Wr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, SS)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, TS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        ES(t, r);
      }
  })().finally(() => {
    _o = null;
  })), _o;
}
const wd = "reader-study-word", vd = "data-study-word", xS = 0.06, RS = 1e3, qr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), PS = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function IS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function NS(e) {
  const t = [...new Set(e.map(({ word: n }) => qr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => PS(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function AS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: wd,
    attrs: { [vd]: qr(n[0]) }
  }));
}
function _S(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (qr(s.word.word) !== qr(n)) continue;
    const a = nt(s.region, t, "translated"), i = a ? tt(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > xS) continue;
    const l = Math.max(1, kd(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function kd(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function $S({ region: e, word: t }) {
  const n = kd(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, RS);
}
const LS = 6e3, cc = 1e3, CS = 5e3;
function vs() {
  try {
    return Ze().studyWords ?? null;
  } catch {
    return null;
  }
}
function OS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function DS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function BS({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = A(null), s = $(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = vs();
    i && MS(i);
  }, []), a = $(() => {
    o.current ?? (o.current = window.setTimeout(s, CS));
  }, [s]);
  return C(() => {
    a();
    const i = () => {
      document.visibilityState === "hidden" && s();
    };
    return document.addEventListener("visibilitychange", i), () => {
      document.removeEventListener("visibilitychange", i), s();
    };
  }, [s, a]), C(() => {
    if (!e || !t.size || !n || !vs()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + cc : 0, c = d;
      const f = OS(), p = `${c}|${f}`;
      if (l < LS || i.has(p)) return;
      i.add(p);
      const k = DS(t, c, f);
      k.length && (bd(e, { seen: k }), a());
    }, cc);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const ks = 6, $o = 8;
function FS(e, t, n) {
  const r = e.top - ks - t.height;
  return {
    left: Math.max($o, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - $o)),
    top: r >= $o ? r : e.bottom + ks
  };
}
function zS({ place: { word: e }, anchor: t }) {
  const n = A(null), [r, o] = _({ left: t.left, top: t.bottom + ks });
  return Le(() => {
    const s = n.current;
    s && o(FS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function HS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = qe(), c = W(() => IS(e), [e]), l = W(() => new Map([...c].map(([k, y]) => [k, NS(y)])), [c]), u = BS({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = _(null);
  C(() => f(null), [i, c]), C(() => {
    if (!n || !c.size) return;
    const k = (b) => {
      var H, U, Y;
      const w = b.target, v = Ut(w), g = Kn(b), S = (H = g.target) == null ? void 0 : H.closest(`[${De}]`), E = Number(S == null ? void 0 : S.getAttribute(De)), M = l.get(E), P = v ? null : w == null ? void 0 : w.closest(`.${wd}`), I = P ? { text: P.getAttribute(vd) || "", rect: P.getBoundingClientRect() } : v && (S == null ? void 0 : S.getAttribute(Oe)) === "translated" && M ? gd(S, M, g.clientX, g.clientY) : null, R = S == null ? void 0 : S.getBoundingClientRect();
      if (!I || !(R != null && R.width) || !R.height || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((U = window.getSelection) == null ? void 0 : U.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const T = _S(c.get(E) ?? [], t, I.text, { x: (g.clientX - R.left) / R.width, y: (g.clientY - R.top) / R.height });
      if (!T || (f({ place: T, anchor: (v == null ? void 0 : v.project(I.rect)) ?? I.rect }), !r || !vs())) return;
      const { word: { lemma: x, word: N, zh: D, kind: O }, region: z } = T;
      bd(r, {
        clicks: [{
          click_id: `c_${((Y = crypto.randomUUID) == null ? void 0 : Y.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: N,
          zh: D,
          kind: O,
          page: E,
          block_id: z.itemId,
          sentence: $S(T),
          clicked_at: Date.now()
        }]
      }), u();
    }, y = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", k), n.addEventListener("scroll", y, { passive: !0 }), m.addEventListener("wheel", y, { passive: !0 }), document.addEventListener("keydown", y), () => {
      m.removeEventListener("click", k), n.removeEventListener("scroll", y), m.removeEventListener("wheel", y), document.removeEventListener("keydown", y);
    };
  }, [n, c, l, t, r, o, u]);
  const p = W(() => ({
    textMarks: c.size ? (k, { page: y, pane: m }) => {
      const b = m === "translated" ? l.get(y) : null;
      return b ? AS(k, b) : [];
    } : void 0,
    book: c.size ? { words: (k, y) => y === "translated" ? l.get(k) ?? null : null } : void 0
  }), [c, l]);
  return it(p), d ? /* @__PURE__ */ h(zS, { ...d }) : null;
}
const US = { id: "study", title: "学习版（点词看意思）", Component: HS };
function jS() {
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
const lc = { figure: "图", table: "表", formula: "公式", text: "文字" }, It = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function da(e, t, n) {
  const r = nt(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = lu({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function WS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = nt(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = lu({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function qS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function KS(e, t) {
  const n = (o) => {
    const s = We(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function XS({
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
  const c = t.find((T) => T.itemId === e) ?? null, l = W(() => c ? KS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = _(It.indexOf(1)), p = It[d], k = A(null), [y, m] = _(0);
  Le(() => {
    const T = k.current;
    if (!T) return;
    const x = () => m(T.clientWidth);
    x();
    const N = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return N == null || N.observe(T), () => N == null ? void 0 : N.disconnect();
  }, []);
  const b = $((T) => {
    const x = l[u + T];
    x && a(x.itemId);
  }, [l, u, a]);
  C(() => {
    const T = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), b(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), b(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((N) => Math.min(It.length - 1, N + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((N) => Math.max(0, N - 1));
      else if (x.key === "0")
        x.preventDefault(), f(It.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", T, !0), () => window.removeEventListener("keydown", T, !0);
  }, [i, b]), C(() => {
    const T = k.current;
    if (!T) return;
    const x = (N) => {
      !N.ctrlKey && !N.metaKey || (N.preventDefault(), f((D) => Math.max(0, Math.min(It.length - 1, D + (N.deltaY < 0 ? 1 : -1)))));
    };
    return T.addEventListener("wheel", x, { passive: !1 }), () => T.removeEventListener("wheel", x);
  }, []);
  const w = A(null);
  if (!c) return null;
  const v = We(c), g = o.map((T) => ({
    pane: T,
    pdf: (T === "translated" && s ? r.source : r[T]) ?? null,
    where: da(c, n, T)
  })).filter((T) => !!(T.pdf && T.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, E * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), P = g.length ? qS(Math.max(120, (y - S * (g.length - 1) - 32) / g.length), M, g.map((T) => T.where.aspect)) : 0, I = ((R = g[0]) == null ? void 0 : R.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${lc[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          lc[v] ?? "这一块",
          " · 第 ",
          I,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Dt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ h(Os, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Dt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ h(gl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Dt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((T) => Math.max(0, T - 1)), children: /* @__PURE__ */ h(yl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(It.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Dt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === It.length - 1, onClick: () => f((T) => Math.min(It.length - 1, T + 1)), children: /* @__PURE__ */ h(bl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Dt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(xt, { ...xe, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: k,
          className: "reader-zoom-body",
          onPointerDown: (T) => {
            const x = k.current;
            !x || T.button !== 0 || (w.current = { x: T.clientX, y: T.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(T.pointerId));
          },
          onPointerMove: (T) => {
            const x = k.current, N = w.current;
            !x || !N || (x.scrollLeft = N.left - (T.clientX - N.x), x.scrollTop = N.top - (T.clientY - N.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: g.length && y ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: g.map(({ pane: T, pdf: x, where: N }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: T === "source" ? "原文" : "译文" }) : null,
            T === "translated" && s ? /* @__PURE__ */ h(Sd, { layout: s, pdf: x, where: N, cssWidth: P * p }) : /* @__PURE__ */ h(
              or,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: N.page,
                region: N.fraction,
                cssWidth: P * p,
                label: `${T === "source" ? "原文" : "译文"}第 ${N.page} 页`
              }
            )
          ] }, T)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Sd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(or, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          Qs,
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
const VS = 4e3;
function YS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Vr(i)) continue;
    const c = nt(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? tt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function GS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${De}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Oe) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Vr(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = YS(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function JS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = da(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return aa({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function ZS(e, t, { put: n, teachBlocked: r }) {
  var f, p;
  const o = { key: "whiteboard", label: "放上白板", icon: wl }, s = Ft();
  if (s) {
    const k = s.text.slice(0, VS), y = (f = ar()[0]) == null ? void 0 : f.rects[0], m = y ? ao(e.regions, e.metadata, s.pane, s.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 }) : null, b = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, w = (v) => {
      var g, S;
      (S = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || S.removeAllRanges(), n(v);
    };
    return [
      { ...o, onSelect: () => w({ kind: "quote", text: k, source: b }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => w({ kind: "teach", text: k, source: b }) }
    ];
  }
  const a = GS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((p = da(i, e.metadata, c)) == null ? void 0 : p.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => JS(e, i, c), d = We(i) === "formula" ? al(Cf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const QS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, eT = mn(() => import("./ReaderWhiteboardPanel-DoqF5RRo.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Ss = { id: "whiteboard", label: "白板", short: "白板", Icon: wl, needsJob: !1 };
function tT() {
  const e = qe(), t = e.activePanel === Ss.id, n = ia(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => jS(), [r]), d = W(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = $((M) => {
    u.put(M), l(Ss.id);
  }, [u, l]), [p, k] = _(!1), y = $(() => k(!1), []);
  C(() => {
    t || k(!1);
  }, [t]);
  const m = ({ page: M, pane: P, region: I, canvas: R }) => {
    k(!1), f({ kind: "picture", source: { page: M, pane: P }, picture: () => aa({ ...i, loadTranslated: c.loadPdf }, { page: M, pane: P, region: I, canvas: R }) });
  }, b = W(() => ({
    onCrop: () => k(!0),
    ...t && QS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [w, v] = _(""), g = $((M) => ZS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, M, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), S = W(() => ({ menuItems: g, takesPointer: p }), [g, p]);
  if (it(S), !n) return null;
  const E = /* @__PURE__ */ h(Zn, { fallback: null, children: /* @__PURE__ */ h(eT, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: b, onUnsaved: v }) });
  return /* @__PURE__ */ L(Re, { children: [
    e.panelHost ? gn(E, e.panelHost) : E,
    p ? /* @__PURE__ */ h(zu, { then: "放上白板", onDone: m, onCancel: y }) : null,
    w && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      w,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const nT = {
  id: "whiteboard",
  title: "白板",
  Component: tT,
  panels: [Ss]
}, Td = "reader-xref", Ts = "data-xref", _n = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, rT = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${_n})`), oT = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Es(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function sT(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function aT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function iT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = We(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function cT(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function lT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = We(r), a = aT(r);
    if (s === "formula") {
      for (const k of a.matchAll(oT)) {
        const y = Es(k[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = rT.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = sT(i[1]), u = Es(i[2]), d = iT(e, o, l), f = [...d.map((k) => k.itemId), r.itemId], p = new Map(e.map((k, y) => [k.itemId, y]));
    f.sort((k, y) => (p.get(k) ?? 0) - (p.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: cT(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const uT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${_n})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${_n})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${_n})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${_n})\s*[）)]`, "g"), kind: () => "equation" }
];
function dT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of uT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Es(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function fT(e, t) {
  return dT(e, t).map((n) => ({ start: n.start, end: n.end, className: Td, attrs: { [Ts]: n.key } }));
}
const hT = { figure: "图", table: "表", equation: "式" };
function uc(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${hT[e.kind]} ${e.label}`;
}
const mT = 380, pT = 320, Zt = 8;
function gT(e, t, n) {
  const r = Math.max(Zt, Math.min(e.left, n.width - t.width - Zt)), o = e.bottom + Zt, s = o + t.height <= n.height - Zt ? o : Math.max(Zt, e.top - Zt - t.height);
  return { left: r, top: s };
}
function yT({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((p) => t.find((k) => k.itemId === p)).filter((p) => !!p);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of a) {
    const k = p === "translated" && !r.translated ? o : null, y = k ? r.source : r[p], m = y ? WS(s, n, p) : null;
    if (y && m) {
      i = { pdf: y, where: m, layout: k };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(mT, pT / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = gT(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: uc(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Sd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(or, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: uc(e.target) })
  ] });
}
const bT = 250;
function wT(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function vT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function kT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = _(null), [a, i] = _({ back: [], forward: [] }), c = A(a);
  c.current = a;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = $(() => {
    const { shellEl: p, primaryPane: k } = u.current;
    return on(p, k);
  }, []);
  C(() => {
    if (!e) return;
    const p = (v) => {
      var g, S;
      return (S = (g = v.target) == null ? void 0 : g.closest) == null ? void 0 : S.call(g, `.${Td}`);
    }, k = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (v) => {
      var M;
      const g = p(v);
      if (!g) return;
      const S = u.current.index.get(g.getAttribute(Ts) || "");
      if (!S) return;
      const E = ((M = g.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      k(), l.current = window.setTimeout(() => {
        const P = g.getBoundingClientRect();
        s({ target: S, pane: E, anchor: { left: P.left, top: P.top, right: P.right, bottom: P.bottom } });
      }, bT);
    }, m = (v) => {
      const g = p(v);
      !g || g.contains(v.relatedTarget) || (k(), s(null));
    }, b = (v) => {
      var P, I;
      const g = p(v);
      if (!g || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((P = window.getSelection) == null ? void 0 : P.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(g.getAttribute(Ts) || "");
      if (!S) return;
      v.preventDefault(), v.stopPropagation(), k(), s(null);
      const E = ((I = g.closest("[data-reader-pane]")) == null ? void 0 : I.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((R) => wT(R, M)), u.current.follow(S, E);
    }, w = () => {
      k(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      k(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = $((p) => {
    const k = d();
    if (!k) return !1;
    const y = vT(c.current, k, p);
    if (!y) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return zt(m, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: $(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: $(() => f("back"), [f])
  };
}
const ST = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function TT() {
  const e = qe(), t = W(() => lT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = $((a, i) => n(a.itemId, i, "引用"), [n]), o = kT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => fT(a, t) : void 0,
    shortcuts: ST
  }), [t]);
  return it(s), /* @__PURE__ */ L(Re, { children: [
    o.preview ? /* @__PURE__ */ h(yT, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(Q, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(il, { ...Ae, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const ET = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: TT }, dc = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Ed = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, MT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function xT(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Lo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ut(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? xT(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function mt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function fc(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function RT(e) {
  return e.role === "reviewer" ? `审校${Lo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Lo(e.range)}` : `翻译${Lo(e.range)}`;
}
function PT(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Ed[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = ut(l, r, u.map((d) => d.id), (d) => mt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = ut(c, r, [l], (d) => mt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return ut({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: RT(l) }, r, o, (p) => mt(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ut(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ut(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => mt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ut(s, r, t.ok_ids, (f) => mt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ut(u, r, d, (f) => mt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ut(s, r, o, (u) => mt(u, n, `${MT[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ut(s, r, o.slice(0, 1), (l) => mt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? fc(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ut(s, r, o.slice(0, 1), (l) => mt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? fc(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = ut(s, r, o.slice(0, 1), (l) => mt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function IT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function NT(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const AT = Ed, _T = 1800;
function $T() {
  let e = dc, t = [];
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
      a && t.push(s), e = PT(e, s), o();
    },
    finish() {
      e = IT(e), o();
    },
    reset(s = !0) {
      e = dc, s || (t = []), o();
    },
    recorded: () => t
  };
}
function LT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), _T) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Md(e, t) {
  return Xt(e.subscribe, () => e.get().pages[t]);
}
function CT(e) {
  return Xt(e.subscribe, e.get);
}
function OT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => $T(), [r]), s = Xt(o.subscribe, () => o.get().started), [a, i] = _(!0), [c, l] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = A(null), [p, k] = _("");
  C(() => {
    n && k(r);
  }, [n, r]);
  const y = p === r;
  C(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), C(() => {
    if (!s || !t) return;
    const b = El();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (v) => l(new Map(v.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), C(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = $((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = LT(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const DT = 58, BT = 96, FT = 720;
function zT(e) {
  const [t, n] = _(null);
  return Le(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= FT ? BT : DT;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function HT({ trace: e, shellEl: t, total: n }) {
  const r = CT(e.store), o = zT(t), [s, a] = _(0);
  if (C(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const k of Object.values(p.items)) (k.status === "done" || k.status === "skipped" || k.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return gn(
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: o,
        children: [
          /* @__PURE__ */ L("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${s}`),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Re, { children: [
              /* @__PURE__ */ L(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(sh, { ...Jr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(xt, { ...Ae, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const UT = 45, jT = 0.9;
function WT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function qT(e, t = !0) {
  const n = [...e], r = !t || WT() || typeof requestAnimationFrame != "function", [o, s] = _(r ? n.length : 0), a = A(e), i = A(o);
  return C(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const k = c - i.current, y = Math.max(UT, k / jT);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * p))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const hc = {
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
function KT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function XT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = qT(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function VT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(Q, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(xt, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function YT({ store: e, pageIdx: t }) {
  const n = Md(e, t);
  if (!n) return null;
  const { done: r, active: o } = NT(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${AT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function GT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && KT(t) ? /* @__PURE__ */ h(XT, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(Q, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${hc.skipped} · ${t.note}` : hc[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(VT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function JT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Md(e, o), [a, i] = _(null), c = A(e.get().fxSeq);
  if (C(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(GT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(YT, { store: e, pageIdx: o })
  ] });
}
function ZT() {
  const e = qe(), t = W(() => {
    try {
      return Ze().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = OT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: ah,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ h(JT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return it(l), o && s ? /* @__PURE__ */ h(HT, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const QT = { id: "translation-trace", title: "翻译过程", Component: ZT }, uo = [nk, sk, g0, E0, ET, US, L0, i0, Ak, nT, QT, H0, kS];
function fa(e = uo) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function eE(e, t = uo) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function tE(e) {
  const t = Qe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Re, { children: (e.tabs ?? fa()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Bt,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function nE(e) {
  const t = Qe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = fa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ L("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: p, onClick: k }) => /* @__PURE__ */ L(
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
          /* @__PURE__ */ h(u, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: l }),
          p ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: p }) : null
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
        children: /* @__PURE__ */ h(xt, { ...xe, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function rE(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function oE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function sE(e) {
  return e / 100 * window.innerHeight;
}
function aE(e) {
  return e / 100 * window.innerWidth;
}
function iE(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function $n({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = iE(n);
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
      r = oE(t, o);
      break;
    }
    case "em": {
      r = rE(t, o);
      break;
    }
    case "vh": {
      r = sE(o);
      break;
    }
    case "vw": {
      r = aE(o);
      break;
    }
  }
  return r;
}
function Je(e) {
  return parseFloat(e.toFixed(3));
}
function fn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Ms(e) {
  const { panels: t } = e, n = fn({ group: e });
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
      const u = $n({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Je(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = $n({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Je(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = $n({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Je(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = $n({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Je(u / n * 100);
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
function Fe(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function xs(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? cE : lE
  );
}
function cE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function lE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function xd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Rd(e, t) {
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
function uE({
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
    const { x: i, y: c } = Rd(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Fe(o, "No rect found"), o;
}
let kr;
function dE() {
  return kr === void 0 && (typeof matchMedia == "function" ? kr = !!matchMedia("(pointer:coarse)").matches : kr = !1), kr;
}
function Pd(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = xs(
    n,
    Array.from(t.children).filter(xd).map((k) => ({ element: k }))
  ).map(({ element: k }) => k), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, p = [];
  {
    let k = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (k++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = k), u = k));
  }
  if (d > 1) {
    let k = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        k++;
        const m = r.find(
          (b) => b.element === y
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = y.getBoundingClientRect();
            let v;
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
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (p.length) {
                case 0: {
                  v = [
                    g,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = p[0], M = uE({
                    orientation: n,
                    rects: [b, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  v = [
                    E,
                    M === b ? S : g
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
            for (const g of v) {
              let S = "width" in g ? g : g.element.getBoundingClientRect();
              const E = dE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < E) {
                const P = E - S.width;
                S = new DOMRect(
                  S.x - P / 2,
                  S.y,
                  S.width + P,
                  S.height
                );
              }
              if (S.height < E) {
                const P = E - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - P / 2,
                  S.width,
                  S.height + P
                );
              }
              const M = k <= l || k > u;
              !i && !M && a.push({
                group: e,
                groupSize: fn({ group: e }),
                panels: [f, m],
                separator: "width" in g ? void 0 : g,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = m, p = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === y
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        c = !0;
  }
  return a;
}
var Nt;
class Id {
  constructor() {
    Oa(this, Nt, {});
  }
  addListener(t, n) {
    const r = wn(this, Nt)[t];
    return r === void 0 ? wn(this, Nt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = wn(this, Nt)[t];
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
    Da(this, Nt, {});
  }
  removeListener(t, n) {
    const r = wn(this, Nt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Nt = new WeakMap();
let an = {
  cursorFlags: 0,
  state: "inactive"
};
const ha = new Id();
function jt() {
  return an;
}
function fE(e) {
  return ha.addListener("change", e);
}
function hE(e) {
  const t = an, n = { ...an };
  n.cursorFlags = e, an = n, ha.emit("change", {
    prev: t,
    next: n
  });
}
function cn(e) {
  const t = an;
  an = e, ha.emit("change", {
    prev: t,
    next: e
  });
}
const mE = (e) => e, Co = () => {
}, Nd = 1, Ad = 2, _d = 4, $d = 8, mc = 3, pc = 12;
let Sr;
function gc() {
  return Sr === void 0 && (Sr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Sr = !0)), Sr;
}
function pE({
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
        if (e && gc()) {
          const s = (e & Nd) !== 0, a = (e & Ad) !== 0, i = (e & _d) !== 0, c = (e & $d) !== 0;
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
    return gc() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const yc = /* @__PURE__ */ new WeakMap();
function ma(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = yc.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = pE({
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
  yc.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let gt = /* @__PURE__ */ new Map();
const Ld = new Id();
function gE(e) {
  gt = new Map(gt), gt.delete(e);
}
function bc(e, t) {
  for (const [n] of gt)
    if (n.id === e)
      return n;
}
function Lt(e, t) {
  for (const [n, r] of gt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Yt() {
  return gt;
}
function pa(e, t) {
  return Ld.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Mt(e, t, n) {
  const r = gt.get(e);
  gt = new Map(gt), gt.set(e, t), Ld.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Cd(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      cn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ma(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Lt(r.group.id, !0);
        Mt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function wc(e) {
  e.defaultPrevented || Cd(e.currentTarget);
}
function yE(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Rd(n, s.rect);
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
function bE(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function wE(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Sc(e),
    b: Sc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Fe(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: kc(vc(n.a)),
    b: kc(vc(n.b))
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
const vE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function kE(e) {
  const t = getComputedStyle(Od(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function SE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || kE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || vE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function vc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Fe(n, "Missing node"), SE(n)) return n;
  }
  return null;
}
function kc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Sc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Od(e);
  return t;
}
function Od(e) {
  const { parentNode: t } = e;
  return bE(t) ? t.host : t;
}
function TE(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function EE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!xd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (wE(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (TE(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ga(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Pd(o), a = yE(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && EE({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function ME(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ve(e, t, n = 0) {
  return Math.abs(Je(e) - Je(t)) <= n;
}
function pt(e, t) {
  return Ve(e, t) ? 0 : e > t ? 1 : -1;
}
function rn({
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
  if (pt(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      pt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Je(r), r;
}
function Xn({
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
  Fe(u != null, "Invalid first pivot index"), Fe(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, m = n[y];
        Fe(
          m,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const g = i[y];
          if (Fe(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, b)) {
            const S = v - g;
            pt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const y = e < 0 ? u : d, m = n[y];
        Fe(
          m,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const g = i[y];
          if (Fe(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, v)) {
            const S = g - b;
            pt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, m = n[y];
      Fe(
        m,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: w, collapsedSize: v, minSize: g } = m;
      if (w && pt(b, g) < 0)
        if (e > 0) {
          const S = g - v, E = S / 2, M = b + e;
          pt(M, g) < 0 && (e = pt(e, E) <= 0 ? 0 : S);
        } else {
          const S = g - v, E = 100 - S / 2, M = b - e;
          pt(M, g) < 0 && (e = pt(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[m];
      Fe(
        v != null,
        `Previous layout not found for panel index ${m}`
      );
      const g = rn({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: v,
        size: 100
      }) - v;
      if (b += g, m += y, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[y];
      Fe(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const w = b - m, v = rn({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: w
      });
      if (!Ve(b, v) && (f += b - v, l[y] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (ME(c, l))
    return o;
  {
    const y = e < 0 ? d : u, m = i[y];
    Fe(
      m != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = m + f, w = rn({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: m,
      size: b
    });
    if (l[y] = w, !Ve(w, b)) {
      let v = b - w, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const S = l[g];
        Fe(
          S != null,
          `Previous layout not found for panel index ${g}`
        );
        const E = S + v, M = rn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: S,
          size: E
        });
        if (Ve(S, M) || (v -= M - S, l[g] = M), Ve(v, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const p = Object.values(l).reduce(
    (y, m) => m + y,
    0
  );
  if (!Ve(p, 100, 0.1))
    return o;
  const k = Object.keys(o);
  return l.reduce((y, m, b) => (y[k[b]] = m, y), {});
}
function Wt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || pt(e[n], t[n]) !== 0)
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
      Fe(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Fe(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Fe(l != null, `No layout data found for index ${i}`);
    const u = rn({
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
      Fe(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = rn({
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
function Dd({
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
        groupSize: p,
        separatorToPanels: k
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: p,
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
    const f = s(), p = l.findIndex((m) => m.id === t), k = p === 0, y = p === l.length - 1;
    if (y && c < f && (k || l.slice(0, p).every((m, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && Ve(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = l.slice(0, p).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: Je(100 - m)
      };
    }
    return Xn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: k,
      separatorToPanels: y
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: k,
      derivedPanelConstraints: d
    }), b = qt({
      layout: m,
      panelConstraints: d
    });
    Wt(k, b) || Mt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      const { group: l } = n(), { element: u } = o(), d = fn({ group: l }), f = $n({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), p = Je(f / d * 100);
      i(p);
    }
  };
}
function Tc(e) {
  if (e.defaultPrevented)
    return;
  const t = Yt();
  ga(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Dd({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Ar(e) {
  const t = Yt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Bd({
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
      return r ? i : (Wt(i, l) || Mt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Ot(e, t) {
  const n = Ar(e), r = Lt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Fe(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Fe(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Bd({ groupId: n.id }).getLayout(), c = Xn({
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
  Wt(i, l) || Mt(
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
function Ec(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Ar(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Ot(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Ot(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Ot(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Ot(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Ot(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Ar(t), o = Lt(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Fe(c, "Matching separator not found");
        const l = i.get(c);
        Fe(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Fe(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Ot(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Ar(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Fe(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Ot(t, -100);
        break;
      }
    }
}
function Mc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Yt(), n = ga(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), cn({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Fd({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: p } = u, { disableCursor: k } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: g,
      layout: S,
      separatorToPanels: E
    } = b;
    if (v && S && E) {
      const M = Xn({
        delta: y,
        initialLayout: m,
        panelConstraints: v,
        pivotIndices: l.panels.map((P) => p.indexOf(P)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Wt(M, S)) {
        if (y !== 0 && !k)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? Nd : Ad;
              break;
            }
            case "vertical": {
              i |= y < 0 ? _d : $d;
              break;
            }
          }
      } else
        Mt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: g,
          layout: M,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & mc : c |= i & mc, t.movementY === 0 ? c |= a & pc : c |= i & pc, hE(c), ma(e);
}
function xc(e) {
  const t = Yt(), n = jt();
  switch (n.state) {
    case "active":
      Fd({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Rc(e) {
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
        cn({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = Lt(s.group.id, !0);
          Mt(s.group, a, {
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
      Fd({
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
      const s = ga(e, n);
      s.length === 0 ? t.state !== "inactive" && cn({
        cursorFlags: 0,
        state: "inactive"
      }) : cn({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), ma(e.currentTarget);
      break;
    }
  }
}
function Pc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        cn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ic(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Cd(e.currentTarget) && e.preventDefault();
}
function Nc(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Je(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Je((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function xE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = fn({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Je(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function RE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function PE({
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
        const p = f / 100 * n, k = Je(
          p / t * 100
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
      u[d] = Je(
        f / s * l
      );
    }
  else {
    const d = Je(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function IE(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Qt = /* @__PURE__ */ new Map();
function NE(e) {
  let t = !0;
  Fe(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((k) => {
    for (const y of k) {
      const { borderBoxSize: m, target: b } = y;
      if (b === e.element) {
        if (t) {
          const w = fn({ group: e });
          if (w === 0)
            return;
          const v = Lt(e.id);
          if (!v)
            return;
          const g = Ms(e), S = v.defaultLayoutDeferred ? Nc(g) : v.layout, E = PE({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: S
          }), M = qt({
            layout: E,
            panelConstraints: g
          });
          if (!v.defaultLayoutDeferred && Wt(v.layout, M) && RE(
            v.derivedPanelConstraints,
            g
          ) && v.groupSize === w)
            return;
          Mt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: w,
            layout: M,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        xE(e, b, m);
    }
  });
  s.observe(e.element), e.panels.forEach((k) => {
    Fe(
      !r.has(k.id),
      `Panel ids must be unique; id "${k.id}" was used more than once`
    ), r.add(k.id), k.onResize && s.observe(k.element);
  });
  const a = fn({ group: e }), i = Ms(e), c = e.panels.map(({ id: k }) => k).join(",");
  let l = e.mutableState.defaultLayout;
  l && (IE(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Nc(i), d = qt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Qt.set(
    f,
    (Qt.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return Pd(e).forEach((k) => {
    k.separator && p.set(k.separator, k.panels);
  }), Mt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((k) => {
    Fe(
      !o.has(k.id),
      `Separator ids must be unique; id "${k.id}" was used more than once`
    ), o.add(k.id), k.element.addEventListener("keydown", Ec);
  }), Qt.get(f) === 1 && (f.addEventListener("contextmenu", wc, !0), f.addEventListener("dblclick", Tc, !0), f.addEventListener("pointerdown", Mc, !0), f.addEventListener("pointerleave", xc), f.addEventListener("pointermove", Rc), f.addEventListener("pointerout", Pc), f.addEventListener("pointerup", Ic, !0)), function() {
    t = !1, Qt.set(
      f,
      Math.max(0, (Qt.get(f) ?? 0) - 1)
    ), gE(e), e.separators.forEach((k) => {
      k.element.removeEventListener("keydown", Ec);
    }), Qt.get(f) || (f.removeEventListener(
      "contextmenu",
      wc,
      !0
    ), f.removeEventListener(
      "dblclick",
      Tc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Mc,
      !0
    ), f.removeEventListener("pointerleave", xc), f.removeEventListener("pointermove", Rc), f.removeEventListener("pointerout", Pc), f.removeEventListener("pointerup", Ic, !0)), s.disconnect();
  };
}
function AE() {
  const [e, t] = _({}), n = $(() => t({}), []);
  return [e, n];
}
function ya(e) {
  const t = ol();
  return `${e ?? t}`;
}
const Gt = typeof window < "u" ? Le : C;
function Bn(e) {
  const t = A(e);
  return Gt(() => {
    t.current = e;
  }, [e]), $(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ba(...e) {
  return Bn((t) => {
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
function wa(e) {
  const t = A({ ...e });
  return Gt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const zd = Kt(null);
function _E(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: mE
  });
  _s(t, () => n.current, []), Gt(() => {
    Object.assign(
      n.current,
      Bd({ groupId: e })
    );
  });
}
function Hd({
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
  ...p
}) {
  const k = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = Bn((T) => {
    Wt(k.current.onLayoutChange, T) || (k.current.onLayoutChange = T, c == null || c(T));
  }), m = Bn(
    (T, x) => {
      Wt(k.current.onLayoutChanged, T) || (k.current.onLayoutChanged = T, l == null || l(T, { isUserInteraction: x }));
    }
  ), b = ya(i), w = A(null), [v, g] = AE(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = ba(w, s);
  _E(b, a);
  const M = Bn(
    (T, x) => {
      const N = jt(), D = bc(T), O = Lt(T);
      if (O) {
        let z = !1;
        switch (N.state) {
          case "active": {
            z = N.hitRegions.some(
              (H) => H.group === D
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[x] ?? 1,
          pointerEvents: z ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), P = wa({
    defaultLayout: n,
    disableCursor: r
  }), I = W(
    () => ({
      get disableCursor() {
        return !!P.disableCursor;
      },
      getPanelStyles: M,
      id: b,
      orientation: u,
      registerPanel: (T) => {
        const x = S.current;
        return x.panels = xs(u, [
          ...x.panels,
          T
        ]), g(), () => {
          x.panels = x.panels.filter(
            (N) => N !== T
          ), g();
        };
      },
      registerSeparator: (T) => {
        const x = S.current;
        return x.separators = xs(u, [
          ...x.separators,
          T
        ]), g(), () => {
          x.separators = x.separators.filter(
            (N) => N !== T
          ), g();
        };
      },
      updatePanelProps: (T, { disabled: x }) => {
        const N = S.current.panels.find(
          (z) => z.id === T
        );
        N && (N.panelConstraints.disabled = x);
        const D = bc(b), O = Lt(b);
        D && O && Mt(D, {
          ...O,
          derivedPanelConstraints: Ms(D)
        });
      },
      updateSeparatorProps: (T, {
        disabled: x,
        disableDoubleClick: N
      }) => {
        const D = S.current.separators.find(
          (O) => O.id === T
        );
        D && (D.disabled = x, D.disableDoubleClick = N);
      }
    }),
    [M, b, g, u, P]
  ), R = A(null);
  return Gt(() => {
    const T = w.current;
    if (T === null)
      return;
    const x = S.current;
    let N;
    if (P.defaultLayout !== void 0 && Object.keys(P.defaultLayout).length === x.panels.length) {
      N = {};
      for (const ee of x.panels) {
        const G = P.defaultLayout[ee.id];
        G !== void 0 && (N[ee.id] = G);
      }
    }
    const D = {
      disabled: !!o,
      element: T,
      id: b,
      mutableState: {
        defaultLayout: N,
        disableCursor: !!P.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    R.current = D;
    const O = NE(D), { defaultLayoutDeferred: z, derivedPanelConstraints: H, layout: U } = Lt(D.id, !0);
    !z && H.length > 0 && (y(U), m(U, !1));
    const Y = pa(b, (ee) => {
      const { defaultLayoutDeferred: G, derivedPanelConstraints: ae, layout: de } = ee.next;
      if (G || ae.length === 0)
        return;
      const ge = D.panels.map(({ id: fe }) => fe).join(",");
      D.mutableState.layouts[ge] = de, ae.forEach((fe) => {
        if (fe.collapsible) {
          const { layout: _e } = ee.prev ?? {};
          if (_e) {
            const re = Ve(
              fe.collapsedSize,
              de[fe.panelId]
            ), ue = Ve(
              fe.collapsedSize,
              _e[fe.panelId]
            );
            re && !ue && (D.mutableState.expandedPanelSizes[fe.panelId] = _e[fe.panelId]);
          }
        }
      });
      const pe = jt().state !== "active";
      y(de), pe && m(de, ee.isUserInteraction);
    });
    return () => {
      R.current = null, O(), Y();
    };
  }, [
    o,
    b,
    m,
    y,
    u,
    v,
    P
  ]), C(() => {
    const T = R.current;
    T && (T.mutableState.defaultLayout = n, T.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(zd.Provider, { value: I, children: /* @__PURE__ */ h(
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
Hd.displayName = "Group";
function va() {
  const e = Tt(zd);
  return Fe(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function $E(e, t) {
  const { id: n } = va(), r = A({
    collapse: Co,
    expand: Co,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Co
  });
  _s(t, () => r.current, []), Gt(() => {
    Object.assign(
      r.current,
      Dd({ groupId: n, panelId: e })
    );
  });
}
function Rs({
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
  style: p,
  ...k
}) {
  const y = !!c, m = ya(c), b = wa({
    disabled: s
  }), w = A(null), v = ba(w, a), {
    getPanelStyles: g,
    id: S,
    orientation: E,
    registerPanel: M,
    updatePanelProps: P
  } = va(), I = d !== null, R = Bn(
    (D, O, z) => {
      d == null || d(D, c, z);
    }
  );
  Gt(() => {
    const D = w.current;
    if (D !== null) {
      const O = {
        element: D,
        id: m,
        idIsStable: y,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: I ? R : void 0,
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
      return M(O);
    }
  }, [
    i,
    n,
    r,
    o,
    I,
    m,
    y,
    l,
    u,
    R,
    M,
    b
  ]), C(() => {
    P(m, { disabled: s });
  }, [s, m, P]), $E(m, f);
  const T = () => {
    const D = g(S, m);
    if (D)
      return JSON.stringify(D);
  }, x = Xt(
    (D) => pa(S, D),
    T,
    T
  );
  let N;
  return x ? N = JSON.parse(x) : o !== void 0 ? N = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : N = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...k,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: v,
      style: {
        ...LE,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...N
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
Rs.displayName = "Panel";
const LE = {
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
function CE({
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
      layout: Xn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = qt({
      layout: Xn({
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
function Ud({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = ya(s), l = wa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, p] = _("inactive"), [k, y] = _(!1), m = A(null), b = ba(m, o), {
    disableCursor: w,
    id: v,
    orientation: g,
    registerSeparator: S,
    updateSeparatorProps: E
  } = va(), M = g === "horizontal" ? "vertical" : "horizontal";
  Gt(() => {
    const R = m.current;
    if (R !== null) {
      const T = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: R,
        id: c
      }, x = S(T), N = fE(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (z) => z.separator === T
            ) ? O.next.state : "inactive"
          );
        }
      ), D = pa(
        v,
        (O) => {
          const { derivedPanelConstraints: z, layout: H, separatorToPanels: U } = O.next, Y = U.get(T);
          if (Y) {
            const ee = Y[0], G = Y.indexOf(ee);
            d(
              CE({
                layout: H,
                panelConstraints: z,
                panelId: ee.id,
                panelIndex: G
              })
            );
          }
        }
      );
      return () => {
        N(), D(), x();
      };
    }
  }, [v, c, S, l]), C(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let P;
  n && !w && (P = "not-allowed");
  let I;
  if (n)
    I = "disabled";
  else
    switch (f) {
      case "active": {
        I = "active";
        break;
      }
      default:
        k ? I = "focus" : I = f;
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
      "data-separator": I,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: P,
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
Ud.displayName = "Separator";
const ka = 30, Sa = 65, Vn = 50, OE = 100 - Sa, DE = 100 - ka;
function BE(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Sa, Math.max(ka, t)) : Vn;
}
function Ta(e) {
  return 100 - e;
}
function en(e) {
  return `${e}%`;
}
const Ea = "reader-document", Yn = "reader-assistant", jd = "retainpdf.reader.ai-split-layout.v1", FE = {
  [Ea]: Ta(Vn),
  [Yn]: Vn
};
function Ma(e) {
  const t = BE(e == null ? void 0 : e[Yn]);
  return {
    [Ea]: Ta(t),
    [Yn]: t
  };
}
function zE() {
  try {
    const e = JSON.parse(localStorage.getItem(jd) || "null");
    return Ma(e);
  } catch {
    return FE;
  }
}
function HE(e) {
  try {
    localStorage.setItem(jd, JSON.stringify(Ma(e)));
  } catch {
  }
}
function Oo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Ma(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Yn]}vw`
  );
}
function UE() {
  const e = A(null), [t] = _(zE);
  Le(() => {
    const o = e.current;
    return Oo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = $((o) => {
    Oo(e.current, o);
  }, []), r = $((o, s) => {
    Oo(e.current, o), s.isUserInteraction && HE(o);
  }, []);
  return /* @__PURE__ */ L(
    Hd,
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
          Rs,
          {
            id: Ea,
            defaultSize: en(Ta(Vn)),
            minSize: en(OE),
            maxSize: en(DE)
          }
        ),
        /* @__PURE__ */ h(
          Ud,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Rs,
          {
            id: Yn,
            defaultSize: en(Vn),
            minSize: en(ka),
            maxSize: en(Sa)
          }
        )
      ]
    }
  );
}
function jE({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = _(!1);
  if (C(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const s = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ L("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ L("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(Q, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function WE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(jE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Re, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ L("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ L("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ h(Q, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function qE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function KE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function XE() {
  const [e, t] = _(!1), n = ol(), r = A(null), o = sr(), s = W(() => [...mg, ...Zb(o)], [o]);
  return C(() => {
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
  }, [e]), C(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || qE(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ L("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 })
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ L("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: a.title }),
            /* @__PURE__ */ h("ul", { children: a.items.map((i) => /* @__PURE__ */ L("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: KE(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const VE = ["source", "sideBySide", "translated"], YE = { source: "", translated: "", sideBySide: "" };
function GE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = _r(e.sourceUrl), n = _r(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Ph({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function JE(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? GE(e) : YE,
    [e]
  ), o = W(
    () => VE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = $(async (a) => {
    if (!e) return;
    const i = _r(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Rh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Ih(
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
        Nh(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const ZE = {
  source: cl,
  sideBySide: ll,
  translated: ul
}, QE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function eM(e) {
  const t = Qe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = JE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = Pf[i], l = _r(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : If(i, r), p = ZE[i];
    return /* @__PURE__ */ L(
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
          /* @__PURE__ */ h(p, { ...xe, "aria-hidden": !0 }),
          /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
              QE[i],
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
const tM = "retainpdf:reader:bookmarks:v1:", nM = 200;
function xa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Wd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${tM}${t}` : "";
}
function rM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Fn(e, t = xa()) {
  const n = Wd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = rM(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Ps = /* @__PURE__ */ new Set();
function oM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ps.add(n), () => {
    Ps.delete(n);
  };
}
function Is(e, t, n) {
  const r = Wd(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, nM);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Ps]) s(e);
  return o;
}
function sM(e, t, n = "", { storage: r = xa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Fn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Is(e, s.filter((i) => i.page !== a), r) : Is(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function aM(e, t, n = xa()) {
  return Is(e, Fn(e, n).filter((r) => r.page !== t), n);
}
function qd(e, t) {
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
function fo(e, t) {
  const [n, r] = _(() => Fn(e));
  C(() => (r(Fn(e)), oM(e, () => r(Fn(e)))), [e]);
  const o = $((a) => {
    r(sM(e, a, qd(t, a)));
  }, [e, t]), s = $((a) => r(aM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function iM({ filled: e }) {
  return e ? /* @__PURE__ */ h(ih, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(ch, { ...xe, "aria-hidden": !0 });
}
function cM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = fo(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Bt,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(iM, { filled: l })
    }
  ) });
}
const Ac = ["ask"];
function lM(e) {
  const t = (n) => {
    const r = Ac.indexOf(n.id);
    return r < 0 ? Ac.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Gn = Kt(null), uM = ["ink", "ask"];
function ln({
  place: e,
  active: t = null,
  extensions: n = uo,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? lM(n) : n, [i, c] = _(null), l = sr(), u = Tt(Gn), d = e === "compare" || u == null ? void 0 : u.part, f = (w) => !d || !!o || uM.includes(w) === (d === "bar"), p = (w) => {
    var v;
    return (((v = l.find((g) => g.id === w)) == null ? void 0 : v.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, k = () => c(null), y = (() => {
    if (!i) return null;
    for (const { id: w } of a)
      for (const v of p(w)) {
        if (`${w}:${v.key}:popup` === i && v.popup) return v.popup(k);
        if (`${w}:${v.key}:dropdown` === i && v.dropdown) return v.dropdown(k);
      }
    return null;
  })(), m = A(null);
  C(() => {
    if (!i) return;
    const w = (g) => {
      var S;
      (S = m.current) != null && S.contains(g.target) || k();
    }, v = (g) => {
      g.key === "Escape" && k();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", v), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", v);
    };
  }, [i]);
  const b = a.map((w) => {
    const v = p(w.id), g = e === "side" && !o && d !== "bar" ? fa([w]) : [];
    return !v.length && !g.length ? null : /* @__PURE__ */ L(Xr, { children: [
      v.map((S) => {
        var P;
        const E = `${w.id}:${S.key}`, M = S.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Bt,
            {
              name: d === "more" ? S.label : void 0,
              note: (P = s == null ? void 0 : s[S.key]) == null ? void 0 : P.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (s == null ? void 0 : s[S.key]) ?? (S.title || S.label),
              disabled: !!(s != null && s[S.key]),
              "aria-pressed": !!S.pressed || i === `${E}:popup`,
              "aria-expanded": S.popup ? i === `${E}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var I, R;
                if (S.popup) {
                  c((T) => T === `${E}:popup` ? null : `${E}:popup`);
                  return;
                }
                (I = S.onClick) == null || I.call(S), k(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Ko, { ...Lr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(M, { ...xe, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            Q,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${E}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((I) => I === `${E}:dropdown` ? null : `${E}:dropdown`),
              children: /* @__PURE__ */ h(Ko, { ...Lr, "aria-hidden": !0 })
            }
          ) : null
        ] }, E);
      }),
      g.length ? /* @__PURE__ */ h(tE, { active: t, tabs: g, named: d === "more" }) : null
    ] }, w.id);
  }).filter(Boolean);
  return b.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    b,
    y ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: y }) : null
  ] }) : null;
}
function dM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function _c({ close: e, ...t }) {
  var a, i;
  const n = Qe(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Bt,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: dM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(lh, { ...xe, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Bt,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(uh, { ...xe, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Bt,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(dh, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function fM({ mode: e = "compare", ...t }) {
  var d;
  const n = Qe(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Ct, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : jm(r), i = s ? !s.shut && s.zoom > 0.86 : r > Dl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < eo - 1e-3, l = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : l ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Q,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Br(r, -1)),
        children: /* @__PURE__ */ h(yl, { ...xe, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      Q,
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
      Q,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Br(r, 1)),
        children: /* @__PURE__ */ h(bl, { ...xe, "aria-hidden": !0 })
      }
    )
  ] });
}
function hM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = _(!1), [a, i] = _(`${e}`);
  C(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(Yl(l, n));
  };
  return o ? /* @__PURE__ */ L(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (l) => {
        l.preventDefault(), c();
      },
      children: [
        /* @__PURE__ */ h(
          nr,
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
        /* @__PURE__ */ L("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    Q,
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
const mM = 14;
function pM(e, t, n) {
  return t + 2 * (Math.max(e, n) + mM);
}
function gM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function yM(e, t) {
  const [n, r] = _(0), o = A([]);
  Le(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = pM(c("start"), c("center"), c("end")), r(gM(n, o.current, i.clientWidth));
  }, a = A(s);
  return a.current = s, Le(() => {
    a.current();
  }), Le(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
const bM = 72, wM = 2e3, vM = 24, $c = 0.08;
function kM(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * $c, right: o - (o - r) * $c }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function SM(e) {
  return e >= vM ? !1 : e <= -40 ? !0 : null;
}
function TM(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(rr())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return kM({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function EM(e) {
  const [t, n] = _(!0), [r, o] = _(""), s = A({ near: !1, keyboard: !1, since: 0 });
  return C(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = s.current;
    c.since = performance.now();
    let l = i.getBoundingClientRect().bottom;
    const u = () => {
      l = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, p = !0;
    const k = (g) => {
      p = g, n(g);
    }, y = (g) => {
      const S = g.target;
      if (!(S instanceof HTMLElement) || !S.classList.contains(Hs)) return;
      const E = { top: S.scrollTop, height: S.scrollHeight }, M = d;
      if (d = E, !M || M.height !== E.height) return;
      const P = E.top - M.top;
      f = Math.sign(P) === Math.sign(f) ? f + P : P;
      const I = SM(f);
      I !== null && (I ? k(!0) : !c.near && !c.keyboard && performance.now() - c.since >= wM && (p && o(TM(a, i).join(" ")), k(!1)));
    }, m = (g) => {
      g.pointerType !== "touch" && (c.near = l - g.clientY < bM, c.near && k(!0));
    }, b = () => {
      c.near = !1;
    }, w = (g) => {
      c.keyboard = g.target instanceof Element && g.target.matches(":focus-visible"), c.keyboard && k(!0);
    }, v = () => {
      c.keyboard = !1;
    };
    return a.addEventListener("focusin", w), a.addEventListener("focusout", v), a.addEventListener("pointerdown", v), i.addEventListener("scroll", y, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", b), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", w), a.removeEventListener("focusout", v), a.removeEventListener("pointerdown", v), i.removeEventListener("scroll", y, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", b), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function MM(e) {
  var y;
  const t = Qe(), n = yn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (y = e.book) != null && y.on ? e.book : null, l = A(null), u = A(null), d = yM(l, c ? "book" : "pages"), { shown: f, covering: p } = EM(l), k = /* @__PURE__ */ h(fM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, "data-revealed": f || c ? "true" : "false", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", "data-fades": p.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        cM,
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
    /* @__PURE__ */ L("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Os, { ...xe, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(hM, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(gl, { ...xe, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(_c, { spread: e.spread, book: e.book }) : null,
      d < 2 ? k : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", "data-fades": p.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(Gn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Wb, { children: (m) => /* @__PURE__ */ L(Re, { children: [
        d > 1 ? k : null,
        /* @__PURE__ */ h(_c, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(Gn.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Bt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, w;
          m(), (w = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || w.click();
        }, children: /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(XE, {}) })
    ] })
  ] });
}
function Lc(e) {
  var t, n;
  return Ul(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function xM(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: Lc(Ge(e))
  }));
  C(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Lc(Ge(e))
    });
  }, [e]), C(() => {
    t.scope === e && _t(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = $((o) => {
    n((s) => ({
      scope: s.scope,
      panel: typeof o == "function" ? o(s.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Ns = "download-toast";
function RM({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ L("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ L("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function PM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    qo.dismiss(Ns);
    return;
  }
  qo.custom(
    () => /* @__PURE__ */ h(RM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Ns, duration: 1 / 0 }
  );
}
function IM() {
  const e = $((t) => {
    t && (t.setState = PM, t.hide = () => qo.dismiss(Ns));
  }, []);
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(Hf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Cc = { itemId: null, origin: null };
function NM() {
  let e = Cc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Cc : { itemId: n, origin: r };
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
const Oc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, AM = [];
function _M({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(Q, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(pl, { ...xe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function $M({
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
  var P;
  const p = ((P = Qe()) == null ? void 0 : P.regions) ?? AM, k = W(() => Hg(p, a), [p, a]), [y, m] = _(-1);
  C(() => m(-1), [a]);
  const b = A(null), w = A(null), v = A(n);
  v.current = n, C(() => {
    if (c) return;
    const I = (T) => {
      var N, D;
      const x = T.target;
      !x || (N = w.current) != null && N.contains(x) || (D = x.closest) != null && D.call(x, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, R = (T) => {
      T.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", I, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", I, !0), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const g = A(null);
  C(() => {
    var I;
    e === "search" && ((I = b.current) == null || I.focus());
  }, [e, i]), C(() => {
    var I, R, T;
    e === "search" && y >= 0 && ((T = (R = (I = g.current) == null ? void 0 : I.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || T.call(R, { block: "nearest" }));
  }, [e, y]);
  const S = (I) => {
    const R = k[I];
    R && (m(I), r(R.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], M = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: w, className: "reader-finder", "data-finder-tab": M, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Oc[M]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((I) => /* @__PURE__ */ L(Q, { className: "reader-finder-tab", role: "tab", "aria-selected": M === I, onClick: () => t(I), children: [
        Oc[I],
        I === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, I)) }),
      /* @__PURE__ */ h(Q, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(xt, { ...xe, "aria-hidden": !0 }) })
    ] }),
    M === "bookmarks" ? l : M === "visited" ? u : M === "issues" ? d : null,
    M !== "search" ? null : /* @__PURE__ */ L(Re, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          nr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (I) => s(I.target.value),
            onKeyDown: (I) => {
              ro(I.nativeEvent) || (I.key === "Enter" ? (I.preventDefault(), S(Ug(y, k.length, I.shiftKey))) : I.key === "Escape" && (I.preventDefault(), c ? I.currentTarget.blur() : n())), I.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: k.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${k.length >= 200 ? "200+ 处，只列前 200 处" : `${k.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: k.map((I, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Q, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === y ? "true" : void 0, onClick: () => S(R), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          I.snippet.slice(0, I.at),
          /* @__PURE__ */ h("mark", { children: I.snippet.slice(I.at, I.at + I.length) }),
          I.snippet.slice(I.at + I.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: I.page })
      ] }) }, I.itemId)) })
    ] })
  ] });
}
const LM = { part: "bar" }, CM = ["ask"];
function OM({ active: e, margins: t = !1 }) {
  const n = Qe(), r = A(null), o = sr().some(({ contribution: l }) => {
    var u;
    return (u = l.margin) == null ? void 0 : u.length;
  }), s = Gk(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = _(!1), c = W(() => ({ part: "more", close: () => i(!1) }), []);
  return C(() => {
    if (!a) return;
    const l = () => i(!1), u = (f) => {
      var p;
      (p = r.current) != null && p.contains(f.target) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u, !0), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u, !0), document.removeEventListener("keydown", d);
    };
  }, [a]), /* @__PURE__ */ L("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": s ? "true" : void 0, "data-open": a ? "true" : void 0, children: [
    s ? null : /* @__PURE__ */ h(Gn.Provider, { value: LM, children: /* @__PURE__ */ h(ln, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      Q,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((l) => !l),
        children: s ? /* @__PURE__ */ h(Os, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(dl, { ...xe, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !a,
        onClick: (l) => {
          l.target.closest("button:not([aria-expanded])") && i(!1);
        },
        children: [
          /* @__PURE__ */ L(Gn.Provider, { value: c, children: [
            s ? /* @__PURE__ */ h(ln, { place: "side", only: CM }) : null,
            /* @__PURE__ */ h(ln, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(eM, {})
        ]
      }
    )
  ] });
}
const Dc = 4, DM = 0.25;
function BM(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Dc ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * DM) && s.push(i);
  const a = s.filter((i) => i <= t + Dc).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const FM = 4e3;
function zM({ next: e, onDone: t }) {
  const n = A(null);
  C(() => {
    const a = setTimeout(t, FM), i = (c) => {
      var l;
      (l = n.current) != null && l.contains(c.target) || t();
    };
    return document.addEventListener("pointerdown", i, !0), document.addEventListener("scroll", t, { capture: !0, passive: !0 }), () => {
      clearTimeout(a), document.removeEventListener("pointerdown", i, !0), document.removeEventListener("scroll", t, { capture: !0 });
    };
  }, [e, t]);
  const { icon: r, label: o, onSelect: s } = e.action;
  return /* @__PURE__ */ h("div", { ref: n, className: "reader-selection-bar", "data-aside": e.aside ? "true" : void 0, role: "toolbar", "aria-label": "刚高亮的", style: { left: e.left, top: e.top }, children: /* @__PURE__ */ L(Q, { className: "reader-selection-action", onClick: () => {
    t(), s();
  }, children: [
    /* @__PURE__ */ h(r, { ...Ae, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { children: o })
  ] }) });
}
function HM({ bar: e, onDone: t, ref: n }) {
  const [r, o] = _(!1);
  return C(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ L(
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
        /* @__PURE__ */ L(
          Q,
          {
            className: "reader-selection-action",
            title: Vu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ca(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h($r, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Cs, { ...Ae, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Ls;
          return /* @__PURE__ */ L(
            Q,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(s), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { ...Ae, "aria-hidden": !0 }),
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
const UM = ".textLayer", Bc = 8, jM = 36, Fc = 56, WM = 56, qM = 28, KM = 18, XM = 54;
function Kd(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function VM(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function YM(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function GM(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function zc(e, t) {
  const n = Kd(e), r = n == null ? void 0 : n.closest(UM), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = VM(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = gv(YM(c), a - i);
  if (!l) return null;
  const u = GM(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function JM(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = zc(t.startContainer, "start"), r = zc(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function ZM(e, t, n) {
  var c, l;
  const r = e.closest(`[${De}]`), o = r == null ? void 0 : r.closest(`.${dt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = BM(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - KM;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= XM ? i : null;
}
function QM({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = _(null), [c, l] = _(null), u = $(() => l(null), []), d = A(null), f = A(null), p = $(() => {
    var x;
    o.current = 0;
    const y = t.current;
    if (!y) return;
    const m = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null, b = ju(m), w = b.length && m ? Ut(Kd(m.getRangeAt(0).startContainer)) : null, v = w ? b.flatMap((N) => w.project(N) ?? []) : b, g = w ? [] : v, S = y.getBoundingClientRect();
    for (; y.children.length > g.length; ) y.lastElementChild.remove();
    if (g.forEach((N, D) => {
      const O = y.children[D] ?? y.appendChild(document.createElement("div"));
      O.className = "reader-selection-band", O.style.left = `${N.left - S.left}px`, O.style.top = `${N.top - S.top}px`, O.style.width = `${N.right - N.left}px`, O.style.height = `${N.bottom - N.top}px`;
    }), !n.current) return;
    const E = Ft(m);
    if (!E || !v.length) {
      n.current = !1, i(null);
      return;
    }
    const M = v[0], P = v[v.length - 1], I = (Math.min(...v.map((N) => N.left)) + Math.max(...v.map((N) => N.right))) / 2 - S.left, R = M.top - S.top - Bc - jM, T = w ? null : ZM(E.layer, M.left, f);
    i((N) => {
      var H;
      const D = N && N.text === E.text ? N.actions : s.current({
        target: E.layer,
        clientX: (b[0].left + b[0].right) / 2,
        clientY: (b[0].top + b[0].bottom) / 2,
        page: E.page
      }).filter((U) => U.inSelectionBar), O = T !== null;
      let z = { left: 0, top: 0 };
      if (O) {
        const U = (D.length + 1) * qM, Y = (M.top + M.bottom) / 2 - S.top;
        z = { left: T - S.left, top: Math.min(Math.max(Y - U / 2, Fc), S.height - U - WM) };
      } else {
        const U = ((H = d.current) == null ? void 0 : H.offsetWidth) || 220;
        z = { left: Math.min(Math.max(I, U / 2 + 8), S.width - U / 2 - 8), top: R >= Fc ? R : P.bottom - S.top + Bc };
      }
      return N && N.text === E.text && N.aside === O && Math.abs(N.left - z.left) < 0.5 && Math.abs(N.top - z.top) < 0.5 ? N : { aside: O, ...z, text: E.text, page: E.page, pane: E.pane, actions: D };
    });
  }, []), k = $(() => {
    o.current || (o.current = requestAnimationFrame(p));
  }, [p]);
  return C(() => {
    const y = t.current, m = y == null ? void 0 : y.parentElement, b = y == null ? void 0 : y.closest(`.${Cl}`);
    if (!y || !m) return;
    const w = () => {
      b && delete b.dataset.selectPane;
    }, v = (M) => {
      var R, T, x;
      const P = M.target;
      if (P && ((R = d.current) != null && R.contains(P))) return;
      n.current = !1, i(null);
      const I = (x = (T = P == null ? void 0 : P.closest) == null ? void 0 : T.call(P, `[${De}][${Oe}]`)) == null ? void 0 : x.getAttribute(Oe);
      r.current = !!(I || Ut(P)) && M.button === 0, b && I && M.button === 0 && (b.dataset.selectPane = I);
    }, g = (M) => {
      var R;
      w();
      const P = r.current;
      if (r.current = !1, M.button !== 0 || !P) return;
      const I = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null;
      Ft(I) && (JM(I), n.current = !0, k());
    }, S = (M) => {
      const P = Ft();
      !P || !M.clipboardData || (M.clipboardData.setData("text/plain", P.text), M.preventDefault(), no({ text: P.text, page: P.page, pane: P.pane }));
    }, E = (M) => {
      M.key === "Escape" && n.current && (M.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", v, !0), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", k), document.addEventListener("copy", S), document.addEventListener("keydown", E), m.addEventListener("scroll", k, { capture: !0, passive: !0 }), window.addEventListener("resize", k), () => {
      w(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", v, !0), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", k), document.removeEventListener("copy", S), document.removeEventListener("keydown", E), m.removeEventListener("scroll", k, { capture: !0 }), window.removeEventListener("resize", k);
    };
  }, [k]), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      HM,
      {
        ref: d,
        bar: a,
        onDone: (y) => {
          n.current = !1, i(null), l(y.then ? { aside: a.aside, left: a.left, top: a.top, action: y.then } : null);
        }
      }
    ) : null,
    c && !a ? /* @__PURE__ */ h(zM, { next: c, onDone: u }) : null
  ] });
}
function ex(e) {
  const [t, n] = _([]);
  return C(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ze().loadIssues;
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
function tx(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const nx = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, rx = ["failed", "content", "layout"];
function ox(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function sx(e, t, n) {
  const r = ex(e), [o, s] = _(-1);
  C(() => s(-1), [r]);
  const a = $((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, C(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || ox(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, k = tx(u, d, f, l.shiftKey);
      k < 0 || (l.preventDefault(), p(k));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function ax({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = We(a), c = $s(a, r), l = [];
  return o && to(i) && l.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), c && l.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      su(c).then((u) => {
        u && no({ text: c, page: n, pane: r });
      });
    }
  }), s && l.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), l;
}
function ix(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function cx(e) {
  var r, o;
  if (e.shiftKey || ix(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Hs}`)) && !Ut(t)) return null;
  const n = Number((o = (r = Kn(e).target) == null ? void 0 : r.closest(`[${De}]`)) == null ? void 0 : o.getAttribute(De)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const lx = [];
function ux({
  menu: e,
  onClose: t,
  blockActions: n = lx,
  actions: r,
  sections: o
}) {
  const s = A(null);
  if (C(() => {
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
  }, [e, t]), Le(() => {
    const l = s.current;
    if (!l) return;
    const u = l.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    u > 0 && (l.style.left = `${Math.max(8, l.offsetLeft - u)}px`);
  }, [e]), !e) return null;
  const a = 380, i = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), c = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (r.length ? 40 : 0) - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: s, className: "reader-ink-menu", style: { left: i, top: c }, "data-ink-menu": "true", children: [
    [["这一段", n], ["书页", r]].map(([l, u]) => u.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": l, children: u.map((d) => /* @__PURE__ */ L(
      Q,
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
    o.map((l) => /* @__PURE__ */ h(Xr, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function dx({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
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
const Xd = "retainpdf:reader:doc-theme:v1", Hc = "data-reader-doc";
function Vd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function fx(e = Vd()) {
  try {
    return (e == null ? void 0 : e.getItem(Xd)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function hx(e, t = Vd()) {
  try {
    t == null || t.setItem(Xd, e);
  } catch {
  }
}
function Uc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Hc, "dark") : t.removeAttribute(Hc));
}
function mx() {
  const [e, t] = _(() => fx());
  C(() => {
    Uc(e);
  }, [e]), C(() => () => Uc("light"), []);
  const n = $(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return hx(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function px({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = fo(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      Q,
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
    /* @__PURE__ */ h(Q, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function gx({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    rx.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          nx[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Q, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ L("span", { className: "reader-issues-page", children: [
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
function yx(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function bx(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function wx({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = yx(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        Q,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ L("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                bx(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function vx({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, k = Qe(), y = yn(), m = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ h(Re, { children: s ? /* @__PURE__ */ h(
    $M,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ h(
        px,
        {
          scope: t,
          regions: k == null ? void 0 : k.regions,
          currentPage: m,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        wx,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ h(gx, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function kx({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Re, { children: n ? /* @__PURE__ */ h(
    XS,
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
function Sx(e) {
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
const Tx = 720;
function Ex(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Tx;
}
function Mx(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function xx(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = _(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Sx({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Qp({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  C(() => {
    s(!1);
  }, [e.viewStateKey]), C(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return C(() => {
    d.current !== e.viewStateKey && ng({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function Rx(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = eg(e.liveTranslation), i = $(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = _(null);
  C(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && rg({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: l, sourcePaneAction: d };
}
const Yd = 36, jc = 0.2;
function Px(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * jc, bottom: c - (c - i) * jc, width: l })), o = Math.min(n, t + Yd);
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
const Ix = ".reader-layout-line, .textLayer span:not(.markedContent)";
function Nx(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(Ix)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Yd ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Gd = 240, Ax = 9, _x = 96, $x = 84, Jd = ".reader-margin, .reader-split, .reader-text-hover-layer";
function As(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Wc(e, t) {
  As(t);
  for (const n of e.children) {
    if (n.matches(Jd)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function Lx({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = A(null), l = A(null), u = A(null), [d, f] = _(null), [p, k] = _(0), [y, m] = _({ left: 0, width: 0 }), b = o ? 0 : p;
  Le(() => {
    var I;
    const g = (I = c.current) == null ? void 0 : I.parentElement, S = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !S) return;
    const E = t ? t.y * n : e * n + Ax;
    f(Px(Nx(g, E), E, n));
    const M = g.getBoundingClientRect(), P = S.getBoundingClientRect();
    m({ left: P.left - M.left, width: P.width });
  }, [e, t == null ? void 0 : t.y, n]), Le(() => {
    const g = l.current;
    if (!g || d === null) return;
    const S = () => k(g.offsetHeight), E = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(E);
    const M = new ResizeObserver(S);
    return M.observe(g), () => {
      cancelAnimationFrame(E), M.disconnect();
    };
  }, [d]), Le(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, S = u.current;
    if (!g || !S || d === null) return;
    if (Wc(g, S), typeof MutationObserver > "u") return () => As(S);
    let E = 0;
    const M = new MutationObserver((I) => {
      E || I.every(({ target: R }) => {
        var T;
        return R === g || ((T = R instanceof Element ? R : R.parentElement) == null ? void 0 : T.closest(Jd));
      }) || (E = requestAnimationFrame(() => {
        E = 0, Wc(g, S);
      }));
    });
    return M.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(E), M.disconnect(), As(S);
    };
  }, [d]);
  const w = A(i);
  w.current = i, Le(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${b}px)`, w.current({ at: d, height: b }));
  }, [d, b]), Le(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), w.current(null);
    };
  }, []);
  const v = d !== null && p > 0 && !o;
  return C(() => {
    if (!v) return;
    const g = setTimeout(() => {
      var T, x;
      const S = (T = c.current) == null ? void 0 : T.closest(".reader-react-scroll-shell"), E = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!S || !E) return;
      const M = S.getBoundingClientRect(), P = E.bottom - (M.bottom - $x), I = E.top - M.top - _x, R = I < 0 ? I : Math.min(P, I);
      (R > 0 || I < 0) && S.scrollBy({ top: R, behavior: "smooth" });
    }, Gd);
    return () => clearTimeout(g);
  }, [v]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: y.left, width: y.width, height: b }, children: /* @__PURE__ */ L(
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
              /* @__PURE__ */ h(Q, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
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
const tn = 22, qc = 3, Cx = 14, Ox = 8, Kc = { start: -12, lane: 4, end: 21 }, Dx = Pr(0);
function Bx(e, t, n) {
  const [r, o] = _(Dx);
  return Le(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = ra(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${dt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => bh(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function Fx(e) {
  const t = A(null), [n, r] = _(0);
  return Le(() => {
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
function zx(e, t) {
  const [n, r] = _(() => /* @__PURE__ */ new Map()), o = A(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Le(() => {
    o.current();
  }), C(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function Hx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function Ux(e) {
  const t = A(null), [, n] = _(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return C(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Gd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const jx = 18;
function Wx(e, t, n, r) {
  const o = A({ entries: n, height: r });
  o.current = { entries: n, height: r }, C(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var p, k;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((k = (p = globalThis.getSelection) == null ? void 0 : p.call(globalThis)) == null ? void 0 : k.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y, foot: m }) => u >= y * o.current.height - 2 && u <= Math.max(y * o.current.height + jx, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((y) => y.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function qx({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = A(null), { room: s, side: a, width: i } = Bx(o, n, r), c = e.find((g) => g.open) ?? null, l = s === "wide" ? (c == null ? void 0 : c.key) ?? null : null, [u, d] = Fx(l), f = zx(o, s === "wide"), p = s === "split", [k, y] = _(null), m = Ux(p ? c : null), [b, w] = _(null);
  Wx(o, p, e, t);
  const v = W(() => {
    const g = e.map(({ key: E, y: M }) => ({
      key: E,
      at: Math.max(0, Math.round(M * t) - qc),
      height: E === l ? Math.max(tn, d) + Cx : s === "wide" ? Math.max(tn, f.get(E) ?? tn) + Ox : tn
    })), S = p && b ? g.findIndex(({ key: E }) => E === (m == null ? void 0 : m.key)) : -1;
    return b && S >= 0 ? bw(g, { at: b.at, gap: b.height, open: S }) : l ? Ii(g, l) : ww(Ii(g), g, t);
  }, [e, t, l, d, p, b, m == null ? void 0 : m.key, s, f]);
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ L(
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
          s === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: g, y: S }, E) => /* @__PURE__ */ h("path", { "data-open": g === l ? "true" : void 0, "data-over": g === k ? "true" : void 0, d: vw(S * t + tn / 2 - qc, (v.get(g) ?? 0) + tn / 2, { ...Kc, end: Kc.end - (E > 8 ? 7 : 0) }) }, g)) }) : null,
          e.map((g, S) => {
            const { key: E, kind: M, title: P, meta: I, label: R, away: T, toggle: x } = g, N = g.open && (Hr(s) || !T);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": E, "data-kind": M, "data-open": N ? "true" : void 0, style: { top: v.get(E) }, onPointerEnter: () => y(E), onPointerLeave: () => y(null), children: [
              /* @__PURE__ */ L(
                Q,
                {
                  className: "reader-margin-head",
                  "aria-expanded": N,
                  "aria-label": R,
                  title: s === "wide" ? void 0 : R,
                  onPointerDown: (D) => D.stopPropagation(),
                  onClick: () => !Hr(s) && T ? T() : x(!N),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: S + 1 }),
                    s === "wide" && !N ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      P,
                      I ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: I }) : null
                    ] }) : null
                  ]
                }
              ),
              N && !p ? /* @__PURE__ */ h(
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
            ] }, E);
          })
        ]
      }
    ),
    p && m ? /* @__PURE__ */ h(
      Lx,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !c,
        onClose: () => m.toggle(!1),
        onGap: w,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function Kx(e, t, n = !1) {
  const r = e.flatMap(({ contribution: s }) => s.margin ?? []);
  if (!r.length) return [];
  const o = !n && e.some(({ contribution: s }) => s.rulerNames);
  return [{
    id: "margin",
    render: ({ page: s, pane: a, width: i, height: c }) => {
      if (n && !t && a === "source") return null;
      const l = Hx(r, s, a, t || n);
      return l.length ? /* @__PURE__ */ h(qx, { entries: l, width: i, height: c, names: o }) : null;
    }
  }];
}
function Xx({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    Q,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function Vx(e, t) {
  const { bookmarks: n, remove: r } = fo(e);
  return W(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(Xx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function Yx() {
  const [e] = _(qb), t = tw(e), n = Gb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Gx(e, t, n) {
  const r = A(e);
  C(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Jx(e, t, {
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
  translatedPane: p,
  panelHost: k = null,
  goToPage: y,
  setNotesPinned: m
}) {
  const { session: b, panes: w } = e, v = A(e.currentPage);
  v.current = e.currentPage;
  const g = $(() => v.current, []), S = W(() => ({
    documentId: b.documentId || "",
    jobId: b.jobId,
    title: b.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: b.regions,
    metadata: b.readerMetadata,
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
    panelHost: k,
    notesPin: { on: e.shell.notesRoom > 0, fits: e.shell.notesFit, set: m },
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: g,
    translatedPane: p
  }), [
    b.documentId,
    b.jobId,
    b.title,
    n,
    b.regions,
    b.readerMetadata,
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
    k,
    p,
    e.shell.notesRoom,
    e.shell.notesFit,
    m
  ]), { contributionStore: E, contributions: M, reserveRight: P } = t, I = c !== "compare", R = e.shell.notesRoom > 0 && (I || w.mountTranslated), T = Vx(e.viewStateKey, I), x = W(
    () => [...Kb(M), ...Kx(M, I, R), ...T ? [T] : []],
    [M, I, R, T]
  ), N = W(() => Jb(M), [M]), D = W(() => Yb(M), [M]), O = W(() => Xb(M), [M]), z = Vb(M);
  return { readerApi: S, contributionStore: E, contributions: M, pageLayers: x, compareVersion: N, textMarks: D, menuSections: O, pointerTakenId: z, reserveRight: P };
}
function Zx() {
  try {
    return Ze().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Qx = "这本书正在处理（翻译或排版），处理完才能改。", eR = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function tR({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Zx(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = qg(a), l = !t || Hn(t), u = Jg(n), [d, f] = _(""), [p, k] = _(null), [y, m] = _(() => /* @__PURE__ */ new Map()), [b, w] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, g] = _(() => /* @__PURE__ */ new Map()), [S, E] = _({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  C(() => {
    k(null), M.drafts.clear(), M.generation.current = null, g(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [a]), C(() => {
    if (f(""), !i || c || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((z) => {
      O || f(`${z || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, c, s, a]), C(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let O = !1;
    return s.fetchRevisions(d).then((z) => {
      O || m(Zg(z, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const P = S.phase === "running" && S.seenActive;
  C(() => {
    if (S.phase === "running") {
      if (!l) {
        P || E({ phase: "running", seenActive: !0 });
        return;
      }
      P && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, P, l, t]);
  const I = W(() => {
    const O = new Map(y);
    if (b.renderedAt === u)
      for (const [z, H] of b.edits) O.set(z, H);
    return O;
  }, [y, b, u]), R = $((O) => {
    const z = `${O || ""}`.trim();
    z && k({ itemId: z, page: Kg(z) });
  }, []), T = $(() => k(null), []), x = $((O, z) => {
    w((H) => {
      const U = new Map(H.renderedAt === u ? H.edits : []);
      return U.set(O, z), { renderedAt: u, edits: U };
    }), g((H) => new Map(H).set(O, (H.get(O) || 0) + 1));
  }, [u]), N = $(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await s.rerender(a), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), D = c ? eR : !l || S.phase === "running" || S.phase === "submitting" ? Qx : "";
  return W(() => ({
    available: i,
    blockedReason: D,
    port: s,
    ownerJobId: d,
    target: p,
    select: R,
    close: T,
    memory: M,
    pendingEdits: I,
    savedCounts: v,
    markSaved: x,
    rerender: S,
    startRerender: N
  }), [i, D, s, d, p, R, T, M, I, v, x, S, N]);
}
function nR(e, t) {
  C(() => {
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
function rR(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = tR({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = $((f, p) => {
    eu(c, f) && (t === "source" && i("compare"), p != null && p.trim() && l.set(f, p), a(f));
  }, [c, a, t, i, l]);
  nR(s.available ? u : null, n);
  const d = W(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, k] of s.savedCounts) f.set(p, (f.get(p) || 0) + k);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function oR({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function sR({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = A(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = oR(n, t), [c, l] = _(!1), [u, d] = _(""), f = A(0);
  C(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const p = $((k) => {
    const y = Ur();
    if (!y || !s || k === i || c) return;
    const m = ++f.current;
    l(!0), d(""), (async () => {
      const w = a !== s.versionId, v = k ? s.versionId : w ? a : Ff(e), g = await y.resolveJob(e, v);
      if (!g) throw new Error(k ? "学习版还没生成好。" : "没有能读的译文。");
      return await y.select(e, v), k && w && zf(e, a), g;
    })().then((w) => {
      var g, S;
      if (m !== f.current) return;
      l(!1);
      const v = (g = globalThis.location) == null ? void 0 : g.href;
      v && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", Xu(v, w, o.current)));
    }).catch((w) => {
      m === f.current && (l(!1), d((w == null ? void 0 : w.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return W(() => s ? { on: i, busy: c, error: u, choose: p } : null, [s, i, c, u, p]);
}
const aR = "reader-finder-input";
function iR(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function cR(e, t = typeof window > "u" ? null : window) {
  C(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!iR(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(aR) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Zd = "retainpdf.reader.sidebar.v1", lR = ["search", "bookmarks", "visited", "issues"], uR = 900;
function dR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Zd)) || "{}");
    return { tab: lR.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function fR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Zd, JSON.stringify(e));
  } catch {
  }
}
function hR() {
  const e = `(min-width: ${uR}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return C(() => {
    var s;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (s = r.addEventListener) == null || s.call(r, "change", o), () => {
      var a;
      return (a = r.removeEventListener) == null ? void 0 : a.call(r, "change", o);
    };
  }, [e]), t;
}
function mR(e, t) {
  const [n] = _(dR), [r, o] = _(null), [s, a] = _(n.tab), c = hR(), l = $((E) => {
    o(E), E && a(E);
  }, []);
  C(() => {
    fR({ tab: r || s });
  }, [r, s]);
  const u = $(() => o((E) => E ? null : s), [s]), d = $((E) => {
    o((M) => M === E ? null : E), a(E);
  }, []), [f, p] = _(""), [k, y] = _("");
  C(() => {
    const E = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => y(E), E ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [m, b] = _(0), w = $(() => {
    l("search"), b((E) => E + 1);
  }, [l]);
  cR(w);
  const v = $(() => {
    c || o(null);
  }, [c]), g = $((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), v();
  }, [e.jumpToAnchor, v, t]), S = $((E) => {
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
    findTerm: k,
    findFocus: m,
    jumpFromFinder: g,
    jumpToPageFromFinder: S
  };
}
const pR = 1500, gR = 30, yR = 450, Xc = { back: [], forward: [], visited: [] };
function Qd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, gR);
}
function bR(e, t, n) {
  const r = Qd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function wR(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function vR(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function kR({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(Xc), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  C(() => {
    o(Xc), a.current = 0;
  }, [n]), C(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = $(() => on(s.current.shellEl, s.current.pane), []), u = $((y) => zt(s.current.shellEl, y, "auto", s.current.pane), []), d = $((y) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const b = Date.now(), w = b - a.current < pR;
    a.current = b, o((v) => bR(v, { ...m, at: b, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((g) => ({ ...g, visited: Qd(g.visited, { ...v, at: Date.now(), source: y }) }));
    }, yR);
  }, [l]), f = $((y, m) => (...b) => {
    d(y), m(...b);
  }, [d]), p = $((y) => {
    const m = l();
    if (!m) return !1;
    const b = wR(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [l, u]);
  C(() => {
    const y = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || vR(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [p]);
  const k = $(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: l, restore: u, pause: k };
}
const SR = 250, TR = 6, ER = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function MR(e) {
  const [t, n] = _(null), r = A(e);
  return r.current = e, C(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: b } = a;
      a = null;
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
      const b = (v = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, ER);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: b }, l(), o = window.setTimeout(() => {
        var E, M;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const S = r.current.pause();
        a = { from: g, release: S }, n(g.page), (M = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || M.removeAllRanges(), s.target.click();
      }, SR));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > TR && (l(), s = null);
    }, p = () => {
      a ? u() : (l(), s = null);
    }, k = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, y = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", k, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", k, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function xR({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function RR(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : qs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function PR(e, t) {
  return t === null || e !== t;
}
function IR(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  C(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ge(e.viewStateKey), a = RR({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Ws()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      PR(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const NR = [];
function AR(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = $((m, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: m } }));
  }, []), a = W(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : NR;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = _(0), u = $((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, l((w) => w + 1);
  }, []), [d, f] = _(null), p = $((m) => f(m), []), k = $(() => f(null), []);
  C(() => f(null), [e.viewStateKey]);
  const y = W(() => {
    const m = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: k, zoomDocuments: y };
}
const ef = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ra = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], dI = (e) => {
  var t;
  return ((t = ef.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, fI = (e) => {
  var t;
  return ((t = Ra.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, _R = Xs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Vc = ef.map(({ key: e, label: t }) => ({ value: e, label: t })), Yc = Ra.map(({ key: e, label: t }) => ({ value: e, label: t }));
function $R({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = _(!1), i = A(null);
  return C(() => {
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
  }, [s]), /* @__PURE__ */ L("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(fh, { ...xe, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(po, { label: "纸", value: e, options: _R, columns: Xs.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(po, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Vc, columns: Vc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(po, { label: "灯", value: r ? n.lamp : "", options: Yc, columns: Yc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function tf() {
  const e = sr();
  return W(() => {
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
const LR = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function CR({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: p } = tf();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(ed, { ink: f, titles: LR }),
    t || !p ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(fl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(hl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(hh, { ...xe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(mh, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h($R, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(ph, { ...xe, "aria-hidden": !0 }) })
  ] }) : null;
}
const OR = 120, Gc = 12, DR = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Tr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function BR(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Gc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Gc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Tr(t, o, e.top) || Tr(t, o, e.bottom) || Tr(t, e.left, s) || Tr(t, e.right, s)) return !0;
  }
  return !1;
}
function FR(e, t, n) {
  const r = () => e.querySelectorAll(DR);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, BR(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, OR));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const zR = 5, Do = [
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
], Jc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function HR({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = a ? "pad" : co(t);
  C(() => {
    const g = () => {
      var E, M;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((P) => [P.key, P]));
      for (const P of ((M = l.current) == null ? void 0 : M.querySelectorAll("[data-desk]")) ?? []) {
        const I = S.get(P.dataset.desk ?? "");
        if (P.hidden = !I, !I) continue;
        const R = `translate(${(I.x - I.w / 2).toFixed(1)}px, ${(I.y - I.h / 2).toFixed(1)}px) rotate(${I.turn.toFixed(3)}rad)`;
        P.style.transform !== R && Object.assign(P.style, { transform: R, width: `${I.w.toFixed(1)}px`, height: `${I.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, s]), C(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(s);
  }, [e, s]), C(() => {
    var g, S;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), C(() => {
    const g = () => {
      var R;
      const E = l.current;
      if (!E) return;
      const [M, P, I] = ms("var(--bg)", E);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(io.map((T) => [T, ms(`var(--${T})`, E)])), M + P + I < 300);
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
    i(!1), t && Zu(t, g === "cup" ? null : g);
  }, p = (g) => {
    const S = l.current.getBoundingClientRect();
    return [g.clientX - S.left, g.clientY - S.top];
  }, k = (g) => (S) => {
    var R;
    const E = (R = e.current) == null ? void 0 : R.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [M, P] = p(S), I = E.footOf(g);
    u.current = { thing: g, x: M, y: P, dx: I[0] - M, dy: I[1] - P, moved: !1 };
  }, y = (g) => {
    var P, I, R;
    const S = u.current, [E, M] = p(g);
    if (!S || !g.buttons) {
      const T = w(g.currentTarget.dataset.desk ?? "", [E, M]);
      g.currentTarget.title = v(T), (P = e.current) == null || P.desk.hover(T);
      return;
    }
    !S.moved && Math.hypot(E - S.x, M - S.y) < zR || (S.moved = !0, (I = l.current) == null || I.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(S.thing, E + S.dx, M + S.dy));
  }, m = () => {
    var g, S, E;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, b = (g) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? w(g, [S.x, S.y]) : g);
  }, w = (g, [S, E]) => {
    var M, P;
    return ((M = Do.find((I) => I.key === g)) == null ? void 0 : M.thing) === "cup" ? ((P = e.current) == null ? void 0 : P.desk.penAt(S, E)) ?? g : g;
  }, v = (g) => {
    var S;
    return g === "lamp" || g === "shade" ? `${n ? Jc[r][1] : Jc[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((S = Do.find((E) => E.key === g)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Do.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: S, label: E }) => {
    var P;
    const M = S === "lamp";
    return /* @__PURE__ */ h(
      Q,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (P = Ra.find((I) => I.key === r)) == null ? void 0 : P.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": M ? n : g === "cup" ? void 0 : d === g,
        title: v(g),
        onPointerDown: k(S),
        onPointerMove: y,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var I;
          return (I = e.current) == null ? void 0 : I.desk.hover(null);
        },
        onClick: b(g)
      },
      g
    );
  }) });
}
function UR({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Qe()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (C(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = qd(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function jR({ stage: e, bookmarks: t, onFrame: n }) {
  const r = A(null), o = t.map(({ page: a }) => a).join();
  C(() => {
    var a;
    (a = e.current) == null || a.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), C(() => {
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
      Q,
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
const Ye = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Er = 0.03, WR = 5e-3, Bo = { wide: 0.03, high: 0.034 }, nf = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Pa = (e) => !e.source && !e.anchor.selectedText, qR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function rf(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const KR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function of(e, t, n = (Ye.wide - 2 * Ye.pad) / Ye.font, r = Ye.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(KR) ?? []) {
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
const Jn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function sf(e, t, n) {
  const r = (2 * Ye.pad + Math.max(Ye.minLines, t) * Ye.font * Ye.line) / n, o = e ?? { x: 1 - Ye.wide / 2 - 0.02, y: 0.04 };
  return { x: Jn(o.x - Ye.wide / 2, 0, 1 - Ye.wide), y: Jn(o.y, 0, 1 - r), w: Ye.wide, h: r };
}
function af(e, t, n) {
  const r = Bo.high / t;
  return { x: n ? 1 - Bo.wide : 0, y: Jn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Bo.wide, h: r };
}
function XR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Pa(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: af(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = of(rf(u.body), o), k = sf(d ? a : u.anchor.point, p.length, n), y = c(u.id), m = y > 0 ? { up: y, box: { ...k, h: Math.max(WR / n, k.h * Math.cos(y * Math.PI / 2)) } } : { box: k, corner: { x: k.x + k.w - Er, y: k.y + k.h - Er / n, w: Er, h: Er / n } };
    l.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function VR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function YR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function GR(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Jn(e.x, 0, 1), y: Jn(e.y, 0, 1) },
    selectedText: ""
  };
}
let Mr;
const xr = /* @__PURE__ */ new Map();
function cf(e) {
  const t = xr.get(e);
  if (t !== void 0) return t;
  if (Mr ?? (Mr = document.createElement("canvas").getContext("2d")), !Mr) return [...e].length;
  Mr.font = `100px ${nf}`;
  const n = Mr.measureText(e).width / 100;
  return xr.size > 5e3 && xr.clear(), xr.set(e, n), n;
}
const Zc = 900;
class JR {
  constructor(t, n, r) {
    ht(this, "pages", /* @__PURE__ */ new Map());
    ht(this, "wanted", "");
    ht(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (Zc + 40)}px`, s.pieces = QR(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Zc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(De, `${t}`), s.setAttribute(Oe, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new zn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!gd(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: eP(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = ZR(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function ZR(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Qc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function QR(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function eP(e, t) {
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
const tP = 420, Fo = 3, zo = 9, lf = 5, nP = 16, rP = 28, oP = 34, el = (e) => e.pointerType === "mouse" ? lf : nP;
class sP {
  constructor(t, n, r, o) {
    ht(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ht(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ht(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ht(this, "touch", !1);
    ht(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, p = this.doing.kind === "draw";
      if (!f && !p || (this.drop(), p)) return;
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], el(t))) {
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
      nn(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || YR(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Ho(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: ps[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), tP)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Fo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Fo : zo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], el(t), rP) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Fo : zo;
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
        s.points = rd(s.points, tl(r.x), tl(r.y)), this.changed();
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
      !r && o <= zo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], lf)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Ho(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = Qc(s.start, n.from.start) ? s.start : n.from.start, i = Qc(n.from.end, s.end) ? s.end : n.from.end;
    Ho(a, i);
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
      const p = l.node.parentElement.getBoundingClientRect(), k = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const m = y.getBoundingClientRect().left || p.right, b = this.stage.pointOf(f.page, (m - k.left) / f.width, ((l === s ? p.top : p.bottom) - k.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < oP) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = nd(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const tl = (e) => Math.min(1, Math.max(0, e));
function Ho(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function nn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const aP = 206, un = 10, uf = 60;
function iP({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  C(() => {
    if (!c || a) return;
    const p = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(p);
  }, [c, a, l]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === $t ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(lP, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(cP, { ...f, sheet: Pa(u), children: /* @__PURE__ */ h(as, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function df(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? sf(t.point, n, o) : af(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Kr = (e, t, n) => Math.max(t, Math.min(e, n));
function cP({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return Le(() => {
    const a = () => {
      const l = s.current, u = df(e.current, t, Ye.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Kr(p, un, d.clientWidth - l.offsetWidth - un)}px`, l.style.top = `${Kr(u.y, un, d.clientHeight - l.offsetHeight - uf)}px`;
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
function lP({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = A(!1), p = A(!1), k = A(r);
  k.current = r;
  const y = A({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: v, state: g } = y.current, S = v.trim();
    try {
      if (!r && S) {
        let { id: E } = await g.create(t, S);
        s.push({ undo: () => g.drop(E), redo: async () => {
          ({ id: E } = await g.create(t, S));
        } });
      } else r && !S ? await g.remove(r.id) : r && S !== r.body && await g.updateBody(r.id, S);
      p.current || g.close();
    } catch {
      f.current = !1;
    }
  }, b = A(m);
  b.current = m;
  const w = A(!1);
  return C(() => {
    a ? w.current = !0 : w.current && b.current();
  }, [a]), C(() => (p.current = !1, () => {
    var v;
    p.current = !0, y.current.text.trim() !== (((v = k.current) == null ? void 0 : v.body) ?? "") && b.current();
  }), []), Le(() => {
    const v = l.current;
    v && (v.style.height = "0", v.style.height = `${v.scrollHeight}px`);
  }, [u]), Le(() => {
    const v = of(rf((r == null ? void 0 : r.body) ?? ""), cf).length;
    let g = !0;
    const S = () => {
      var N, D, O;
      const P = c.current, I = P == null ? void 0 : P.parentElement, R = df(e.current, t, v, !0);
      if (!P || !I || (P.style.visibility = R ? "" : "hidden", !R)) return;
      const T = Math.max(R.w, aP);
      if (P.style.width = `${T}px`, P.style.fontSize = `${T / Ye.wide * Ye.font}px`, P.style.left = `${Kr(R.x + (R.w - T) / 2, un, I.clientWidth - T - un)}px`, P.style.top = `${Kr(R.y, un, I.clientHeight - P.offsetHeight - uf)}px`, !g) return;
      g = !1, P.style.setProperty("--from", `${R.w / T}`), (N = l.current) == null || N.focus({ preventScroll: !0 });
      const x = ((D = l.current) == null ? void 0 : D.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(x, x);
    };
    S();
    const E = new ResizeObserver(S);
    c.current && E.observe(c.current);
    const M = n(S);
    return () => {
      E.disconnect(), M();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: nf },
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
          tr,
          {
            ref: l,
            rows: Ye.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (v) => d(v.target.value),
            onBlur: (v) => {
              var g;
              (g = c.current) != null && g.contains(v.relatedTarget) || m();
            },
            onKeyDown: (v) => {
              v.key !== "Escape" && !(v.key === "Enter" && (v.metaKey || v.ctrlKey)) || (v.preventDefault(), v.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (v) => v.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Yr, { ...Jr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const uP = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function dP({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = uP[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const ff = "retainpdf.reader.notes-up.v1", fP = 260;
function hP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(ff)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function mP(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(ff, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function pP(e) {
  var m, b;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = _(hP), i = A(/* @__PURE__ */ new Map()), c = $((w, v) => {
    if ((a.get(w) ?? 0) === v) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const g = a.get(w) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : fP, M = () => {
      const P = E ? Math.min(1, (performance.now() - S) / E) : 1, I = g + (v - g) * P * P * (3 - 2 * P);
      I > 0 ? a.set(w, I) : a.delete(w), P < 1 ? i.current.set(w, requestAnimationFrame(M)) : (i.current.delete(w), mP([...a.keys()])), t.current.refresh();
    };
    M();
  }, [a]);
  C(() => () => {
    for (const w of i.current.values()) cancelAnimationFrame(w);
  }, []);
  const l = (m = e.notes) == null ? void 0 : m.pointed;
  C(() => {
    l && c(l.id, 0);
  }, [l, c]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  C(() => {
    r && (d == null || d(null));
  }, [r, d]), C(() => {
    u && o(!1);
  }, [u, o]), C(() => {
    if (!r) return;
    const w = (v) => {
      v.key !== "Escape" || jn(v.target) || (v.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  C(() => {
    var v;
    if (!f) return;
    if (r) {
      (v = t.current.notes) == null || v.state.close();
      return;
    }
    const w = (g) => {
      var S;
      g.key !== "Escape" || g.defaultPrevented || jn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const p = $((w, v = () => !1) => {
    var P;
    const { notes: g, stage: S } = t.current, E = (P = S.current) == null ? void 0 : P.aspectOf(w);
    if (!g || !E) return [];
    const { open: M } = g.state;
    return XR({
      notes: g.state.notes,
      page: w,
      aspect: E,
      right: S.current.onRightHand(w),
      measure: cf,
      hidden: M != null && M.editing ? M.id : null,
      moved: s.current,
      up: (I) => a.get(I) ?? 0,
      pointed: g.pointed && v(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), k = W(() => ({
    at: (w) => VR(p(w.page), w.x, w.y),
    leave: () => {
      var v, g, S;
      const w = (v = t.current.notes) == null ? void 0 : v.state;
      return w != null && w.open ? (w.open.editing ? (S = (g = document.activeElement) == null ? void 0 : g.blur) == null || S.call(g) : w.close(), !0) : !1;
    },
    open: (w) => {
      var S;
      const v = (S = t.current.notes) == null ? void 0 : S.state, g = v == null ? void 0 : v.notes.find((E) => E.id === w);
      g && v.setOpen({ id: w, editing: Pa(g) && !qR(g.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: v, pane: g, setSheet: S } = t.current;
      S(!1), v == null || v.state.startDraft(GR(w, g, v.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var I, R;
      const w = s.current, { notes: v, history: g } = t.current, S = w && ((I = v == null ? void 0 : v.state.notes.find((T) => T.id === w.id)) == null ? void 0 : I.anchor), E = w && ((R = p(w.page).find((T) => T.id === w.id)) == null ? void 0 : R.box);
      if (s.current = null, !w || !S || !E) {
        t.current.refresh();
        return;
      }
      const M = { ...S, page: w.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, P = (T) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(w.id, T);
      };
      P(M), g.push({ undo: () => P(S), redo: () => P(M) });
    }
  }), [p, c, a]), y = $(() => t.current.notes ? { ...k, sheet: t.current.sheet } : null, [k]);
  return { on: p, forHand: y };
}
const nl = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), rl = 1600;
function Uo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function gP(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function yP({ book: e }) {
  var oe, ye;
  const t = ((oe = yn()) == null ? void 0 : oe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: p, onZoom: k, page: y, pageTo: m, paper: b, single: w, keptZoom: v, title: g, shut: S, onShut: E } = e, { bookmarks: M } = fo(e.scope), P = A(null), I = A(null), R = A(null), T = A(null), x = tf(), N = A({ tools: x, history: s, pane: r });
  N.current = { tools: x, history: s, pane: r };
  const D = A(/* @__PURE__ */ new Set()), O = $((F) => (D.current.add(F), () => {
    D.current.delete(F);
  }), []), z = A({ serial: 0, over: 0 }), H = A(null), U = A(null), Y = A(e.page);
  Y.current = e.page;
  const ee = A(b);
  ee.current = b;
  const G = A(g);
  G.current = g;
  const ae = A(w);
  ae.current = w;
  const [de, ge] = _("loading"), pe = $((F) => (F !== z.current.serial && (z.current = { serial: F, over: performance.now() + rl }, setTimeout(() => fe.current(), rl + 20)), performance.now() < z.current.over), []), fe = A(() => {
  }), { on: _e, forHand: re } = pP({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: c, stage: U, refresh: () => fe.current() }), ue = $(() => {
    var Se;
    const F = U.current, B = H.current;
    if (!F || !B) return;
    const X = T.current, le = I.current, K = ((Se = globalThis.getSelection) == null ? void 0 : Se.call(globalThis)) ?? null, ie = !!(le && (K != null && K.rangeCount) && !K.isCollapsed && le.contains(K.getRangeAt(0).startContainer)) ? ar(K) : [], he = X != null && X.marking ? "mark" : "pick";
    F.setMarks((Pe) => {
      var Te, Be;
      const Ce = _e(Pe, pe), V = N.current.tools.paint(Pe, N.current.pane).map(($e) => $e.kind === "highlight" && $e.pointed && !pe($e.pointed) ? { ...$e, pointed: void 0 } : $e);
      ((Te = X == null ? void 0 : X.live) == null ? void 0 : Te.page) === Pe && V.push({ kind: "stroke", id: `live-${X.live.stroke.points.length}`, ...X.live.stroke });
      const ce = (Be = ie.find(($e) => $e.page === Pe)) == null ? void 0 : Be.rects;
      if (!V.length && !ce && !Ce.length) return null;
      const be = !!(X != null && X.touch && !X.marking && ie.length === 1), Ie = JSON.stringify([
        V.map(($e) => $e.kind === "highlight" ? [$e.id, $e.pointed ?? 0, $e.rects.length] : [$e.id, $e.color, $e.points.length]),
        (ce == null ? void 0 : ce.map(($e) => [$e.x, $e.y, $e.w, $e.h].map((Ke) => +Ke.toFixed(5)))) ?? null,
        he,
        be,
        Ce
      ]);
      return { paints: V, notes: Ce, selection: ce ? { rects: ce, tone: he, ends: be } : null, key: Ie };
    }, (Pe) => Gu(`var(--${Pe})`, B));
  }, [_e, pe]);
  fe.current = ue, C(() => {
    const F = H.current;
    if (!F || !n || t < 1) return;
    let B = null, X = !1;
    ge("loading");
    const le = nl(F.clientWidth), K = new ResizeObserver(() => {
      Object.assign(le, nl(F.clientWidth)), B == null || B.resize();
    }), Z = FR(P.current.parentElement, F, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: ce, y: be, w: Ie, h: Te }) => ({ left: ce - Ie / 2, right: ce + Ie / 2, top: be - Te / 2, bottom: be + Te / 2 }))
    }), ie = () => B == null ? void 0 : B.setBackground(getComputedStyle(F).backgroundColor), he = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: ce }, be] = await Promise.all([import("./book-stage-P1Iah_NC.js"), gP(n, t)]);
      if (X) return;
      B = U.current = new ce({
        canvas: F,
        pdf: n,
        numPages: t,
        aspect: be,
        room: le,
        onPage: p,
        onZoom: k,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Te;
          return (Te = P.current) == null ? void 0 : Te.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Te of D.current) Te();
          d(!!(B != null && B.desk.on)), B && f({ lit: B.desk.lit, lamp: B.desk.lamp, window: B.desk.window }), Z.check();
        },
        page: Y.current,
        single: ae.current,
        zoom: v.current,
        onShut: E,
        paper: ee.current,
        title: G.current,
        bookId: e.scope,
        background: getComputedStyle(F).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ie = R.current = new JR(I.current, N.current.pane, n);
      T.current = new sP(B, Ie, () => ({
        notes: re(),
        ink: N.current.tools.ink,
        marker: N.current.tools.marker,
        words: N.current.tools.words,
        history: N.current.history,
        pane: N.current.pane
      }), ue), o.current = {
        goToPage: (Te) => B == null ? void 0 : B.goToPage(Te),
        turn: (Te) => B == null ? void 0 : B.turn(Te),
        zoomBy: (Te) => B == null ? void 0 : B.zoomBy(Te),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp(),
        setLight: (Te) => B == null ? void 0 : B.desk.setLight(Te),
        toggleShut: () => (B == null ? void 0 : B.phase) === "shut" || (B == null ? void 0 : B.phase) === "closing" ? B.unshut() : B == null ? void 0 : B.shut()
      }, B.reportAgain(), ue(), K.observe(F), he.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ge("ready");
    })().catch((ce) => {
      X || (console.warn("[reader] 书本没打开：", ce), ge("failed"));
    });
    const Se = (ce) => {
      ce.preventDefault();
      const { deltaX: be, deltaY: Ie, deltaMode: Te, ctrlKey: Be, metaKey: $e } = ce;
      B == null || B.wheel({ ...Uo(ce, F), deltaX: be, deltaY: Ie, deltaMode: Te, ctrlKey: Be, metaKey: $e });
    }, Pe = (ce) => {
      var Te, Be;
      const be = dP(ce);
      if (ce.defaultPrevented || !be) return;
      const Ie = ce.target;
      (Te = Ie == null ? void 0 : Ie.closest) != null && Te.call(Ie, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || jn(Ie) || ce.key === " " && ((Be = Ie == null ? void 0 : Ie.closest) != null && Be.call(Ie, "button, a, summary, [role='button']")) || (ce.preventDefault(), be.turn ? B == null || B.turn(be.dir) : B == null || B.readOn(be.dir, be.far));
    }, Ce = P.current;
    Ce == null || Ce.addEventListener("wheel", Se, { passive: !1 });
    const V = Ce ? yu(Ce, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const ce = B.takeHold();
      return { move: (be, Ie) => B == null ? void 0 : B.carry(ce, be, Ie), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Pe), () => {
      var ce, be;
      X = !0, K.disconnect(), he.disconnect(), Z.stop(), Ce == null || Ce.removeEventListener("wheel", Se), V == null || V(), window.removeEventListener("keydown", Pe), o.current = null, E(!1), (ce = T.current) == null || ce.drop(), T.current = null, (be = R.current) == null || be.clear(), R.current = null, U.current = null, B == null || B.dispose();
    };
  }, [n, t, o, d, f, p, E, k, ue, re, e.scope, v]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setPaper(b));
  }, [de, b]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setTitle(g));
  }, [de, g]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setSingle(w, v.current));
  }, [de, w, v]);
  const ke = (ye = x.ink) == null ? void 0 : ye.setTool;
  C(() => {
    var F, B, X;
    S && ((F = T.current) == null || F.drop(), ke == null || ke(null), c(!1), R.current && ((X = (B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) == null || X.removeAllRanges()));
  }, [S, ke, c]), C(() => {
    var F;
    de === "ready" && ((F = R.current) == null || F.show(y === m ? [y] : [y, m]).catch(() => {
    }));
  }, [de, y, m, n]), C(ue, [ue, x, de]), C(() => {
    let F = 0;
    const B = () => {
      cancelAnimationFrame(F), F = requestAnimationFrame(ue);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(F), document.removeEventListener("selectionchange", B);
    };
  }, [ue]), C(() => {
    const F = P.current;
    if (F)
      return R0(F, {
        flatten: (B, X) => {
          var Se, Pe;
          const le = H.current, K = le == null ? void 0 : le.getBoundingClientRect(), Z = K && ((Se = U.current) == null ? void 0 : Se.spotAt(B - K.left, X - K.top)), ie = Z && ((Pe = R.current) == null ? void 0 : Pe.slotOf(Z.page));
          if (!ie) return null;
          const he = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: he.left + Z.x * he.width, clientY: he.top + Z.y * he.height };
        },
        project: (B) => {
          var Se, Pe, Ce;
          const X = [...((Se = I.current) == null ? void 0 : Se.children) ?? []].find((V) => {
            const ce = V.getBoundingClientRect();
            return B.left < ce.right && B.right > ce.left;
          }), le = X && Ht(X), K = (Pe = H.current) == null ? void 0 : Pe.getBoundingClientRect();
          if (!le || !K) return null;
          const Z = [];
          for (const V of [B.left, B.right])
            for (const ce of [B.top, B.bottom]) {
              const be = (Ce = U.current) == null ? void 0 : Ce.pointOf(le.page, (V - le.left) / le.width, (ce - le.top) / le.height);
              if (!be) return null;
              Z.push(be);
            }
          const ie = Z.map((V) => V[0] + K.left), he = Z.map((V) => V[1] + K.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...he), bottom: Math.max(...he) };
        }
      });
  }, []), C(() => {
    const F = H.current, B = (X) => {
      var le;
      (le = T.current) != null && le.dragged && X.stopPropagation();
    };
    return F == null || F.addEventListener("click", B), () => F == null ? void 0 : F.removeEventListener("click", B);
  }, [n]);
  const q = (F) => (B) => {
    var Ce;
    const X = T.current;
    if (!X || B.button > 0) return;
    if (F === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: V, clientY: ce } = Uo(B, B.currentTarget);
      (Ce = U.current) == null || Ce.desk.point(F === "up" ? null : [V, ce]);
    }
    const { pointerId: le, pointerType: K, buttons: Z, width: ie, height: he, timeStamp: Se, type: Pe } = B;
    X[F]({ pointerId: le, pointerType: K, buttons: Z, width: ie, height: he, timeStamp: Se, type: Pe, ...Uo(B, B.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: P, className: "reader-book", "data-reader-book": de, onPointerMoveCapture: (F) => {
    var X, le;
    const B = F.pointerType === "touch" ? null : (X = H.current) == null ? void 0 : X.getBoundingClientRect();
    B && ((le = U.current) == null || le.desk.point([F.clientX - B.left, F.clientY - B.top]));
  }, onPointerLeave: () => {
    var F, B;
    !((F = x.ink) != null && F.tool) && !i && ((B = U.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: H,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": S ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: q("down"),
        onMouseDown: (F) => {
          var B;
          (B = T.current) != null && B.dragged && F.preventDefault();
        },
        onPointerMove: q("move"),
        onPointerUp: q("up"),
        onPointerCancel: q("up"),
        onPointerLeave: () => {
          var F;
          return (F = T.current) == null ? void 0 : F.leave();
        }
      },
      Rr(n)
    ),
    de === "ready" ? /* @__PURE__ */ h(jR, { stage: U, bookmarks: M, onFrame: O }, `flags-${Rr(n)}`) : null,
    de === "ready" ? /* @__PURE__ */ h(HR, { stage: U, ink: x.ink, lit: a, lamp: u, onLamp: l, pad: !!x.notes, sheet: i, onSheet: c, onFrame: O }, `desk-${Rr(n)}`) : null,
    de === "ready" ? /* @__PURE__ */ h(UR, { stage: U, onFrame: O }, `edge-${Rr(n)}`) : null,
    de === "ready" && x.notes ? /* @__PURE__ */ h(iP, { stage: U, notes: x.notes, history: s, pages: [y, m], onFrame: O }) : null,
    /* @__PURE__ */ h("div", { ref: I, className: "reader-book-flat" }),
    de === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: de === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const jo = /* @__PURE__ */ new WeakMap();
let bP = 1;
function Rr(e) {
  return e ? (jo.has(e) || jo.set(e, bP++), jo.get(e)) : 0;
}
function wP(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  C(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = Ze()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Il(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function vP(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = _(0), a = $(() => s((p) => p + 1), []);
  C(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = $((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), c = $((p, k, y) => {
    const m = p.current.pop();
    m && (k.current.push(m), o.current = o.current.then(() => m[y]()).catch(() => {
    }), a());
  }, [a]), l = $(() => c(n, r, "undo"), [c]), u = $(() => c(r, n, "redo"), [c]);
  C(() => {
    if (!e) return;
    const p = (k) => {
      !(k.metaKey || k.ctrlKey) || k.altKey || k.key.toLowerCase() !== "z" || k.target instanceof Element && k.target.closest("input, textarea, select, [contenteditable='true']") || jn(k.target) || !(k.shiftKey ? r : n).current.length || (k.preventDefault(), k.stopImmediatePropagation(), k.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const kP = 350, SP = 300, TP = 400, EP = 1200;
function MP({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = _(() => {
    var K;
    return ((K = Ge(n)) == null ? void 0 : K.book) === !0;
  });
  C(() => {
    var K;
    return f(((K = Ge(n)) == null ? void 0 : K.book) === !0);
  }, [n]);
  const p = d && r, k = wP(p, e, t), [y, m] = _(() => {
    var K;
    return ((K = Ge(n)) == null ? void 0 : K.bookPaper) ?? Za;
  });
  C(() => {
    var K;
    return m(((K = Ge(n)) == null ? void 0 : K.bookPaper) ?? Za);
  }, [n]);
  const b = $((K) => {
    _t(n, { bookPaper: K }), m(K);
  }, [n]), [w, v] = _(c), g = A(w);
  g.current = w;
  const [S, E] = _(c), [M, P] = _(1), I = A(1);
  W(() => {
    var K;
    I.current = ((K = Ge(n)) == null ? void 0 : K.bookZoom) ?? 1;
  }, [n]);
  const R = A(void 0), T = $((K) => {
    P(K), !(!ge.current.single || ge.current.shut) && (I.current = Math.max(1, K), clearTimeout(R.current), R.current = setTimeout(() => _t(n, { bookZoom: Math.round(I.current * 100) / 100 }), TP));
  }, [n]), [x, N] = _(!1), [D, O] = _(!1), [z, H] = _("desk"), [U, Y] = _("day"), [ee, G] = _(!1);
  C(() => G(!1), [p, s, n]);
  const [ae, de] = _(!1), ge = A({ single: o, shut: !1 });
  ge.current.single = o;
  const pe = $((K) => {
    ge.current.shut = K, de(K);
  }, []), fe = $(() => {
    var K;
    return (K = u.current) == null ? void 0 : K.toggleShut();
  }, [u]), _e = $(() => {
    var K;
    return (K = u.current) == null ? void 0 : K.toggleLamp();
  }, [u]), re = $((K) => {
    var Z;
    return (Z = u.current) == null ? void 0 : Z.setLight(K);
  }, [u]), ue = $((K) => {
    O(K.lit), H(K.lamp), Y(K.window);
  }, []), ke = vP(p, `${n}:${s}`), q = A({ page: c, goToPage: l, syncedAt: -1 / 0 });
  q.current.page = c, q.current.goToPage = l;
  const ne = A(void 0), oe = $((K) => {
    K ? (v(q.current.page), P(1)) : ne.current && (clearTimeout(ne.current), ne.current = void 0, v((Z) => (queueMicrotask(() => q.current.goToPage(Z)), Z))), _t(n, { book: K }), f(K);
  }, [n]), ye = $(() => oe(!d), [oe, d]), F = $((K, Z) => {
    v(K), E(Z);
    const ie = (Se) => Hl(Se, ge.current.single ? "off" : "cover"), he = ie(K) === ie(g.current);
    g.current = K, !he && (clearTimeout(ne.current), ne.current = setTimeout(() => {
      ne.current = void 0, ie(K) !== ie(q.current.page) && (q.current.syncedAt = performance.now(), q.current.goToPage(K));
    }, kP));
  }, []);
  C(() => () => clearTimeout(ne.current), []), C(() => {
    if (!p) return;
    u.current || v(c);
    const K = setTimeout(() => {
      var Z;
      ne.current || performance.now() - q.current.syncedAt < EP || (Z = u.current) == null || Z.goToPage(c);
    }, SP);
    return () => clearTimeout(K);
  }, [c, p, u]);
  const B = a[s], [X, le] = _(null);
  return C(() => {
    if (le(null), !p || B || s !== "translated") return;
    let K = !1;
    return i().then((Z) => {
      K || le(Z);
    }), () => {
      K = !0;
    };
  }, [p, B, s, i]), W(
    () => ({ on: p, single: o, keptZoom: I, title: k, pane: s, pdf: B ?? X, page: w, pageTo: Math.max(w, S), zoom: M, desk: x, lit: D, sheet: ee, setSheet: G, shut: ae, onShut: pe, toggleShut: fe, scope: n, paper: y, setPaper: b, history: ke, handle: u, setOn: oe, toggle: ye, toggleLamp: _e, onPage: F, onZoom: T, onDesk: N, lamp: z, window: U, setLight: re, onLight: ue }),
    [p, o, pe, T, k, s, B, X, w, S, M, x, D, ee, ae, fe, n, y, b, ke, u, oe, ye, _e, F, z, U, re, ue]
  );
}
const hf = "retainpdf:reader:side-pins:v1";
function xP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(hf)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function RP() {
  const [e, t] = _(xP), [n, r] = _(!1);
  C(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(hf, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = $((i) => t((c) => ({ ...c, toc: i })), []), s = $((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function PP({ onUnpin: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "旁注" }),
    /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) })
  ] });
}
function IP(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var E;
  const { shellWidth: a, notesRoom: i, notesFit: c } = e.shell, l = t || e.layoutSpread !== "off", u = i + (n ? Mm : 0), d = wu(a, r && !l, (E = globalThis.document) == null ? void 0 : E.documentElement.clientWidth, o, l ? 0 : u), f = a + i, p = l || a <= 0 ? Ct : qs(Ws()) ? eo : Bl({ basis: d, stage: f + o, room: f }), { setZoomFrame: k } = e, y = a > 0, m = A(null);
  Le(() => {
    if (!y) return;
    const M = () => k({ paired: l, zoom: p });
    if (m.current !== l) {
      m.current = l, M();
      return;
    }
    const P = setTimeout(M, Ks);
    return () => clearTimeout(P);
  }, [k, y, l, p]);
  const b = zl(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), v = i || (!l && c && (n || s) ? Or : 0), g = Pm({ width: f - v, room: v, pages: b, compare: t }), S = i > 0 || g.blank >= Ll;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : p,
    notesHead: i > 0 && g.blank >= Or - 10,
    style: v && S ? { "--reader-notes-pad": `${g.pad}px`, "--reader-notes-blank": `${g.blank}px` } : void 0
  };
}
const NP = ["ask"], AP = ["ink"], _P = { crop: "截图：书本里还不能用" };
function $P() {
  const e = RP(), t = fg(e.notes), { boot: n, panes: r, session: o } = t, s = kR({ shellEl: t.shell.shellEl, pane: t.panes.primaryPane, resetKey: t.viewStateKey }), { mark: a } = s, i = MR(s), c = A(null), l = $((Ne, Ue, Pt = "跳转") => {
    var bn;
    a(Pt), (bn = c.current) == null || bn.goToPage(Ne), t.goToPage(Ne, Ue);
  }, [a, t.goToPage]), u = $((Ne, Ue, Pt = "跳转") => {
    a(Pt), t.jumpToAnchor({ block_id: Ne }, Ue);
  }, [a, t.jumpToAnchor]), d = $((Ne) => l(Ne, void 0, "目录"), [l]), f = $((Ne) => u(Ne, void 0, "目录"), [u]), p = $((Ne) => l(Ne, void 0, "页码"), [l]), k = xM(t.viewStateKey), y = k.panel, m = k.setPanel, b = y !== null, w = Yx(), { reserveRight: v } = w, g = b || v > 0, S = y ? eE(y) : 0, E = b ? S : v, M = mR(t, a), { finder: P, findTerm: I } = M, R = !!P && M.pinned, { pinned: T, set: x } = e.tocAt(M.pinned), N = T && M.pinned, { notesRoom: D } = t.shell, O = $(() => {
    m(null);
  }, []);
  Gx(v, y, O);
  const { liveTranslationVisible: z, setLiveTranslationVisible: H, paneComposition: U, liveToggles: Y, sourceViewOnly: ee, visiblePdfMode: G } = xx(
    t,
    b,
    Ex(t.shell.shellWidth, g || R || N || D > 0)
  );
  IR(t, ee);
  const ae = y || (t.mode === "compare" ? "compare" : "reading"), { docDark: de, toggleDocDark: ge } = mx(), { latestLivePage: pe, jumpToLatestLivePage: fe, offerCompletion: _e, setCompletionDismissedKey: re, sourcePaneAction: ue } = Rx(t, {
    liveTranslationVisible: z,
    setLiveTranslationVisible: H,
    liveToggles: Y,
    sourceViewOnly: ee,
    visiblePdfMode: G
  }), ke = $((Ne) => {
    const Ue = Mx(Ne, t.liveTranslationAvailable);
    Ue !== null && H(Ue), t.setModeKeepingPage(Ne);
  }, [t.liveTranslationAvailable, t.setModeKeepingPage]), q = $((Ne) => {
    m(Ne);
  }, []), [ne] = _(NM), oe = $((Ne) => t.jumpToAnchor({ block_id: Ne }), [t.jumpToAnchor]), ye = $((Ne) => u(Ne, void 0, "待改"), [u]), F = sx(t.sourceOnly ? "" : o.jobId, t.currentPage, ye), [B, X] = _(null), le = u, { bookmarks: K, onPdfOutline: Z, onPdfDocument: ie, zoomItem: he, setZoomItem: Se, zoomBlock: Pe, closeZoom: Ce, zoomDocuments: V } = AR(t), { blockEdit: ce, editBlock: be, revisedBlocks: Ie } = rR(t, G, ne), [Te, Be] = _(null), $e = $(() => Be(null), []), Ke = w0({ documentId: o.documentId, jobId: o.jobId }), [je, ct] = _(!1), Xe = je ? null : o.translatedLayout, ot = t.sessionFiles.translatedUrl, et = A(null), Rt = $(() => {
    var Ne;
    if (!ot) return Promise.resolve(null);
    if (((Ne = et.current) == null ? void 0 : Ne.url) !== ot) {
      const Ue = Pl(ot).catch((Pt) => (console.warn("[reader] 译文 PDF 没读到：", Pt), et.current = null, null));
      et.current = { url: ot, promise: Ue };
    }
    return et.current.promise;
  }, [ot]), Me = MP({
    documentId: o.documentId,
    jobTitle: o.title || "",
    persistenceKey: t.viewStateKey,
    available: G !== "compare" && t.showHud,
    single: t.spread === "off",
    pane: G === "translated" ? "translated" : "source",
    documents: V,
    loadTranslatedPdf: Rt,
    currentPage: t.currentPage,
    goToPage: t.goToPage,
    handle: c
  });
  bg({
    toggleDocDark: Me.on ? void 0 : ge,
    mode: G,
    sourceOnly: t.sourceOnly,
    setMode: t.setModeKeepingPage,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
    zoomBook: Me.on ? c : void 0,
    currentPage: Me.on ? Me.page : t.currentPage,
    numPages: r.hudNumPages,
    goToPage: p,
    spread: Me.on && !Me.single ? "cover" : t.layoutSpread,
    toggleSpread: t.toggleSpread,
    enabled: t.showHud
  });
  const se = W(
    () => ({
      canHtml: !!o.translatedLayout,
      usePdf: je,
      setUsePdf: ct,
      layout: Xe,
      loadPdf: Rt
    }),
    [o.translatedLayout, je, Xe, Rt]
  ), {
    readerApi: we,
    contributionStore: ve,
    contributions: j,
    pageLayers: te,
    compareVersion: J,
    textMarks: me,
    menuSections: Ee,
    pointerTakenId: rt
  } = Jx(t, w, {
    translationVersions: Ke,
    bookmarks: K,
    regionHover: ne,
    assistantPanel: y,
    closeAssistant: O,
    openAssistant: q,
    visiblePdfMode: G,
    changeWorkspace: ke,
    jumpToBlockIn: le,
    zoomDocuments: V,
    editBlock: ce.available && !ce.blockedReason ? be : null,
    translatedPane: se,
    panelHost: B,
    goToPage: l,
    setNotesPinned: e.setNotes
  }), ft = !!rt, [ho, mf] = _([]), [pf, gf] = _([]), yf = W(() => ({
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
    regionHover: ne,
    jumpToBlock: oe,
    revisedBlocks: Ie,
    onPdfOutline: Z,
    onPdfDocument: ie,
    zoomBlock: Pe,
    textMarks: me,
    pageLayers: te,
    editBlock: ce.available ? be : void 0,
    blockEdit: ce,
    editShowsSource: G !== "compare",
    findTerm: P === "search" ? I : "",
    compareVersion: J,
    translatedLayout: Xe,
    pointerTaken: ft,
    sourceOnly: t.sourceOnly,
    sourceViewOnly: ee,
    download: t.download,
    goToPage: p,
    assistant: { select: q, close: O },
    docDark: de,
    toggleDocDark: ge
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
    ne,
    oe,
    Ie,
    Z,
    ie,
    Pe,
    me,
    te,
    ce,
    be,
    G,
    P,
    I,
    J,
    Xe,
    ft,
    t.sourceOnly,
    ee,
    t.download,
    p,
    q,
    O,
    de,
    ge
  ]), Ia = W(() => ({
    currentPage: Me.on ? Me.page : t.currentPage,
    numPages: r.hudNumPages
  }), [Me.on, Me.page, t.currentPage, r.hudNumPages]), bf = [
    Cl,
    `is-workspace-${ae}`,
    b ? "is-assistant-open" : "",
    P ? "is-finder-open" : "",
    R ? "is-sidebar-pinned" : "",
    N ? "is-toc-docked" : "",
    D ? "is-notes-pinned" : "",
    Me.on ? "is-book-open" : "",
    U.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), ir = IP(t, {
    comparing: G === "compare",
    tocDocked: N,
    sideDocked: g,
    panelWidth: S,
    written: j.some(({ contribution: Ne }) => {
      var Ue;
      return !!((Ue = Ne.margin) != null && Ue.length);
    })
  }), wf = sR({ documentId: o.documentId, jobId: o.jobId, versions: Ke, page: Ia.currentPage });
  return /* @__PURE__ */ h(Qb, { api: we, store: ve, children: /* @__PURE__ */ h(Zy, { value: yf, hud: Ia, children: /* @__PURE__ */ L(
    "div",
    {
      className: bf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ae,
      "data-pointer-taken": rt || void 0,
      onContextMenu: (Ne) => {
        var _a, $a;
        const Ue = cx(Ne);
        if (!Ue) return;
        const Pt = Kn(Ne), bn = x0(), Na = [...bn, ...Ri(j, { ...Pt, page: Ue.page })], Aa = bn.length || ft ? [] : ax({
          regions: o.regions,
          itemId: ne.get().itemId,
          page: Ue.page,
          pane: (($a = (_a = Pt.target) == null ? void 0 : _a.closest(`[${Oe}]`)) == null ? void 0 : $a.getAttribute(Oe)) === "translated" ? "translated" : "source",
          editBlock: ce.available && !ce.blockedReason ? be : null,
          zoomBlock: Pe
        });
        !Na.length && !Aa.length && !Ee.length || (Ne.preventDefault(), mf(Na), gf(Aa), Be(Ue));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          N ? /* @__PURE__ */ h(ac, { bookmarks: K, onJumpPage: d, onJumpBlock: f, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(vx, { state: M, bookmarkScope: t.viewStateKey, issues: F, journal: s, outline: K }),
          /* @__PURE__ */ L("div", { className: "reader-stage", style: ir.style, children: [
            /* @__PURE__ */ h(
              jb,
              {
                mode: G,
                documentReady: !!o.jobId,
                sourceViewOnly: ee,
                onModeChange: ke,
                compareExtra: /* @__PURE__ */ h(ln, { place: "compare" }),
                study: wf,
                liveTranslation: Y.topBarPill ? {
                  visible: z,
                  state: t.liveTranslation,
                  onToggle: () => H((Ne) => !Ne),
                  latestPage: z ? pe : null,
                  currentPage: t.currentPage,
                  onJumpToLatest: fe
                } : null,
                completion: _e ? {
                  onOpenCompare: () => {
                    re(t.viewStateKey), ke("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Mg, { onBeforeClose: o.prepareClose })
              }
            ),
            N ? null : /* @__PURE__ */ h(ac, { bookmarks: K, onJumpPage: d, onJumpBlock: f, pinned: T, onPinChange: x }),
            ir.notesHead && !Me.on ? /* @__PURE__ */ h(PP, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(OM, { active: y, margins: G !== "compare" && !Me.on }),
            /* @__PURE__ */ h(QM, { menuItemsAt: (Ne) => Ri(j, Ne) }),
            /* @__PURE__ */ h(
              Ab,
              {
                paneComposition: U,
                markdownSplit: b,
                assistantSplit: g,
                fixedPanelWidth: S,
                keptWidth: ir.keptWidth,
                fit: ir.fit,
                liveTranslation: t.liveTranslation,
                sourcePaneAction: ue
              }
            ),
            Me.on ? /* @__PURE__ */ h(yP, { book: Me }) : null,
            /* @__PURE__ */ h(WE, { loading: n.loading, failed: n.failed, text: n.text, percent: n.percent, regionsError: !!o.readerErrors.regions, metadataError: !!o.readerErrors.metadata, onRetry: o.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              MM,
              {
                mode: G,
                modeControls: null,
                bookmarkScope: t.viewStateKey,
                startSlot: /* @__PURE__ */ h(_M, { open: P, onToggle: M.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(dx, { edit: ce }),
                askSlot: /* @__PURE__ */ h(ln, { place: "side", only: NP }),
                toolsSlot: /* @__PURE__ */ h(ln, { place: "bottom", without: Me.on ? AP : void 0, off: Me.on ? _P : void 0 }),
                spread: { on: t.spread !== "off", fits: t.spread === "off" || t.layoutSpread !== "off", available: G !== "compare", onToggle: t.toggleSpread },
                book: {
                  on: Me.on,
                  available: G !== "compare",
                  zoom: Me.zoom,
                  pageTo: Me.pageTo,
                  shut: Me.shut,
                  tray: /* @__PURE__ */ h(CR, { history: Me.history, desk: Me.desk, lit: Me.lit, onLamp: Me.toggleLamp, sheet: Me.sheet, onSheet: Me.setSheet, light: { lamp: Me.lamp, window: Me.window }, onLight: Me.setLight, paper: Me.paper, onPaper: Me.setPaper, shut: Me.shut, onShut: Me.toggleShut }),
                  onTurn: (Ne) => {
                    var Ue;
                    return (Ue = c.current) == null ? void 0 : Ue.turn(Ne);
                  },
                  onToggle: Me.toggle,
                  onZoom: (Ne) => {
                    var Ue;
                    return (Ue = c.current) == null ? void 0 : Ue.zoomBy(Ne);
                  },
                  onZoomReset: () => {
                    var Ne;
                    return (Ne = c.current) == null ? void 0 : Ne.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !g,
              "data-dock": E ? "extension" : b ? "panel" : void 0,
              style: E ? { "--reader-dock-width": `${E}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(nE, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: X })
              ]
            }
          )
        ] }),
        b && !S ? /* @__PURE__ */ h(UE, {}) : null,
        /* @__PURE__ */ h(
          kx,
          {
            session: o,
            zoomDocuments: V,
            translatedLayout: Xe,
            zoomItem: he,
            setZoomItem: Se,
            closeZoom: Ce,
            visiblePdfMode: G
          }
        ),
        /* @__PURE__ */ h(ux, { menu: Te, onClose: $e, blockActions: pf, actions: ho, sections: Ee }),
        /* @__PURE__ */ h(ev, { extensions: uo }),
        /* @__PURE__ */ h(IM, {}),
        /* @__PURE__ */ h(xR, { page: i.peekingFrom })
      ]
    }
  ) }) });
}
function hI() {
  return /* @__PURE__ */ h($P, {});
}
export {
  c0 as A,
  jw as B,
  nc as C,
  rI as D,
  Ua as E,
  sw as F,
  iw as G,
  QP as H,
  JP as I,
  Qe as J,
  ui as K,
  fI as L,
  dI as M,
  na as N,
  Ye as O,
  oI as P,
  uk as Q,
  hI as R,
  ps as S,
  nf as T,
  $P as a,
  ad as b,
  QS as c,
  ua as d,
  cI as e,
  ld as f,
  tc as g,
  nI as h,
  sI as i,
  eI as j,
  aI as k,
  iI as l,
  ZP as m,
  Fv as n,
  Hu as o,
  uI as p,
  ro as q,
  Tk as r,
  lI as s,
  tI as t,
  qe as u,
  cS as v,
  qw as w,
  Ww as x,
  $k as y,
  Vt as z
};
//# sourceMappingURL=ReaderApp-DaddQ-N7.js.map

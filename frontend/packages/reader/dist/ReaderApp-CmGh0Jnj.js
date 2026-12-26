var kf = Object.defineProperty;
var Ca = (e) => {
  throw TypeError(e);
};
var Sf = (e, t, n) => t in e ? kf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ht = (e, t, n) => Sf(e, typeof t != "symbol" ? t + "" : t, n), Oa = (e, t, n) => t.has(e) || Ca("Cannot " + n);
var vn = (e, t, n) => (Oa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Da = (e, t, n) => t.has(e) ? Ca("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ba = (e, t, n, r) => (Oa(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Re } from "react/jsx-runtime";
import { useState as _, useEffect as C, useMemo as W, useCallback as $, useRef as A, useLayoutEffect as Le, memo as mn, createContext as Xt, useContext as Tt, Fragment as Xr, forwardRef as Tf, useImperativeHandle as $s, useSyncExternalStore as Vt, Component as Ef, Suspense as Qn, lazy as pn, useId as sc } from "react";
import { pdfjs as Hn, Page as Mf, Document as xf } from "react-pdf";
import { requireAdapter as gn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as Rf, resolveReaderDownloadUrls as Pf, READER_PROGRESS_COPY as bt, trimString as $r, READER_DOWNLOAD_ACTIONS as If, disabledReason as Nf } from "./runtime/state.js";
import { r as Af, b as _f } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Wo, isFinishedJobStatus as Un } from "@retainpdf/domain/job";
import { n as ac, d as $f, f as mo, k as Fa, b as Lf, c as Cf, j as We, p as tt, g as Ls, l as nt, i as Vr, e as ic, r as Of } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Df } from "@retainpdf/api/documents";
import { isReaderTransportError as Bf, createReaderTransportError as Ff, versionBeforeStudy as zf, rememberBeforeStudy as Hf } from "./contracts.js";
import { toast as qo, Toaster as Uf } from "sonner";
import { BackIcon as lc, BAR_ICON as Te, UpIcon as jf, ITEM_ICON as Ae, DownIcon as Wf, HistoryIcon as qf, DoneIcon as Lr, LoadingIcon as Kf, CloseIcon as xt, SourceIcon as cc, CompareIcon as uc, TranslatedIcon as dc, StudyIcon as Ko, LiveIcon as Xf, ArrowDownIcon as Vf, FinishedIcon as Yf, MoreIcon as fc, StickyIcon as hc, AskIcon as Cs, ImportantOnIcon as er, ImportantIcon as jn, DeleteIcon as Yr, EditIcon as Gf, AttachPageIcon as Jf, AnnotateIcon as tr, CropIcon as Zf, VersionsIcon as Qf, HighlightIcon as eh, CopyIcon as Os, HtmlPageIcon as th, UndoIcon as mc, InkIcon as za, MarkdownIcon as nh, QuizIcon as rh, PinnedIcon as Gr, PinIcon as pc, SearchIcon as gc, SMALL_ICON as Jr, CaretIcon as Xo, CARET_ICON as Cr, CaretRightIcon as oh, PrevIcon as Ds, NextIcon as yc, ZoomOutIcon as bc, PlusIcon as wc, BoardIcon as vc, PlayIcon as sh, TraceIcon as ah, HelpIcon as kc, BookmarkedIcon as ih, BookmarkIcon as lh, SpreadIcon as ch, BookIcon as uh, DocDarkIcon as dh, StackIcon as fh, RedoIcon as hh, LampIcon as mh, ClosedBookIcon as ph } from "@retainpdf/icons";
import { Button as Q, Textarea as nr, IconButton as Bt, Input as rr, SegmentedControl as po } from "@retainpdf/ui";
import { e as Sc, m as gh, a as Tc, c as yh } from "./markdown-math-B8jhIfTG.js";
import { createPortal as yn, flushSync as bh } from "react-dom";
import { recordsOf as wh, buildMaterial as Ha, createIndexedDbStore as vh } from "@retainpdf/quiz";
const kh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Sh = "", Th = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Bs = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, nI = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, rI = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, wt = () => gn("defaultReaderDataPort"), Ua = () => gn("defaultReaderPageConfigPort"), ja = {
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
}, Ec = {
  messageTargetOrigin: () => Ua().messageTargetOrigin(),
  readerJobId: () => Ua().readerJobId()
}, Mc = () => {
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
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Rf(...e);
}, Ph = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Pf(...e);
}, Ih = (...e) => gn("downloadProtectedResource")(...e), Nh = (...e) => gn("failDownloadToast")(...e), oI = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), Wa = "/api/v1", xc = 2 * 1024 * 1024, Ah = [500, 2e3];
function Rc(e, { onFailure: t, retryDelays: n = Ah } = {}) {
  const r = new Hn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (l, c) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(l, c);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), s) return;
          continue;
        }
        o.set(l, c), a || (a = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      s || r.onDataRange(l, d);
      return;
    }
  };
  return r.requestDataRange = (l, c) => void i(l, c), r.retry = () => {
    const l = [...o];
    o.clear(), a = !1;
    for (const [c, u] of l) i(c, u);
  }, r.abort = () => {
    s = !0, o.clear();
  }, r;
}
let qa = !1;
function Pc() {
  if (qa)
    return;
  const e = fn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Hn.GlobalWorkerOptions.workerSrc = e, qa = !0);
}
const _h = 48 * 1024 * 1024;
function $h(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Lh = 2, st = /* @__PURE__ */ new Map();
function Vo(e, t) {
  st.delete(e), st.set(e, t);
}
function Ka(e) {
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
async function Fs(e, t = fn().fetchProtected, n = {}) {
  var u, d, f, p, k, g, m, b, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (st.has(r)) {
    const w = st.get(r);
    return Vo(r, w), w;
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
    const w = new Error(`读取 PDF 失败 (${a.status})`);
    w.status = a.status;
    const y = await Ch(a);
    throw y && (w.reason = y), w;
  }
  const i = Oh(r, a, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return Ka(), st.set(r, w), w;
  }
  (m = (g = n.signal) == null ? void 0 : g.addEventListener) == null || m.call(g, "abort", s, { once: !0 });
  let l;
  try {
    l = await a.arrayBuffer();
  } finally {
    (v = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || v.call(b, "abort", s);
  }
  const c = { data: new Uint8Array(l) };
  return st.has(r) ? Vo(r, c) : (Ka(), st.set(r, c)), c;
}
function Oh(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < _h ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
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
      Vo(n, a);
      return;
    }
    const i = new AbortController();
    return Fs(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Dh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = st.get(n);
  return s ? { file: s, loading: !1, error: "" } : Bh;
}
async function Ic(e, t) {
  Pc();
  const n = await Fs(Bs(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = fn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: xc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Hn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((l, c) => s = c);
  a.catch(() => {
  });
  const i = Hn.getDocument({ ...o, range: Rc(n.ranged, { onFailure: (l) => s(l) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function zh() {
  const e = () => {
    var r;
    return Af(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = _(e);
  return C(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), s = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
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
  const e = zh(), t = W(() => xh(Ec), [e]), n = W(() => Mh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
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
  } = e, [l, c] = _({
    documentId: "",
    jobId: ""
  }), [u, d] = _({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", k = n || f, [g, m] = _({
    jobId: "",
    documentId: ""
  }), b = g.jobId === k ? g.documentId : "", v = t || b, w = !!t && !k, [y, S] = _(null), E = (y == null ? void 0 : y.sessionIdentity) === r && y.documentId === v ? y : null, M = w || !!E, P = $((R) => {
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
        c({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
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
    resolvedDocumentJob: l,
    setResolvedDocumentJob: c,
    missingDocumentJob: u,
    setMissingDocumentJob: d,
    documentJobId: f,
    rejectedDocumentJobId: p,
    sessionJobId: k,
    resolvedJobDocument: g,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: v,
    sourceOnly: w,
    committedDocumentSource: y,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: M,
    refreshCommittedDocument: P,
    applyIdentityEvent: I
  };
}
function Xa(e) {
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
    const l = `${i || ""}`.trim();
    if (l) return l;
  }
  return "";
}
function Va(e, t) {
  return Bs(Wo(e, t));
}
function Nc(e, t = "") {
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
    if (s && !Nc(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Yo({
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
      Ec.messageTargetOrigin()
    );
  } catch {
  }
}
function Or(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Yo({ percent: t, text: n, stage: r });
}
function qh(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, l] = _(null), [c, u] = _(null), [d, f] = _(""), [p, k] = _(0), g = d === n ? i : null, m = d === n ? c : null, b = Xa(g), v = Un(b), w = $(() => {
    k((I) => I + 1);
  }, []), y = $((I) => {
    l(I.jobPayload), u(I.manifestPayload), f(I.sessionIdentity);
  }, []), S = $((I) => {
    l(null), u(null), f(I);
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
      const N = Xa(x);
      l(x), f(r.current), !Un(N) && M.current === I && (M.current = ""), N === "succeeded" && M.current !== I && (M.current = I, k((D) => D + 1));
    } catch {
    } finally {
      E.current === I && (E.current = "");
    }
  }, []);
  return C(() => {
    M.current = "";
  }, [n]), C(() => {
    if (!t || v || !g) return;
    const I = window.setInterval(() => {
      document.visibilityState !== "hidden" && P();
    }, 1e3);
    return () => window.clearInterval(I);
  }, [v, P, g, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: v,
    jobRefreshRevision: p,
    refreshJobArtifacts: w,
    refreshJobStatus: P,
    publishPayload: y,
    clearPayload: S
  };
}
function Go(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Kh(e, t) {
  e(t), Go(t);
}
function Xh(e) {
  const [t, n] = _(e ? "source" : "compare"), r = $((s) => {
    e && s !== "source" || (n(s), Go(s));
  }, [e]), o = $((s) => {
    Kh(n, s);
  }, []);
  return C(() => (e && document.documentElement.classList.add("reader-source-only"), Go(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ya(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Vh(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ya(n.active_job_id),
    activeVersionId: Ya(n.active_version_id)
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
async function Jo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Or(a, r, n, "download");
  const i = await Fs(t, fn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Or(a, o, n, "download"), i);
}
async function tm(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Or(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Jo({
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
    Jo({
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
  fetchReading: r = Df,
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
}, zs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [ze(t[0]), ze(t[1]), ze(t[2])];
};
function kn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ac(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(ze(t.index));
  if (n < 0 || !(ze(t.width) > 0) || !(ze(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(ze) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: zs(l.fill) }] : [];
  }), o = Ga(t.blocks), s = go(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: go([l.cover])[0] ?? null, rules: go(l.rules), blocks: Ga(l.blocks) }] : [];
  });
  return { index: n, width: ze(t.width), height: ze(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function go(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(ze) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: zs(n.fill) }] : [];
  });
}
function Ga(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = ze(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: ze(c.x),
          tex: c.tex,
          display: !!c.display,
          w: ze(c.w),
          h: ze(c.h),
          d: ze(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: ze(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: ze(a.x), baseline: ze(a.baseline), width: ze(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: zs(n.color), lines: o }];
  });
}
function sm(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Ac(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function am(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: ze(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return sm(s, o);
}
const im = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), lm = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function cm(e) {
  const t = `${e || ""}`.trim();
  return im.has(t) ? t : "not_kept";
}
const Ja = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, um = (e) => `RPR ${e}`;
async function Zo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ja(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: cm(s.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const v = b, w = Math.floor(ze(v.index));
    w >= 0 && l.set(w + 1, `${v.url || `${r}/pages/${w}`}`);
  }
  const c = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const v = b;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: um(`${v.family}`), weight: ze(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(ze(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const v = f.indexOf(b - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, k = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(b) {
      const v = l.get(b);
      if (!v) return Promise.resolve(null);
      let w = k.get(b);
      return w || (w = n(v).then(async (y) => y.ok ? Ac(Ja(await y.json())) : null).catch(() => null), k.set(b, w)), w;
    },
    loadMath(b) {
      let v = g.get(b);
      return v || (v = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), g.set(b, v)), v;
    },
    async loadFont(b) {
      const v = await n(b.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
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
function _c(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Za = /* @__PURE__ */ new Set();
async function fm(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Za.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Za.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function $c(e, t) {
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
function Lc() {
  try {
    const e = ja.fetchProtected;
    return {
      apiPrefix: ja.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Bs(t) : t, n))
    };
  } catch {
    return null;
  }
}
function gm(e, t) {
  const [n, r] = _({ status: "idle" }), [o, s] = _(0), a = A(hm()).current, i = A(Lc()).current;
  C(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const k = await am(a);
        d = k ? dm(k) : null;
      } else {
        const k = await Zo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!k.source) {
          if (u) {
            const g = lm.has(k.reason || "");
            r((m) => m.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: k.reason || "not_kept", generate: k.generate });
          }
          return;
        }
        d = k.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await $c(f.fonts, (k) => f.loadFont(k));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: _c(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = $(() => {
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
  return C(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > pm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Zo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, mm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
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
  const r = Lc();
  if (!e || !r || wm()) return null;
  const o = (async () => {
    const l = (await Zo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !vm(l) || t != null && t.aborted ? null : await $c(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: _c(l.fonts) } : null;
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
    sessionIdentity: l,
    committedSource: c,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: p,
    jobRefreshRevision: k,
    sessionEpochRef: g,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [v, w] = _(""), [y, S] = _(""), [E, M] = _(null), [P, I] = _(null), [R, T] = _(null), [x, N] = _(!1), [D, O] = _(""), [z, H] = _([]), [U, K] = _(!1), [J, Y] = _(() => ({
    source: null,
    translated: null
  })), [re, de] = _(
    cr
  ), [ge, pe] = _({
    loading: !0,
    percent: 4,
    text: bt.boot,
    stage: "progress",
    failed: !1
  });
  return C(() => {
    const fe = new AbortController(), _e = g.current.value, oe = em({
      sessionEpochRef: g,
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
    function q(V, ce) {
      oe.markFailed(), K(!0), pe({
        loading: !1,
        percent: 100,
        text: V,
        stage: "failed",
        failed: !0
      }), Yo({ percent: 100, text: ce, stage: "failed" });
    }
    function ne() {
      N(!0), ke || K(!0), pe({
        loading: !1,
        percent: 100,
        text: bt.ready,
        stage: "ready",
        failed: !1
      }), Yo({ percent: 100, text: bt.ready, stage: "ready" });
    }
    function se() {
      return c != null && c.documentId ? Va(
        c.documentId,
        c.revision
      ) : kh() ? Sh : ue.resolveResourceUrl(Wo(r));
    }
    async function ye() {
      var ie;
      let V = { activeJobId: "", activeVersionId: "" };
      try {
        const he = await ((ie = ue.fetchDocument) == null ? void 0 : ie.call(ue, r));
        he && (V = Vh(he));
      } catch {
      }
      const ce = Yh({
        link: V,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!c
      });
      if (ce.kind === "follow-active-job") {
        if (oe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ce.jobId
        }), ce.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ce.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (ce.kind === "open-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ce.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const X = se();
      if (oe.isInactive()) return;
      w(X), S(""), O(""), f(l);
      const ee = await Jo({
        url: X,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: oe,
        setBoot: pe
      });
      if (!oe.isInactive()) {
        if (!ee) {
          q("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(ee), ne();
      }
    }
    async function F() {
      var ot;
      const V = !c, ce = !!(V && ue.loadSessionSnapshot && ue.loadReaderOptionalArtifacts), X = ce ? ue.loadReaderOptionalArtifacts(t) : null, ee = await ((ot = ue.loadSessionSnapshot) == null ? void 0 : ot.call(ue, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: V && !ce
      })), ie = ee ? {
        jobPayload: ee.sourcePayload,
        manifestPayload: ee.manifestPayload,
        readerMetadata: ee.readerMetadata,
        regionsPayload: ee.regions,
        readerErrors: ee.readerErrors
      } : await ue.loadReaderPayload(t, {
        includeOptionalArtifacts: V
      });
      if (oe.isInactive()) return;
      let he = null;
      if (n && !r)
        if (ee && ee.linkedDocument !== void 0)
          he = ee.linkedDocument;
        else {
          try {
            he = await ue.fetchDocumentByJobId(Wa, t);
          } catch {
          }
          if (oe.isInactive()) return;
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
        hasCommittedSource: !!c
      });
      if (Pe.kind === "restore-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Pe.documentId,
          revision: Pe.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const Ce = ue.resolveReaderSourcePdf(ie.manifestPayload), G = ue.resolveReaderTranslatedPdfUrl(ie.jobPayload, ie.manifestPayload), le = typeof Ce == "string" ? Ce : ue.resolveReaderArtifactUrl(Ce), be = r || Se, Ie = c != null && c.documentId ? Va(
        c.documentId,
        c.revision
      ) : le || (be ? ue.resolveResourceUrl(Wo(be)) : ""), Ee = c ? "" : G || "";
      w(Ie || ""), S(Ee), O(Wh(ie.jobPayload, t)), d({
        jobPayload: ie.jobPayload || null,
        manifestPayload: ie.manifestPayload || null,
        sessionIdentity: l
      });
      let Be = null;
      const $e = () => (Be = Ee ? km(t, { signal: oe.signal }) : Promise.resolve(null), tm({
        sourceFinal: Ie || "",
        translatedFinal: Be.then((et) => et ? "" : Ee),
        fence: oe,
        setBoot: pe
      })), Ke = !!(Ie || Ee), je = X && Ke ? $e() : null;
      je == null || je.catch(() => {
      });
      const lt = (et) => {
        oe.isInactive() || (H(c ? [] : ac(et.regionsPayload)), Y(c ? { source: null, translated: null } : $f(et.readerMetadata)), de(c ? cr : et.readerErrors ?? cr), K(!0));
      };
      if (X ? (ke = !0, X.then(lt)) : lt(ie), !Ke) {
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
      N(!1), M(null), I(null), T(null), H([]), K(!1), Y({ source: null, translated: null }), de(cr), Or(pe, 8, bt.metadata, "metadata");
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
      } catch (V) {
        if (oe.isClosedOrStale() || (V == null ? void 0 : V.name) === "AbortError") return;
        oe.markFailed();
        const ce = Number(V == null ? void 0 : V.status), X = `${(V == null ? void 0 : V.reason) || ""}`, ee = Qh({ status: ce, reason: X, sessionJobId: t });
        if (ee && (await rm({
          apiPrefix: Wa,
          documentId: ee,
          expiredJobId: t
        }) || oe.isClosedOrStale()))
          return;
        if (Jh({
          status: ce,
          reason: X,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const ie = V instanceof Error ? V.message : bt.failed;
        q(ie, ie);
      }
    }
    return B(), () => {
      fe.abort(), b.current === fe && (b.current = null);
    };
  }, [t, r, o, s, a, i, c, k, n, l, u, d, f, p]), {
    sourceUrl: v,
    translatedUrl: y,
    sourceFile: E,
    translatedFile: P,
    translatedLayout: R,
    assetsReady: x,
    title: D,
    regions: z,
    regionsSettled: U,
    readerMetadata: J,
    readerErrors: re,
    boot: ge
  };
}
function Tm() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Hh(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), l = A(""), c = A(""), u = A(() => {
  }), d = $(() => u.current(), []), f = Uh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: k,
    sourceOnly: g,
    sourceViewOnly: m
  } = f, { mode: b, setMode: v, switchSessionMode: w } = Xh(m);
  u.current = () => {
    w("source");
  }, i.current = s, l.current = k, c.current = p;
  const y = qh({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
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
  } = y, x = Sm({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: y.publishPayload,
    clearPayload: y.clearPayload,
    switchSessionMode: w,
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
    sourceOnly: g,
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
    refreshJobStatus: T,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: N
  };
}
const Dr = 300, Cc = 282, Em = 560, Mm = 248, xm = 16, Rm = (e) => e - Dr >= Em;
function Pm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + xm) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const Im = 160, Nm = 8, Am = 0;
function _m(e = !1) {
  const t = A(null), [n, r] = _(null), [o, s] = _(Am), a = $((c) => {
    t.current = c, r(c);
  }, []);
  C(() => {
    const c = n;
    if (!c || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < Im || s((p) => Math.abs(p - f) < Nm ? p : f);
    }, d = new ResizeObserver((f) => {
      var p, k;
      u(((k = (p = f[0]) == null ? void 0 : p.contentRect) == null ? void 0 : k.width) ?? c.clientWidth);
    });
    return d.observe(c), u(c.clientWidth), () => d.disconnect();
  }, [n]);
  const i = Rm(o), l = e && i ? Dr : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - l,
    notesRoom: l,
    notesFit: i,
    bindShell: a
  };
}
function $m(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: s } = e, a = r && o, i = r && s && !n, l = t === "source" || t === "compare", c = !n && (t === "translated" || t === "compare");
  return {
    mountSource: a,
    mountTranslated: i,
    showSource: l,
    showTranslated: c,
    compareMode: t === "compare" && l && c && a && i,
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
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = A(c);
  u.current = c;
  const [d, f] = _(() => ({
    identity: c,
    pages: yo
  })), [p, k] = _(() => ({ identity: c, tick: 0 })), g = d.identity === c ? d.pages : yo, m = p.identity === c ? p.tick : 0, b = $m({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: v } = b, w = $((T, x) => {
    u.current === c && f((N) => {
      const D = N.identity === c ? N.pages : yo;
      return D[x] === T && N.identity === c ? N : {
        identity: c,
        pages: { ...D, [x]: T }
      };
    });
  }, [c]), y = A(null), S = $(() => {
    y.current && clearTimeout(y.current);
    const T = c;
    y.current = setTimeout(() => {
      y.current = null, u.current === T && k((x) => ({
        identity: T,
        tick: x.identity === T ? x.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  C(() => (y.current && (clearTimeout(y.current), y.current = null), f((T) => T.identity === c && T.pages.source === 0 && T.pages.translated === 0 ? T : { identity: c, pages: { source: 0, translated: 0 } }), k((T) => T.identity === c && T.tick === 0 ? T : { identity: c, tick: 0 }), () => {
    y.current && (clearTimeout(y.current), y.current = null);
  }), [c]);
  const E = W(
    () => Math.max(g.source, g.translated),
    [g]
  ), M = v === "translated" ? g.translated : g.source || g.translated, P = t == null ? void 0 : t.userZoom, I = t == null ? void 0 : t.shellWidth, R = `${c}-${m}-${P}-${n}-${g.source}-${g.translated}-${I}`;
  return {
    ...b,
    numPagesByPane: g,
    hudNumPages: E,
    primaryNumPages: M,
    metricsTick: m,
    onNumPages: w,
    onMetrics: S,
    rowSyncRevision: R
  };
}
const De = "data-reader-page", Oe = "data-reader-pane", Zr = "data-natural-height", Oc = "reader-react-root", Hs = "reader-react-grid", Us = "reader-react-scroll-shell", dt = "reader-react-pdf-pane", Dc = "reader-react-pdf-page", Br = "reader-react-pdf-page-placeholder", js = "reader-react-pdf-page-slot";
function Et(e, t) {
  const n = e != null ? `[${De}="${e}"]` : `[${De}]`;
  return t ? `${n}[${Oe}="${t}"]` : n;
}
function or() {
  return `.${js}[${De}]`;
}
function Qr(e) {
  return Number(e.getAttribute(De));
}
const Bc = 0.25, eo = 1, Cm = 0.05, Ot = 0.5, Om = 16, Dm = 8, Ws = Om + Dm, Bm = 720;
function qs() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ks(e) {
  return Number.isFinite(e) && e < Bm;
}
const Fm = 964, zm = 857, Hm = 306;
function Fc({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return Ot;
  const r = Math.max(zm, Math.min(Fm, t - Hm)), o = Math.min(Math.max(r + Ws, e * Ot), n);
  return yt(o / e);
}
function Um(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? Ot : Ks(t) ? eo : Fc({ basis: t, stage: t });
}
function yt(e) {
  return Number.isFinite(e) ? Math.min(eo, Math.max(Bc, e)) : Ot;
}
function Fr(e, t) {
  const n = yt(Number(e) + t * Cm);
  return Math.round(n * 100) / 100;
}
function jm(e) {
  return Math.round(yt(e) * 100);
}
function zc(e) {
  const n = (Number(e) || 0) - Ws;
  return Math.max(160, Math.floor(n));
}
function Hc(e, t = Ot) {
  const n = yt(t);
  return zc((Number(e) || 0) * n);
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
    for (const { pane: a, cx: i, hadOverflow: l } of o) {
      const c = Math.max(0, a.scrollWidth - a.clientWidth);
      if (c <= 0) {
        a.scrollLeft = 0;
        continue;
      }
      l ? a.scrollLeft = Math.min(
        c,
        Math.max(0, i * t - a.clientWidth / 2)
      ) : a.scrollLeft = c / 2;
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
const Xs = 200, Vs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Qa = "wove";
function Xm(e) {
  var t;
  return (t = Vs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Vm = 960;
function Ym(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Gm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Vm ? "off" : e;
}
function Uc(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Jm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ei(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Jm(Uc(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Zm = [
  "markdown",
  "annotations",
  "whiteboard"
], Qm = Zm;
function jc(e) {
  return Qm.includes(e);
}
const ep = "retainpdf:reader:view:v1:", ti = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), tp = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Wc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Qo(e) {
  return `${e || ""}`.trim();
}
function np({
  documentId: e,
  jobId: t
}) {
  const n = Qo(e);
  if (n) return `document:${n}`;
  const r = Qo(t);
  return r ? `job:${r}` : "";
}
function qc(e) {
  const t = Qo(e);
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
  if (!(!ti.has(t) || !ti.has(n) || t === n))
    return { left: t, right: n };
}
function sp(e) {
  return e === null ? null : jc(e) ? e : void 0;
}
function ap(e) {
  return tp.has(e) ? e : void 0;
}
const es = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function ni(e) {
  const t = es(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function Kc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = rp(t.anchor), r = es(t.pageZoom) ?? ni(t), o = es(t.pairZoom) ?? ni(t), s = ap(t.mode), a = Ym(t.spread), i = Xm(t.bookPaper), l = Number(t.bookZoom), c = op(t.splitLayout), u = sp(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...r !== void 0 ? { pageZoom: r } : {},
    ...o !== void 0 ? { pairZoom: o } : {},
    ...s !== void 0 ? { mode: s } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...i ? { bookPaper: i } : {},
    ...l > 1 ? { bookZoom: Math.min(4, l) } : {},
    ...c !== void 0 ? { splitLayout: c } : {},
    ...u !== void 0 ? { assistantPanel: u } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ge(e, t = Wc()) {
  const n = qc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Kc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = Wc()) {
  const r = qc(e);
  if (!r || !n) return null;
  const o = Ge(e, n), s = Kc({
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
function ri(e) {
  const t = Ge(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function ip(e, t, n = "") {
  const [r, o] = _(() => ri(n)), [s, a] = _(() => ({
    paired: e === "compare",
    zoom: Um(e, qs())
  })), i = s.paired ? r.pair : r.page, l = i ?? s.zoom, c = A({ zoom: l, frame: s, scope: n });
  c.current.zoom = l, c.current.frame = s;
  const u = A(1);
  C(() => {
    c.current.scope !== n && (c.current.scope = n, u.current = 1, o(ri(n)));
  }, [n]);
  const d = $((g) => {
    a((m) => m.paired === g.paired && Math.abs(m.zoom - g.zoom) < 5e-4 ? m : g);
  }, []), f = $((g, m) => {
    const { zoom: b, frame: { paired: v, zoom: w }, scope: y } = c.current, S = g ?? w;
    g !== null && Math.abs(S - b) < 5e-4 || (u.current = m ? S / (b || 1) : 1, c.current.zoom = S, _t(y, v ? { pairZoom: g ?? void 0 } : { pageZoom: g ?? void 0 }), o((E) => v ? { ...E, pair: g } : { ...E, page: g }));
  }, []), p = $((g, m) => f(yt(g), (m == null ? void 0 : m.keepScroll) !== !1), [f]), k = $(() => f(null, !0), [f]);
  return Le(() => {
    const g = u.current;
    Math.abs(g - 1) < 1e-3 || (u.current = 1, Wm(t == null ? void 0 : t.current, g));
  }, [l, t]), { userZoom: l, autoZoom: i === null ? s.zoom : null, onZoomChange: p, resetZoom: k, setZoomFrame: d };
}
function lp(e, t) {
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
  const l = $((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, _t(s.current, { spread: u }), r(u));
  }, []), c = $(() => {
    l(a.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const cp = 160, up = 3e-3, oi = 50, dp = 16, fp = 800;
function hp(e, t = 0) {
  const n = t === 1 ? dp : t === 2 ? fp : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-oi, Math.min(oi, r));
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
  const s = (o + Ws) / r;
  return zc(s * yt(t)) / o;
}
function yp(e) {
  return Array.from(e.querySelectorAll(or()));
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
    const l = bp(i, t, n);
    if ((!r || l < r.distance) && (r = { el: a, rect: i, distance: l }), l === 0) break;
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
function Xc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${or()}[${De}="${t.page}"][${Oe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (vp(n, e).scrollLeft += s);
}
function kp(e, t, n, r) {
  const o = e.querySelector(`.${Hs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Sn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Sp = 600, Tp = 1e3;
function Ep(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Xc(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), Tp);
  function c() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return c;
}
function Mp(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const s = A(null), a = A(null), i = A(null);
  C(() => {
    if (!e) return;
    const l = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = pp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, Sn(f.grid));
      }, Sp), a.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, k;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, Sn(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: wp(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = mp(d.target, u.deltaY, u.deltaMode);
      const f = gp(d.start, d.target, ((k = d.anchor) == null ? void 0 : k.pageWidth) ?? 0);
      d.grid = kp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, cp);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), Sn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Le(() => {
    var c;
    const l = a.current;
    l && (a.current = null, l.fallback && clearTimeout(l.fallback), Sn(l.grid), !(!e || !l.anchor) && (Xc(e, l.anchor), (c = i.current) == null || c.call(i), i.current = Ep(e, l.anchor)));
  }, [t, e]);
}
function xp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: $((l) => {
    l !== o.current && (a.current(), s.current(l));
  }, []) };
}
const Ys = 56;
function Vc(e, t = Ys) {
  return e.getBoundingClientRect().top + t;
}
function Yc(e, t) {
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
  const o = Qr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function sn(e, t, n = Ys) {
  if (!e)
    return null;
  const r = Et(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Vc(e, n), i = Yc(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Ht(e, t, n = "auto", r, o = Ys) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Et(s, r))), i || (i = e.querySelector(Et(s))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Rp(e, t, n = "smooth", r) {
  return Ht(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function ts(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], l = () => {
    var u;
    if (s) return;
    Ht(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !a && (a = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const c of o)
    c <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(l);
    }) : i.push(setTimeout(l, c));
  return () => {
    s = !0;
    for (const c of i)
      clearTimeout(c);
  };
}
function Pp(e, t, n) {
  return ts(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Gc(e, t) {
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
    let l = !1, c = null, u = 0;
    const d = Et(void 0, o), f = () => {
      if (l) return;
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const m = Vc(i), b = Yc(g, m);
      b && a(b.page);
    }, p = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, k = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(k, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return k(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const Np = `canvas, .react-pdf__Page, .${Dc}, .${Br}`, si = /* @__PURE__ */ new WeakMap();
function Ap(e) {
  const t = Number(e.getAttribute(Zr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = si.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Np), si.set(e, n)), n) {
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
  e.querySelectorAll(or()).forEach((r) => {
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
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (l) return;
      const w = e.current;
      if (!w) return;
      const y = $p(w);
      _p(a.current, y) || (a.current = y, s(y)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const k = window.setTimeout(p, 100), g = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let v = null;
    return b && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => p()), v.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(k), window.clearTimeout(g), window.clearTimeout(m), v == null || v.disconnect();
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
]), Hp = 180, ai = [0, 48, 140, 320, 700, 1200];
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
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), k = A(null), g = A(s), m = A(""), b = A(n);
  b.current = n;
  const v = $(() => {
    var N;
    (N = d.current) == null || N.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = $(() => {
    !c.current && l.current == null || (v(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [v]), y = $((N = !1) => {
    k.current != null && (clearTimeout(k.current), k.current = null);
    const D = () => {
      k.current = null, _t(g.current, {
        anchor: ct(i.current)
      });
    };
    N ? D() : k.current = setTimeout(D, Hp);
  }, []), S = $((N) => {
    i.current = ct(N), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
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
        if (c.current)
          return;
        const K = sn(D, b.current);
        K && (i.current = K, y());
      }, D.addEventListener("scroll", O, { passive: !0 }), c.current || O();
    };
    return H(), () => {
      N = !0, z != null && clearTimeout(z), D && O && D.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, y]), C(() => {
    if (!o) return;
    const N = e.current;
    if (!N) return;
    const D = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || zp.has(O.key) && w();
    };
    return N.addEventListener("wheel", w, { passive: !0 }), N.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", D), () => {
      N.removeEventListener("wheel", w), N.removeEventListener("touchmove", w), window.removeEventListener("keydown", D);
    };
  }, [o, e, w]), Le(() => {
    var D;
    if (g.current === s) return;
    y(!0), v(), p.current != null && (clearTimeout(p.current), p.current = null), g.current = s, m.current = "";
    const N = (D = Ge(s)) == null ? void 0 : D.anchor;
    i.current = N ? ct(N) : { page: 1, fraction: 0 }, l.current = null, c.current = !!s, u.current = r;
  }, [s, r, y, v]), C(() => {
    var D;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const N = ct(
      ((D = Ge(s)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = N, l.current = N, c.current = !0, v(), d.current = ts(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: ai,
        onDone: () => S(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(N);
    }, Math.max(...ai) + 160), () => v();
  }, [o, a, s, e, S, v]), C(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, v();
      return;
    }
    const N = l.current ? ct(l.current) : ct(i.current);
    return c.current = !0, l.current = N, i.current = N, v(), d.current = ts(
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
      v();
    };
  }, [r, o, n, e, S, v]), C(() => () => {
    v(), p.current != null && (clearTimeout(p.current), p.current = null), y(!0);
  }, [v, y]);
  const E = $(() => {
    const N = sn(
      e.current,
      b.current
    );
    return ct(N || i.current);
  }, [e]), M = $(() => {
    c.current = !0;
    const N = sn(
      e.current,
      b.current
    ), D = ct(N ?? i.current);
    return i.current = D, l.current = D, y(), D;
  }, [e, y]), P = $((N, D, O) => {
    const z = O || b.current, H = Gc(N, D || 1), U = { page: H, fraction: 0 };
    i.current = U, c.current = !0, l.current = U, y(), v(), Rp(e.current, H, "smooth", z), d.current = Pp(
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
  }, [e, S, v, y]), I = $(() => ct(i.current), []), R = $(() => c.current, []), T = $(() => {
    if (!c.current || !l.current)
      return;
    const N = ct(l.current);
    Ht(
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
function Jc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Wp = [0, 80, 200, 400, 800], qp = 120, Kp = 400;
function Xp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const p = A(i);
  p.current = i;
  const k = A(n);
  k.current = n, C(() => {
    var y, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = Eh(), m = jp(g, f.current);
    if (m == null && (g != null && g.blockId) && !u) return;
    const b = Jc(g, m, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (y = k.current) == null || y.call(k);
      return;
    }
    t.current = b, g && ((S = p.current) == null || S.call(p, g, m));
    const v = [];
    let w = 0;
    for (const E of Wp)
      w = Math.max(w, E), v.push(
        setTimeout(() => {
          d.current(m);
        }, E)
      );
    return v.push(
      setTimeout(() => {
        var E;
        (E = k.current) == null || E.call(k);
      }, w + qp)
    ), () => {
      for (const E of v) clearTimeout(E);
    };
  }, [r, o, l, c, t, u]);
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
    documentId: l,
    applyReaderSearch: c
  } = e, u = A(s);
  u.current = s;
  const d = A(c);
  d.current = c;
  const f = A(0);
  C(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const k = ((b = globalThis.location) == null ? void 0 : b.search) || "", g = _f(k, o, u.current);
      if (f.current = o, g === null) return;
      const m = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = Jc(
        { blockId: m },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Vp)(g);
    }, a);
    return () => clearTimeout(p);
  }, [
    n,
    r,
    o,
    a,
    i,
    l,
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
const Tn = {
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
function ii(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Zc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ii(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ii(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Zp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Zc(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const s = new Map(n.items.map((l) => [l.item_id, l])), a = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const l of t.changed_item_ids)
    s.has(l) && a.set(l, t.seq);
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
const li = [250, 500, 1e3, 2e3, 4e3], bo = [80, 160, 320, 640, 1e3, 1500], ci = [250, 500, 1e3, 2e3, 4e3, 5e3];
function ns(e, t) {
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
function Gs(e) {
  return Bf(e) ? `${e.code || ""}`.trim() : "";
}
function ur(e, t) {
  const n = Gs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function og(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Zc(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      s = Ff(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      s = l;
      const c = Gs(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = bo[Math.min(a, bo.length - 1)];
    if (await ns(i, r), a >= bo.length + 2) throw s;
  }
}
function sg({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = _(Tn), a = A(o), i = A("");
  a.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = Un(c) ? c : "";
  return C(() => {
    if (!n || !l) {
      i.current = "", a.current = Tn, s(Tn);
      return;
    }
    const d = r === void 0 ? Mc() : r, f = i.current === l;
    if (i.current = l, !d) {
      const w = {
        ...f ? a.current : Tn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      a.current = w, s(w);
      return;
    }
    const p = new AbortController();
    let k = !1;
    const g = {
      ...f ? a.current : Tn,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    a.current = g, s(g);
    const m = (w) => {
      p.signal.aborted || s((y) => {
        const S = w(y);
        return a.current = S, S;
      });
    }, b = async () => {
      let w = 0;
      for (; !p.signal.aborted; )
        try {
          const y = await d.fetchLayout(l, { signal: p.signal });
          k = !0, m((S) => ({
            ...S,
            layoutByPage: Jp(y),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError") return;
          const S = Gs(y);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: ur(y, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          m((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: c,
            error: ur(y, "正在等待 OCR 版面数据")
          })), await ns(li[Math.min(w, li.length - 1)], p.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await b(), !k || p.signal.aborted) return;
      let w = 0;
      for (; !p.signal.aborted; ) {
        u || m((y) => ({
          ...y,
          connection: y.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: y.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: a.current.lastSeq,
            signal: p.signal,
            onEvent: async (y) => {
              if (y.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await og(
                  l,
                  y,
                  a.current,
                  p.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || p.signal.aborted) throw E;
                m((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, y.seq),
                  error: ur(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((E) => {
                const M = Zp(E, y, S);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...M,
                  jobStatus: c
                };
              }), w = 0;
            }
          });
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError" || p.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: ur(y, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((y) => ({
            ...y,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await ns(ci[Math.min(w, ci.length - 1)], p.signal).catch(() => {
        }), w += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function ag(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), l = Number(a.count) || 0;
    i && l > 0 && o.set(i, l);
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
const lg = 4500;
function cg(e) {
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
function Qc(e) {
  return !!(e.jobId && e.sourceUrl && ug.has(e.workflow));
}
function dg(e) {
  return !!(Qc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function fg(e = !1) {
  const t = Tm(), n = Qc({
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
  s && !Un(s) && (o.current.running = !0);
  const a = sg({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: l, shellWidth: c, notesRoom: u, notesFit: d, bindShell: f } = _m(e), p = ig(t.jobId, !t.sourceOnly), k = np({
    documentId: t.documentId,
    jobId: t.jobId
  }), g = `${k}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: b, onZoomChange: v, resetZoom: w, setZoomFrame: y } = ip(t.mode, i, k);
  Mp(l, m, v);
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
    { userZoom: m, shellWidth: c, identityKey: g }
  ), E = A(null), { spread: M, toggleSpread: P } = lp(k, () => {
    var oe;
    return (oe = E.current) == null ? void 0 : oe.call(E);
  }), I = Gm(M, S.compareMode, c), R = I === "off" ? t.mode : `${t.mode}:${I}`, {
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
  }, [c, N]);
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
  ), z = $((oe, ue) => {
    var q, ne;
    const ke = Math.max(
      Number(S.hudNumPages) || 0,
      Number(S.primaryNumPages) || 0,
      Number((q = S.numPagesByPane) == null ? void 0 : q.source) || 0,
      Number((ne = S.numPagesByPane) == null ? void 0 : ne.translated) || 0
    );
    x(oe, ke, ue);
  }, [x, S.hudNumPages, S.primaryNumPages, S.numPagesByPane]), [H, U] = _(null), K = A(null), J = $((oe) => {
    K.current && clearTimeout(K.current), U(oe), oe && (K.current = setTimeout(() => U(null), lg));
  }, []);
  C(() => () => {
    K.current && clearTimeout(K.current);
  }, []);
  const Y = $((oe) => {
    const ue = mo(t.regions, oe);
    return ue ? Fa(ue, S.primaryPane).page : null;
  }, [t.regions, S.primaryPane]), re = $((oe, ue) => {
    const ke = ue || S.primaryPane, q = typeof oe == "object" && oe ? `${oe.block_id || ""}`.trim() : "", ne = typeof oe == "object" && oe ? `${oe.image_url || ""}`.trim() : "", se = typeof oe == "object" && oe ? oe.page_idx != null ? Number(oe.page_idx) + 1 : oe.page != null ? Number(oe.page) : null : typeof oe == "number" ? oe + 1 : null, ye = Lf(t.regions, ne, se) || mo(t.regions, q) || (typeof oe == "object" ? Cf(t.regions, oe) : null);
    let F = ye ? Fa(ye, ke).page : null;
    F == null && (F = cg(oe)), !(F == null || F < 1) && (J(ye), z(F, ke));
  }, [J, z, S.primaryPane, t.regions]);
  Gp({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: S.hudNumPages || 0,
    currentPage: O,
    goToPage: z,
    resolveBlockPage: Y,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (oe) => {
      J(mo(t.regions, oe.blockId));
    }
  });
  const { setModeKeepingPage: de } = xp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: T
  });
  C(() => {
    J(null);
  }, [g, J]);
  const ge = !t.boot.loading && !t.boot.failed, pe = W(() => ({ bindShell: f, shellEl: l, shellWidth: c, notesRoom: u, notesFit: d, shellRef: i }), [f, l, c, u, d, i]), fe = W(() => ({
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
    resetZoom: w,
    setZoomFrame: y,
    onZoomChange: v,
    spread: M,
    layoutSpread: I,
    toggleSpread: P,
    shell: pe,
    panes: S,
    sessionFiles: fe,
    rowHeights: D,
    goToPage: z,
    activeRegion: H,
    jumpToAnchor: re,
    setModeKeepingPage: de,
    download: t.download,
    showHud: ge,
    viewStateKey: k,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: p
  }), [t, pe, S, fe, D, z, H, re, de, ge, m, b, v, w, y, M, I, P, k, a, r, p]);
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
function Wn(e) {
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
    numPages: l,
    goToPage: c,
    toggleDocDark: u,
    spread: d = "off",
    toggleSpread: f,
    zoomBook: p,
    enabled: k = !0
  } = e;
  C(() => {
    if (!k)
      return;
    const g = (m) => {
      var w, y;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || gg(m.target) || Wn(m.target))
        return;
      const b = m.key, v = pg(b);
      if (v) {
        if (v.mode) {
          if (n && v.mode !== "source")
            return;
          m.preventDefault(), r(v.mode);
          return;
        }
        if (v.action === "spread") {
          if (!f || t === "compare" || m.repeat) return;
          m.preventDefault(), f();
          return;
        }
        if (v.action === "doc-dark") {
          if (!u || m.repeat) return;
          m.preventDefault(), u();
          return;
        }
        if (!(v.requiresPages && l <= 0)) {
          if (m.preventDefault(), p && v.action.startsWith("zoom-")) {
            v.action === "zoom-reset" ? (w = p.current) == null || w.zoomReset() : (y = p.current) == null || y.zoomBy(v.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (v.action) {
            case "zoom-in":
              s(Fr(o, 1));
              return;
            case "zoom-out":
              s(Fr(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              c(ei(i, 1, d, l));
              return;
            case "prev-page":
              c(ei(i, -1, d, l));
              return;
            case "first-page":
              c(1);
              return;
            case "last-page":
              c(l);
              return;
          }
        }
      }
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [
    k,
    t,
    n,
    r,
    o,
    s,
    a,
    i,
    l,
    c,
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
    /* @__PURE__ */ h(lc, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 }),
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
  const r = [], o = (a, i, l) => {
    const c = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Ig(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, k = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: k, dest: d.dest }), c.push(k), i < Rg && Array.isArray(d.items) && d.items.length && (k.children = o(d.items, i + 1, p));
    }
    return c;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Pg(e, i);
  })), s;
}
function Js(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Ag(e, t) {
  let n = null;
  for (const r of Js(e))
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
}, ui = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function di(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => ui(o ?? s ?? "", $g)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => ui(o ?? s ?? "", Lg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Cg[o] ?? "").replace(/[{}]/gu, "").trim()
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
    const r = di(Og(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = di(St(n.source.text));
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
function fi(e, t) {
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
    const i = St(s.translatedBlockText) || St(s.translated.text), l = i ? fi(i, r) : null, c = l ?? fi(St(s.source.text), r);
    if (c && (o.push({ itemId: s.itemId, page: a, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function dr(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Nn(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return dr(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${dr(e.slice(s, a))}<mark class="reader-find-mark">${dr(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + dr(e.slice(s));
}
function Ug(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const jg = /^data-[a-z0-9-]+$/;
function hi(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Wg(e, t, n = "") {
  if (!t.length) return Nn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += Nn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([l]) => jg.test(l)).map(([l, c]) => ` ${l}="${hi(c)}"`).join("");
    o += `<mark class="${hi(a.className)}"${i}>${Nn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + Nn(e.slice(s), n);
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
function eu(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Yg(e) {
  const t = eu(e).sort((r, o) => He(r.ts).localeCompare(He(o.ts)));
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
  const o = eu(e).sort((s, a) => He(s.ts).localeCompare(He(a.ts)));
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
function tu(e, t) {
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
const nu = "retainpdf:reader:copies:v1:", ru = 30, ay = 2e3;
function ou() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function su(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, ay), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function rs(e, t = ou()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(nu + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => su(r) ?? []).slice(0, ru) : [];
  } catch {
    return [];
  }
}
function iy(e, t, { storage: n = ou(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = rs(e, n), s = su({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: l }) => i !== s.text || l !== s.page)].slice(0, ru);
  try {
    e && (n == null || n.setItem(nu + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const os = /* @__PURE__ */ new Set();
function no(e) {
  for (const t of [...os]) t(e);
}
function ly(e) {
  return os.add(e), () => {
    os.delete(e);
  };
}
const cy = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function uy(e, t, n) {
  return e.flatMap((r) => {
    if (!cy.has(We(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function mi(e, t, n) {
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
async function au(e) {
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
const iu = "reader-text-hover-words";
function fy(e, { pane: t, touch: n, canEdit: r, canZoom: o, showId: s = !1 }) {
  if (!e) return [];
  const { region: a } = e.highlight, i = We(a), l = s ? ["id"] : [];
  return r && t === "translated" && to(i) && l.push("edit"), n && Ls(a, t) && l.push("copy"), o && (n || i !== "text") && l.push("zoom"), l;
}
function hy({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, onEdit: i, onZoom: l }) {
  const [c, u] = _(null), d = (e == null ? void 0 : e.itemId) || "";
  if (C(() => u(null), [d]), C(() => {
    if (!c) return;
    const v = window.setTimeout(() => u(null), 1200);
    return () => window.clearTimeout(v);
  }, [c]), !e) return null;
  const { region: f, box: p } = e.highlight, k = We(f), g = r || e.rect, m = async (v, w) => {
    await au(w) && (v === "copy" && no({ text: w, page: p.page, pane: t }), u(v));
  }, b = {
    id: { text: d, label: `复制翻译编号 ${d}`, act: () => {
      m("id", d);
    } },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => i == null ? void 0 : i(d) },
    copy: { text: "复制", label: k === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      m("copy", Ls(f, t));
    } },
    zoom: { text: "放大", label: k === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => l == null ? void 0 : l(d) }
  };
  return /* @__PURE__ */ L("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": d, "data-reader-text-hover-kind": k, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: g.left, top: g.top, height: g.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: iu, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((v) => /* @__PURE__ */ h(
      Q,
      {
        className: "reader-text-hover-word",
        "data-word": v,
        "aria-label": c === v ? "已复制" : b[v].label,
        title: b[v].label,
        onPointerDown: (w) => w.stopPropagation(),
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), b[v].act();
        },
        children: c === v ? "✓" : b[v].text
      },
      v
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
const gy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', yy = 256, En = /* @__PURE__ */ new Map();
function by(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function lu(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Sc(t, { bareLatex: !0 }), o = by(n), s = gh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = En.get(t);
  if (!a && (a = Tc(o, r), En.set(t, a), En.size > yy)) {
    const i = En.keys().next().value;
    i !== void 0 && En.delete(i);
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
  const n = e.typography, r = vt(t) || 1, o = vt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = wo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(a, i * r)), c = vt(n == null ? void 0 : n.fit_min_font_size_pt), u = vt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, k = vt(n == null ? void 0 : n.leading_em), g = [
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
    padding: g,
    exact: !!o
  };
}
function vy(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: k } = e(d), g = p <= t + 0.5 && k <= n + 0.5;
    return a.set(d, g), g;
  };
  let l = o, c = s, u = Math.min(r.requestedFontSizePx, c);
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
const ky = 512, Mn = /* @__PURE__ */ new Map();
let ss = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  ss += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  ss += 1;
}));
function Sy(e, t, n, r) {
  return [
    ss,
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
function Zs({ item: e, pageScale: t }) {
  const n = A(null), r = W(
    () => lu(e.translatedText),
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
    const [f, p, k, g] = a.padding, m = Math.max(1, e.rect.width - g - p), b = Math.max(1, e.rect.height - f - k), v = Sy(o, m, b, a);
    let w = Mn.get(v);
    if (w === void 0 && (w = vy(
      (y) => (d.style.fontSize = `${y}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Mn.set(v, w), Mn.size > ky)) {
      const y = Mn.keys().next().value;
      y !== void 0 && Mn.delete(y);
    }
    d.style.fontSize = `${w.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, l, c, u] = a.padding;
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
        padding: `${i}px ${l}px ${c}px ${u}px`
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
        Zs,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Ey = mn(Ty);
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
        Zs,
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
const xy = mn(My), An = 28, pi = 22, gi = 10, At = 2, qn = (e) => e.left + e.width, as = (e) => e.top + e.height, vo = (e, t) => Math.min(qn(e), qn(t)) - Math.max(e.left, t.left) > 1 && Math.min(as(e), as(t)) - Math.max(e.top, t.top) > 1, Ry = (e) => e.height > 40 && e.height > e.width * 2.5;
function Py({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((c) => !vo(c, e)), ...n.filter((c) => c.width > 0 && c.height > 0 && !Ry(c) && !vo(c, e))], a = (c) => !s.some((u) => vo({ left: c, top: e.top, width: An, height: o * pi }, u)), i = Math.max(At, e.left - gi - An);
  if (i + An + At <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const l = Math.min(r - At - An, qn(e) + gi);
  return l >= qn(e) + At && a(l) ? { side: "right", left: l, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - pi) };
}
function Iy(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - At || o > as(e) + At ? !1 : t === "left" ? r >= n && r <= e.left + At : r >= qn(e) - At && r <= n + An;
}
const ko = (e) => e.left + e.width, So = (e) => e.top + e.height;
function Ny(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > ko(e) || d < e.top || d > So(e) || (o = Math.min(o, c.left), s = Math.min(s, c.top), a = Math.max(a, ko(c)), i = Math.max(i, So(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(ko(e) + r, a + n) - l.left, l.height = Math.min(So(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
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
    const i = e.current, l = i ? Ay(i) : [], c = We(t.highlight.region) === "figure", u = l.length && !c ? Ny(t.rect, l) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: Py({ frame: u, others: d, glyphs: l, pageWidth: r, count: Math.max(1, o) }) });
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
  const [s, a] = _(null), [i, l] = _(!1), [c, u] = _([]), [d, f] = _(""), [p, k] = _(""), [g, m] = _(!1), [b, v] = _(null), [w, y] = _([]), S = r.drafts, E = r.generation, M = $(async (T, x) => {
    if (e)
      try {
        u(Yg(await e.fetchRevisions(T, x)));
      } catch {
        u([]);
      }
  }, [e]);
  C(() => {
    if (a(null), u([]), v(null), y([]), k(""), !e || !t || !n) return;
    let T = !1;
    return l(!0), e.loadItem(t, n).then((x) => {
      if (T) return;
      const N = x == null ? void 0 : x.item;
      if (!N) throw new Error("找不到这一段的译文。");
      const D = `${(x == null ? void 0 : x.item_id) || n}`, { source: O, translated: z } = Xg(N);
      a({ readerItemId: n, itemId: D, source: O, current: z }), f(S.get(n) ?? z);
    }).catch((x) => {
      T || v({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      T || l(!1);
    }), M(t, n), () => {
      T = !0;
    };
  }, [e, t, n, M]);
  const P = $((T) => {
    f(T), n && S.set(n, T);
  }, [n, S]), I = $(async (T, x) => {
    if (!e || !s || g) return !1;
    const N = T ?? d;
    if (!N.trim()) return !1;
    m(!0), v(null), y([]);
    try {
      const D = await e.revise(t, s.itemId, {
        translated_text: N,
        source: "user",
        reason: (x ?? p).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(O) && (E.current = O), S.delete(s.readerItemId), a({ ...s, current: N }), f(N), k(""), (D == null ? void 0 : D.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, N), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, s.readerItemId), !0;
    } catch (D) {
      const O = D;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), v({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), y(ey(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, g, d, p, t, o, M, S, E]), R = $(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: c,
    draft: d,
    setDraft: P,
    reason: p,
    setReason: k,
    saving: g,
    status: b,
    issues: w,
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
      const s = lu(e);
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
  }), [l, c] = _(!1), [u, d] = _(!1), f = A(null), p = sy(e.rect, t), k = W(() => ny(o), [o]), g = k.indexOf(a), { loaded: m } = i, b = i.saving || i.loading, v = n.blockedReason, w = !m || i.draft === m.current, { close: y, select: S } = n, E = $((T) => {
    const x = k[g + T];
    x && (S(x), s == null || s(x));
  }, [k, g, S, s]), M = $(() => {
    i.discardDraft(), y();
  }, [i, y]), P = $(async (T, x) => {
    await i.save(T, x) && y();
  }, [i, y]);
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
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((T) => !T),
              children: m.source
            }
          ) : null,
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            nr,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (T) => i.setDraft(T.target.value),
              onKeyDown: (T) => {
                T.key === "Enter" && (T.metaKey || T.ctrlKey) ? (T.preventDefault(), w || P()) : T.key === "Escape" && (T.preventDefault(), M());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(Ly, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Bt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(jf, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Bt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= k.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(Wf, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              rr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!v || !m,
                onChange: (T) => i.setReason(T.target.value),
                onKeyDown: (T) => {
                  ro(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), w || P()) : T.key === "Escape" && (T.preventDefault(), M()));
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
                  /* @__PURE__ */ h(qf, { ...Ae, "aria-hidden": !0 }),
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
                disabled: b || !!v || w || !i.draft.trim(),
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
                    disabled: b || !!v,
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
const yi = 6e3;
function uu(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function du(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > yi && (a *= yi / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function sr({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = A(null), [i, l] = _({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return C(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), k = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = du(n, p, r, k), m = a.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = g.canvasWidth, m.height = g.canvasHeight, l({ status: "loading", cssHeight: g.cssHeight });
        const v = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), w = f.render({ canvasContext: b, viewport: v });
        d = w, await w.promise, u || l({ status: "ready", cssHeight: g.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((p) => ({ status: "error", cssHeight: p.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ L(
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
function fu(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Dy(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || l - i < 0.02 ? null : { left: s, top: i, width: a - s, height: l - i };
}
async function By(e, t, n = oo, r = Oy) {
  const o = await e.getPage(t), s = du(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, fu(a);
}
async function Fy(e, t = oo) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), fu(a);
}
function zy(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function hu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const xn = /* @__PURE__ */ new Map(), Hy = 512;
function bi(e) {
  let t = xn.get(e);
  if (!t && (t = yh(e, !1).then(hu), xn.set(e, t), xn.size > Hy)) {
    const n = xn.keys().next().value;
    n !== void 0 && xn.delete(n);
  }
  return t;
}
function Uy(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const wi = "rgb(40, 110, 215)", jy = 70, Wy = 1400, qy = 520, Ky = () => {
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
    [{ color: wi }, { color: wi, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Vy(e, t, n) {
  return !t || !n ? bi(e) : n(t).then((r) => hu(r) ?? bi(e));
}
function Yy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = W(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of b) for (const w of v.lines) for (const y of w.items) "tex" in y && m.set(y.tex, y.svg);
    return [...m];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  C(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, v]) => [b, await Vy(b, v, a)])).then((b) => {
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
    for (const y of b) y.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), w = new IntersectionObserver((y) => {
      for (const S of y) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), w.unobserve(E);
        const M = E.querySelectorAll(".reader-layout-line").length, P = setTimeout(() => {
          v.delete(P), E.setAttribute("data-risen", "done");
        }, Math.min(M * jy, Wy) + qy + 100);
        v.add(P);
      }
    }, { threshold: 0.2 });
    for (const y of b) w.observe(y);
    return () => {
      w.disconnect();
      for (const y of v) clearTimeout(y);
    };
  }, [s, e]);
  const g = (m) => {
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
        e.erase.map((m, b) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: kn(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: kn(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: kn(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, v) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: kn(b.fill) }, `${m.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const v = kn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: v,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: v },
              children: m.lines.map((w, y) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": y }, children: [
                l ? Gy(w, l).map(([S, E], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: w.baseline - m.fontSize * 0.9,
                    width: E - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                w.items.map((S, E) => {
                  const M = `${y}:${E}`;
                  if ("tex" in S) {
                    const P = d.get(S.tex);
                    if (!P) return null;
                    const I = om(S, w.baseline, m.fontSize);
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
                        "data-baseline": w.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: P.inner }
                      },
                      M
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: w.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    M
                  );
                }),
                c ? Jy(w, c, e.index + 1).map(({ mark: S, x0: E, x1: M }, P) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: w.baseline - m.fontSize * 0.9, width: M - E, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: M, y1: w.baseline + m.fontSize * 0.18, y2: w.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${P}`
                )) : null
              ] }, y))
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
  const { text: r } = Qs(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(mu(e, a, a + n.length));
  return s;
}
function Qs(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function mu(e, t, n) {
  const { starts: r } = Qs(e), o = (a) => {
    const i = e.items[a + 1], l = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, s = (a) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= a && (i = l);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Jy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Qs(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = mu(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function ea({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = _(null), p = e.pages.has(t);
  C(() => {
    if (!p) return;
    let y = !0;
    return e.loadPage(t).then((S) => {
      y && f({ source: e, page: t, data: S });
    }), () => {
      y = !1;
    };
  }, [e, t, p]);
  const k = W(() => new Map(e.fonts.flatMap((y) => y.key ? [[y.key, y.family]] : [])), [e]), g = W(() => (y) => e.loadMath(y), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const v = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Re, { children: [
    i && v ? /* @__PURE__ */ h(sr, { pdf: i, page: v, region: oo, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Yy,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: g,
        fontByKey: k,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const pu = Xt(null), gu = Xt(null);
function Zy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(pu.Provider, { value: e, children: /* @__PURE__ */ h(gu.Provider, { value: t, children: n }) });
}
function Qe() {
  return Tt(pu);
}
function bn() {
  return Tt(gu);
}
const yu = 1.414;
function Qy({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: s = !0,
  syncedMinHeight: a = 0,
  onMetrics: i,
  cachedAspect: l,
  onAspectChange: c,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: p,
  onHoverRegion: k,
  liveTranslationLayout: g,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: v = !1
}) {
  var Pe, Ce;
  const w = Qe(), y = w == null ? void 0 : w.revisedBlocks, S = w == null ? void 0 : w.blockEdit, E = S == null ? void 0 : S.pendingEdits, M = w == null ? void 0 : w.editBlock, P = (w == null ? void 0 : w.findTerm) || "", I = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", R = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, T = !!(R != null && R.source.pages.has(e)), x = w == null ? void 0 : w.textMarks, N = W(
    () => x ? ({ str: G }) => Wg(G, x(G, { page: e, pane: I }), P) : P ? ({ str: G }) => Nn(G, P) : void 0,
    [P, x, e, I]
  ), D = A(l ?? yu), [O, z] = _(D.current);
  C(() => {
    l != null && Math.abs(l - D.current) >= 1e-3 && (D.current = l, z(l));
  }, [l]);
  const H = A(u);
  H.current = u;
  const U = A(null), K = A((G) => {
    var le;
    U.current = G, (le = H.current) == null || le.call(H, G);
  }).current, J = A(null), Y = A(`${t}@${n}`);
  Le(() => {
    const G = `${t}@${n}`;
    Y.current !== G && (Y.current = G, o && tb(U.current, J.current));
  }, [o, n, t]), C(() => {
    o || To(J.current);
  }, [o]), C(() => () => To(J.current), []);
  const re = Math.max(120, Math.floor(t * O)), de = Math.max(re, Math.ceil(a || 0)), ge = tt(d, t, re), pe = W(
    () => uy(f, t, re),
    [re, f, t]
  ), [fe, _e] = _(null), oe = typeof k == "function", ue = oe ? p ?? null : fe, ke = (G) => {
    oe ? G !== (p ?? null) && (k == null || k(G)) : _e((le) => le === G ? le : G);
  }, q = W(
    () => pe.find((G) => G.itemId === ue) || null,
    [ue, pe]
  ), ne = r === "translated" && ((Pe = S == null ? void 0 : S.target) == null ? void 0 : Pe.itemId) || "", se = W(
    () => ne && pe.find((G) => G.itemId === ne) || null,
    [ne, pe]
  ), [ye, F] = _(!1), [B] = _(() => dy()), V = o && !(w != null && w.pointerTaken) && (q == null ? void 0 : q.itemId) !== (se == null ? void 0 : se.itemId) ? q : null, ce = r === "translated" ? "translated" : "source", X = fy(V, { pane: ce, touch: ye, canEdit: !!M, canZoom: !!(w != null && w.zoomBlock), showId: B }), ee = _y(U, V, pe, t, X.length), ie = (G) => {
    var Be, $e, Ke, je;
    if (G.pointerType === "touch") return;
    if (F(!1), w != null && w.pointerTaken) {
      ke(null);
      return;
    }
    if (G.buttons !== 0) {
      ke(null);
      return;
    }
    if (($e = (Be = G.target) == null ? void 0 : Be.closest) != null && $e.call(Be, `.${iu}`) || (je = (Ke = G.target) == null ? void 0 : Ke.closest) != null && je.call(Ke, `.${cu}`)) return;
    const le = G.currentTarget.getBoundingClientRect(), be = G.clientX - le.left, Ie = G.clientY - le.top;
    if (X.length && ee && Iy(ee.rect, ee.place, be, Ie)) return;
    const Ee = mi(pe, be, Ie);
    ke((Ee == null ? void 0 : Ee.itemId) || null);
  }, he = (G) => {
    if (G.pointerType === "mouse") return;
    F(!0);
    const le = G.currentTarget.getBoundingClientRect(), be = mi(
      pe,
      G.clientX - le.left,
      G.clientY - le.top
    );
    ke((be == null ? void 0 : be.itemId) || null);
  }, Se = (G) => {
    !Number.isFinite(G) || G <= 0 || Math.abs(D.current - G) < 1e-3 || (D.current = G, z(G), c == null || c(e, G));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: K,
      [De]: e,
      [Oe]: r,
      [Zr]: re,
      className: js,
      onPointerMoveCapture: ie,
      onPointerDown: he,
      onDoubleClick: (G) => {
        const le = w == null ? void 0 : w.zoomBlock;
        !le || w != null && w.pointerTaken || !q || We(q.highlight.region) === "figure" && (G.preventDefault(), le(q.itemId));
      },
      onPointerLeave: (G) => {
        G.pointerType === "mouse" && ke(null);
      },
      style: {
        width: t,
        height: de,
        minHeight: de
      },
      children: [
        o ? /* @__PURE__ */ h(
          Mf,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !T,
            customTextRenderer: N,
            renderAnnotationLayer: !1,
            className: Dc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Br,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (G) => {
              try {
                const le = G.getViewport({ scale: 1 });
                if (le.width > 0) {
                  const be = le.height / le.width;
                  Se(be);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              To(J.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Br,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: J, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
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
            layoutPage: g,
            pageState: m,
            width: t,
            height: re
          }
        ) : null,
        o && b && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(xy, { targets: pe, edits: E, width: t, excludeId: se == null ? void 0 : se.itemId }) : null,
        o && se && S ? /* @__PURE__ */ h(
          Cy,
          {
            target: se,
            page: { width: t, height: re },
            edit: S,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (y != null && y.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: pe.filter((G) => y.has(G.itemId)).map((G) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": G.itemId,
            style: { left: G.rect.left, top: G.rect.top, height: G.rect.height }
          },
          G.itemId
        )) }) : null,
        o && R && T ? /* @__PURE__ */ h(
          ea,
          {
            source: R.source,
            page: e,
            width: t,
            height: re,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: P,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (Ce = w == null ? void 0 : w.pageLayers) == null ? void 0 : Ce.map((G) => /* @__PURE__ */ h(Xr, { children: G.render({ page: e, width: t, height: re, pane: I, active: o }) }, G.id)),
        /* @__PURE__ */ h(
          hy,
          {
            target: V,
            pane: ce,
            words: X,
            rect: ee == null ? void 0 : ee.rect,
            place: ee == null ? void 0 : ee.place,
            touch: ye,
            revisedCount: q && (y == null ? void 0 : y.get(q.itemId)) || 0,
            onEdit: M,
            onZoom: w == null ? void 0 : w.zoomBlock
          }
        )
      ]
    }
  );
}
const eb = mn(Qy);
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
let vi = 1;
const ki = /* @__PURE__ */ new WeakMap();
function sb(e) {
  if (!e) return 0;
  const t = ki.get(e);
  if (t) return t;
  const n = vi;
  return vi += 1, ki.set(e, n), n;
}
function ab() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ib = Tf(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: s = !0,
    emptyLabel: a = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    spread: c = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: p,
    onDocument: k,
    onMissingPart: g,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: v = null,
    regions: w = [],
    readerMetadata: y = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: M,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: I = "",
    paneAction: R
  }, T) {
    Pc();
    const { file: x, loading: N, error: D } = Fh(n, r), O = `${n}\0${sb(x)}`, z = A(O);
    z.current = O;
    const [H, U] = _(null), K = W(() => {
      const ae = $h(x);
      if (!ae) return null;
      if ("ranged" in ae) {
        const we = Rc(ae.ranged, {
          onFailure: () => U({ identity: O, retry: we.retry })
        });
        return { range: we };
      }
      return ae;
    }, [x, n]), J = (H == null ? void 0 : H.identity) === O ? H : null, [Y, re] = _(0), de = Y > 0;
    C(() => {
      if (!(!J || !g))
        return g(t, { opened: de, retry: () => {
          U(null), J.retry();
        } }), () => g(t, null);
    }, [J, g, de, t]);
    const [ge, pe] = _(""), [fe, _e] = _(null), [oe, ue] = _(480), ke = A(null), q = A(0), ne = W(() => ab(), []), se = W(() => ({
      cMapUrl: fn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: fn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: xc,
      disableAutoFetch: !0
    }), []);
    $s(T, () => fe, [fe]), C(() => {
      const ae = (Z) => {
        q.current = Z, ue(Z);
      }, we = (Z) => {
        const me = Km(Z, q.current);
        if (me !== "ignore") {
          if (ke.current && clearTimeout(ke.current), me === "immediate") {
            ae(Z);
            return;
          }
          ke.current = setTimeout(() => ae(Z), Xs);
        }
      }, ve = !!(l && l >= 80);
      we(ve ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const te = !ve && i && typeof ResizeObserver < "u" ? new ResizeObserver((Z) => {
        var me, Me;
        we(((Me = (me = Z[0]) == null ? void 0 : me.contentRect) == null ? void 0 : Me.width) ?? i.clientWidth);
      }) : null;
      return te && i && te.observe(i), () => {
        te == null || te.disconnect(), ke.current && clearTimeout(ke.current);
      };
    }, [l, i, s]);
    const ye = W(
      () => Hc(oe, o),
      [oe, o]
    ), [F, B] = _(() => /* @__PURE__ */ new Map()), [V, ce] = _(() => /* @__PURE__ */ new Set()), [X, ee] = _(() => /* @__PURE__ */ new Set()), ie = A(/* @__PURE__ */ new Map()), he = A(null), Se = A(null), [Pe, Ce] = _(() => /* @__PURE__ */ new Set()), G = A(/* @__PURE__ */ new Map()), le = $((ae, we) => {
      B((ve) => {
        if (ve.get(ae) === we) return ve;
        const j = new Map(ve);
        return j.set(ae, we), j;
      });
    }, []), be = $((ae, we) => {
      const ve = ie.current, j = ve.get(ae), te = [he.current, Se.current];
      if (j)
        for (const Z of te)
          try {
            Z == null || Z.unobserve(j);
          } catch {
          }
      if (we) {
        ve.set(ae, we);
        for (const Z of te)
          try {
            Z == null || Z.observe(we);
          } catch {
          }
      } else
        ve.delete(ae);
    }, []), Ie = A(/* @__PURE__ */ new Map()), Ee = $((ae) => {
      const we = Ie.current;
      let ve = we.get(ae);
      return ve || (ve = (j) => be(ae, j), we.set(ae, ve)), ve;
    }, [be]);
    C(() => {
      if (typeof IntersectionObserver > "u") return;
      const ae = G.current, we = new IntersectionObserver(
        (ve) => {
          const { entering: j, leaving: te } = _g(ve, (Z) => ie.current.get(Z));
          if ((j.length || te.length) && ce((Z) => {
            let me = null;
            for (const Me of j)
              Z.has(Me) || (me = me || new Set(Z), me.add(Me));
            for (const Me of te)
              Z.has(Me) && (me = me || new Set(Z), me.delete(Me));
            return me || Z;
          }), j.length) {
            for (const Z of j) {
              const me = ae.get(Z);
              me && (clearTimeout(me), ae.delete(Z));
            }
            ee((Z) => {
              let me = null;
              for (const Me of j)
                Z.has(Me) || (me = me || new Set(Z), me.add(Me));
              return me || Z;
            });
          }
          for (const Z of te)
            ae.has(Z) || ae.set(Z, setTimeout(() => {
              ae.delete(Z), ee((me) => {
                if (!me.has(Z)) return me;
                const Me = new Set(me);
                return Me.delete(Z), Me;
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
        for (const ve of ae.values()) clearTimeout(ve);
        ae.clear();
      };
    }, [i]), C(() => {
      if (typeof IntersectionObserver > "u") return;
      const ae = new IntersectionObserver(
        (we) => {
          Ce((ve) => {
            let j = null;
            for (const te of we) {
              const Z = Qr(te.target);
              !Number.isFinite(Z) || te.isIntersecting === ve.has(Z) || (j = j || new Set(ve), te.isIntersecting ? j.add(Z) : j.delete(Z));
            }
            return j || ve;
          });
        },
        { root: i, rootMargin: ob, threshold: 0 }
      );
      Se.current = ae;
      for (const we of ie.current.values())
        try {
          ae.observe(we);
        } catch {
        }
      return () => {
        ae.disconnect(), Se.current === ae && (Se.current = null);
      };
    }, [i]);
    const Be = !!i && typeof IntersectionObserver < "u";
    Le(() => {
      re(0), pe(""), ce(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), ie.current.clear();
      const ae = G.current;
      for (const we of ae.values()) clearTimeout(we);
      ae.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const $e = $(
      (ae) => {
        if (z.current !== O) return;
        const we = ae.numPages;
        re(we), pe(""), b == null || b(we, t), f == null || f({ numPages: we, pane: t }), k && typeof ae.getPage == "function" && k(ae, t), p && typeof ae.getOutline == "function" && Ng(ae).then((ve) => {
          z.current === O && p(ve, t);
        }, () => {
        });
      },
      [O, f, p, k, b, t]
    ), Ke = $(
      (ae) => {
        if (z.current !== O) return;
        const we = (ae == null ? void 0 : ae.message) || "PDF 解析失败";
        pe(we), re(0), b == null || b(0, t), m == null || m(ae, t);
      },
      [O, m, b, t]
    ), je = W(
      () => Y > 0 ? Array.from({ length: Y }, (ae, we) => we + 1) : [],
      [Y]
    );
    C(() => {
      typeof IntersectionObserver < "u" || ee(new Set(je));
    }, [je]);
    const lt = W(
      () => nt(v, y, t),
      [v, y, t]
    ), Xe = W(() => {
      const ae = /* @__PURE__ */ new Map();
      for (const we of w) {
        const ve = nt(we, y, t);
        if (!ve) continue;
        const j = ae.get(ve.box.page) || [];
        j.push(ve), ae.set(ve.box.page, j);
      }
      return ae;
    }, [t, y, w]), ot = W(() => {
      const ae = /* @__PURE__ */ new Set();
      if (!S) return ae;
      for (const [we, ve] of Xe)
        ve.some((j) => j.itemId === S) && ae.add(we);
      return ae;
    }, [S, Xe]), et = W(() => {
      if (Y === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(je);
      if (V.size === 0) {
        const j = Math.min(Y, Eo * 2 + 1);
        return new Set(Array.from({ length: j }, (te, Z) => Z + 1));
      }
      const we = /* @__PURE__ */ new Set(), ve = c === "off" ? Eo : Eo * 2;
      for (const j of V)
        for (let te = -ve; te <= ve; te++) {
          const Z = j + te;
          Z >= 1 && Z <= Y && we.add(Z);
        }
      return we;
    }, [Y, je, i, s, V, c]), Rt = !n || !!D || !!ge, xe = n && (D || ge) || a;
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
          Rt && !N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: xe }) : null,
          N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          K && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${ye}px` },
              children: /* @__PURE__ */ h(
                xf,
                {
                  file: K,
                  loading: null,
                  error: null,
                  options: se,
                  onLoadSuccess: $e,
                  onLoadError: Ke,
                  className: "reader-react-pdf-document",
                  children: je.map((ae) => {
                    if (et.has(ae))
                      return /* @__PURE__ */ h(
                        eb,
                        {
                          pane: t,
                          pageNumber: ae,
                          width: ye,
                          devicePixelRatio: ne,
                          active: X.has(ae),
                          textLayer: !Be || Pe.has(ae),
                          syncedMinHeight: (u == null ? void 0 : u.get(ae)) || 0,
                          onMetrics: d,
                          cachedAspect: F.get(ae),
                          onAspectChange: le,
                          sentinelRef: Ee(ae),
                          regionHighlight: (lt == null ? void 0 : lt.box.page) === ae ? lt : null,
                          regionTargets: Xe.get(ae),
                          hoveredRegionId: S && ot.has(ae) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: M == null ? void 0 : M.layoutByPage.get(ae - 1),
                          liveTranslationPage: M == null ? void 0 : M.pagesByPage.get(ae - 1),
                          showLiveTranslation: P,
                          liveTranslationMissing: tg(M, ae - 1)
                        },
                        `${t}-${ae}`
                      );
                    const ve = F.get(ae) ?? yu, j = Math.max(120, Math.floor(ye * ve)), te = Math.max(j, Math.ceil((u == null ? void 0 : u.get(ae)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ee(ae),
                        [De]: ae,
                        [Oe]: t,
                        [Zr]: j,
                        className: `${js} is-placeholder`,
                        style: {
                          width: ye,
                          height: te,
                          minHeight: te
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Br,
                            style: { width: ye, height: j },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${ae}`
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
), Si = mn(ib), lb = 2e3, cb = 6, ub = 500, Ti = "reader-react-resizing";
function db(e, t, n = null, r = "") {
  const o = A({ basis: null, fit: null, layout: "" }), s = A(null);
  Le(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const l = s.current;
    l == null || l.stop();
    let c = l ? { pane: l.pane, progress: l.progress, started: l.started } : null;
    if (!c) {
      const M = fb(e), P = sn(e, M);
      if (!P) return;
      c = { pane: M, progress: P, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = c;
    let p = 0, k = null, g = e.scrollHeight, m = g, b = 0, v = f;
    const w = /* @__PURE__ */ new WeakMap(), y = typeof ResizeObserver > "u" ? null : new ResizeObserver((M) => {
      let P = !1;
      for (const I of M) {
        const R = Math.round(I.contentRect.height);
        w.has(I.target) && w.get(I.target) !== R && (P = !0), w.set(I.target, R);
      }
      P && Ht(e, d, "auto", u);
    }), S = () => {
      var M;
      k && clearTimeout(k), cancelAnimationFrame(p), y == null || y.disconnect(), e.classList.remove(Ti);
      for (const P of Ei) e.removeEventListener(P, S);
      ((M = s.current) == null ? void 0 : M.stop) === S && (s.current = null);
    }, E = () => {
      Ht(e, d, "auto", u);
      const M = e.scrollHeight;
      b = M === m ? b + 1 : 0, m = M;
      const P = performance.now() - v;
      b >= cb && (M !== g || P > ub) || P > lb ? S() : p = requestAnimationFrame(E);
    };
    for (const M of Ei) e.addEventListener(M, S, { passive: !0 });
    for (const M of Array.from(e.children)) y == null || y.observe(M);
    e.classList.add(Ti), s.current = { ...c, stop: S }, k = setTimeout(() => {
      k = null, v = performance.now(), g = e.scrollHeight, m = g, b = 0, p = requestAnimationFrame(E);
    }, Xs);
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
const Ei = ["wheel", "touchstart", "keydown", "pointerdown"], hb = 3;
function bu(e, t) {
  let n = null;
  const r = (l) => {
    if (l.button !== 1) return;
    l.stopPropagation();
    const c = n ? null : t(l.target);
    c && (n = { id: l.pointerId, x: l.clientX, y: l.clientY, drag: c, moving: !1 });
  }, o = (l) => {
    if (l.pointerId !== (n == null ? void 0 : n.id)) return;
    if (l.stopPropagation(), !(l.buttons & 4)) {
      s(l);
      return;
    }
    const [c, u] = [l.clientX - n.x, l.clientY - n.y];
    if (!n.moving) {
      if (Math.hypot(c, u) < hb) return;
      n.moving = !0, e.setPointerCapture(l.pointerId), e.style.cursor = n.drag.cursor;
    }
    n.drag.move(c, u);
  }, s = (l) => {
    l.pointerId === (n == null ? void 0 : n.id) && (l.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", s], ["pointercancel", s], ["mousedown", (l) => {
    l.button === 1 && l.preventDefault();
  }]];
  for (const [l, c] of i) e.addEventListener(l, c, !0);
  return () => {
    e.style.cursor = "";
    for (const [l, c] of i) e.removeEventListener(l, c, !0);
  };
}
function mb(e) {
  C(() => {
    if (e)
      return bu(e, (t) => {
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
        const l = pb(s, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function bb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: l * c };
}
function wb(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Mi = 12;
function ta(e) {
  return Array.from(e.querySelectorAll(`.${dt}[${Oe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function vb(e) {
  const t = e.getBoundingClientRect();
  return ta(e).map((n) => {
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
  return e ? ta(e).find((n) => n.getAttribute(Oe) === t) ?? null : null;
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
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of ta(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    l();
    const c = a && typeof a.MutationObserver < "u" ? new a.MutationObserver(() => {
      l(), o();
    }) : null, u = e.firstElementChild;
    return c && u && c.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), c == null || c.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const s = t.filter((a) => a.scrollWidth - a.width > 1);
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(Eb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Eb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Mi * 2), r = bb(e, n), o = A(null);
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
  }, l = (f) => {
    var p, k, g;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (g = (k = f.currentTarget).releasePointerCapture) == null || g.call(k, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), k = f.clientX - p.left, g = e.width * 0.8;
    s(e.scrollLeft + (k < r.offset ? -g : g));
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
      style: { left: e.left + Mi, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ h(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: a,
          onPointerMove: i,
          onPointerUp: l,
          onPointerCancel: l
        }
      )
    }
  );
}
function wu(e) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: wu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(Kf, { ...Ae, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }),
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
function xi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Mb(t), s = [e === "compare" ? "对比" : "正在读", r, wu(n)].filter(Boolean).join(" · ");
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
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Oe}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Oe}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(xi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(xi, { role: "reading", ...n }) }) : null
  ] });
}
const Pb = () => () => {
}, Ri = () => null;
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
function vu(e, t, n = e * 2, r = 0, o = 0) {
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
    paneComposition: l
  } = e, c = (l == null ? void 0 : l.visibleMode) ?? e.mode ?? "compare", u = (l == null ? void 0 : l.compareMode) ?? e.compareMode ?? c === "compare", d = (l == null ? void 0 : l.showSource) ?? e.showSource ?? !0, f = (l == null ? void 0 : l.showTranslated) ?? e.showTranslated ?? (c === "compare" || c === "translated"), p = (l == null ? void 0 : l.overlayOnSource) ?? e.overlayOnSource ?? !1, k = e.bindShell ?? (t == null ? void 0 : t.bindShell), g = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Ot, b = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", v = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, w = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, S = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, E = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, M = (t == null ? void 0 : t.compareVersion) ?? null, P = (M == null ? void 0 : M.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", I = (t == null ? void 0 : t.translatedLayout) ?? null, R = I ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", T = M ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, x = I ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, N = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), O = t == null ? void 0 : t.onPdfOutline, z = t == null ? void 0 : t.onPdfDocument, H = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], K = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), J = (t == null ? void 0 : t.regionHover) ?? null, [Y, re] = _(null), de = Vt(
    J ? J.subscribe : Pb,
    J ? () => J.get().itemId : Ri,
    J ? () => J.get().itemId : Ri
  ), ge = J ? de : Y, pe = $((se) => {
    J ? J.set(se, "pdf") : re(se);
  }, [J]), fe = Ib({
    mode: c,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: p
  }), oe = Number.isFinite(v) && v > 0 ? vu(
    v,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !fe.compareMode && b === "off",
    typeof document > "u" ? v * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    c !== "compare" && b === "off" ? s : 0
  ) : null;
  db(g, oe, a, `${fe.mode}:${b}`), yb(g, fe.compareMode), mb(g);
  const [ue, ke] = _({}), q = $((se, ye) => {
    ke((F) => ({ ...F, [se]: ye }));
  }, []), ne = [fe.showSource && ue.source, fe.showTranslated && ue.translated].filter((se) => !!se);
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: k,
        className: Us,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(Vr).length,
        "data-reader-metadata-ready": K ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${Hs} reader-mode-${fe.mode}`,
              "data-reader-mode": fe.compareMode ? c : n ? "markdown-split" : r ? "assistant-split" : c,
              children: [
                y ? /* @__PURE__ */ h(
                  Si,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: T,
                    userZoom: m,
                    visible: fe.showSource,
                    scrollRoot: g,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: fe.compareMode ? w : void 0,
                    onMetrics: N,
                    emptyLabel: E ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: D,
                    onOutline: M ? void 0 : O,
                    onDocument: M ? void 0 : z,
                    onMissingPart: q,
                    activeRegion: H,
                    regions: (M == null ? void 0 : M.regions) ?? U,
                    readerMetadata: K,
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
                  Si,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: x,
                    userZoom: m,
                    visible: fe.showTranslated,
                    scrollRoot: g,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: fe.compareMode ? w : void 0,
                    onMetrics: N,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: D,
                    onOutline: I ? void 0 : O,
                    onDocument: I ? void 0 : z,
                    onMissingPart: q,
                    activeRegion: H,
                    regions: U,
                    readerMetadata: K,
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
          /* @__PURE__ */ h(Tb, { shellEl: g }),
          M ? /* @__PURE__ */ h(Rb, { shellEl: g, left: M.left, right: M.right }) : null
        ]
      }
    ),
    ne.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ne.every((se) => se.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Q, { variant: "ghost", size: "sm", onClick: () => ne.forEach((se) => se.retry()), children: "重试" })
    ] }) : null
  ] });
}
const _b = 72, fr = 1500, $b = 2e3, Lb = 1200;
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
  }, []), l = $((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  C(() => {
    var y;
    const u = (y = e.current) == null ? void 0 : y.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (S) => {
      S.pointerType !== "touch" && (Cb(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, l(fr)));
    }, k = () => {
      s.current && (s.current = !1, l(fr));
    }, g = (S) => {
      a.current = S.target instanceof Element && Ob(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var P;
      const E = S.relatedTarget;
      if (E instanceof Node && ((P = e.current) != null && P.contains(E))) return;
      const M = a.current;
      a.current = !1, M && !s.current && l(fr);
    }, b = () => {
      s.current || (r(!0), l(fr));
    }, v = () => {
      a.current = !1;
    }, w = e.current;
    return l($b), w == null || w.addEventListener("focusin", g), w == null || w.addEventListener("focusout", m), w == null || w.addEventListener("pointerdown", v), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", k), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", g), w == null || w.removeEventListener("focusout", m), w == null || w.removeEventListener("pointerdown", v), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", k), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return C(() => {
    c.current !== t && (c.current = t, !s.current && (r(!0), l(Lb)));
  }, [t, l]), n;
}
const Bb = [
  { id: "source", label: "原文", Icon: cc },
  { id: "compare", label: "对照", Icon: uc },
  { id: "translated", label: "译文", Icon: dc }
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
function Hb({ state: e, busy: t, error: n }) {
  return n || (t ? "正在换过去…" : e === "making" ? "学习版正在生成" : e === "none" ? "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱" : "学习版：译文里夹着英文词，点词看意思");
}
function Ub({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = Bb.map(({ id: l, label: c, Icon: u }) => {
    const d = zb({ id: l, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
    return {
      key: l,
      label: c,
      Icon: u,
      active: e === l && !(l === "translated" && a),
      disabled: d,
      title: d ? `${c} 需要文档任务` : c,
      pick: () => {
        l === "translated" && (s == null || s.choose(!1)), o(l);
      }
    };
  });
  return s && i.push({
    key: "study",
    label: "学习版",
    Icon: Ko,
    active: a,
    disabled: s.busy,
    title: Hb(s),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function jb({ study: e, onRead: t }) {
  const { state: n, error: r } = e;
  return n === "making" ? /* @__PURE__ */ L("span", { className: "reader-live-translation-toggle is-connecting", role: "status", children: [
    /* @__PURE__ */ h(Ko, { ...Te, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "正在生成学习版…" })
  ] }) : n !== "failed" && n !== "fresh" ? null : /* @__PURE__ */ L(Q, { className: "reader-live-translation-toggle", title: n === "failed" ? "再生成一次" : "换到学习版，停在这一页", onClick: t, children: [
    /* @__PURE__ */ h(Ko, { ...Te, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n === "failed" ? `${r.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读" })
  ] });
}
function Wb({ liveTranslation: e = null, completion: t = null, study: n = null, onModeChange: r }) {
  if (e) {
    const o = Fb(e.state);
    return /* @__PURE__ */ L("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${o}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Xf, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: o })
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
            /* @__PURE__ */ h(Vf, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return n && ["making", "failed", "fresh"].includes(n.state) ? /* @__PURE__ */ h("div", { className: "reader-live-strip", "data-quiet": n.state === "making" ? void 0 : "true", children: /* @__PURE__ */ h(jb, { study: n, onRead: () => {
    n.choose(!0), r("translated");
  } }) }) : t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    Q,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Yf, { ...Te, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function qb(e) {
  var l;
  const t = Qe(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = A(null), i = Db(a, `${n} ${((l = e.study) == null ? void 0 : l.state) ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Ub({ ...e, sourceViewOnly: s }).map(({ key: c, label: u, Icon: d, active: f, disabled: p, title: k, pick: g }) => /* @__PURE__ */ L(Xr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${f ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": f,
              "aria-label": u,
              title: k,
              disabled: p,
              onClick: g,
              children: /* @__PURE__ */ h(d, { ...Te, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(Wb, { liveTranslation: r, completion: o, study: e.study, onModeChange: e.onModeChange })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Kb({ children: e }) {
  const [t, n] = _(!1), r = A(null), o = () => n(!1);
  return C(() => {
    if (!t) return;
    const s = (i) => {
      var l;
      (l = r.current) != null && l.contains(i.target) || o();
    }, a = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", s, !0), document.addEventListener("keydown", a), () => {
      document.removeEventListener("pointerdown", s, !0), document.removeEventListener("keydown", a);
    };
  }, [t]), /* @__PURE__ */ L("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(fc, { ...Te, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Ft({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(Q, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(Q, { className: r, ...o, children: n });
}
const ku = [];
function Xb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = ku;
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
function Pi(e, t) {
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
function Vb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Yb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Gb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Jb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Zb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Qb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function ew(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const so = Xt(null), Su = Xt(null);
function tw({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(so.Provider, { value: r, children: n });
}
function qe() {
  const e = Tt(so);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const nw = () => () => {
}, Ii = () => ku;
function rw(e) {
  return Vt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function ar() {
  var t;
  const e = (t = Tt(so)) == null ? void 0 : t.store;
  return Vt((e == null ? void 0 : e.subscribe) ?? nw, (e == null ? void 0 : e.getSnapshot) ?? Ii, (e == null ? void 0 : e.getSnapshot) ?? Ii);
}
function it(e) {
  var s;
  const t = (s = Tt(so)) == null ? void 0 : s.store, n = Tt(Su);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  C(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), C(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class ow extends Ef {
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
const sw = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Re, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(ow, { id: n, children: /* @__PURE__ */ h(aw, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function aw({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Su.Provider, { value: r, children: n });
}
let hr = null;
function iw() {
  return hr || (hr = import("marked").catch((e) => {
    throw hr = null, e;
  })), hr;
}
function lw(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function cw(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, lw(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var l;
    const a = s.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Tu(e, t, { inline: n = !1 } = {}) {
  C(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await iw(), { text: a, slots: i } = Sc(t, { bareLatex: !0 }), l = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), c = i.length ? await Tc(l, i) : l;
        o && cw(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const $t = "draft";
function mr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function na(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function uw({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [s, a] = _(null), [i, l] = _(null), [c, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [p, k] = _(0), g = $(() => k((T) => T + 1), []), m = A(t);
  m.current = t;
  const b = A(r);
  b.current = r, C(() => {
    if (o([]), a(null), l(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let T = !0;
    return e.list(t).then(
      (x) => {
        T && (o(mr(x)), f({ status: "ready", message: "" }));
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
  const v = (T) => {
    throw u(T instanceof Error ? T.message : String(T)), T;
  }, w = $(async (T, x, N, D = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const O = await e.create({ documentId: t, anchor: T, body: x, ...N ? { source: N } : {}, ...D ? { important: D } : {} }).catch(v);
    return m.current === t && o((z) => mr([...z.filter((H) => H.id !== O.id), O])), O;
  }, [e, t]), y = $(async (T, x) => {
    if (!e) return null;
    u("");
    const N = await e.update(t, T, { body: x }).catch(v);
    return m.current === t && o((D) => mr(D.map((O) => O.id === N.id ? N : O))), N;
  }, [e, t]), S = $(async (T, x) => {
    if (e) {
      if (T === $t) {
        if (!i) return;
        const N = await w(i, x);
        l(null), a({ id: N.id, editing: !1 });
        return;
      }
      await y(T, x), a({ id: T, editing: !1 });
    }
  }, [e, i, w, y]), E = $(async (T) => {
    if (T === $t) {
      l(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, T).catch(v), o((x) => x.filter((N) => N.id !== T)), a((x) => (x == null ? void 0 : x.id) === T ? null : x));
  }, [e, t]), M = $(async (T, x) => {
    const N = b.current.find((O) => O.id === T);
    if (!e || !N) return;
    const D = (O) => o((z) => mr(z.map((H) => H.id === T ? { ...H, anchor: O } : H)));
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
    l(T), a({ id: $t, editing: !0 });
  }, []), R = $(() => {
    a(null), l(null);
  }, []);
  return W(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: c,
      setError: u,
      load: d,
      reload: g,
      create: w,
      save: S,
      updateBody: y,
      move: M,
      setImportant: P,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: I,
      close: R
    }),
    [e, r, s, i, c, d, g, w, S, y, M, P, E, I, R]
  );
}
const dw = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function fw(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(dw, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ra({ body: e, onCite: t }) {
  const n = A(null);
  return Tu(n, W(() => fw(e), [e])), /* @__PURE__ */ h(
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
function is({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? $t, [l, c] = _((e == null ? void 0 : e.body) ?? ""), [u, d] = _(!1);
  C(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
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
      "aria-label": e ? `笔记：${na(e.body)}` : "记一笔",
      onPointerDown: (p) => p.stopPropagation(),
      onKeyDown: (p) => {
        p.key === "Escape" && (p.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(hc, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(xt, { ...Ae, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (p) => {
          p.preventDefault(), l.trim() && f(() => r.save(i, l.trim()));
        }, children: [
          /* @__PURE__ */ h(
            nr,
            {
              autoFocus: !0,
              rows: 5,
              value: l,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (p) => c(p.target.value),
              onKeyDown: (p) => {
                p.key === "Enter" && (p.metaKey || p.ctrlKey) && (p.preventDefault(), l.trim() && f(() => r.save(i, l.trim())));
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Q, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Q, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !l.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Re, { children: [
          /* @__PURE__ */ h(ra, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Cs, { ...Ae, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(er, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(jn, { ...Ae, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Yr, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Gf, { ...Ae, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
const hw = 4e3, Eu = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function an(e, t = hw) {
  const n = `${e || ""}`.trim();
  return n.length > t ? `${n.slice(0, t)}…` : n;
}
function zr(e, t) {
  const n = e.sentences;
  if (!n) return `这一块的${t}：`;
  const r = n.from === n.to ? `第 ${n.from} 句` : `第 ${n.from}–${n.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${n.count} 句，只带了这几句）：` : "这几句的译文：";
}
function Mu(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function mw(e, t, n = "") {
  const r = [], o = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${n ? `《${n}》` : "一本书"}，${o}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", an(e.selection)), e.sourceText && r.push("", zr(e, "原文"), an(e.sourceText)), e.translatedText && r.push("", zr(e, "译文"), an(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${Mu(e)}，第 ${e.page} 页）`), r.push(Eu), r.join(`
`);
}
function sI(e, t, n, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${n}，第 ${e} 页）`,
      Eu
    ].join(`
`)
  };
}
function pw(e) {
  return e.map((t, n) => {
    const r = [`另外一处（${n + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", an(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(zr(t, "原文"), an(t.sourceText)), t.translatedText && r.push(zr(t, "译文"), an(t.translatedText))), t.itemId && r.push(`（${Mu(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function aI(e, t, n = "", r, o = [], s) {
  const a = e.sentences, i = a ? `第 ${a.from === a.to ? a.from : `${a.from}–${a.to}`} 句` : "", l = [`第 ${e.page} 页`, e.section, i].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [l, ...o.map((c) => c.page === e.page ? "同页另一段" : `第 ${c.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: mw(e, t, n),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...o.length ? { extra: pw(o) } : {},
    ...s ? { key: s } : {}
  };
}
function iI(e, t, n) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (o, s) => e.openSession({ ...o, jobId: t, ...n ? { conversationId: n.id } : {} }, s),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...n && r ? { conversationPreamble: () => r.contextText(n.id, n.documentId) } : {}
  };
}
function xu(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function gw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Ru = 34, Hr = 222, Pu = 372, Iu = 60, yw = 10, Cn = { from: 44, least: 96, most: 150 }, ls = Cn.from + Cn.least, bw = 600, Ur = (e) => e === "wide" || e === "split";
function ww(e, t) {
  const n = Math.floor(e) - Cn.from, r = t ? e - Iu >= Hr ? Math.min(Pu, Math.max(Hr, Math.floor(e) - ls)) : Ru : 0;
  return n - r >= Cn.least ? Math.min(Cn.most, n - r) : 0;
}
function Ir(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - ls >= Hr ? ls : Iu, o = Math.min(Pu, Math.floor(e) - r);
  return o >= Hr ? { room: "wide", side: t, width: o } : Math.floor(e) - yw >= Ru ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function oa(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${dt}`);
  if (!e || !n) return Ir(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= bw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? Ir(o.left - s.left, "left") : Ir(s.right - o.right, "right", t);
}
function Ni(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (a, i) => {
    let l = i;
    for (const { key: c, at: u, height: d } of a) {
      const f = Math.max(u, l);
      n.set(c, f), l = f + d;
    }
    return l;
  }, o = e.findIndex(({ key: a }) => a === t);
  if (o < 0)
    return r(e, 0), n;
  let s = e[o].at;
  for (const { key: a, at: i, height: l } of e.slice(0, o).reverse())
    s = Math.min(i, s - l), n.set(a, s);
  return s < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function vw(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), s = e.findIndex((c, u) => u > r && c.at + c.height / 2 >= t), a = s < 0 ? e.length : s;
  let i = t;
  for (const { key: c, at: u, height: d } of e.slice(0, a).reverse())
    i = Math.min(u, i - d), o.set(c, i);
  let l = t;
  for (const { key: c, at: u, height: d } of e.slice(a)) {
    const f = Math.max(u, l);
    o.set(c, f + n), l = f + d;
  }
  return o;
}
function kw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: l } = t[a], c = Math.min(o.get(i) ?? 0, s - l);
    o.set(i, c), s = c;
  }
  return o;
}
function Sw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const Tw = 16;
function Ew({ shellEl: e, comparing: t, pinned: n, fits: r }, { page: o, pane: s }) {
  var l;
  if (!e || (l = e.closest(".reader-stage")) != null && l.querySelector(":scope > .reader-book")) return !1;
  const a = e.querySelector(Et(o, t && n ? "translated" : s)) ?? (t ? null : e.querySelector(Et(o)));
  if (!a) return !1;
  if (Ur(oa(a).room)) return !0;
  const i = a.closest(`.${dt}`);
  return t || !r || !i || a.closest("[data-reader-spread]") ? !1 : i.clientWidth - a.getBoundingClientRect().width >= Cc + Tw;
}
const On = "ask:live", Mw = 3 * 6e4, xw = 1200, pr = (e) => `margin:${e}`, Ai = { running: !1, failed: !1, question: "", draft: "" };
function Rw({ ask: e, view: t, open: n, setOpen: r, resetKey: o, activePanel: s }) {
  const [a, i] = _(null), [l, c] = _(!1), [u, d] = _(Ai), [f, p] = _(null), k = A(0), g = A(/* @__PURE__ */ new Map()), m = A({ ask: e, view: t, live: a, docked: l, progress: u, open: n, host: f });
  m.current = { ask: e, view: t, live: a, docked: l, progress: u, open: n, host: f };
  const b = $((U, K, J = []) => {
    var _e;
    const { ask: Y, view: re, docked: de } = m.current;
    if (de || ((_e = Y.view.conversation) == null ? void 0 : _e.kind) === "side" || !Ew(re, U)) return null;
    const ge = ++k.current, pe = K[0] ? { x: K[0].x, y: K[0].y } : U.point, fe = (oe) => {
      const ue = { ...oe, point: pe };
      return g.current.set(pr(ge), ue), ue;
    };
    return i({ serial: ge, anchor: fe(U), rects: K, before: J, stored: J.flatMap(({ messageId: oe }) => oe ?? []), asked: !1, unsaved: !1 }), Y.setPending(null), r(On), Y.openMain(), (oe) => i((ue) => (ue == null ? void 0 : ue.serial) === ge ? { ...ue, anchor: fe(oe) } : ue);
  }, [r]), v = $(async () => {
    c(!0), await m.current.ask.openMain();
  }, []), w = $(() => {
    const { ask: U, live: K } = m.current;
    K && U.setPending(K.anchor), i((J) => J != null && J.unsaved ? J : null), r(null), c(!0);
  }, [r]), y = $(() => {
    c(!1), m.current.ask.setPending(null), m.current.progress.running || m.current.ask.close();
  }, []), S = $(() => r(null), [r]), E = A(s);
  C(() => {
    const U = s !== null && E.current === null;
    E.current = s, U && m.current.docked && y();
  }, [s, y]), C(() => {
    i(null), g.current.clear();
  }, [o]);
  const M = n === On;
  C(() => {
    if (!(a != null && a.serial)) return;
    const U = setTimeout(() => {
      m.current.open === On && !m.current.host && !m.current.docked && w();
    }, xw);
    return () => clearTimeout(U);
  }, [a == null ? void 0 : a.serial, w]);
  const { running: P, failed: I, draft: R } = u, T = a !== null && (a.asked ? !a.unsaved || I : !R);
  C(() => {
    T && !M && !P && i(null);
  }, [T, M, P]);
  const x = e.visible && !l && !a && !P, { close: N } = e;
  C(() => {
    if (!x) return;
    const U = setTimeout(N, Mw);
    return () => clearTimeout(U);
  }, [x, N]), C(() => {
    e.visible || d(Ai);
  }, [e.visible]);
  const D = a ? pr(a.serial) : null, O = $((U) => {
    i((K) => K && U.key === pr(K.serial) ? { ...K, asked: !0, unsaved: !0 } : K);
  }, []), z = $((U, K) => {
    var Y, re;
    const J = (Y = K == null ? void 0 : K.context) == null ? void 0 : Y.key;
    return J ? (i((de) => de && pr(de.serial) === J ? { ...de, unsaved: !1, stored: [...de.stored, ...U.filter(({ role: ge }) => ge === "user").map(({ message_id: ge }) => ge)] } : de), ((re = g.current.get(J)) == null ? void 0 : re.point) ?? null) : null;
  }, []), H = W(
    () => l ? null : { host: f, serial: k.current, onExpand: w },
    [l, f, w, a == null ? void 0 : a.serial]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live: a,
    mark: D,
    margin: H,
    progress: u,
    setProgress: d,
    setHost: p,
    docked: l,
    opened: M && !l,
    start: b,
    openDock: v,
    expand: w,
    closeDock: y,
    collapse: S,
    onAsked: O,
    onStored: z
  };
}
async function Pw(e, t, n) {
  var i, l, c;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((c = (l = u == null ? void 0 : u.messages) == null ? void 0 : l.find(({ role: d }) => d === "assistant")) == null ? void 0 : c.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const Nu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim();
function Iw(e) {
  var o;
  const t = [], n = /* @__PURE__ */ new Map(), r = [...e].sort((s, a) => {
    var i, l;
    return (((i = s.stored) == null ? void 0 : i.seq) ?? 0) - (((l = a.stored) == null ? void 0 : l.seq) ?? 0);
  });
  for (const s of r) {
    const a = (o = s.stored) == null ? void 0 : o.conversationId, i = a ? n.get(a) : void 0, l = i == null ? void 0 : i[0].anchor;
    if (i && l && (l.itemId || l.selection) && xu(l, s.anchor)) {
      i.push(s);
      continue;
    }
    const c = [s];
    t.push(c), a && n.set(a, c);
  }
  return t;
}
const Nr = /* @__PURE__ */ new Map(), Au = (e, t) => `${e}:${t.messageId ?? t.threadId ?? t.key}`;
function Nw(e, t, n) {
  n && Nr.set(Au(e, { messageId: t, key: 0 }), n);
}
function _u({ mark: e, port: t, documentId: n, onCite: r }) {
  const o = Au(n, e), [s, a] = _(() => Nr.get(o) ?? null), [i, l] = _("");
  return C(() => {
    if (Nr.has(o)) return;
    let c = !0;
    return Pw(t, n, e).then(
      (u) => {
        u && Nr.set(o, u), c && a(u);
      },
      (u) => {
        c && l(u instanceof Error ? u.message : String(u));
      }
    ), () => {
      c = !1;
    };
  }, [o]), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Nu(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(ra, { body: s, onCite: r ?? void 0 }) }) : null,
    i || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: i ? `回答没读出来：${i}` : "这一问没有留下回答" }) : null
  ] });
}
function Aw({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onFollow: i, onCite: l }) {
  return Iw(e).map((c) => {
    var y;
    const [u] = c, { page: d, pane: f, itemId: p, point: k, selection: g } = u.anchor, m = `ask:${u.messageId ?? u.threadId ?? u.key}`, b = Nu(u), v = g.trim(), w = () => {
      s(null), a(c[c.length - 1]);
    };
    return {
      key: m,
      kind: "ask",
      page: d,
      pane: f,
      y: ((y = k ?? t(p, f, d)) == null ? void 0 : y.y) ?? 0,
      title: b,
      ...c.length > 1 ? { meta: `问了 ${c.length} 句` } : {},
      label: `问过：${b.slice(0, 80)}`,
      open: o === m,
      toggle: (S) => s(S ? m : null),
      body: () => /* @__PURE__ */ L(Re, { children: [
        v ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: v }) : null,
        c.map((S) => /* @__PURE__ */ h(_u, { mark: S, port: n, documentId: r, onCite: l }, S.key)),
        /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
          u.threadId ? null : /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => i(c), children: "接着问" }),
          /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "在右边那一栏看整段对话，滚到这一问", onClick: w, children: "展开到右边" })
        ] })
      ] }),
      away: w
    };
  });
}
function _w({ place: e, setOpen: t, port: n, documentId: r, onCite: o }) {
  const { live: s, progress: a, opened: i, expand: l, setHost: c, docked: u } = e;
  if (!s) return [];
  const { page: d, pane: f, point: p } = s.anchor, k = s.rects[s.rects.length - 1], g = (s.asked ? a.question : a.draft) || "在这里提问";
  return [{
    key: On,
    kind: "ask",
    page: d,
    pane: f,
    y: (p == null ? void 0 : p.y) ?? 0,
    ...k ? { foot: { x: k.x, y: k.y + k.h } } : {},
    title: g,
    ...a.running && s.asked ? { meta: "在答" } : s.asked ? {} : { meta: "没发" },
    label: `正在问：${g.slice(0, 80)}`,
    fresh: !s.asked,
    open: i,
    // 右边那一栏开着时就在那里，点了不动。
    toggle: (m) => {
      u || t(m ? On : null);
    },
    body: () => /* @__PURE__ */ L(Re, { children: [
      s.before.map((m) => /* @__PURE__ */ h(_u, { mark: m, port: n, documentId: r, onCite: o }, m.key)),
      /* @__PURE__ */ h("div", { className: "reader-margin-live", ref: c })
    ] }),
    away: l
  }];
}
function $w({ live: e, page: t, pane: n, width: r, height: o }) {
  if (e.anchor.page !== t || e.anchor.pane !== n || !e.rects.length) return null;
  const { selection: s, itemId: a } = e.anchor, i = !s && a ? "" : void 0;
  return /* @__PURE__ */ h("div", { className: "reader-ask-spot", "aria-hidden": !0, children: e.rects.map((l, c) => /* @__PURE__ */ h("span", { "data-block": i, style: { left: l.x * r, top: l.y * o, width: l.w * r, height: l.h * o } }, c)) });
}
const Lw = "retainpdf:reader:favorites:v1:", Cw = 500, sa = 2e3;
function aa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $u(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Lw}${t}` : "";
}
function Ow(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, sa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Dn(e, t = aa()) {
  const n = $u(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Ow(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const cs = /* @__PURE__ */ new Set();
function Dw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return cs.add(n), () => {
    cs.delete(n);
  };
}
function Lu(e, t, n) {
  const r = $u(e), o = t.slice(0, Cw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...cs]) s(e);
  return o;
}
function Bw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, sa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Fw(e, t, { storage: n = aa(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Hw } = {}) {
  const s = Dn(e, n), a = `${t.text || ""}`.trim().slice(0, sa), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Bw(s, a, i) ? s : Lu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function zw(e, t, n = aa()) {
  return Lu(e, Dn(e, n).filter((r) => r.id !== t), n);
}
function Hw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Uw(e) {
  const [t, n] = _(() => Dn(e));
  C(() => (n(Dn(e)), Dw(e, () => n(Dn(e)))), [e]);
  const r = $(
    (s) => n(Fw(e, s)),
    [e]
  ), o = $((s) => n(zw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Rn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function jw(e, t) {
  const [n, r] = _([]), [o, s] = _(""), [a, i] = _({ status: "loading", message: "" }), [l, c] = _(0), u = $(() => c((g) => g + 1), []), d = A(0);
  C(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let g = !1;
    return e.list(t).then(
      (m) => {
        g || (r(m), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (m) => {
        if (g) return;
        const b = (m == null ? void 0 : m.status) === 404;
        i(b ? { status: "ready", message: "" } : { status: "failed", message: Rn(m) }), b || s(`高亮没读出来：${Rn(m)}`);
      }
    ), () => {
      g = !0;
    };
  }, [e, t, l]), C(() => {
    if (!o) return;
    const g = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(g);
  }, [o]);
  const f = $(async (g) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...g, important: g.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((b) => [...b, m]);
    try {
      const b = await e.create(t, g);
      return r((v) => v.map((w) => w.id === m.id ? b : w)), b;
    } catch (b) {
      return r((v) => v.filter((w) => w.id !== m.id)), s(Rn(b)), null;
    }
  }, [e, t]), p = $(async (g, m) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    const b = (v) => r((w) => w.map((y) => y.id === g ? { ...y, important: v } : y));
    b(m);
    try {
      return await e.update(t, g, { important: m }), !0;
    } catch (v) {
      return b(!m), s(Rn(v)), !1;
    }
  }, [e, t]), k = $(async (g) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    let m;
    r((b) => (m = b.find((v) => v.id === g), b.filter((v) => v.id !== g)));
    try {
      return await e.remove(t, g), !0;
    } catch (b) {
      return (b == null ? void 0 : b.missing) === "highlight" ? !0 : (m && r((v) => [...v, m]), s(Rn(b)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, setImportant: p, remove: k, error: o, load: a, reload: u }), [n, f, p, k, o, a, u]);
}
const Bn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Cu(e, t) {
  const n = Bn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Bn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Ou(e) {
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
function Ww({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var c;
    const l = t.find((u) => !r.has(u.id) && Cu(u, i)) ?? null;
    return l && r.add(l.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((c = i.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: Bn(i.text),
      body: (l == null ? void 0 : l.body) ?? "",
      important: i.important === !0 || (l == null ? void 0 : l.important) === !0,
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
      y: ((a = i.anchor.point) == null ? void 0 : a.y) ?? 0,
      quote: Bn(i.anchor.selectedText),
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
      quote: Bn(i.text),
      body: "",
      important: !1,
      highlight: null,
      note: null,
      favorite: i
    });
  const s = (i) => {
    var l, c, u;
    return ((l = i.highlight) == null ? void 0 : l.createdAt) || ((c = i.note) == null ? void 0 : c.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, l) => i.page - l.page || i.y - l.y || s(i).localeCompare(s(l)));
}
function qw(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Kw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Xw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function lI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Kw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Xw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const cI = "page", Vw = "retainpdf:reader:annotation-draft:v1:", _i = /* @__PURE__ */ new Map();
function Yw(e) {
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
function Gw(e) {
  const t = _i.get(e);
  if (t) return t;
  const n = `${Vw}${e}:`, r = e ? Yw(n) : /* @__PURE__ */ new Map(), o = {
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
  return _i.set(e, o), o;
}
const Mo = (e, t) => e.trim() === t.trim();
function Jw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [l, c] = _({}), [u, d] = _({}), f = Gw(e), p = A({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const k = A(/* @__PURE__ */ new Map()), g = A(/* @__PURE__ */ new Map()), m = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), v = $((E) => {
    const { key: M } = E, P = () => g.current.has(M) ? g.current.get(M) : (p.current.annotations.find((x) => x.key === M) ?? E).note, I = async () => {
      const x = f.get(M);
      if (!x || b.current.has(M)) return;
      const N = P(), D = (N == null ? void 0 : N.body) ?? "";
      let O = x.text.trim(), z = !1;
      if (!(Mo(O, x.base) && !m.current.has(M)) && !Mo(O, D)) {
        if (D.trim() && !Mo(D, x.base) && D.trim() !== m.current.get(M) && (O = O ? `${D.trim()}

${O}` : D.trim(), z = !0), N)
          O ? g.current.set(M, await a(N.id, O)) : E.highlight && (await i(N), g.current.set(M, null));
        else if (O && E.highlight) {
          const { status: K } = p.current.notesLoad;
          if (p.current.documentId === e && K !== "ready") throw new Error(K === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(M, await s(Ou(E.highlight), O));
        }
        m.current.set(M, O);
      }
      const U = f.get(M);
      U && U.text !== x.text ? f.set(M, { text: z ? `${O}

${U.text}` : U.text, base: O }) : f.set(M, null), z && d((K) => ({ ...K, [M]: (K[M] ?? 0) + 1 }));
    }, R = (k.current.get(M) ?? Promise.resolve()).catch(() => {
    }).then(I).then(
      () => c((x) => {
        if (!(M in x)) return x;
        const { [M]: N, ...D } = x;
        return D;
      }),
      (x) => {
        throw c((N) => ({ ...N, [M]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    k.current.set(M, R);
    const T = () => {
      k.current.get(M) === R && (k.current.delete(M), g.current.delete(M));
    };
    return R.then(T, T), R;
  }, [e, f, s, a, i]), w = $(async (E) => {
    b.current.add(E.key);
    const M = k.current.get(E.key);
    if (!M) return E.note;
    let P = E.note;
    return await M.catch(() => {
    }).then(() => {
      g.current.has(E.key) && (P = g.current.get(E.key));
    }), P;
  }, []), y = $((E, M) => {
    if (!M) {
      b.current.delete(E);
      return;
    }
    f.set(E, null), c(({ [E]: P, ...I }) => I);
  }, [f]), S = t && o && r.status === "ready";
  return C(() => {
    if (S)
      for (const E of f.keys()) {
        const M = p.current.annotations.find((P) => P.key === E);
        M && v(M).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: l, merges: u, flush: v, close: w, closed: y }), [f, l, u, v, w, y]);
}
const Zw = 6e3;
function Qw(e) {
  const [t, n] = _(null), r = A(0), o = A(e);
  o.current = e, C(() => n(null), [e]), C(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Zw);
    return () => clearTimeout(i);
  }, [t]);
  const s = $((i, l) => {
    r.current += 1;
    const c = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, l], serial: c } : { label: i, restores: [l], failure: "", serial: c });
  }, []), a = $(() => {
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
  return { removed: t, offerUndo: s, undo: a };
}
const Kn = "annotations", Du = Xt(null);
function Yt() {
  const e = Tt(Du);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function ev() {
  var e;
  try {
    const t = Ze();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function tv({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = qe(), a = W(ev, []), i = jw(a.highlights, t), l = uw({ port: a.notes, documentId: t, resetKey: n }), { favorites: c, add: u, remove: d } = Uw(n), f = W(
    () => Ww({ highlights: i.highlights, notes: l.notes, favorites: c }),
    [i.highlights, l.notes, c]
  ), p = A(0), k = A({}), [g, m] = _(null), [b, v] = _(null), [w, y] = _(null), { removed: S, offerUndo: E, undo: M } = Qw(n), [P, I] = _(""), [R, T] = _(null), [x, N] = _(!1), D = W(() => ({ host: R, setHost: T, taken: x, setTaken: N }), [R, x]);
  C(() => {
    m(null), v(null), y(null), I("");
  }, [n]), C(() => {
    if (!P) return;
    const ee = setTimeout(() => I(""), 4e3);
    return () => clearTimeout(ee);
  }, [P]);
  const O = $((ee, ie) => {
    p.current += 1, m({ key: ee, from: ie, serial: p.current });
  }, []), { close: z, open: H } = l, U = $((ee) => {
    y(ee), ee && (z(), v(null));
  }, [z]);
  C(() => {
    (H || b) && y(null);
  }, [H, b]);
  const K = W(() => ({ open: w, setOpen: U }), [w, U]), J = $((ee) => {
    var Se;
    const ie = `highlight:${ee.id}`;
    z(), v(ie);
    const he = (Se = s == null ? void 0 : s.closest(".reader-stage")) != null && Se.querySelector(":scope > .reader-book") ? null : s;
    o !== Kn && he && Ur(oa(he.querySelector(Et(ee.page, ee.pane))).room) || (O(ie, "page"), r(Kn));
  }, [r, O, o, s, z]), Y = !!(a.notes && t), { create: re, updateBody: de, setImportant: ge, remove: pe } = l, fe = $(async (ee) => {
    await pe(ee.id);
    const ie = i.highlights.some((he) => Cu(ee, he)) ? "批注" : "笔记";
    E(ie, async () => {
      await re(ee.anchor, ee.body, ee.source, ee.important);
    });
  }, [i.highlights, pe, re, E]), _e = Jw({
    documentId: t,
    canWrite: Y,
    annotations: f,
    notesLoad: l.load,
    highlightsReady: i.load.status === "ready",
    create: re,
    updateBody: de,
    removeNote: fe
  }), { add: oe, setImportant: ue, remove: ke } = i, q = $(async ({ highlight: ee, note: ie }, he) => {
    ee && ee.important !== he && !await ue(ee.id, he) || !ie || ie.important === he || ee && he || await ge(ie.id, he).catch((Se) => I(`没标成：${Se instanceof Error ? Se.message : String(Se)}`));
  }, [ue, ge]), { drafts: ne, close: se, closed: ye } = _e, F = $(async (ee) => {
    var Ce;
    const { key: ie, highlight: he, favorite: Se } = ee;
    if (Se) {
      d(Se.id), E("收藏", async () => u(Se));
      return;
    }
    let Pe = !1;
    try {
      const G = await se(ee);
      if (!he) {
        G && await fe(G), Pe = !0;
        return;
      }
      const le = ((Ce = ne.get(ie)) == null ? void 0 : Ce.text.trim()) || (G == null ? void 0 : G.body) || "";
      G && await pe(G.id);
      const be = (G == null ? void 0 : G.anchor) ?? Ou(he);
      Pe = await ke(he.id);
      let Ie = !Pe;
      if (!Pe && !G) return;
      E(Pe ? "高亮" : "批注", async () => {
        const { id: Ee, createdAt: Be, ...$e } = he;
        if (!Ie && !await oe($e)) throw new Error("高亮没存成");
        Ie = !0, le && await re(be, le, G == null ? void 0 : G.source, G == null ? void 0 : G.important);
      });
    } catch (G) {
      throw I(`没删成：${G instanceof Error ? G.message : String(G)}`), G;
    } finally {
      ye(ie, Pe);
    }
  }, [d, u, fe, ke, pe, oe, re, E, ne, se, ye]), B = $(async (ee) => {
    const ie = f.find(({ note: he }) => (he == null ? void 0 : he.id) === ee);
    ie != null && ie.note ? ie.highlight ? await fe(ie.note) : await F(ie) : await pe(ee);
  }, [f, pe, fe, F]), V = W(() => ({ ...l, remove: B }), [l, B]), ce = !!(a.highlights && t), X = W(
    () => ({ canHighlight: ce, canWrite: Y, highlights: i, notes: V, annotations: f, focus: g, point: O, editing: b, setEditing: v, annotate: J, saver: _e, setImportant: q, remove: F, removed: S, undo: M, offerUndo: E, top: D, margin: K, problem: P, bridge: k }),
    [ce, Y, i, V, f, g, O, b, J, _e, q, F, S, M, E, D, K, P]
  );
  return /* @__PURE__ */ h(Du.Provider, { value: X, children: e });
}
const nv = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(tv, { children: /* @__PURE__ */ h(sw, { extensions: t }) });
});
function Bu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function rv(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Fu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Bu(o, t));
}
function ov(e, t, n = 0.06) {
  var k, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (k = e.sentenceBoxes) != null && k.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, l = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const m = (n - (l - i)) / 2;
    i = Math.max(0, i - m), l = Math.min(1, l + m);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - p };
}
function sv(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const av = 4200, iv = 314, lv = 1.1;
function cv(e) {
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
function uv({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  C(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? ov(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(iv, Math.round(s.width * r.width * lv));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(sr, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Fu(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: sv(i, s) }, l))
  ] });
}
function dv({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return C(() => {
    var c;
    if (!a) return;
    const i = (c = s.current) == null ? void 0 : c.querySelector("span"), l = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(l);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ h("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, l) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, l)) }, e.serial);
}
function fv({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [l, c] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var y, S;
    const w = v.itemId ? n.find((E) => E.itemId === v.itemId) : null;
    return ((y = nt(w, r, "source")) == null ? void 0 : y.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === v.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (v, w) => {
    const y = v.itemId ? n.find((M) => M.itemId === v.itemId) : null, S = nt(y, r, "translated"), E = S && S.box.page === w ? tt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const k = $(async (v) => {
    const w = f.current(v);
    if (w || !v.page || !s) return w;
    const y = v.page;
    return d.current.has(y) || d.current.set(y, s.getPage(y).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(y);
  }, [s]);
  C(() => {
    if (!l) return;
    const v = setTimeout(() => c(null), av);
    return () => clearTimeout(v);
  }, [l]), C(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = $((v) => {
    const w = rv(v, a);
    if (!w) return;
    const { pane: y, page: S } = w;
    o(S, y, "出处");
    const E = Date.now();
    if (y === "translated") {
      const M = p.current(v, S);
      M ? c({ pane: y, page: S, boxes: M, serial: E }) : k(v).then((P) => c({ pane: y, page: S, boxes: P && v.blockBox ? [Bu(v.blockBox, P)] : [], serial: E }));
      return;
    }
    k(v).then((M) => c({ pane: y, page: S, boxes: Fu(v, M), serial: E }));
  }, [o, k, a]), m = $(async (v) => {
    let w = i.current.get(v);
    !w && u && t && ([w] = await u(t, [v]).catch(() => []), w && i.current.set(v, w)), w && g(w);
  }, [u, t, g]);
  return { citations: W(() => u && t ? {
    resolve: async (v) => {
      const w = await u(t, v);
      for (const y of w) i.current.set(y.ref, y);
      return w.map(cv);
    },
    open: (v) => {
      const w = i.current.get(v.ref);
      w && g(w);
    },
    preview: s ? (v) => {
      const w = i.current.get(v.ref);
      return w != null && w.page ? /* @__PURE__ */ h(uv, { pdf: s, citation: w, sizeOf: k }) : null;
    } : void 0
  } : void 0, [u, t, g, s, k]), flash: l, openRef: u && t ? m : null };
}
const hv = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, $i = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function mv(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(hv, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => pv(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function pv(e) {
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
    t += $i.test(o) || $i.test(s) ? r : ` ${r}`;
  }
  return t;
}
const gv = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Li(e) {
  return gv.test(e);
}
function yv(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function bv(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (Li(l.text) || yv(l.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Li(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function wv(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Ci(a) : null;
    i && vv(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Ci(s), i = a.bottom - a.top, l = [...s].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    c && o.push(c);
  }
  return o;
}
function Ci(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function vv(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const us = ".textLayer, .reader-layout-page, .reader-html-page", gr = ".reader-layout-page", Oi = "svg.reader-layout-math";
function ds(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function kv(e) {
  var t, n;
  return ((t = ds(e.startContainer)) == null ? void 0 : t.closest(us)) ?? ((n = ds(e.endContainer)) == null ? void 0 : n.closest(us)) ?? null;
}
const Sv = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Tv = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Ev(e, t) {
  var a, i, l;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${Oi}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(Oi))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const g = c.textContent || "", m = c.firstChild;
      let b = 0, v = g.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (v = e.endOffset), u = g.slice(b, v), p = c.getAttribute("y");
      let w = 0;
      try {
        w = ((a = c.getComputedTextLength) == null ? void 0 : a.call(c)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const k = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && k !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && Sv.test(n) && Tv.test(u) && (n += " ");
    }
    n += u, r = p, o = k, s = f;
  }
  return n;
}
function Mv(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ds(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(gr)) ?? (n != null && n.querySelector(gr) ? n : null);
  if (r) {
    const o = r.matches(gr) ? [r] : [...r.querySelectorAll(gr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Ev(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function zu(e) {
  return mv(Mv(e));
}
const xv = 4e3;
function Rv(e, t, n) {
  if (e.length) {
    const o = Ag(e, n), s = o ? Js(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Di(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${De}]`)) ?? null;
  return r ? { text: zu(e).slice(0, xv), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function ao(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const l = nt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = tt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Pv({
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
  const l = Number(e.getAttribute(De)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Oe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((k) => k.itemId === r) ?? null : null) ?? (d ? ao(s, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: Rv(a, s, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
const Iv = 50, fs = 1, Nv = 200;
function Av(e, t) {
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
function Bi(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Fi(e, t, n) {
  const r = (i) => {
    const l = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(l) : e.indexOf(l);
  };
  let o = 0, s = t.length;
  for (; o < s; ) {
    const i = Math.floor((o + s + 1) / 2);
    r(i) >= 0 ? o = i : s = i - 1;
  }
  const a = o ? r(o) : -1;
  return { start: a, end: a + o, length: o };
}
const _v = 8;
function zi(e, t) {
  const n = Bi(e), r = Bi(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Fi(n.chars, r, !1), a = Fi(n.chars, r, !0), i = Math.min(_v, r.length), l = s.length >= i, c = a.length >= i;
  return l && c && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : l ? [n.at[s.start], e.length] : c ? [0, n.at[a.end - 1] + 1] : null;
}
function Hi(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function $v(e, t, n, r, o, s = 0) {
  var c;
  if (!e.length) return null;
  if (n === "translated" && s > 0 && e.every((u) => u.translated)) {
    const u = Math.min(s - 1, Math.max(0, Math.floor(o * s)));
    return ((c = e.find((d) => d.translated[1] > u)) == null ? void 0 : c.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const a = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let l = null;
  for (const u of e)
    for (const [d, f, p, k] of u.boxes) {
      const g = i < f ? f - i : i > k ? i - k : 0, m = a < d ? d - a : a > p ? a - p : 0, b = g * 4 + m;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function Lv(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - fs), s = Math.min(r, n[1] + fs);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], l = e.sourceText.slice(a.source[0], i.source[1]).trim(), c = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: s, count: r } };
}
function Cv(e, t, n) {
  if (e.selection) {
    const a = zi(e.sourceText, e.selection);
    if (a) return Hi(t, a, "source");
    const i = t.every((l) => l.translated) ? zi(e.translatedText, e.selection) : null;
    return i ? Hi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = $v(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Ov = 1200;
function Ui(e, t, n = Ov) {
  return Promise.race([Dv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Dv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Nv) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Vr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + fs || i > Iv || a.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (k, g) => `${e.itemId}#${g + 1}`), c = Av(await t(n, l), i);
    if (!c.length) return e;
    const u = a.translatedText === e.translatedText ? c : c.map((k) => ({ ...k, translated: null })), d = nt(s, o, e.pane), f = d ? tt(d, 1, 1) : null, p = Cv(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? Lv(e, u, p) : e;
  } catch {
    return e;
  }
}
async function ia(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return By(s, t, r);
  const a = o ?? document.querySelector(`[${Oe}="${n}"] [${De}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Fy(a, r);
}
function Bv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${De}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(De)) || 0, i = (o.closest(`[${Oe}]`) ?? o).getAttribute(Oe) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (s && l) return { page: s, pane: i, canvas: l, slot: o };
  }
  return null;
}
function Hu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = _(null), s = A(null), a = A(null);
  C(() => {
    const c = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const i = (c, u) => {
    const d = a.current;
    d && (d.style.pointerEvents = "none");
    try {
      return Bv(c, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, l = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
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
        var d, f;
        if (c.button !== 0) return;
        const u = i(c.clientX, c.clientY);
        u && (s.current = u, (f = (d = c.currentTarget).setPointerCapture) == null || f.call(d, c.pointerId), o({ from: { x: c.clientX, y: c.clientY }, to: { x: c.clientX, y: c.clientY } }));
      },
      onPointerMove: (c) => {
        r && o({ from: r.from, to: { x: c.clientX, y: c.clientY } });
      },
      onPointerUp: (c) => {
        const u = s.current, d = r == null ? void 0 : r.from;
        if (s.current = null, o(null), !u || !d) return;
        const f = Dy(u.canvas.getBoundingClientRect(), d, { x: c.clientX, y: c.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ L("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        l ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: l }) : null
      ]
    }
  );
}
function Fv({ pdfDocuments: e, loadTranslatedPdf: t, currentPage: n, visibleMode: r, pending: o, anchorAt: s, openAsk: a, openDock: i }) {
  const l = A(e);
  l.current = e;
  const c = A(t);
  c.current = t;
  const u = $(async ({ page: P, pane: I, region: R, canvas: T }) => {
    const x = await ia({ ...l.current, loadTranslated: () => {
      var N;
      return ((N = c.current) == null ? void 0 : N.call(c)) ?? Promise.resolve(null);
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
  }], [u, n, r]), [g, m] = _(!1), [b, v] = _(""), w = $(async (P) => {
    m(!1), v("");
    try {
      const I = await u(P), R = s(P.point.target, P.point.x, P.point.y, "");
      f((O) => ({ id: ((O == null ? void 0 : O.id) || 0) + 1, files: [I] }));
      const { left: T, top: x, width: N, height: D } = P.region;
      R ? a({ ...R, itemId: null, sourceText: "", translatedText: "" }, [{ x: T, y: x, w: N, h: D }]) : i();
    } catch (I) {
      v(I instanceof Error ? I.message : String(I));
    }
  }, [u, s, a, i]), y = $(() => m(!1), []), S = $(() => {
    v(""), m((P) => !P);
  }, []), E = $(() => {
    v(""), m(!0);
  }, []);
  return { attachTools: k, attachRequest: d, cropping: g, startCrop: E, toggleCrop: S, cropOverlay: g || b ? /* @__PURE__ */ L(Re, { children: [
    g ? /* @__PURE__ */ h(Hu, { onDone: (P) => void w(P), onCancel: y }) : null,
    b ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => v(""), children: [
      "截图没成：",
      b
    ] }) : null
  ] }) : null };
}
const ji = 5e4, zv = 2e4;
function xo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function uI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Hv(e, t = null) {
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
function Uv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Uu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function dI(e, t) {
  var r;
  const n = Uu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function fI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function jv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Wv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Wv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function qv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = jv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Uv(o.selection, n),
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
function Kv(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: xo(e.question.text, ji), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: xo(e.answer.text, ji),
      thought: e.answer.thought ? xo(e.answer.thought, zv) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Xv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Vv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Yv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Gv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Jv = 50, ju = 2, Ro = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Zv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Wi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Qv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = _(!1), [i, l] = _(Ro), [c, u] = _(!1), [d, f] = _(""), [p, k] = _("idle"), [g, m] = _(null), [b, v] = _(0), [w, y] = _([]), S = $((q) => {
    m(q), y([]);
  }, []), E = $((q) => y((ne) => [...ne, q].slice(-ju)), []), [M, P] = _(() => /* @__PURE__ */ new Map()), I = A(/* @__PURE__ */ new Set()), R = A(/* @__PURE__ */ new Map()), T = (q) => {
    if (!q) return null;
    const ne = R.current.get(q);
    return ne || (x.current.records.some((se) => se.message_id === q) ? q : null);
  }, x = A(i);
  x.current = i;
  const N = A(t);
  N.current = t;
  const D = A(0), O = $(async (q, ne, se, ye = []) => {
    if (!r) return;
    const F = await r.messages(q.conversation_id, { limit: Jv, ...se ? { beforeSeq: se } : {} }), B = [...F.messages, ...ye];
    D.current += 1;
    const V = {
      conversation: q,
      main: ne ?? q,
      records: B,
      compactions: F.compactions || [],
      hasMore: F.has_more,
      key: `${q.conversation_id}:${D.current}`,
      initial: qv(B, F.compactions || [], N.current.documentId)
    };
    x.current = V, l(V);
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
    U.current !== t.documentId && (U.current = t.documentId, x.current = Ro, l(Ro), S(null), P(/* @__PURE__ */ new Map()), R.current.clear(), s && z());
  }, [t.documentId, s, z]);
  const K = $(async () => {
    const q = x.current, ne = q.records[0];
    if (!(!q.conversation || !ne || !q.hasMore)) {
      u(!0);
      try {
        await O(q.conversation, q.main, ne.seq, q.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), J = $(async (q) => {
    const ne = () => x.current.records.some((se) => se.message_id === q);
    for (let se = 0; se < 20 && !ne() && x.current.hasMore; se += 1) await K();
    for (const [se, ye] of R.current) if (ye === q) return se;
    return ne() ? q : null;
  }, [K]), Y = $(async (q) => {
    const se = x.current.conversation;
    if (!r || !se) return;
    for (const X of q.memoryIds) I.current.add(X);
    let ye = q.memoryIds;
    if (!ye.length && o && q.startedAt) {
      const X = Vv(
        await o.list({ source_conversation_id: se.conversation_id, created_after: Xv(q.startedAt) }).catch(() => []),
        I.current
      );
      for (const ie of X) I.current.add(ie.id);
      ye = X.map((ie) => ie.id);
      const ee = q.answerId;
      X.length && ee && P((ie) => new Map(ie).set(ee, X));
    }
    const F = Kv({ ...q, memoryIds: ye }, N.current.documentId, Zv(), T(q.editedFrom));
    let B;
    try {
      B = await r.append(se.conversation_id, F);
    } catch (X) {
      if (se.kind !== "side" || !/ask_conversation_not_open/.test(Wi(X))) throw X;
      await r.reopen(se.conversation_id), B = await r.append(se.conversation_id, F);
    }
    const [V, ce] = B.messages;
    q.questionId && V && R.current.set(q.questionId, V.message_id), q.answerId && ce && R.current.set(q.answerId, ce.message_id), l((X) => {
      var ee;
      return ((ee = X.conversation) == null ? void 0 : ee.conversation_id) === se.conversation_id ? { ...X, conversation: B.conversation, records: [...X.records, ...B.messages] } : X;
    }), n == null || n(B.messages, q), B.compaction_due && se.kind === "main" && r.compact(se.conversation_id).then(() => v((X) => X + 1), () => {
    });
  }, [r, o, n]), re = $(async (q) => {
    const ne = x.current.conversation, se = T(q);
    if (!r || !ne || !se) return null;
    try {
      await r.supersede(ne.conversation_id, se);
    } catch (B) {
      if (!/ask_message_superseded/.test(Wi(B))) throw B;
    }
    const ye = x.current.records.find((B) => B.message_id === se), F = x.current.records.findIndex((B) => B.message_id === se);
    return l((B) => ({ ...B, records: B.records.map((V, ce) => ce >= F && F >= 0 && !V.superseded_at ? { ...V, superseded_at: "now" } : V) })), (ye == null ? void 0 : ye.selection) ?? null;
  }, [r]), de = $((q) => {
    Y(q).catch((ne) => f(`这一轮没存上：${ne instanceof Error ? ne.message : String(ne)}`));
  }, [Y]), ge = $(async (q) => {
    var ye;
    const ne = x.current, se = ne.main;
    if (!(!r || !se || ((ye = ne.conversation) == null ? void 0 : ye.kind) !== "main")) {
      f("");
      try {
        const F = Yv(ne.records, q), B = await r.fork({
          parent_id: se.conversation_id,
          ...F ? { forked_from_message_id: F } : {},
          title: Gv(q.text),
          ...N.current.documentId ? { document_id: N.current.documentId } : {}
        });
        await O(B, se);
      } catch (F) {
        f(`开不了副对话：${F instanceof Error ? F.message : String(F)}`);
      }
    }
  }, [r, O]), pe = $(async (q) => {
    const ne = x.current.main;
    if (r)
      try {
        await O(await r.get(q), ne);
      } catch (se) {
        f(`打不开副对话：${se instanceof Error ? se.message : String(se)}`);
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
  }, [r, fe]), oe = $(async () => r != null && r.archived ? r.archived(N.current.documentId) : [], [r]), ue = $(async (q) => {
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
    loading: c,
    error: d,
    pending: g,
    compacted: b,
    setPending: S,
    extras: w,
    addExtra: E,
    closingSide: p,
    notices: M,
    persistent: !!r,
    openMain: z,
    ask: H,
    close: $(() => a(!1), []),
    loadEarlier: K,
    locate: J,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: T,
    onTurn: de,
    rewrite: re,
    fork: ge,
    openSide: pe,
    backToMain: fe,
    closeSide: _e,
    archiveMain: ke,
    listArchived: oe,
    viewArchived: ue,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function qi(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Hv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text, stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function e0({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = _([]), a = A(0), i = A(r);
  i.current = r;
  const l = () => (a.current += 1, a.current);
  C(() => {
    var p, k;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && s((m) => [...m, ...g]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (g) => f(g.map((m) => ({ key: l(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (k = e.conversations) == null || k.bookMessages(t).then(
      (g) => f(g.map((m) => qi(m, l(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = $((d, f = null) => {
    const p = d.filter((k) => !k.document_id || k.document_id === t).map((k) => qi(k, l(), i.current)).filter((k) => !!k).map((k) => f ? { ...k, anchor: { ...k.anchor, point: f } } : k);
    p.length && s((k) => [...k.filter((g) => !p.some((m) => m.messageId === g.messageId)), ...p]);
  }, [t]), u = $((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
function Wu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : qu(e.getRangeAt(0));
}
function qu(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], l = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let c = l.nextNode(); c; c = l.nextNode()) e.intersectsNode(c) && i.push(c);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const l = (a = i.parentElement) == null ? void 0 : a.closest(us);
    if (!l) continue;
    const c = l.closest(`.${dt}`) ?? l;
    let u = o.get(c);
    u || (u = c.getBoundingClientRect(), o.set(c, u));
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
    const l = i.getBoundingClientRect();
    l.width > 0.5 && r.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return wv(r);
}
const yr = (e) => Math.min(1, Math.max(0, e));
function Ku(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = yr((r.left - a.left) / a.width), l = yr((r.top - a.top) / a.height), c = { x: i, y: l, w: yr((r.right - a.left) / a.width) - i, h: yr((r.bottom - a.top) / a.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Ut(e) {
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
function ir(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Wu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${De}][${Oe}]`)) {
    const s = Ut(o);
    s && r.push(s);
  }
  return Ku(n, r);
}
function t0(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function n0(e, t, n) {
  var o;
  const r = Uu(e);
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
function r0({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(tr, { ...Ae, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function o0({ saved: e, onShow: t, onDone: n }) {
  return C(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(tr, { ...Ae, "aria-hidden": !0 }),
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
const s0 = pn(() => import("./ReaderAskPanel-D8rXrMnw.js"));
function a0({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: s,
  metadata: a,
  bookmarks: i,
  hoveredItemId: l,
  resetKey: c,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: p,
  pdfDocuments: k,
  loadTranslatedPdf: g,
  currentPage: m,
  visibleMode: b,
  activePanel: v = null,
  panelHost: w = null,
  marginView: y,
  margin: S,
  bridge: E
}) {
  var we, ve;
  const M = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), P = $((j, te, Z) => {
    const me = j ? s.find((ft) => ft.itemId === j) : null, Me = me ? nt(me, a, te) : null, rt = Me && Me.box.page === Z ? tt(Me, 1, 1) : null;
    return rt ? { x: rt.left, y: rt.top } : null;
  }, [s, a]), I = e0({ port: e, documentId: n, resetKey: c, pointOf: P }), R = A(null), T = Qv({ port: e, book: M, onAppended: (j, te) => {
    var Me;
    const [Z, me] = j;
    Z && me && Nw(n, Z.message_id, me.text), I.addRecords(j, (Me = R.current) == null ? void 0 : Me.call(R, j, te));
  } }), x = Rw({ ask: T, view: y, open: S.open, setOpen: S.setOpen, resetKey: c, activePanel: v });
  R.current = x.onStored;
  const N = fv({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: k.source, visibleMode: b }), [D, O] = _(null), [z, H] = _(null), U = $(
    (j, te, Z, me) => Pv({
      pageElement: (j == null ? void 0 : j.closest(`[${De}]`)) ?? null,
      clientX: te,
      clientY: Z,
      itemId: l(),
      selection: me,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [l, s, i, a]
  ), K = $(() => {
    var te;
    const j = Di(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : U(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [U]), J = $((j) => {
    var Me;
    if (j.selection) return ((Me = ir().find(({ page: rt, pane: ft }) => rt === j.page && ft === j.pane)) == null ? void 0 : Me.rects) ?? [];
    const te = j.itemId ? s.find((rt) => rt.itemId === j.itemId) : null, Z = te ? nt(te, a, j.pane) : null, me = Z && Z.box.page === j.page ? tt(Z, 1, 1) : null;
    return me ? [{ x: me.left, y: me.top, w: me.width, h: me.height }] : [];
  }, [s, a]), [Y, re] = _(null), [de, ge] = _(null), pe = A({ visible: x.docked, pending: T.pending, legacy: z });
  pe.current = { visible: x.docked, pending: T.pending, legacy: z };
  const fe = A(0), _e = $((j, te) => {
    var rt, ft;
    const Z = ++fe.current, me = te ?? J(j), Me = z ? null : x.start(j, me);
    if (Me) {
      (ft = (rt = globalThis.getSelection) == null ? void 0 : rt.call(globalThis)) == null || ft.removeAllRanges(), Ui(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then(Me);
      return;
    }
    Ui(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((ho) => {
      Z === fe.current && oe(ho);
    });
  }, [e, r, s, a, T.ask, x.start, z, J]), oe = (j) => {
    const { visible: te, pending: Z, legacy: me } = pe.current;
    if (te && !me && Z && !xu(Z, j)) {
      re(j);
      return;
    }
    re(null), H(null), T.setPending(j), x.openDock();
  };
  C(() => {
    (!T.pending || !x.docked) && re(null);
  }, [T.pending, x.docked]);
  const ue = W(() => Y ? {
    label: gw(Y),
    replace: () => {
      re(null), T.setPending(Y);
    },
    ...T.extras.length < ju ? {
      add: () => {
        re(null), T.addExtra(Y);
      }
    } : {},
    dismiss: () => re(null)
  } : null, [Y, T.extras.length, T.setPending, T.addExtra]);
  C(() => {
    if (!e) return;
    const j = (te) => {
      var Me;
      if (te.key !== "?" || te.metaKey || te.ctrlKey || te.altKey || te.defaultPrevented) return;
      const Z = te.target;
      if ((Me = Z == null ? void 0 : Z.closest) != null && Me.call(Z, "input, textarea, select, [contenteditable='true']")) return;
      const me = K();
      me && (te.preventDefault(), te.stopImmediatePropagation(), _e(me));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, K, _e]);
  const { attachTools: ke, attachRequest: q, cropping: ne, startCrop: se, toggleCrop: ye, cropOverlay: F } = Fv({
    pdfDocuments: k,
    loadTranslatedPdf: g,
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
    await V(j.messageId);
  }, [e, n]), V = async (j) => {
    H(null), await x.openDock();
    const te = j ? await T.locate(j) : null;
    te && ge((Z) => ({ id: te, serial: ((Z == null ? void 0 : Z.serial) || 0) + 1 }));
  }, ce = A(V);
  ce.current = V;
  const X = $((j) => {
    const te = j[j.length - 1];
    if (!te) return;
    const { anchor: Z } = te;
    x.start({ ...Z, point: j[0].anchor.point ?? P(Z.itemId, Z.pane, Z.page) }, Z.selection ? [] : J(Z), j) || (S.setOpen(null), ce.current(te.messageId));
  }, [x.start, P, J, S.setOpen]), ee = $((j) => {
    var te;
    return void ce.current((te = j.source) == null ? void 0 : te.messageId);
  }, []), ie = W(() => t.enabled ? r0({
    anchorOf: (j) => n0(j, P, b === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var me;
      const te = (me = T.view.conversation) == null ? void 0 : me.conversation_id, Z = j ? T.storedIdOf(j) : null;
      return te && Z ? { conversationId: te, messageId: Z } : null;
    },
    save: (j, te, Z) => {
      t.create(j, te, Z).then(
        (me) => O((Me) => ({ note: me, error: "", serial: ((Me == null ? void 0 : Me.serial) || 0) + 1 })),
        (me) => O((Me) => ({ note: null, error: me instanceof Error ? me.message : String(me), serial: ((Me == null ? void 0 : Me.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, P, b, T.view.conversation, T.storedIdOf]), he = $((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), O(null);
  }, [u, t.setOpen]), Se = $((j) => {
    var me;
    if (!e) return [];
    const te = Di(((me = globalThis.getSelection) == null ? void 0 : me.call(globalThis)) ?? null), Z = U(j.target, j.clientX, j.clientY, te.element ? te.text : "");
    return Z ? [{
      key: "ask",
      label: Z.selection ? "问这段" : "在这里提问",
      hint: Z.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Z.selection ? "提问" : void 0,
      onSelect: () => _e(Z)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: se
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Z.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(t0(Z, o))
    }] : []] : [];
  }, [e, U, _e, se, t.enabled, t.startDraft, o]), Pe = z ? {
    anchor: z.anchor,
    messages: z.messages,
    onClose: () => H(null),
    onDelete: e != null && e.threads && z.mark.threadId ? () => {
      e.threads.remove(n, z.mark.threadId).catch(() => {
      }), I.removeMark(z.mark.key), H(null);
    } : void 0
  } : null, Ce = W(() => f ? (j, te) => {
    f(j, te ?? void 0), requestAnimationFrame(() => p(j, "translated"));
  } : null, [f, p]), G = $((j) => tu(s, j), [s]), [le, be] = _(0), Ie = $(({ mode: j, width: te }) => {
    be(j === "dock" ? Math.round(te) : 0);
  }, []), Ee = !T.persistent || !!T.view.conversation || !!T.error, Be = x.docked && T.visible && Ee || !!z, [$e, Ke] = _(0);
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
  const je = x.docked ? T.pending : ((ve = x.live) == null ? void 0 : ve.anchor) ?? null, lt = W(() => {
    var te, Z;
    const j = je && ((Z = (te = E.current).quiz) == null ? void 0 : Z.call(te, je));
    return j ? [{ key: "quiz", label: "考考我", title: "就这一段出几道题", run: () => {
      x.docked ? T.setPending(null) : x.collapse(), j();
    } }] : [];
  }, [je, x.docked, x.collapse, T.setPending, E]), Xe = e && (T.visible && Ee || z) ? /* @__PURE__ */ h(Qn, { fallback: null, children: /* @__PURE__ */ h(
    s0,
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
      dockHost: w,
      place: x,
      starters: lt,
      onEditBlock: Ce,
      canEditBlock: G,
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
    /* @__PURE__ */ h(o0, { saved: D, onShow: he, onDone: ot })
  ] }) : null, { closeDock: Rt, openDock: xe } = x, ae = $(() => {
    if (Be) {
      H(null), Rt();
      return;
    }
    xe();
  }, [Be, Rt, xe]);
  return { marks: I.marks, pointOf: P, onMark: B, onFollow: X, place: x, menuItems: Se, panel: Xe, overlay: et, cropping: ne, toggleCrop: ye, toggle: ae, showing: Be, reserveRight: Be ? le : 0, enabled: !!e, backToConversation: ee, citationFlash: N.flash, openCitation: N.openRef };
}
const i0 = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function l0() {
  const e = qe(), t = W(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Yt(), { shellEl: s, notesPin: a, visibleMode: i } = e, l = W(() => ({ shellEl: s, comparing: i === "compare", pinned: !!(a != null && a.on), fits: !!(a != null && a.fits) }), [s, i, a == null ? void 0 : a.on, a == null ? void 0 : a.fits]), c = a0({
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
    marginView: l,
    margin: o,
    bridge: r
  }), { marks: u, pointOf: d, onMark: f, onFollow: p, place: k, menuItems: g, panel: m, overlay: b, cropping: v, toggleCrop: w, enabled: y, toggle: S, showing: E, reserveRight: M, backToConversation: P, citationFlash: I, openCitation: R } = c;
  C(() => {
    if (y)
      return Object.assign(r.current, { backToConversation: P, openCitation: R }), () => {
        Object.assign(r.current, { backToConversation: void 0, openCitation: void 0 });
      };
  }, [r, y, P, R]);
  const { documentId: T } = e, { live: x } = k, N = W(() => {
    if (!t) return [];
    const z = x ? u.filter(({ messageId: H }) => !H || !x.stored.includes(H)) : u;
    return [
      ..._w({ place: k, setOpen: o.setOpen, port: t, documentId: T, onCite: R }),
      ...Aw({ marks: z, pointOf: d, port: t, documentId: T, open: o.open, setOpen: o.setOpen, onMark: f, onFollow: p, onCite: R })
    ];
  }, [u, x, k.progress, k.opened, k.docked, d, t, T, o, f, p, R]), D = k.opened ? x : null, O = W(() => y ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Cs,
      pressed: E,
      onClick: S
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Zf,
      place: "bottom",
      pressed: v,
      onClick: w
    }],
    menuItems: g,
    margin: N,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: I || D ? ({ page: z, width: H, height: U, pane: K }) => /* @__PURE__ */ L(Re, { children: [
      D ? /* @__PURE__ */ h($w, { live: D, page: z, pane: K, width: H, height: U }) : null,
      /* @__PURE__ */ h(dv, { flash: I, page: z, pane: K, width: H, height: U })
    ] }) : void 0,
    shortcuts: i0,
    reserveRight: M,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: v
  } : {}, [y, g, N, S, E, M, v, w, I, D]);
  return it(O), /* @__PURE__ */ L(Re, { children: [
    m,
    b
  ] });
}
const c0 = { id: "ask", title: "提问", Component: l0 };
function u0({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, l] = _(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), c = A({ entry: e, flush: s });
  c.current = { entry: e, flush: s };
  const u = A(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return C(() => () => {
    c.current.flush(c.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      nr,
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
          l(f.target.value), o.set(e.key, { text: f.target.value, base: ((p = o.get(e.key)) == null ? void 0 : p.base) ?? e.body });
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
function d0({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var p;
  const { saver: s, setEditing: a, setImportant: i, remove: l, bridge: c, canWrite: u } = r, d = (p = e.note) != null && p.source && c.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Re, { children: [
    f,
    /* @__PURE__ */ h(u0, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Re, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (k) => {
          var g, m;
          !u || k.target.closest("a, sup.reader-note-cite") || ((m = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null ? void 0 : m.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(ra, { body: e.body, onCite: (k) => {
          var g, m;
          return (m = (g = c.current).openCitation) == null ? void 0 : m.call(g, k);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void l(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var k, g;
        return (g = (k = c.current).backToConversation) == null ? void 0 : g.call(k, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function f0({ notes: e }) {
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
      nr,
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
function h0() {
  const { activePanel: e } = qe(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: l, canWrite: c } = Yt(), { open: u, draft: d, setOpen: f, close: p } = n, k = e === Kn;
  return W(() => {
    var w;
    if (!c) return [];
    const g = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: l, canWrite: c }, m = (y) => {
      var S, E;
      return (E = (S = l.current).backToConversation) == null ? void 0 : E.call(S, y);
    }, b = (y) => {
      var S, E;
      return (E = (S = l.current).openCitation) == null ? void 0 : E.call(S, y);
    }, v = t.flatMap((y) => {
      var H;
      const { key: S, note: E, page: M, pane: P, y: I } = y, R = !k && r === S, T = !k && !!s.failures[S], x = R || T;
      if (!E && !x) return [];
      const N = x || !!(E && (u == null ? void 0 : u.id) === E.id), D = () => {
        o((U) => U === S ? null : U), p();
      }, O = E ? na(E.body, 80) : "正在写", z = (H = y.highlight) == null ? void 0 : H.rects.at(-1);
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
          const K = /* @__PURE__ */ h(
            d0,
            {
              entry: y,
              writing: x,
              focused: R,
              state: g,
              onDone: () => o((J) => J === S ? null : J)
            }
          );
          return U ? E && !x ? /* @__PURE__ */ h(is, { note: E, anchor: E.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: y.important, toggle: () => void a(y, !y.important) }, onBack: l.current.backToConversation ? m : void 0, onCite: b }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: K }) : K;
        }
      }];
    });
    return d && v.push({
      key: `note:${$t}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((w = d.point) == null ? void 0 : w.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === $t,
      toggle: (y) => {
        y || p();
      },
      body: (y) => y ? /* @__PURE__ */ h(is, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(f0, { notes: n })
    }), v;
  }, [t, n, u, d, f, p, r, o, s, a, i, l, c, k]);
}
function m0({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Q, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function la(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const p0 = pn(() => import("./AnnotationsPanel-zPrwff8g.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Xu = { id: Kn, label: "批注", short: "批注", Icon: tr, needsJob: !1, width: 340 };
function g0() {
  const e = qe(), t = e.activePanel === Xu.id;
  if (!la(t)) return null;
  const r = /* @__PURE__ */ h(Qn, { fallback: null, children: /* @__PURE__ */ h(p0, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function y0() {
  const { activePanel: e, versionId: t } = qe(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: l } = Yt(), c = h0(), u = W(() => s ? {
    margin: c,
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, p;
          return (p = (f = l.current).backToConversation) == null ? void 0 : p.call(f, d);
        },
        onCite: (d) => {
          var f, p;
          return (p = (f = l.current).openCitation) == null ? void 0 : p.call(f, d);
        }
      }
    }
  } : {}, [s, c, a, t, i, l]);
  return it(u), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(g0, {}),
    /* @__PURE__ */ h(m0, { removed: n, onUndo: r }),
    o && e !== Kn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const b0 = {
  id: "annotations",
  title: "批注",
  Component: y0,
  panels: [Xu]
};
function Lt() {
  try {
    return Ze().translationVersions ?? null;
  } catch {
    return null;
  }
}
function w0(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function v0(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Vu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function k0({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, s] = _(null), [a, i] = _(null), [l, c] = _(!1);
  C(() => {
    r([]), i(null), c(!1);
    const d = Lt();
    if (!d || !e) return;
    let f = !1;
    return d.list(e).then((p) => {
      f || (r(p.versions), s(p.currentVersionId), i(p.study ?? null), c(!0));
    }).catch(() => {
    }), () => {
      f = !0;
    };
  }, [e, t]);
  const u = a != null && a.jobIds.includes(t) ? a.versionId : v0(n, t, o);
  return W(() => ({ versions: n, readingVersionId: u, currentVersionId: o, study: a, loaded: l }), [n, u, o, a, l]);
}
function S0({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = _(null), [a, i] = _(""), [l, c] = _(""), u = A(0);
  C(() => {
    u.current += 1, s(null), i(""), c("");
  }, [e, t]);
  const d = $((k) => {
    const g = Lt(), m = n.find((v) => v.versionId === k);
    if (!g || !m || !e) return;
    const b = ++u.current;
    i(k), c(""), (async () => {
      const v = Ze(), w = await g.resolveJob(e, k);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const y = await v.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), S = v.resolveReaderTranslatedPdfUrl(y.jobPayload, y.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: k, name: m.name, jobId: w, url: S, regions: w0(ac(y.regionsPayload)) };
    })().then((v) => {
      b === u.current && s(v);
    }).catch((v) => {
      b === u.current && c((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = $(() => {
    u.current += 1, s(null), i(""), c("");
  }, []), p = $(async () => {
    var m, b;
    const k = Lt();
    if (!k || !o || !e) return;
    try {
      await k.select(e, o.versionId);
    } catch (v) {
      c((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (m = globalThis.location) == null ? void 0 : m.href;
    g && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Vu(g, o.jobId))), s(null);
  }, [o, e]);
  return W(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: l,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, a, l, d, f, p]);
}
function T0(e) {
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
function E0(e) {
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
function M0() {
  var i;
  const e = qe(), t = S0({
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
    const l = T0(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: E0(t) };
  }, [t]);
  return it(a), null;
}
const x0 = { id: "compare", title: "对比版本", Component: M0 };
function zt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = kv(n);
  if (!r) return null;
  const o = zu(e);
  if (!o) return null;
  const s = r.closest(`[${De}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(De)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Oe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function R0(e) {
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
  const r = await R0(e);
  return r && no({ text: e, page: t, pane: n }), r;
}
const Yu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function P0() {
  const e = zt();
  return e ? [{ key: "copy", label: "复制", hint: Yu ? "⌘C" : "Ctrl+C", onSelect: () => {
    ca(e);
  } }] : [];
}
const hs = "data-page-surface", ms = /* @__PURE__ */ new WeakMap();
function I0(e, t) {
  return ms.set(e, t), e.setAttribute(hs, ""), () => {
    ms.delete(e), e.removeAttribute(hs);
  };
}
function jt(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${hs}]`);
  return t ? ms.get(t) ?? null : null;
}
function Xn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = jt(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Pn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Po(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function N0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const A0 = 4e3, Ki = 146;
function Gu(e, t) {
  const n = zt();
  if (!n) return null;
  const r = ir().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, A0), s = r.map((i) => N0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var c, u;
    const l = r.map(async (d, f) => {
      const p = d.pane;
      if (s[f]) return s[f];
      const k = d.rects[0], g = ao(e.regions, e.metadata, p, d.page, { x: k.x + Math.min(k.w, 0.01), y: k.y + k.h / 2 });
      return t.add({
        page: d.page,
        pane: p,
        versionId: p === "translated" ? e.versionId : null,
        itemId: (g == null ? void 0 : g.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || u.removeAllRanges(), l;
  }, sames: s, done: s.every(Boolean) };
}
function _0(e, t, n = null) {
  const r = Gu(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((c) => c == null ? void 0 : c.important);
  let l = [];
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: eh,
    onSelect: () => {
      o || (l = s());
    },
    // 浮条上先高亮，原地再问一声要不要标成重点；划过的那段浮条上直接是「重点」。
    then: {
      label: "重点",
      icon: jn,
      onSelect: () => {
        for (const c of l) c.then((u) => {
          if (u && !u.important) return t.setImportant(u.id, !0);
        });
      }
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: o ? i ? "取消重点" : "重点" : void 0,
    icon: i ? er : jn,
    onSelect: () => {
      for (const c of s(!0)) c.then((u) => {
        if (u && u.important === i) return t.setImportant(u.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: tr,
    onSelect: () => void s()[0].then((c) => {
      c && n(c);
    })
  }] : []];
}
function $0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var c;
  const s = A(null), a = A(0), l = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (c = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : c.id : void 0;
  return C(() => {
    if (!l) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, k;
      o.current = u, a.current = u, (k = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || k.call(p, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [l, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ h("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === l ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === l ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function L0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = _(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (l) => l.preventDefault(),
      children: [
        n ? /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(tr, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(er, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(jn, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ca(e.highlight).then((l) => {
            i(l), l && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Os, { ...Ae, "aria-hidden": !0 }),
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
function C0() {
  const e = qe(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: l, remove: c } = Yt(), [u, d] = _(null), f = A(0), p = A(!1);
  p.current = !!u;
  const { shellEl: k, versionId: g } = e;
  C(() => {
    if (!k || !r) return;
    const R = k.closest(".reader-stage") ?? k, T = (D) => {
      var J, Y, re, de;
      if (D.button !== 0 || ((Y = (J = globalThis.getSelection) == null ? void 0 : J.call(globalThis)) == null ? void 0 : Y.isCollapsed) === !1) return;
      const O = Xn(D), z = (de = (re = O.target) == null ? void 0 : re.closest) == null ? void 0 : de.call(re, `[${De}][${Oe}]`), H = z ? Ut(z) : null;
      if (!H) {
        jt(O.target) && d(null);
        return;
      }
      const U = Pn(t.highlights, H.page, H.pane, g), K = Po(U, (O.clientX - H.left) / H.width, (O.clientY - H.top) / H.height);
      d(K ? { highlight: K, left: Math.max(Ki, Math.min(D.clientX, globalThis.innerWidth - Ki)), top: Math.max(8, D.clientY - 42) } : null), K && a(`highlight:${K.id}`, "page");
    }, x = () => d(null), N = (D) => {
      D.key !== "Escape" || !p.current || (D.stopPropagation(), x());
    };
    return R.addEventListener("click", T), R.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", N), () => {
      R.removeEventListener("click", T), R.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", N);
    };
  }, [k, r, t.highlights, g, a]);
  const { highlights: m, add: b, setImportant: v, remove: w } = t, { regions: y, metadata: S } = e, E = $((R) => {
    var H, U;
    const T = _0({ regions: y, metadata: S, versionId: g }, { highlights: m, add: b, setImportant: v }, o ? i : null);
    if (T.length) return T;
    const x = Xn(R), N = (U = (H = x.target) == null ? void 0 : H.closest) == null ? void 0 : U.call(H, `[${De}][${Oe}]`), D = N ? Ut(N) : null, O = D ? Po(Pn(m, D.page, D.pane, g), (x.clientX - D.left) / D.width, (x.clientY - D.top) / D.height) : null, z = O ? n.find(({ highlight: K }) => (K == null ? void 0 : K.id) === O.id) : null;
    return z ? [{
      key: "important",
      label: z.important ? "取消重点" : "标为重点",
      icon: z.important ? er : jn,
      onSelect: () => void l(z, !z.important)
    }] : [];
  }, [y, S, g, m, b, v, o, i, n, l]), M = W(() => ({
    mark: async () => {
      const R = Gu({ regions: y, metadata: S, versionId: g }, { highlights: m, add: b });
      return R ? (await Promise.all(R.mark())).filter((x, N) => !!x && !R.sames[N]) : [];
    },
    at: (R, T, x, N) => Po(Pn(m, R, T, g), x, N),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: T, note: x }) => (T == null ? void 0 : T.id) === R && x),
    remove: ({ id: R }) => w(R),
    restore: ({ id: R, createdAt: T, ...x }) => b(x)
  }), [y, S, g, m, b, w, n]), P = W(() => r ? {
    menuItems: E,
    pageLayer: ({ page: R, pane: T, width: x, height: N, active: D }) => D && T !== "compare" ? /* @__PURE__ */ h($0, { highlights: Pn(m, R, T, g), width: x, height: N, focus: s, shown: f }) : null,
    book: {
      marker: M,
      paint: (R, T) => Pn(m, R, T, g).map(({ id: x, rects: N }) => ({
        kind: "highlight",
        id: x,
        rects: N,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, E, m, g, s, M]);
  it(P);
  const I = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ L(Re, { children: [
    u ? /* @__PURE__ */ h(
      L0,
      {
        picked: u,
        important: (I == null ? void 0 : I.important) ?? !1,
        onImportant: () => {
          d(null), I && l(I, !I.important);
        },
        onClose: () => d(null),
        onAnnotate: o ? () => {
          d(null), i(u.highlight);
        } : null,
        onRemove: () => {
          d(null), I && c(I).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const O0 = { id: "highlights", title: "高亮", Component: C0 }, D0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', br = 1.5;
function B0(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function F0(e) {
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
function z0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: l } = W(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, k) => (p.readingOrder ?? 0) - (k.readingOrder ?? 0));
    for (const p of d) {
      const k = B0(p, s);
      if (!k) continue;
      const g = nt(p, o, "source");
      if (!g || g.box.page !== e) continue;
      const m = tt(g, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: k.content,
          status: "html",
          kind: k.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && k.kind !== "display_formula" ? { font_family: D0 } : void 0,
          rect: {
            left: m.left - br,
            top: m.top - br,
            width: m.width + br * 2,
            height: m.height + br * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Zs, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const H0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Xi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function U0() {
  var E;
  const e = qe(), [t, n] = _(null), [r, o] = _(0), [s, a] = _(!1), i = W(() => F0(e.regions), [e.regions]), l = gm(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((E = c == null ? void 0 : c.source.background) == null ? void 0 : E.url) || "", [k, g] = _(null);
  C(() => {
    if (g(null), !p) return;
    const M = new AbortController();
    return Ic(p, M.signal).then((P) => {
      !M.signal.aborted && P && g(P);
    }).catch((P) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", P);
    }), () => M.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: v, setWorkspace: w, translatedPane: y } = e, S = W(() => {
    const M = (P) => {
      n(P), o(Date.now()), P && v === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: th,
        pressed: !!t,
        popup: (P) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          H0.filter((I) => I.value !== "translated" || m).map((I) => /* @__PURE__ */ h(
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
              Xi[d.reason] || Xi.not_kept,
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
          y.canHtml ? /* @__PURE__ */ L(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": y.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  y.setUsePdf(!y.usePdf), P();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ L(Re, { children: [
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
      pageLayer: t ? ({ page: P, width: I, height: R, pane: T, active: x }) => !x || T !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        ea,
        {
          source: c.source,
          page: P,
          width: I,
          height: R,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: k
        }
      ) : /* @__PURE__ */ h(
        z0,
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
  }, [t, r, i, b, m, v, w, c, s, d, f, u, k, y]);
  return it(S), null;
}
const j0 = { id: "html-page", title: "HTML 页", Component: U0 };
function Ju(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function ps(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Ju(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const io = ["danger", "accent", "ok"], Zu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function lo(e) {
  return e != null && e.tool ? e.tool === "pen" ? io.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Qu(e, t) {
  !t || t === lo(e) ? e.setTool(null) : io.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const ed = (e, t) => io.includes(e) ? ps(`var(--${e})`, t) : [0, 0, 0];
function W0({ tool: e, picture: t }) {
  const n = A(null);
  return C(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", ed(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function td({ ink: e, titles: t, onPick: n }) {
  const r = lo(e);
  return /* @__PURE__ */ h(Re, { children: Zu.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    Q,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Qu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(W0, { tool: o, picture: s })
    },
    o
  )) });
}
function q0(e) {
  const t = lo(e), [n, r] = _(null);
  return C(() => {
    var a;
    const o = (a = Zu.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, ed(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function K0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function X0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(td, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Q, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(mc, { ...Te, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Yr, { ...Te, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(xt, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Vi({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(X0, { ink: e, page: t, onPick: n }) });
}
function V0(e) {
  const t = A(e);
  t.current = e, C(() => {
    const n = (r) => {
      if (K0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Y0 = "danger", gs = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function nd(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Yi = 0.015, ys = "retainpdf.reader.ink.v1:";
function Gi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ys + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function G0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ys + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ys + e);
    } catch {
    }
}
function rd(e, t, n, r, o, s) {
  const a = Yi * Yi;
  return e.filter((i) => ua(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * s) ** 2 <= a)).map((i) => i.id);
}
function ua(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function od(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function J0(e) {
  const [t, n] = _(null), [r, o] = _(Y0), [s, a] = _(() => Gi(e)), i = A(s), l = A([]);
  C(() => {
    const m = Gi(e);
    i.current = m, a(m), l.current = [];
  }, [e]);
  const c = $((m) => {
    i.current = m, a(m), G0(e, m);
  }, [e]), u = $((m) => {
    const b = i.current, v = m(b);
    v !== b && (l.current = [...l.current.slice(-49), b], c(v));
  }, [c]), d = $((m) => {
    if (m.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...m, id: b }]), b;
  }, [u]), f = $((m) => {
    u((b) => [...b, ...m.filter((v) => !b.some(({ id: w }) => w === v.id))]);
  }, [u]), p = $((m) => {
    m.length && u((b) => b.filter((v) => !m.includes(v.id)));
  }, [u]), k = $((m) => {
    u((b) => b.some((v) => v.page === m) ? b.filter((v) => v.page !== m) : b);
  }, [u]), g = $(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return W(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: g, clearPage: k }),
    [t, r, s, d, f, p, g, k]
  );
}
const Z0 = "reader-ink-layer";
function Q0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ji({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Q0(e.points, t, n),
      style: { stroke: nd(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function ek({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = _(null), l = A(!1), c = o.strokes.filter((b) => ua(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !c.length) return null;
  const f = (b) => {
    const v = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (b.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, p = (b, v) => o.erase(rd(o.strokes, e, t, b, v, r / Math.max(1, n))), k = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), l.current = !0;
    const [v, w] = f(b);
    o.tool === "eraser" ? p(v, w) : i([[v, w]]);
  }, g = (b) => {
    if (!l.current || !o.tool) return;
    b.stopPropagation();
    const [v, w] = f(b);
    o.tool === "eraser" ? p(v, w) : i((y) => y ? od(y, v, w) : [[v, w]]);
  }, m = (b) => {
    l.current && (l.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: gs[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: Z0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: k,
      onPointerMove: g,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        c.map((b) => /* @__PURE__ */ h(Ji, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ji, { stroke: { tool: o.tool, color: d, width: gs[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const tk = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function nk(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: za,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(za, { ...Te }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: nd(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Vi, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Vi, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(ek, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => ua(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: tk
  };
}
function rk() {
  const e = qe(), t = J0(e.resetKey);
  V0(t);
  const n = q0(t), r = W(() => nk(t, n), [t, n]);
  return it(r), null;
}
const ok = { id: "ink", title: "画笔", Component: rk }, sk = pn(() => import("./ReaderMarkdownPanel-lcHqHkhF.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), sd = { id: "markdown", label: "Markdown", short: "MD", Icon: nh, needsJob: !0 };
function ak() {
  const e = qe(), t = e.activePanel === sd.id;
  if (!la(t)) return null;
  const r = /* @__PURE__ */ h(Qn, { fallback: null, children: /* @__PURE__ */ h(sk, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const ik = {
  id: "markdown",
  title: "Markdown",
  Component: ak,
  panels: [sd]
}, lk = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), ck = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), ad = (e) => `${e.subType || ""}`.toLowerCase();
function id(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return We(e) === "formula" && r ? `$$${ic(r)}$$` : r;
}
function Zi(e, t) {
  return e.flatMap((n) => {
    const r = ad(n);
    if (lk.has(r) || We(n) === "figure" && !n.source.text.trim()) return [];
    const o = id(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...ck.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function hI(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: ad(t) || (t.headingLevel ? "heading" : t.regionType), text: id(t, "source") }));
}
function ld(e, t, n) {
  const r = nt(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function uk(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const l = ld(r, t, a);
    return (l == null ? void 0 : l.page) === s && i.some((c) => {
      const u = c.y + c.h / 2;
      return u > l.rect.y && u < l.rect.y + l.rect.h && c.x < l.rect.x + l.rect.w && c.x + c.w > l.rect.x;
    });
  }) ? [r.itemId] : []);
}
function da(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = ld(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function dk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = da(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, l = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? l.ids.push(o.id) : l.ids.splice(l.left, 0, o.id), l.left += s ? 0 : 1, r.set(i, l);
  }
  return [...r.values()];
}
function mI(e, t, n) {
  const r = e.length ? Js(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function fk({ body: e, inline: t = !1, className: n = "" }) {
  const r = A(null);
  return Tu(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const hk = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function mk({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Re, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(fk, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function pk({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const s = new Map(t.map((a) => [a.id, a]));
  return e.map((a) => {
    var u;
    const i = `quiz:${a.key}`, l = a.ids.flatMap((d) => s.get(d) ?? []), c = () => {
      r(null), o(a);
    };
    return {
      key: i,
      kind: "quiz",
      page: a.page,
      pane: a.pane,
      y: a.box.y,
      title: hk(((u = l[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(mk, { questions: l, left: a.left, onAgain: c }),
      away: c
    };
  });
}
function gk({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const wr = { questions: [], attempts: [] }, Io = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Zt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function yk(e, t, n) {
  const [r, o] = _(wr), [s, a] = _("loading"), [i, l] = _(""), c = A(wr), u = A(null), d = A(t);
  d.current = t;
  const f = $(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Zt(S, E)), a("ready"), l("");
      } catch (S) {
        if (d.current !== t) return;
        a("failed"), l(`以前的题没读出来：${Io(S)}`);
      }
    }
  }, [e, t]);
  C(() => {
    o(wr), l(""), f();
  }, [f]);
  const p = $(() => {
    if (!e || u.current) return;
    const S = c.current;
    !S.questions.length && !S.attempts.length || (c.current = wr, u.current = e.save(S).then(() => {
      u.current = null, !c.current.questions.length && !c.current.attempts.length && l(""), p();
    }, (E) => {
      u.current = null, c.current = Zt(S, c.current), l(`没存下来：${Io(E)}`);
    }));
  }, [e]), k = $((S) => {
    o((E) => Zt(E, S)), c.current = Zt(c.current, S), p();
  }, [p]), g = A(r);
  g.current = r;
  const m = $((S) => {
    const E = new Set(S), M = (R) => ({ questions: R.questions.filter(({ id: T }) => !E.has(T)), attempts: R.attempts.filter(({ questionId: T }) => !E.has(T)) }), P = { questions: g.current.questions.filter(({ id: R }) => E.has(R)), attempts: g.current.attempts.filter(({ questionId: R }) => E.has(R)) };
    if (!e || !P.questions.length) return;
    const I = t;
    c.current = M(c.current), o(M), (async () => {
      try {
        await u.current;
        for (const R of S) await e.remove(R);
      } catch (R) {
        if (d.current !== I) return;
        o((T) => Zt(T, P)), l(`没删成：${Io(R)}`);
        return;
      }
      d.current === I && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(P), d.current === I && o((R) => Zt(P, R));
      });
    })();
  }, [e, t, n]), b = $(() => {
    s === "failed" && f(), p();
  }, [s, f, p]), v = $((S) => k({ questions: [...S] }), [k]), w = $((S) => k({ attempts: [S] }), [k]), y = W(() => wh(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: s, records: y, problem: i, retry: b, add: v, record: w, remove: m }), [r, s, y, i, b, v, w, m]);
}
const Qi = 12, bk = (e, t, n) => Math.max(t, Math.min(e, n));
function pI({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = bk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + Qi;
  if (i + r <= e.right) return { left: i, top: a };
  const l = t.left - Qi - r;
  return l >= e.left ? { left: l, top: a } : s;
}
function wk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const vk = /[\p{L}\p{N}]/u;
function cd(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) vk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function kk(e) {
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
function Sk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => cd(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const vr = 12;
function No(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < vr * 2) return null;
  const o = e.indexOf(t.slice(0, vr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-vr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + vr] : null;
}
function Tk(e, t, n = () => !0) {
  const r = Sk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = kk(e), [a, ...i] = r;
  for (let l = 0, c = No(o, a, l); c; l = c[0] + 1, c = No(o, a, l)) {
    let u = c[1];
    for (const f of i) {
      const p = No(o, f, u);
      p && p[0] - u < 160 && (u = p[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[c[0]].node, s[c[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const el = 30, Ek = 120, ud = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function Mk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function dd(e, t) {
  var r;
  const n = ud(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Et(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Et(t.page, t.pane))) ?? null;
}
const tl = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = jt(e);
  return o ? o.project(r) : r;
};
function nl(e, t, n = []) {
  const r = t && dd(e, t), o = r && Ut(r), s = o && tl(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => tl(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function xk(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var l;
    return (l = i == null ? void 0 : i.textContent) == null ? void 0 : l.trim();
  }), r = n && Ut(e);
  if (!r) return null;
  const o = (i) => {
    var l;
    return ((l = Ku(qu(i), [r])[0]) == null ? void 0 : l.rects) ?? [];
  }, s = t.box, a = Tk(n, t.quote, (i) => {
    const l = o(i)[0];
    return !s || !!(l && l.y + l.h > s.y - 0.01 && l.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function Rk(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = _([]), o = A(0), s = $(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = $(async (i, l) => {
    o.current += 1;
    const c = o.current, u = i.sources.map((k) => da(k, t.current)), [d] = u;
    if (!d) return;
    nl(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (k) => {
      var w, y, S;
      const { shellEl: g } = t.current, m = ud(t.current), b = (w = nl(t.current, d, k)) == null ? void 0 : w.source;
      if (!g || !m || !b || m.querySelector(":scope > .reader-book")) return;
      const v = wk({ room: Mk(m), source: b, card: ((y = l()) == null ? void 0 : y.getBoundingClientRect()) ?? null });
      v && ((S = g.scrollTo) == null || S.call(g, { top: g.scrollTop + v, behavior: "smooth" }));
    }, p = u.map(() => null);
    for (let k = 0; k <= el; k += 1) {
      const g = k === el;
      if (u.forEach((m, b) => {
        if (p[b]) return;
        const v = dd(t.current, m), w = m.quote && v ? xk(v, m) : m.quote ? null : [];
        if (w === null && !g) return;
        const y = w != null && w.length ? w : m.box ? [m.box] : [], S = v != null && v.closest(".reader-book") ? v.getAttribute(Oe) : m.pane;
        p[b] = { page: m.page, pane: S, rects: y }, b === 0 && requestAnimationFrame(() => {
          o.current === c && f(y);
        });
      }), r(p.filter((m) => !!(m != null && m.rects.length))), p.every(Boolean) || (k === 0 && f([]), await new Promise((m) => setTimeout(m, Ek)), o.current !== c)) return;
    }
  }, []);
  return C(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const Pk = pn(() => import("./QuizCard-BJdqUkM6.js")), Ik = pn(() => import("./QuizReview-QeX3x3_1.js")), Nk = "(max-width: 899px)";
function Ak() {
  try {
    const e = Ze();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? vh() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function _k() {
  const e = qe(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: l, margin: c, bridge: u } = Yt(), d = W(Ak, []), f = yk(d.learning, t, i), p = Rk(e), [k, g] = _(null), m = A(0);
  C(() => g(null), [n]);
  const b = $((z) => {
    m.current += 1, g({ ...z, serial: m.current });
  }, []), v = $(() => g(null), []), w = $((z) => {
    const H = zt(), U = H ? ir() : [], K = z.target.closest(`[${De}]`), J = K && Ut(K), Y = (H == null ? void 0 : H.pane) ?? ((J == null ? void 0 : J.pane) === "translated" ? "translated" : "source");
    let re = H ? uk(r, o, U) : [];
    if (!re.length && J) {
      const de = ao(r, o, Y, J.page, { x: (z.clientX - J.left) / J.width, y: (z.clientY - J.top) / J.height });
      re = de ? [de.itemId] : [];
    }
    return Ha(Zi(r, Y), re, { pane: Y, selection: H == null ? void 0 : H.text });
  }, [r, o]), { questions: y, records: S, status: E } = f, M = !!d.learning, P = $((z) => {
    const H = new Set(z == null ? void 0 : z.focus), U = y.filter((Y) => Y.focus.some((re) => H.has(re))), K = [...U.filter(({ id: Y }) => {
      var re;
      return ((re = S.get(Y)) == null ? void 0 : re.last) !== "right";
    }), ...U.filter(({ id: Y }) => {
      var re;
      return ((re = S.get(Y)) == null ? void 0 : re.last) === "right";
    })].map(({ id: Y }) => Y);
    return {
      why: t ? r.length ? z ? E === "loading" ? "题库还没读好，等一下" : !K.length && !d.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存",
      run: () => {
        var re, de;
        if (!z) return;
        const Y = z.blocks.find((ge) => ge.ref === z.focus[0]);
        (de = (re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) == null || de.removeAllRanges(), b({ kind: "ask", ids: K, material: z, spot: Y ? da({ ref: Y.ref, page: Y.page, quote: "", pane: z.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    };
  }, [t, r, o, s, y, S, E, d, b]), I = $((z) => {
    if (!M || !z.target.closest(`[${De}]`)) return [];
    const { why: H, run: U } = P(r.length ? w(z) : null);
    return [{ key: "quiz", label: "考考我", icon: rh, disabled: H || void 0, onSelect: U }];
  }, [M, r, w, P]);
  C(() => {
    if (!M) return;
    const z = u.current;
    return z.quiz = ({ itemId: H, pane: U, selection: K }) => {
      const { why: J, run: Y } = P(H ? Ha(Zi(r, U), [H], { pane: U, selection: K || void 0 }) : null);
      return J ? null : Y;
    }, () => {
      z.quiz = void 0;
    };
  }, [M, r, P, u]);
  const R = W(() => dk(y, (z) => {
    const H = S.get(z);
    return H ? H.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [y, S, r, o, s]), T = $((z) => b({ kind: "review", ids: z.ids, material: null, spot: null }), [b]), x = W(() => pk({ dots: R, questions: y, open: c.open, setOpen: c.setOpen, onOpen: T }), [R, y, c, T]), { marks: N } = p, D = W(() => ({
    menuItems: I,
    margin: x,
    ...N.length ? {
      pageLayer: ({ page: z, pane: H, width: U, height: K, active: J }) => J ? /* @__PURE__ */ h(gk, { marks: N.filter((Y) => Y.page === z && Y.pane === H), width: U, height: K }) : null
    } : {},
    ...N.length ? {
      book: { paint: (z, H) => N.filter((U) => U.page === z && U.pane === H).map(({ rects: U }, K) => ({ kind: "highlight", id: `quiz-${K}`, rects: U })) }
    } : {}
  }), [I, N, x]);
  it(D);
  const O = $((z) => {
    var H;
    (H = globalThis.matchMedia) != null && H.call(globalThis, Nk).matches && a(), b({ kind: "review", ids: z, material: null, spot: null });
  }, [b, a]);
  return /* @__PURE__ */ L(Qn, { fallback: null, children: [
    k ? /* @__PURE__ */ h(Pk, { session: k, book: f, port: d.ask, source: p, onClose: v }, k.serial) : null,
    l.host && M && t ? yn(/* @__PURE__ */ h(Ik, { book: f, onStart: O, onTaken: l.setTaken }), l.host) : null
  ] });
}
const $k = { id: "quiz", title: "考考我", Component: _k }, Lk = "(max-width: 899px)", rl = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, Lk).matches);
};
function Ck() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = qe();
  return $((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Ao = "零一二三四五六七八九";
function Ok(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Ao.indexOf(n) : 1) * 10 + (o ? Ao.indexOf(o) : 0)) : n && !o ? String(Ao.indexOf(n)) : "";
}
const Dk = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Bk(e) {
  const t = e.trim();
  for (const n of Dk) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Ok(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function fd(e, t = []) {
  for (const n of e)
    t.push(n), fd(n.children, t);
  return t;
}
const Fk = 24, In = 28, ol = 15;
function hd(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const sl = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function al(e, t) {
  const n = sl(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = sl(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function zk(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!Bk(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Hk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: al(a, t),
      page: a.page,
      depth: 1,
      children: fd(a.children).map((i) => ({ id: i.id, title: al(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = zk(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, l = n[n.length - 1];
    o(a) > 1 && l ? l.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function co(e, t) {
  let n = null, r = null, o = !1;
  for (const s of e) {
    const a = (i, l) => {
      if (i.page === null || i.page > t) return;
      const c = !l && o && (r == null ? void 0 : r.id) === s.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && c) && (r = i, o = l, n = s.id);
    };
    a(s, !0);
    for (const i of s.children) a(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function Uk(e, t) {
  const n = hd(e) > Fk, r = Math.max(1, Math.ceil(e.length / In)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= In) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(In / 2)), o.length - In);
  return o.slice(a, a + In);
}
function jk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function Wk(e, t) {
  const n = co(e, t);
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
function qk(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function Kk({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = W(() => Wk(e, t), [e, t]), s = (i = o.find((l) => l.current)) == null ? void 0 : i.node.id, a = A(null);
  return C(() => {
    const l = a.current, c = l == null ? void 0 : l.querySelector('[aria-current="location"]');
    if (!l || !c) return;
    const u = c.offsetTop - l.offsetTop;
    (u < l.scrollTop || u + c.offsetHeight > l.scrollTop + l.clientHeight) && (l.scrollTop = u - l.clientHeight / 3);
  }, [s]), /* @__PURE__ */ L("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: l, section: c, open: u, current: d }) => /* @__PURE__ */ L(
      Q,
      {
        className: "reader-toc-line",
        "data-reader-peek": "",
        "data-section": c ? "true" : void 0,
        "data-open": u ? "true" : void 0,
        "aria-current": d ? "location" : void 0,
        disabled: !l.itemId && l.page === null,
        title: l.page === null ? "这条书签没有指到页" : void 0,
        onClick: () => n(l),
        children: [
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: qk(l.title) }),
          l.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: l.page }) : null
        ]
      },
      l.id
    )) })
  ] });
}
const Xk = [];
function md(e) {
  var n;
  const t = ((n = Qe()) == null ? void 0 : n.regions) ?? Xk;
  return W(() => Hk(e, Bg(t)), [e, t]);
}
function il({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var I;
  const a = ((I = bn()) == null ? void 0 : I.currentPage) ?? 1, i = md(e), l = W(() => co(i, a), [i, a]), c = W(() => Uk(i, l), [i, l]), u = hd(i), [d, f] = _(""), p = W(() => jk(i, d), [i, d]), [k, g] = _(() => /* @__PURE__ */ new Set()), m = A(null), b = A(!1), v = () => {
    l.chapterId && !k.has(l.chapterId) && g((R) => new Set(R).add(l.chapterId)), b.current = !0;
  };
  if (C(() => {
    r && !o && v();
  }, [r, o]), Le(() => {
    var R, T, x;
    b.current && (b.current = !1, (x = (T = (R = m.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : T.scrollIntoView) == null || x.call(T, { block: "center" }));
  }), !i.length) return null;
  const w = (R) => g((T) => {
    const x = new Set(T);
    return x.has(R) ? x.delete(R) : x.add(R), x;
  }), y = (R, T) => {
    g((x) => x.has(T) ? x : new Set(x).add(T)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
  }, S = !!d.trim(), E = (R, T) => /* @__PURE__ */ L(
    Q,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(R.depth, 3),
      "aria-current": R.id === l.nodeId ? "location" : void 0,
      disabled: !R.itemId && R.page === null,
      title: R.page === null ? "这条书签没有指到页" : `${R.title}（第 ${R.page} 页）`,
      onClick: () => y(R, T),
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
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(pc, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    u > ol ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(gc, { ...Ae, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        rr,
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
              onClick: () => w(R.id),
              children: T ? /* @__PURE__ */ h(Xo, { ...Cr, "aria-hidden": !0 }) : /* @__PURE__ */ h(oh, { ...Cr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(R, R.id)
        ] }),
        T ? R.children.map((x) => /* @__PURE__ */ h("div", { children: E(x, R.id) }, x.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(Kk, { chapters: i, page: a, onJump: (R) => y(R, R.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ L(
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
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: c.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= ol ? "true" : void 0, children: P })
      ]
    }
  );
}
const Vk = 0.06, Yk = 600, Gk = 34;
function Jk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + Gk : t > 0 && e + t * Vk < n;
}
function Zk(e, t, n = !1) {
  return pd(e, t, n).tight;
}
function pd(e, t, n = !1) {
  const [r, o] = _(!1), [s, a] = _(0), i = A(0);
  return Le(() => {
    const l = e.current, c = l == null ? void 0 : l.parentElement;
    if (!l || !c) return;
    const u = () => {
      const f = c.getBoundingClientRect();
      if (l.hasAttribute("data-tight") || (i.current = f.right - l.getBoundingClientRect().left), c.querySelector(":scope > .reader-book")) {
        o(f.width <= Yk), a(0);
        return;
      }
      const p = [...c.querySelectorAll(or())].slice(-3).map((g) => g.getBoundingClientRect()), k = Math.max(...p.map((g) => g.right));
      p.length && (o(Jk(f.right - k, p[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - k))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(c);
    for (const f of c.querySelectorAll(`.${Hs}, .${dt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
function Qk(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    annotation: s
  })), o = t.map(({ key: s, page: a, pane: i, y: l, title: c }) => ({ key: s, kind: "ask", page: a, pane: i, y: l, title: c, important: !1, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const bs = (e, t, n) => Math.min(n, Math.max(t, e));
function _n(e, t, n) {
  return n > 0 ? bs((e - 1 + bs(t, 0, 1)) / n, 0, 1) : 0;
}
const kt = 7, eS = 4, gd = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(_n(e, t, n) * r));
function tS(e, t, n) {
  const r = Math.floor(n / kt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const l = gd(i, t, r);
    o.set(l, (o.get(l) ?? 0) + 1), i.important && s.add(l);
  }
  const a = Math.max(eS, ...o.values());
  return [...o].sort(([i], [l]) => i - l).map(([i, l]) => ({ row: i, weight: l / a, important: s.has(i) }));
}
const Ar = 20;
function nS(e, t, n) {
  const r = Math.floor(n / kt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = gd(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * kt < Ar ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function rS(e, t, n) {
  const r = n > 0 ? kt / n : 0, o = (s) => bs(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const oS = 5, ll = { note: 0, ask: 1, highlight: 2 };
function sS(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || ll[s.entry.kind] - ll[a.entry.kind] || s.index - a.index).slice(0, oS).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function aS(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function iS(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(qw(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, important: i, annotation: l }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : l ? o.has(l) : r.every((c) => a.toLowerCase().includes(c)));
}
function lS(e, t) {
  const { nodeId: n } = co(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function cS(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, co(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((l) => l.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function uS(e) {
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
const dS = { note: "批注", highlight: "高亮", ask: "问过" };
function ws({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ L("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ L(Q, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${dS[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(er, { ...Jr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
const fS = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function hS({ text: e }) {
  const [t, n] = _(!1);
  return C(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(Q, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void uS(e).then(n), children: t ? /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Os, { ...Ae, "aria-hidden": !0 }) });
}
function mS({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: l, onOpenCopy: c, onClose: u }) {
  const d = A(null), f = a === "copied", p = W(() => cS(e, n), [e, n]), k = W(() => {
    const b = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: v }) => b.every((w) => v.toLowerCase().includes(w)));
  }, [t, o]), g = f ? k.length : e.length, m = !o.trim() && a === "all";
  return Le(() => {
    const b = d.current;
    if (!b) return;
    const v = m ? [...b.querySelectorAll("[data-page]")].find((w) => Number(w.dataset.page) >= r) : null;
    b.scrollTop = v ? v.offsetTop - b.offsetTop - 28 : 0;
  }, [m, a, r]), /* @__PURE__ */ L("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        rr,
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
        g,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: fS.map(({ value: b, label: v }) => /* @__PURE__ */ h(Q, { className: "reader-ruler-filter", "aria-pressed": a === b, onClick: () => i(b), children: v }, b)) }),
    /* @__PURE__ */ L("div", { className: "reader-ruler-list", ref: d, children: [
      f ? k.map((b) => /* @__PURE__ */ h(ws, { title: b.text.replace(/\s+/g, " "), page: b.page, onOpen: () => c(b), children: /* @__PURE__ */ h(hS, { text: b.text }) }, `${b.page}:${b.text}`)) : p.map((b) => /* @__PURE__ */ L("section", { children: [
        b.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: b.title }) : null,
        b.entries.map((v) => /* @__PURE__ */ h(ws, { kind: v.kind, title: v.title, page: v.page, important: v.important && a !== "important", onOpen: () => l(v) }, v.key))
      ] }, `${b.id}:${b.entries[0].key}`)),
      g ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function pS({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s, pinned: a = !1, onPin: i }) {
  var f;
  const { shown: l, more: c } = sS(e, t), u = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, d = lS(r, ((f = l[0]) == null ? void 0 : f.page) ?? t.from);
  return /* @__PURE__ */ L("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${u}的笔记`, children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: d || u }),
      d ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: u }) : null,
      i ? /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": a ? "取消固定" : "固定在右边", title: a ? "取消固定" : "固定在右边", "aria-pressed": a, onClick: i, children: a ? /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(pc, { ...Ae, "aria-hidden": !0 }) }) : null
    ] }),
    l.map((p) => /* @__PURE__ */ h(ws, { kind: p.kind, title: p.title, page: p.page, important: p.important, onOpen: () => o(p) }, p.key)),
    /* @__PURE__ */ L("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: c ? `这几页还有 ${c} 条` : l.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(Q, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function gS(e) {
  const [t, n] = _(() => rs(e));
  return C(() => (n(rs(e)), ly((r) => n(iy(e, r)))), [e]), t;
}
const yS = 80, bS = 220, kr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function wS() {
  const [e, t] = _(null), [n, r] = _(0);
  return Le(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function vS() {
  var r;
  const { shellEl: e } = qe(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(kS, { shell: e, pageCount: t }), n) : null;
}
function kS({ shell: e, pageCount: t }) {
  var ye;
  const { resetKey: n, bookmarks: r, notesPin: o } = qe(), s = Qe(), a = ((ye = bn()) == null ? void 0 : ye.currentPage) ?? 1, { annotations: i, point: l, margin: c } = Yt(), u = ar(), d = md(r), f = gS(n), p = Ck(), k = W(
    () => Qk(i, u.flatMap(({ contribution: F }) => F.margin ?? []).filter(({ kind: F, fresh: B }) => F === "ask" && !B), (F) => na(F, 80)),
    [i, u]
  ), [g, m] = _(null), [b, v] = _(""), [w, y] = _("all"), S = (g == null ? void 0 : g.kind) === "find", E = W(() => S ? iS(k, w, b) : k, [S, k, w, b]), M = S && w !== "copied" && (w !== "all" || !!b.trim()), P = A(null), [I, R] = wS(), { tight: T, gutter: x } = pd(P, [s == null ? void 0 : s.userZoom, s == null ? void 0 : s.spread, s == null ? void 0 : s.mountSource, s == null ? void 0 : s.mountTranslated, s == null ? void 0 : s.shellWidth].join()), N = W(() => tS(M ? E : k, t, R), [M, E, k, t, R]), D = u.some(({ contribution: F }) => {
    var B;
    return (B = F.margin) == null ? void 0 : B.length;
  }), O = S || T || o != null && o.on ? 0 : ww(x, D), z = W(() => O ? nS(k, t, R) : [], [O, k, t, R]), H = (g == null ? void 0 : g.kind) === "spot" ? rS(g.at, t, R) : null, U = A(void 0), K = A(0), J = (F, B) => {
    clearTimeout(U.current), U.current = setTimeout(F, B);
  }, Y = $(() => {
    clearTimeout(U.current), m(null);
  }, []);
  C(() => () => clearTimeout(U.current), []), C(() => {
    m(null), v(""), y("all");
  }, [n]);
  const re = !!g;
  C(() => {
    if (!re) return;
    const F = (V) => {
      var ce;
      (ce = P.current) != null && ce.contains(V.target) || Y();
    }, B = (V) => {
      V.key === "Escape" && (V.stopPropagation(), Y());
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", B, !0), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", B, !0);
    };
  }, [re, Y]);
  const de = !k.length && !f.length, ge = (F) => {
    const B = F.currentTarget.getBoundingClientRect();
    return B.height > 0 ? Math.min(1, Math.max(0, (F.clientY - B.top) / B.height)) : 0;
  }, pe = (F) => m((B) => de || (B == null ? void 0 : B.kind) === "find" ? B : { kind: "spot", at: F }), fe = (F) => {
    K.current = ge(F), F.pointerType !== "mouse" ? F.buttons && pe(K.current) : g ? pe(K.current) : J(() => pe(K.current), yS);
  }, _e = (F) => {
    F.pointerType === "mouse" && (S ? clearTimeout(U.current) : J(() => m((B) => (B == null ? void 0 : B.kind) === "spot" ? null : B), bS));
  }, oe = (F) => {
    if (F.target !== F.currentTarget) return;
    const B = (H == null ? void 0 : H.from) ?? a, V = F.key === "ArrowDown" ? 1 : F.key === "ArrowUp" ? -1 : 0, ce = V ? aS(k, V > 0 ? (H == null ? void 0 : H.to) ?? B : B, V) : null;
    if (V && ce) pe(_n(ce, 0.5, t));
    else if (F.key === "Enter") p(B, void 0, "尺子");
    else if (!V) return;
    F.preventDefault(), F.stopPropagation();
  }, ue = $((F) => {
    p(F.page, F.pane, F.kind === "ask" ? "提问" : "批注"), F.annotation ? l(F.key, "list") : c.setOpen(F.key), rl() && Y();
  }, [p, l, c, Y]), ke = $((F) => {
    p(F.page, F.pane, "尺子"), rl() && Y();
  }, [p, Y]), [q, ne] = T ? [kr.tightShort, kr.tightLong] : [kr.short, kr.long], se = (g == null ? void 0 : g.kind) === "spot" ? g.at : 0;
  return /* @__PURE__ */ L(
    "aside",
    {
      ref: P,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": T ? "true" : void 0,
      "data-open": g == null ? void 0 : g.kind,
      onPointerEnter: () => {
        g && clearTimeout(U.current);
      },
      onPointerLeave: _e,
      onBlur: (F) => {
        !S && !F.currentTarget.contains(F.relatedTarget) && !F.currentTarget.matches(":hover") && Y();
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
              var B, V;
              F.pointerType !== "mouse" && ((V = (B = F.currentTarget).setPointerCapture) == null || V.call(B, F.pointerId), pe(ge(F)));
            },
            onClick: (F) => {
              if (F.nativeEvent.pointerType === "touch") return;
              const { top: B, height: V } = F.currentTarget.getBoundingClientRect();
              V > 0 && p(Math.min(t, Math.floor(Math.min(1, Math.max(0, (F.clientY - B) / V)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: oe,
            onWheel: (F) => {
              F.ctrlKey || e.scrollBy({ top: F.deltaY });
            },
            children: [
              N.map(({ row: F, weight: B, important: V }) => {
                const ce = (g == null ? void 0 : g.kind) === "spot" && Math.abs((F + 0.5) * kt - se * R) <= kt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": ce || M ? "true" : void 0, "data-important": V ? "true" : void 0, style: { top: F * kt, width: M || V ? ne : q + Math.round((ne - q) * B) }, "aria-hidden": !0 }, F);
              }),
              T || z.some(({ row: F }) => Math.abs((F + 0.5) * kt - _n(a, 0.5, t) * R) < Ar) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${_n(a, 0.5, t) * 100}%` }, "aria-hidden": !0, children: a }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${_n(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        z.map(({ entry: F, row: B, more: V }) => /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-name",
            title: V ? `${F.title}（这附近还有 ${V} 条重点）` : F.title,
            "aria-label": `重点：${F.title}，第 ${F.page} 页${V ? `，附近还有 ${V} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Ar, (B + 0.5) * kt - Ar / 2)), maxWidth: O },
            onClick: () => ue(F),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: F.title }),
              V ? /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
                "+",
                V
              ] }) : null
            ]
          },
          F.key
        )),
        H ? /* @__PURE__ */ h(pS, { entries: k, spot: H, at: se, chapters: d, onOpen: ue, onFind: () => m({ kind: "find", from: H.from }), pinned: o == null ? void 0 : o.on, onPin: o != null && o.fits ? () => {
          o.set(!o.on), Y();
        } : void 0 }) : null,
        (g == null ? void 0 : g.kind) === "find" ? /* @__PURE__ */ h(mS, { found: E, copies: f, chapters: d, from: g.from, query: b, onQuery: v, filter: w, onFilter: y, onOpen: ue, onOpenCopy: ke, onClose: Y }) : null
      ]
    }
  );
}
function SS() {
  const e = Yt().annotations.some(({ important: t }) => t);
  return it(W(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(vS, {});
}
const TS = { id: "ruler", title: "全书的尺子", Component: SS };
function yd(e, t, n, r) {
  const o = ({ left: a, right: i, top: l, bottom: c }) => n >= a && n <= i && r >= l && r <= c, s = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let a = s.nextNode(); a; a = s.nextNode())
    if (!(!a.parentElement || !o(a.parentElement.getBoundingClientRect())))
      for (const { index: i, 0: l } of a.data.matchAll(t)) {
        const c = document.createRange();
        c.setStart(a, i), c.setEnd(a, i + l.length);
        const u = c.getBoundingClientRect();
        if (o(u)) return { text: l, rect: u };
      }
  return null;
}
const vs = "retainpdf:reader:study-words:v1", ES = 200, MS = 1e3, jr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Wr() {
  try {
    const e = JSON.parse(localStorage.getItem(vs) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function bd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(vs, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(vs);
  } catch {
  }
}
function wd(e, { clicks: t = [], seen: n = [] }) {
  const r = Wr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(jr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(jr(a)))].slice(-3e3)
  }, bd(r);
}
function xS(e, t) {
  const n = Wr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(jr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(jr(a))) }, bd(n);
}
let _o = null;
function RS(e) {
  return _o ?? (_o = (async () => {
    for (const t of Object.keys(Wr()))
      for (; ; ) {
        const n = Wr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, ES)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, MS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        xS(t, r);
      }
  })().finally(() => {
    _o = null;
  })), _o;
}
const vd = "reader-study-word", kd = "data-study-word", PS = 0.06, IS = 1e3, qr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), NS = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function AS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function _S(e) {
  const t = [...new Set(e.map(({ word: n }) => qr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => NS(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function $S(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: vd,
    attrs: { [kd]: qr(n[0]) }
  }));
}
function LS(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (qr(s.word.word) !== qr(n)) continue;
    const a = nt(s.region, t, "translated"), i = a ? tt(a, 1, 1) : null;
    if (!i) continue;
    const l = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (l > PS) continue;
    const c = Math.max(1, Sd(s.region).length), u = i.top + i.height * (s.word.range[0] / c), d = l * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function Sd(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function CS({ region: e, word: t }) {
  const n = Sd(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, IS);
}
const OS = 6e3, cl = 1e3, DS = 5e3;
function ks() {
  try {
    return Ze().studyWords ?? null;
  } catch {
    return null;
  }
}
function BS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function FS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function zS({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = A(null), s = $(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ks();
    i && RS(i);
  }, []), a = $(() => {
    o.current ?? (o.current = window.setTimeout(s, DS));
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
    if (!e || !t.size || !n || !ks()) return;
    const i = /* @__PURE__ */ new Set();
    let l = 0, c = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      c = d === l ? c + cl : 0, l = d;
      const f = BS(), p = `${l}|${f}`;
      if (c < OS || i.has(p)) return;
      i.add(p);
      const k = FS(t, l, f);
      k.length && (wd(e, { seen: k }), a());
    }, cl);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const Ss = 6, $o = 8;
function HS(e, t, n) {
  const r = e.top - Ss - t.height;
  return {
    left: Math.max($o, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - $o)),
    top: r >= $o ? r : e.bottom + Ss
  };
}
function US({ place: { word: e }, anchor: t }) {
  const n = A(null), [r, o] = _({ left: t.left, top: t.bottom + Ss });
  return Le(() => {
    const s = n.current;
    s && o(HS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function jS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = qe(), l = W(() => AS(e), [e]), c = W(() => new Map([...l].map(([k, g]) => [k, _S(g)])), [l]), u = zS({ documentId: r, index: l, reading: s !== "source", currentPage: a }), [d, f] = _(null);
  C(() => f(null), [i, l]), C(() => {
    if (!n || !l.size) return;
    const k = (b) => {
      var H, U, K;
      const v = b.target, w = jt(v), y = Xn(b), S = (H = y.target) == null ? void 0 : H.closest(`[${De}]`), E = Number(S == null ? void 0 : S.getAttribute(De)), M = c.get(E), P = w ? null : v == null ? void 0 : v.closest(`.${vd}`), I = P ? { text: P.getAttribute(kd) || "", rect: P.getBoundingClientRect() } : w && (S == null ? void 0 : S.getAttribute(Oe)) === "translated" && M ? yd(S, M, y.clientX, y.clientY) : null, R = S == null ? void 0 : S.getBoundingClientRect();
      if (!I || !(R != null && R.width) || !R.height || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((U = window.getSelection) == null ? void 0 : U.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const T = LS(l.get(E) ?? [], t, I.text, { x: (y.clientX - R.left) / R.width, y: (y.clientY - R.top) / R.height });
      if (!T || (f({ place: T, anchor: (w == null ? void 0 : w.project(I.rect)) ?? I.rect }), !r || !ks())) return;
      const { word: { lemma: x, word: N, zh: D, kind: O }, region: z } = T;
      wd(r, {
        clicks: [{
          click_id: `c_${((K = crypto.randomUUID) == null ? void 0 : K.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: N,
          zh: D,
          kind: O,
          page: E,
          block_id: z.itemId,
          sentence: CS(T),
          clicked_at: Date.now()
        }]
      }), u();
    }, g = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", k), n.addEventListener("scroll", g, { passive: !0 }), m.addEventListener("wheel", g, { passive: !0 }), document.addEventListener("keydown", g), () => {
      m.removeEventListener("click", k), n.removeEventListener("scroll", g), m.removeEventListener("wheel", g), document.removeEventListener("keydown", g);
    };
  }, [n, l, c, t, r, o, u]);
  const p = W(() => ({
    textMarks: l.size ? (k, { page: g, pane: m }) => {
      const b = m === "translated" ? c.get(g) : null;
      return b ? $S(k, b) : [];
    } : void 0,
    book: l.size ? { words: (k, g) => g === "translated" ? c.get(k) ?? null : null } : void 0
  }), [l, c]);
  return it(p), d ? /* @__PURE__ */ h(US, { ...d }) : null;
}
const WS = { id: "study", title: "学习版（点词看意思）", Component: jS };
function qS() {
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
const ul = { figure: "图", table: "表", formula: "公式", text: "文字" }, It = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function fa(e, t, n) {
  const r = nt(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = uu({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function KS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = nt(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = uu({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function XS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function VS(e, t) {
  const n = (o) => {
    const s = We(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function YS({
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
  const l = t.find((T) => T.itemId === e) ?? null, c = W(() => l ? VS(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = _(It.indexOf(1)), p = It[d], k = A(null), [g, m] = _(0);
  Le(() => {
    const T = k.current;
    if (!T) return;
    const x = () => m(T.clientWidth);
    x();
    const N = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return N == null || N.observe(T), () => N == null ? void 0 : N.disconnect();
  }, []);
  const b = $((T) => {
    const x = c[u + T];
    x && a(x.itemId);
  }, [c, u, a]);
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
  const v = A(null);
  if (!l) return null;
  const w = We(l), y = o.map((T) => ({
    pane: T,
    pdf: (T === "translated" && s ? r.source : r[T]) ?? null,
    where: fa(l, n, T)
  })).filter((T) => !!(T.pdf && T.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, E * 0.9) - 56 - 32 - (y.length > 1 ? 26 : 0), P = y.length ? XS(Math.max(120, (g - S * (y.length - 1) - 32) / y.length), M, y.map((T) => T.where.aspect)) : 0, I = ((R = y[0]) == null ? void 0 : R.where.page) ?? l.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ul[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          ul[w] ?? "这一块",
          " · 第 ",
          I,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Bt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ h(Ds, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Bt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ h(yc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Bt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((T) => Math.max(0, T - 1)), children: /* @__PURE__ */ h(bc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(It.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Bt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === It.length - 1, onClick: () => f((T) => Math.min(It.length - 1, T + 1)), children: /* @__PURE__ */ h(wc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Bt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(xt, { ...Te, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: k,
          className: "reader-zoom-body",
          onPointerDown: (T) => {
            const x = k.current;
            !x || T.button !== 0 || (v.current = { x: T.clientX, y: T.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(T.pointerId));
          },
          onPointerMove: (T) => {
            const x = k.current, N = v.current;
            !x || !N || (x.scrollLeft = N.left - (T.clientX - N.x), x.scrollTop = N.top - (T.clientY - N.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: y.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: y.map(({ pane: T, pdf: x, where: N }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            y.length > 1 ? /* @__PURE__ */ h("figcaption", { children: T === "source" ? "原文" : "译文" }) : null,
            T === "translated" && s ? /* @__PURE__ */ h(Td, { layout: s, pdf: x, where: N, cssWidth: P * p }) : /* @__PURE__ */ h(
              sr,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: N.page,
                region: N.fraction,
                cssWidth: P * p,
                label: `${T === "source" ? "原文" : "译文"}第 ${N.page} 页`
              }
            )
          ] }, T)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Td({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(sr, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          ea,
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
const GS = 4e3;
function JS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Vr(i)) continue;
    const l = nt(i, t, n), c = (l == null ? void 0 : l.box.page) === r ? tt(l, 1, 1) : null;
    !c || o.x < c.left || o.x > c.left + c.width || o.y < c.top || o.y > c.top + c.height || c.width * c.height < a && (s = i, a = c.width * c.height);
  }
  return s;
}
function ZS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${De}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Oe) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Vr(i)) return { region: i, pane: a };
  const l = s.getBoundingClientRect();
  if (l.width <= 0 || l.height <= 0) return null;
  const c = JS(e.regions, e.metadata, a, o, { x: (n - l.left) / l.width, y: (r - l.top) / l.height });
  return c ? { region: c, pane: a } : null;
}
async function QS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = fa(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return ia({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function eT(e, t, { put: n, teachBlocked: r }) {
  var f, p;
  const o = { key: "whiteboard", label: "放上白板", icon: vc }, s = zt();
  if (s) {
    const k = s.text.slice(0, GS), g = (f = ir()[0]) == null ? void 0 : f.rects[0], m = g ? ao(e.regions, e.metadata, s.pane, s.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, b = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, v = (w) => {
      var y, S;
      (S = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null || S.removeAllRanges(), n(w);
    };
    return [
      { ...o, onSelect: () => v({ kind: "quote", text: k, source: b }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: k, source: b }) }
    ];
  }
  const a = ZS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: l } = a, c = { page: ((p = fa(i, e.metadata, l)) == null ? void 0 : p.page) ?? t.page, pane: l, itemId: i.itemId }, u = () => QS(e, i, l), d = We(i) === "formula" ? ic(Of(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: c, picture: u } : { kind: "picture", source: c, picture: u }) }];
}
const tT = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, nT = pn(() => import("./ReaderWhiteboardPanel-CmCv7h42.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Ts = { id: "whiteboard", label: "白板", short: "白板", Icon: vc, needsJob: !1 };
function rT() {
  const e = qe(), t = e.activePanel === Ts.id, n = la(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: l, openPanel: c } = e, u = W(() => qS(), [r]), d = W(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = $((M) => {
    u.put(M), c(Ts.id);
  }, [u, c]), [p, k] = _(!1), g = $(() => k(!1), []);
  C(() => {
    t || k(!1);
  }, [t]);
  const m = ({ page: M, pane: P, region: I, canvas: R }) => {
    k(!1), f({ kind: "picture", source: { page: M, pane: P }, picture: () => ia({ ...i, loadTranslated: l.loadPdf }, { page: M, pane: P, region: I, canvas: R }) });
  }, b = W(() => ({
    onCrop: () => k(!0),
    ...t && tT() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, w] = _(""), y = $((M) => eT({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: l }, M, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, l, f, d]), S = W(() => ({ menuItems: y, takesPointer: p }), [y, p]);
  if (it(S), !n) return null;
  const E = /* @__PURE__ */ h(Qn, { fallback: null, children: /* @__PURE__ */ h(nT, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: b, onUnsaved: w }) });
  return /* @__PURE__ */ L(Re, { children: [
    e.panelHost ? yn(E, e.panelHost) : E,
    p ? /* @__PURE__ */ h(Hu, { then: "放上白板", onDone: m, onCancel: g }) : null,
    v && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const oT = {
  id: "whiteboard",
  title: "白板",
  Component: rT,
  panels: [Ts]
}, Ed = "reader-xref", Es = "data-xref", $n = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, sT = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${$n})`), aT = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Ms(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function iT(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function lT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function cT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = We(i);
    return l === "figure" || l === "table" || l === "formula";
  }, s = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function uT(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function dT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = We(r), a = lT(r);
    if (s === "formula") {
      for (const k of a.matchAll(aT)) {
        const g = Ms(k[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = sT.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const c = iT(i[1]), u = Ms(i[2]), d = cT(e, o, c), f = [...d.map((k) => k.itemId), r.itemId], p = new Map(e.map((k, g) => [k.itemId, g]));
    f.sort((k, g) => (p.get(k) ?? 0) - (p.get(g) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: uT(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const fT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${$n})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${$n})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${$n})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${$n})\s*[）)]`, "g"), kind: () => "equation" }
];
function hT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of fT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", l = Ms(a[a.length - 1]), c = `${s(i)}:${l}`;
      if (!t.has(c)) continue;
      const u = a.index ?? 0;
      n.push({ start: u, end: u + a[0].length, key: c });
    }
  }
  n.sort((o, s) => o.start - s.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function mT(e, t) {
  return hT(e, t).map((n) => ({ start: n.start, end: n.end, className: Ed, attrs: { [Es]: n.key } }));
}
const pT = { figure: "图", table: "表", equation: "式" };
function dl(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${pT[e.kind]} ${e.label}`;
}
const gT = 380, yT = 320, Qt = 8;
function bT(e, t, n) {
  const r = Math.max(Qt, Math.min(e.left, n.width - t.width - Qt)), o = e.bottom + Qt, s = o + t.height <= n.height - Qt ? o : Math.max(Qt, e.top - Qt - t.height);
  return { left: r, top: s };
}
function wT({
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
    const k = p === "translated" && !r.translated ? o : null, g = k ? r.source : r[p], m = g ? KS(s, n, p) : null;
    if (g && m) {
      i = { pdf: g, where: m, layout: k };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(gT, yT / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = bT(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: dl(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Td, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(sr, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: dl(e.target) })
  ] });
}
const vT = 250;
function kT(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function ST(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function TT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = _(null), [a, i] = _({ back: [], forward: [] }), l = A(a);
  l.current = a;
  const c = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = $(() => {
    const { shellEl: p, primaryPane: k } = u.current;
    return sn(p, k);
  }, []);
  C(() => {
    if (!e) return;
    const p = (w) => {
      var y, S;
      return (S = (y = w.target) == null ? void 0 : y.closest) == null ? void 0 : S.call(y, `.${Ed}`);
    }, k = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, g = (w) => {
      var M;
      const y = p(w);
      if (!y) return;
      const S = u.current.index.get(y.getAttribute(Es) || "");
      if (!S) return;
      const E = ((M = y.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      k(), c.current = window.setTimeout(() => {
        const P = y.getBoundingClientRect();
        s({ target: S, pane: E, anchor: { left: P.left, top: P.top, right: P.right, bottom: P.bottom } });
      }, vT);
    }, m = (w) => {
      const y = p(w);
      !y || y.contains(w.relatedTarget) || (k(), s(null));
    }, b = (w) => {
      var P, I;
      const y = p(w);
      if (!y || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((P = window.getSelection) == null ? void 0 : P.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(y.getAttribute(Es) || "");
      if (!S) return;
      w.preventDefault(), w.stopPropagation(), k(), s(null);
      const E = ((I = y.closest("[data-reader-pane]")) == null ? void 0 : I.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((R) => kT(R, M)), u.current.follow(S, E);
    }, v = () => {
      k(), s(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      k(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = $((p) => {
    const k = d();
    if (!k) return !1;
    const g = ST(l.current, k, p);
    if (!g) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return Ht(m, g.to, "auto", b) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: $(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: $(() => f("back"), [f])
  };
}
const ET = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function MT() {
  const e = qe(), t = W(() => dT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = $((a, i) => n(a.itemId, i, "引用"), [n]), o = TT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => mT(a, t) : void 0,
    shortcuts: ET
  }), [t]);
  return it(s), /* @__PURE__ */ L(Re, { children: [
    o.preview ? /* @__PURE__ */ h(wT, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(Q, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(lc, { ...Ae, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const xT = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: MT }, fl = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Md = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, RT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function PT(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Lo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ut(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? PT(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function mt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function hl(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function IT(e) {
  return e.role === "reviewer" ? `审校${Lo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Lo(e.range)}` : `翻译${Lo(e.range)}`;
}
function NT(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...s,
        pages: { ...s.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Md[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = ut(c, r, u.map((d) => d.id), (d) => mt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = s;
      for (const { item_id: c, reason: u } of t.items)
        l = ut(l, r, [c], (d) => mt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = s.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return ut({ ...s, batches: { ...s.batches, [t.batch_id]: c }, stage: IT(c) }, r, o, (p) => mt(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ut(s, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ut(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (l) => mt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ut(s, r, t.ok_ids, (f) => mt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ut(u, r, d, (f) => mt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = ut(s, r, o, (u) => mt(u, n, `${RT[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = ut(s, r, o.slice(0, 1), (c) => mt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? hl(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = ut(s, r, o.slice(0, 1), (c) => mt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? hl(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = ut(s, r, o.slice(0, 1), (c) => mt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function AT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function _T(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const $T = Md, LT = 1800;
function CT() {
  let e = fl, t = [];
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
      a && t.push(s), e = NT(e, s), o();
    },
    finish() {
      e = AT(e), o();
    },
    reset(s = !0) {
      e = fl, s || (t = []), o();
    },
    recorded: () => t
  };
}
function OT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const l = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), LT) : 0;
    s += l / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function xd(e, t) {
  return Vt(e.subscribe, () => e.get().pages[t]);
}
function DT(e) {
  return Vt(e.subscribe, e.get);
}
function BT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => CT(), [r]), s = Vt(o.subscribe, () => o.get().started), [a, i] = _(!0), [l, c] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = A(null), [p, k] = _("");
  C(() => {
    n && k(r);
  }, [n, r]);
  const g = p === r;
  C(() => {
    if (!e || !t || !g) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (v) => o.push(v) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, g, o]), C(() => {
    if (!s || !t) return;
    const b = Mc();
    if (!b) return;
    const v = new AbortController();
    return b.fetchLayout(t, { signal: v.signal }).then(
      (w) => c(new Map(w.pages.map((y) => [y.page_idx, y]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), C(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = $((b) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = OT(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: l, replaying: u, replay: m };
}
const FT = 58, zT = 96, HT = 720;
function UT(e) {
  const [t, n] = _(null);
  return Le(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= HT ? zT : FT;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function jT({ trace: e, shellEl: t, total: n }) {
  const r = DT(e.store), o = UT(t), [s, a] = _(0);
  if (C(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const k of Object.values(p.items)) (k.status === "done" || k.status === "skipped" || k.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return yn(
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
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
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
const WT = 45, qT = 0.9;
function KT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function XT(e, t = !0) {
  const n = [...e], r = !t || KT() || typeof requestAnimationFrame != "function", [o, s] = _(r ? n.length : 0), a = A(e), i = A(o);
  return C(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, s(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const k = l - i.current, g = Math.max(WT, k / qT);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(g * p))), s(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : s(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ml = {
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
function VT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function YT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = XT(e.draft, !n), o = { fontSize: `${t}px` };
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
function GT({ item: e, onClose: t }) {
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
function JT({ store: e, pageIdx: t }) {
  const n = xd(e, t);
  if (!n) return null;
  const { done: r, active: o } = _T(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${$T[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function ZT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (l - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && VT(t) ? /* @__PURE__ */ h(YT, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(Q, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${ml.skipped} · ${t.note}` : ml[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(GT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function QT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = xd(e, o), [a, i] = _(null), l = A(e.get().fxSeq);
  if (C(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(ZT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: c, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(JT, { store: e, pageIdx: o })
  ] });
}
function eE() {
  const e = qe(), t = W(() => {
    try {
      return Ze().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = BT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, l = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: ah,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ h(QT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return it(c), o && s ? /* @__PURE__ */ h(jT, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const tE = { id: "translation-trace", title: "翻译过程", Component: eE }, uo = [ok, ik, b0, x0, xT, WS, O0, c0, $k, oT, tE, j0, TS];
function ha(e = uo) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function nE(e, t = uo) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function rE(e) {
  const t = Qe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Re, { children: (e.tabs ?? ha()).map(({ id: a, label: i, Icon: l, needsJob: c }) => {
    const u = n === a, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Ft,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function oE(e) {
  const t = Qe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = ha().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => s(l)
  }));
  return n ? /* @__PURE__ */ L("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: k }) => /* @__PURE__ */ L(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: k,
        children: [
          /* @__PURE__ */ h(u, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: c }),
          p ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: p }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: a,
        children: /* @__PURE__ */ h(xt, { ...Te, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function sE(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function aE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function iE(e) {
  return e / 100 * window.innerHeight;
}
function lE(e) {
  return e / 100 * window.innerWidth;
}
function cE(e) {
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
  const [o, s] = cE(n);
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
      r = aE(t, o);
      break;
    }
    case "em": {
      r = sE(t, o);
      break;
    }
    case "vh": {
      r = iE(o);
      break;
    }
    case "vw": {
      r = lE(o);
      break;
    }
  }
  return r;
}
function Je(e) {
  return parseFloat(e.toFixed(3));
}
function hn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function xs(e) {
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
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Je(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Je(u / n * 100);
    }
    let l = 0;
    if (s.minSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      l = Je(u / n * 100);
    }
    let c = 100;
    if (s.maxSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      c = Je(u / n * 100);
    }
    return {
      groupResizeBehavior: s.groupResizeBehavior,
      collapsedSize: a,
      collapsible: s.collapsible === !0,
      defaultSize: i,
      disabled: s.disabled,
      minSize: l,
      maxSize: c,
      panelId: r.id
    };
  });
}
function Fe(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Rs(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? uE : dE
  );
}
function uE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function dE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Rd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Pd(e, t) {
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
function fE({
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
    const { x: i, y: l } = Pd(r, a), c = e === "horizontal" ? i : l;
    c < s && (s = c, o = a);
  }
  return Fe(o, "No rect found"), o;
}
let Sr;
function hE() {
  return Sr === void 0 && (typeof matchMedia == "function" ? Sr = !!matchMedia("(pointer:coarse)").matches : Sr = !1), Sr;
}
function Id(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = Rs(
    n,
    Array.from(t.children).filter(Rd).map((k) => ({ element: k }))
  ).map(({ element: k }) => k), a = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
  {
    let k = -1;
    for (const g of s)
      g.hasAttribute("data-panel") && (k++, g.hasAttribute("data-disabled") || (d++, c === -1 && (c = k), u = k));
  }
  if (d > 1) {
    let k = -1;
    for (const g of s)
      if (g.hasAttribute("data-panel")) {
        k++;
        const m = r.find(
          (b) => b.element === g
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), v = g.getBoundingClientRect();
            let w;
            if (l) {
              const y = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), S = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (p.length) {
                case 0: {
                  w = [
                    y,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = p[0], M = fE({
                    orientation: n,
                    rects: [b, v],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  w = [
                    E,
                    M === b ? S : y
                  ];
                  break;
                }
                default: {
                  w = p;
                  break;
                }
              }
            } else
              p.length ? w = p : w = [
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
            for (const y of w) {
              let S = "width" in y ? y : y.element.getBoundingClientRect();
              const E = hE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
              const M = k <= c || k > u;
              !i && !M && a.push({
                group: e,
                groupSize: hn({ group: e }),
                panels: [f, m],
                separator: "width" in y ? void 0 : y,
                rect: S
              }), i = !1;
            }
          }
          l = !1, f = m, p = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === g
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return a;
}
var Nt;
class Nd {
  constructor() {
    Da(this, Nt, {});
  }
  addListener(t, n) {
    const r = vn(this, Nt)[t];
    return r === void 0 ? vn(this, Nt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = vn(this, Nt)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, s = null;
        const a = Array.from(r);
        for (let i = 0; i < a.length; i++) {
          const l = a[i];
          try {
            l.call(null, n);
          } catch (c) {
            s === null && (o = !0, s = c);
          }
        }
        if (o)
          throw s;
      }
  }
  removeAllListeners() {
    Ba(this, Nt, {});
  }
  removeListener(t, n) {
    const r = vn(this, Nt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Nt = new WeakMap();
let ln = {
  cursorFlags: 0,
  state: "inactive"
};
const ma = new Nd();
function Wt() {
  return ln;
}
function mE(e) {
  return ma.addListener("change", e);
}
function pE(e) {
  const t = ln, n = { ...ln };
  n.cursorFlags = e, ln = n, ma.emit("change", {
    prev: t,
    next: n
  });
}
function cn(e) {
  const t = ln;
  ln = e, ma.emit("change", {
    prev: t,
    next: e
  });
}
const gE = (e) => e, Co = () => {
}, Ad = 1, _d = 2, $d = 4, Ld = 8, pl = 3, gl = 12;
let Tr;
function yl() {
  return Tr === void 0 && (Tr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Tr = !0)), Tr;
}
function yE({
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
        if (e && yl()) {
          const s = (e & Ad) !== 0, a = (e & _d) !== 0, i = (e & $d) !== 0, l = (e & Ld) !== 0;
          if (s)
            return i ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (a)
            return i ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (l)
            return "n-resize";
        }
        break;
      }
    }
    return yl() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const bl = /* @__PURE__ */ new WeakMap();
function pa(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = bl.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Wt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = yE({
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
  bl.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let gt = /* @__PURE__ */ new Map();
const Cd = new Nd();
function bE(e) {
  gt = new Map(gt), gt.delete(e);
}
function wl(e, t) {
  for (const [n] of gt)
    if (n.id === e)
      return n;
}
function Ct(e, t) {
  for (const [n, r] of gt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Gt() {
  return gt;
}
function ga(e, t) {
  return Cd.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Mt(e, t, n) {
  const r = gt.get(e);
  gt = new Map(gt), gt.set(e, t), Cd.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Od(e) {
  const t = Wt();
  let n = !1;
  switch (t.state) {
    case "active":
      cn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (pa(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Ct(r.group.id, !0);
        Mt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function vl(e) {
  e.defaultPrevented || Od(e.currentTarget);
}
function wE(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Pd(n, s.rect);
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
function vE(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function kE(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Tl(e),
    b: Tl(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Fe(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Sl(kl(n.a)),
    b: Sl(kl(n.b))
  };
  if (o.a === o.b) {
    const s = r.childNodes, a = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = s.length;
    for (; i--; ) {
      const l = s[i];
      if (l === a.a) return 1;
      if (l === a.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const SE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function TE(e) {
  const t = getComputedStyle(Dd(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function EE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || TE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || SE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function kl(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Fe(n, "Missing node"), EE(n)) return n;
  }
  return null;
}
function Sl(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Tl(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Dd(e);
  return t;
}
function Dd(e) {
  const { parentNode: t } = e;
  return vE(t) ? t.host : t;
}
function ME(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function xE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Rd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (kE(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (ME(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ya(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Id(o), a = wE(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && xE({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function RE(e, t) {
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
    minSize: l = 0
  } = t;
  if (a && !e)
    return n;
  if (pt(r, l) < 0)
    if (s) {
      const c = (o + l) / 2;
      pt(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Je(r), r;
}
function Vn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Ve(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  Fe(u != null, "Invalid first pivot index"), Fe(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, m = n[g];
        Fe(
          m,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = m;
        if (v) {
          const y = i[g];
          if (Fe(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), Ve(y, b)) {
            const S = w - y;
            pt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, m = n[g];
        Fe(
          m,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = m;
        if (v) {
          const y = i[g];
          if (Fe(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), Ve(y, w)) {
            const S = y - b;
            pt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, m = n[g];
      Fe(
        m,
        `Panel constraints not found for index ${g}`
      );
      const b = i[g], { collapsible: v, collapsedSize: w, minSize: y } = m;
      if (v && pt(b, y) < 0)
        if (e > 0) {
          const S = y - w, E = S / 2, M = b + e;
          pt(M, y) < 0 && (e = pt(e, E) <= 0 ? 0 : S);
        } else {
          const S = y - w, E = 100 - S / 2, M = b - e;
          pt(M, y) < 0 && (e = pt(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const w = i[m];
      Fe(
        w != null,
        `Previous layout not found for panel index ${m}`
      );
      const y = on({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: w,
        size: 100
      }) - w;
      if (b += y, m += g, m < 0 || m >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - v : v;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[g];
      Fe(
        b != null,
        `Previous layout not found for panel index ${g}`
      );
      const v = b - m, w = on({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: b,
        size: v
      });
      if (!Ve(b, w) && (f += b - w, c[g] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (RE(l, c))
    return o;
  {
    const g = e < 0 ? d : u, m = i[g];
    Fe(
      m != null,
      `Previous layout not found for panel index ${g}`
    );
    const b = m + f, v = on({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: m,
      size: b
    });
    if (c[g] = v, !Ve(v, b)) {
      let w = b - v, y = e < 0 ? d : u;
      for (; y >= 0 && y < n.length; ) {
        const S = c[y];
        Fe(
          S != null,
          `Previous layout not found for panel index ${y}`
        );
        const E = S + w, M = on({
          overrideDisabledPanels: a,
          panelConstraints: n[y],
          prevSize: S,
          size: E
        });
        if (Ve(S, M) || (w -= M - S, c[y] = M), Ve(w, 0))
          break;
        e > 0 ? y-- : y++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (g, m) => m + g,
    0
  );
  if (!Ve(p, 100, 0.1))
    return o;
  const k = Object.keys(o);
  return c.reduce((g, m, b) => (g[k[b]] = m, g), {});
}
function qt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || pt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Kt({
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
  if (!Ve(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Fe(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    Fe(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    Fe(c != null, `No layout data found for index ${i}`);
    const u = on({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (s += c - u, r[i] = u);
  }
  if (!Ve(s, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Fe(l != null, `No layout data found for index ${i}`);
      const c = l + s, u = on({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (s -= u - l, r[i] = u, Ve(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, l, c) => (i[a[c]] = l, i), {});
}
function Bd({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Gt();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: k
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: p,
          layout: f,
          separatorToPanels: k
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
  }, s = () => {
    const l = n().layout[t];
    if (l !== void 0)
      return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, a = ({
    nextSize: l,
    panels: c,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = s(), p = c.findIndex((m) => m.id === t), k = p === 0, g = p === c.length - 1;
    if (g && l < f && (k || c.slice(0, p).every((m, b) => {
      const v = d[b];
      return (v == null ? void 0 : v.collapsible) && Ve(v.collapsedSize, u[v.panelId]);
    }))) {
      const m = c.slice(0, p).reduce((b, v) => b + u[v.id], 0);
      return {
        ...u,
        [t]: Je(100 - m)
      };
    }
    return Vn({
      delta: g ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [p - 1, p] : [p, p + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (l) => {
    const c = s();
    if (l === c)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: p,
      layout: k,
      separatorToPanels: g
    } = n(), m = a({
      nextSize: l,
      panels: f.panels,
      prevLayout: k,
      derivedPanelConstraints: d
    }), b = Kt({
      layout: m,
      panelConstraints: d
    });
    qt(k, b) || Mt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: b,
      separatorToPanels: g
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: c } = r(), { mutableValues: u } = o(), d = s();
      l && d !== c && (u.expandToSize = d, i(c));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: c, minSize: u } = r(), { mutableValues: d } = o(), f = s();
      if (l && f === c) {
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
      }
    },
    getSize: () => {
      const { group: l } = n(), c = s(), { element: u } = o(), d = l.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: c,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: c } = r(), u = s();
      return l && Ve(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = hn({ group: c }), f = Ln({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = Je(f / d * 100);
      i(p);
    }
  };
}
function El(e) {
  if (e.defaultPrevented)
    return;
  const t = Gt();
  ya(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Bd({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function _r(e) {
  const t = Gt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Fd({
  groupId: e
}) {
  const t = () => {
    const n = Gt();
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
        separatorToPanels: l
      } = t(), c = Kt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (qt(i, c) || Mt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function Dt(e, t) {
  const n = _r(e), r = Ct(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Fe(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Fe(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Fd({ groupId: n.id }).getLayout(), l = Vn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), c = Kt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  qt(i, c) || Mt(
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
function Ml(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = _r(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Dt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Dt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Dt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Dt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Dt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = _r(t), o = Ct(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        Fe(l, "Matching separator not found");
        const c = i.get(l);
        Fe(c, "Matching panels not found");
        const u = c[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Fe(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Dt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = _r(t).separators.map(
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
        e.preventDefault(), Dt(t, -100);
        break;
      }
    }
}
function xl(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Gt(), n = ya(e, t), r = /* @__PURE__ */ new Map();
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
function zd({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: s,
  prevCursorFlags: a
}) {
  let i = 0;
  n.forEach((c) => {
    const { group: u, groupSize: d } = c, { orientation: f, panels: p } = u, { disableCursor: k } = u.mutableState;
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: w,
      groupSize: y,
      layout: S,
      separatorToPanels: E
    } = b;
    if (w && S && E) {
      const M = Vn({
        delta: g,
        initialLayout: m,
        panelConstraints: w,
        pivotIndices: c.panels.map((P) => p.indexOf(P)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (qt(M, S)) {
        if (g !== 0 && !k)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Ad : _d;
              break;
            }
            case "vertical": {
              i |= g < 0 ? $d : Ld;
              break;
            }
          }
      } else
        Mt(c.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: w,
          groupSize: y,
          layout: M,
          separatorToPanels: E
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= a & pl : l |= i & pl, t.movementY === 0 ? l |= a & gl : l |= i & gl, pE(l), pa(e);
}
function Rl(e) {
  const t = Gt(), n = Wt();
  switch (n.state) {
    case "active":
      zd({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Pl(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Wt(), n = Gt();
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
          const a = Ct(s.group.id, !0);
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
      zd({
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
      const s = ya(e, n);
      s.length === 0 ? t.state !== "inactive" && cn({
        cursorFlags: 0,
        state: "inactive"
      }) : cn({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), pa(e.currentTarget);
      break;
    }
  }
}
function Il(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Wt().state) {
      case "hover":
        cn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Nl(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Od(e.currentTarget) && e.preventDefault();
}
function Al(e) {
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
function PE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = hn({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Je(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function IE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function NE({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, s = 0, a = !1;
  const i = /* @__PURE__ */ new Map(), l = [];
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
        l.push(d.id), s += f;
        break;
      }
    }
  }
  if (!a || l.length === 0)
    return r;
  const c = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), s > 0)
    for (const d of l) {
      const f = r[d] ?? 0;
      u[d] = Je(
        f / s * c
      );
    }
  else {
    const d = Je(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function AE(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const en = /* @__PURE__ */ new Map();
function _E(e) {
  let t = !0;
  Fe(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((k) => {
    for (const g of k) {
      const { borderBoxSize: m, target: b } = g;
      if (b === e.element) {
        if (t) {
          const v = hn({ group: e });
          if (v === 0)
            return;
          const w = Ct(e.id);
          if (!w)
            return;
          const y = xs(e), S = w.defaultLayoutDeferred ? Al(y) : w.layout, E = NE({
            group: e,
            nextGroupSize: v,
            prevGroupSize: w.groupSize,
            prevLayout: S
          }), M = Kt({
            layout: E,
            panelConstraints: y
          });
          if (!w.defaultLayoutDeferred && qt(w.layout, M) && IE(
            w.derivedPanelConstraints,
            y
          ) && w.groupSize === v)
            return;
          Mt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: y,
            groupSize: v,
            layout: M,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        PE(e, b, m);
    }
  });
  s.observe(e.element), e.panels.forEach((k) => {
    Fe(
      !r.has(k.id),
      `Panel ids must be unique; id "${k.id}" was used more than once`
    ), r.add(k.id), k.onResize && s.observe(k.element);
  });
  const a = hn({ group: e }), i = xs(e), l = e.panels.map(({ id: k }) => k).join(",");
  let c = e.mutableState.defaultLayout;
  c && (AE(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Al(i), d = Kt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  en.set(
    f,
    (en.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return Id(e).forEach((k) => {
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
    ), o.add(k.id), k.element.addEventListener("keydown", Ml);
  }), en.get(f) === 1 && (f.addEventListener("contextmenu", vl, !0), f.addEventListener("dblclick", El, !0), f.addEventListener("pointerdown", xl, !0), f.addEventListener("pointerleave", Rl), f.addEventListener("pointermove", Pl), f.addEventListener("pointerout", Il), f.addEventListener("pointerup", Nl, !0)), function() {
    t = !1, en.set(
      f,
      Math.max(0, (en.get(f) ?? 0) - 1)
    ), bE(e), e.separators.forEach((k) => {
      k.element.removeEventListener("keydown", Ml);
    }), en.get(f) || (f.removeEventListener(
      "contextmenu",
      vl,
      !0
    ), f.removeEventListener(
      "dblclick",
      El,
      !0
    ), f.removeEventListener(
      "pointerdown",
      xl,
      !0
    ), f.removeEventListener("pointerleave", Rl), f.removeEventListener("pointermove", Pl), f.removeEventListener("pointerout", Il), f.removeEventListener("pointerup", Nl, !0)), s.disconnect();
  };
}
function $E() {
  const [e, t] = _({}), n = $(() => t({}), []);
  return [e, n];
}
function ba(e) {
  const t = sc();
  return `${e ?? t}`;
}
const Jt = typeof window < "u" ? Le : C;
function Fn(e) {
  const t = A(e);
  return Jt(() => {
    t.current = e;
  }, [e]), $(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function wa(...e) {
  return Fn((t) => {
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
function va(e) {
  const t = A({ ...e });
  return Jt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Hd = Xt(null);
function LE(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: gE
  });
  $s(t, () => n.current, []), Jt(() => {
    Object.assign(
      n.current,
      Fd({ groupId: e })
    );
  });
}
function Ud({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: s,
  groupRef: a,
  id: i,
  onLayoutChange: l,
  onLayoutChanged: c,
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
  }), g = Fn((T) => {
    qt(k.current.onLayoutChange, T) || (k.current.onLayoutChange = T, l == null || l(T));
  }), m = Fn(
    (T, x) => {
      qt(k.current.onLayoutChanged, T) || (k.current.onLayoutChanged = T, c == null || c(T, { isUserInteraction: x }));
    }
  ), b = ba(i), v = A(null), [w, y] = $E(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = wa(v, s);
  LE(b, a);
  const M = Fn(
    (T, x) => {
      const N = Wt(), D = wl(T), O = Ct(T);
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
  ), P = va({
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
        return x.panels = Rs(u, [
          ...x.panels,
          T
        ]), y(), () => {
          x.panels = x.panels.filter(
            (N) => N !== T
          ), y();
        };
      },
      registerSeparator: (T) => {
        const x = S.current;
        return x.separators = Rs(u, [
          ...x.separators,
          T
        ]), y(), () => {
          x.separators = x.separators.filter(
            (N) => N !== T
          ), y();
        };
      },
      updatePanelProps: (T, { disabled: x }) => {
        const N = S.current.panels.find(
          (z) => z.id === T
        );
        N && (N.panelConstraints.disabled = x);
        const D = wl(b), O = Ct(b);
        D && O && Mt(D, {
          ...O,
          derivedPanelConstraints: xs(D)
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
    [M, b, y, u, P]
  ), R = A(null);
  return Jt(() => {
    const T = v.current;
    if (T === null)
      return;
    const x = S.current;
    let N;
    if (P.defaultLayout !== void 0 && Object.keys(P.defaultLayout).length === x.panels.length) {
      N = {};
      for (const J of x.panels) {
        const Y = P.defaultLayout[J.id];
        Y !== void 0 && (N[J.id] = Y);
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
    const O = _E(D), { defaultLayoutDeferred: z, derivedPanelConstraints: H, layout: U } = Ct(D.id, !0);
    !z && H.length > 0 && (g(U), m(U, !1));
    const K = ga(b, (J) => {
      const { defaultLayoutDeferred: Y, derivedPanelConstraints: re, layout: de } = J.next;
      if (Y || re.length === 0)
        return;
      const ge = D.panels.map(({ id: fe }) => fe).join(",");
      D.mutableState.layouts[ge] = de, re.forEach((fe) => {
        if (fe.collapsible) {
          const { layout: _e } = J.prev ?? {};
          if (_e) {
            const oe = Ve(
              fe.collapsedSize,
              de[fe.panelId]
            ), ue = Ve(
              fe.collapsedSize,
              _e[fe.panelId]
            );
            oe && !ue && (D.mutableState.expandedPanelSizes[fe.panelId] = _e[fe.panelId]);
          }
        }
      });
      const pe = Wt().state !== "active";
      g(de), pe && m(de, J.isUserInteraction);
    });
    return () => {
      R.current = null, O(), K();
    };
  }, [
    o,
    b,
    m,
    g,
    u,
    w,
    P
  ]), C(() => {
    const T = R.current;
    T && (T.mutableState.defaultLayout = n, T.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Hd.Provider, { value: I, children: /* @__PURE__ */ h(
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
Ud.displayName = "Group";
function ka() {
  const e = Tt(Hd);
  return Fe(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function CE(e, t) {
  const { id: n } = ka(), r = A({
    collapse: Co,
    expand: Co,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Co
  });
  $s(t, () => r.current, []), Jt(() => {
    Object.assign(
      r.current,
      Bd({ groupId: n, panelId: e })
    );
  });
}
function Ps({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: s,
  elementRef: a,
  groupResizeBehavior: i = "preserve-relative-size",
  id: l,
  maxSize: c = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: p,
  ...k
}) {
  const g = !!l, m = ba(l), b = va({
    disabled: s
  }), v = A(null), w = wa(v, a), {
    getPanelStyles: y,
    id: S,
    orientation: E,
    registerPanel: M,
    updatePanelProps: P
  } = ka(), I = d !== null, R = Fn(
    (D, O, z) => {
      d == null || d(D, l, z);
    }
  );
  Jt(() => {
    const D = v.current;
    if (D !== null) {
      const O = {
        element: D,
        id: m,
        idIsStable: g,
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
          maxSize: c,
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
    g,
    c,
    u,
    R,
    M,
    b
  ]), C(() => {
    P(m, { disabled: s });
  }, [s, m, P]), CE(m, f);
  const T = () => {
    const D = y(S, m);
    if (D)
      return JSON.stringify(D);
  }, x = Vt(
    (D) => ga(S, D),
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
      ref: w,
      style: {
        ...OE,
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
Ps.displayName = "Panel";
const OE = {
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
function DE({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, s;
  const a = e[n], i = t.find(
    (l) => l.panelId === n
  );
  if (i) {
    const l = i.maxSize, c = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    s = Kt({
      layout: Vn({
        delta: c - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Kt({
      layout: Vn({
        delta: l - a,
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
function jd({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const l = ba(s), c = va({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, p] = _("inactive"), [k, g] = _(!1), m = A(null), b = wa(m, o), {
    disableCursor: v,
    id: w,
    orientation: y,
    registerSeparator: S,
    updateSeparatorProps: E
  } = ka(), M = y === "horizontal" ? "vertical" : "horizontal";
  Jt(() => {
    const R = m.current;
    if (R !== null) {
      const T = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: R,
        id: l
      }, x = S(T), N = mE(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (z) => z.separator === T
            ) ? O.next.state : "inactive"
          );
        }
      ), D = ga(
        w,
        (O) => {
          const { derivedPanelConstraints: z, layout: H, separatorToPanels: U } = O.next, K = U.get(T);
          if (K) {
            const J = K[0], Y = K.indexOf(J);
            d(
              DE({
                layout: H,
                panelConstraints: z,
                panelId: J.id,
                panelIndex: Y
              })
            );
          }
        }
      );
      return () => {
        N(), D(), x();
      };
    }
  }, [w, l, S, c]), C(() => {
    E(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, E]);
  let P;
  n && !v && (P = "not-allowed");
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
      "data-testid": l,
      id: l,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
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
jd.displayName = "Separator";
const Sa = 30, Ta = 65, Yn = 50, BE = 100 - Ta, FE = 100 - Sa;
function zE(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ta, Math.max(Sa, t)) : Yn;
}
function Ea(e) {
  return 100 - e;
}
function tn(e) {
  return `${e}%`;
}
const Ma = "reader-document", Gn = "reader-assistant", Wd = "retainpdf.reader.ai-split-layout.v1", HE = {
  [Ma]: Ea(Yn),
  [Gn]: Yn
};
function xa(e) {
  const t = zE(e == null ? void 0 : e[Gn]);
  return {
    [Ma]: Ea(t),
    [Gn]: t
  };
}
function UE() {
  try {
    const e = JSON.parse(localStorage.getItem(Wd) || "null");
    return xa(e);
  } catch {
    return HE;
  }
}
function jE(e) {
  try {
    localStorage.setItem(Wd, JSON.stringify(xa(e)));
  } catch {
  }
}
function Oo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = xa(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Gn]}vw`
  );
}
function WE() {
  const e = A(null), [t] = _(UE);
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
    Oo(e.current, o), s.isUserInteraction && jE(o);
  }, []);
  return /* @__PURE__ */ L(
    Ud,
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
          Ps,
          {
            id: Ma,
            defaultSize: tn(Ea(Yn)),
            minSize: tn(BE),
            maxSize: tn(FE)
          }
        ),
        /* @__PURE__ */ h(
          jd,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ps,
          {
            id: Gn,
            defaultSize: tn(Yn),
            minSize: tn(Sa),
            maxSize: tn(Ta)
          }
        )
      ]
    }
  );
}
function qE({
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
function KE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(qE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Re, { children: [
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
function XE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function VE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function YE() {
  const [e, t] = _(!1), n = sc(), r = A(null), o = ar(), s = W(() => [...mg, ...ew(o)], [o]);
  return C(() => {
    if (!e) return;
    const a = (l) => {
      const c = r.current;
      c && l.target instanceof Node && !c.contains(l.target) && t(!1);
    }, i = (l) => {
      l.key === "Escape" && (l.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", a), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", a), window.removeEventListener("keydown", i);
    };
  }, [e]), C(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || XE(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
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
        children: /* @__PURE__ */ h(kc, { ...Te, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: VE(i.keys).map(({ text: l, key: c }) => c ? /* @__PURE__ */ h("kbd", { children: l }, l) : /* @__PURE__ */ h("em", { children: l }, l)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const GE = ["source", "sideBySide", "translated"], JE = { source: "", translated: "", sideBySide: "" };
function ZE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = $r(e.sourceUrl), n = $r(e.translatedUrl);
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
function QE(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? ZE(e) : JE,
    [e]
  ), o = W(
    () => GE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = $(async (a) => {
    if (!e) return;
    const i = $r(r[a]);
    if (!(!i || t.has(a)))
      try {
        const l = e.jobId ? Rh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Ih(
          e.fetchProtected,
          i,
          l,
          l,
          null,
          (c) => n((u) => {
            const d = new Set(u);
            return c ? d.add(a) : d.delete(a), d;
          })
        );
      } catch (l) {
        const c = l instanceof Error ? l.message : "下载失败";
        Nh(c), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const eM = {
  source: cc,
  sideBySide: uc,
  translated: dc
}, tM = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function nM(e) {
  const t = Qe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = QE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const l = If[i], c = $r(r[i]), u = s.has(i), d = !!c && !u, f = d ? "" : Nf(i, r), p = eM[i];
    return /* @__PURE__ */ L(
      "button",
      {
        type: "button",
        id: `reader-download-${i}`,
        className: `reader-download-action${u ? " is-busy" : ""}`,
        disabled: !d,
        "aria-label": d ? `下载${l.label}` : f,
        onClick: () => {
          a(i);
        },
        children: [
          /* @__PURE__ */ h(p, { ...Te, "aria-hidden": !0 }),
          /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
              tM[i],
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
const rM = "retainpdf:reader:bookmarks:v1:", oM = 200;
function Ra() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function qd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${rM}${t}` : "";
}
function sM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function zn(e, t = Ra()) {
  const n = qd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = sM(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Is = /* @__PURE__ */ new Set();
function aM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Is.add(n), () => {
    Is.delete(n);
  };
}
function Ns(e, t, n) {
  const r = qd(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, oM);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Is]) s(e);
  return o;
}
function iM(e, t, n = "", { storage: r = Ra(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = zn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Ns(e, s.filter((i) => i.page !== a), r) : Ns(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function lM(e, t, n = Ra()) {
  return Ns(e, zn(e, n).filter((r) => r.page !== t), n);
}
function Kd(e, t) {
  var r, o, s, a;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const l = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(l) || l > t) continue;
    const c = `${((s = i.translated) == null ? void 0 : s.text) || i.markdown || ((a = i.source) == null ? void 0 : a.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!c) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || l > n.page || l === n.page && u >= n.order) && (n = { page: l, order: u, text: c });
  }
  return n ? n.text.slice(0, 60) : "";
}
function fo(e, t) {
  const [n, r] = _(() => zn(e));
  C(() => (r(zn(e)), aM(e, () => r(zn(e)))), [e]);
  const o = $((a) => {
    r(iM(e, a, Kd(t, a)));
  }, [e, t]), s = $((a) => r(lM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function cM({ filled: e }) {
  return e ? /* @__PURE__ */ h(ih, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(lh, { ...Te, "aria-hidden": !0 });
}
function uM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = fo(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), l = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), c = !!l, u = (l == null ? void 0 : l.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Ft,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${c ? " is-marked" : ""}`,
      "aria-pressed": c,
      "aria-label": c ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: c ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(cM, { filled: c })
    }
  ) });
}
const _l = ["ask"];
function dM(e) {
  const t = (n) => {
    const r = _l.indexOf(n.id);
    return r < 0 ? _l.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Jn = Xt(null), fM = ["ink", "ask"];
function un({
  place: e,
  active: t = null,
  extensions: n = uo,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? dM(n) : n, [i, l] = _(null), c = ar(), u = Tt(Jn), d = e === "compare" || u == null ? void 0 : u.part, f = (v) => !d || !!o || fM.includes(v) === (d === "bar"), p = (v) => {
    var w;
    return (((w = c.find((y) => y.id === v)) == null ? void 0 : w.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e && !(r != null && r.includes(y.key)) && (!o || o.includes(y.key)) && f(y.key));
  }, k = () => l(null), g = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const w of p(v)) {
        if (`${v}:${w.key}:popup` === i && w.popup) return w.popup(k);
        if (`${v}:${w.key}:dropdown` === i && w.dropdown) return w.dropdown(k);
      }
    return null;
  })(), m = A(null);
  C(() => {
    if (!i) return;
    const v = (y) => {
      var S;
      (S = m.current) != null && S.contains(y.target) || k();
    }, w = (y) => {
      y.key === "Escape" && k();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", w), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", w);
    };
  }, [i]);
  const b = a.map((v) => {
    const w = p(v.id), y = e === "side" && !o && d !== "bar" ? ha([v]) : [];
    return !w.length && !y.length ? null : /* @__PURE__ */ L(Xr, { children: [
      w.map((S) => {
        var P;
        const E = `${v.id}:${S.key}`, M = S.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Ft,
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
                  l((T) => T === `${E}:popup` ? null : `${E}:popup`);
                  return;
                }
                (I = S.onClick) == null || I.call(S), k(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Xo, { ...Cr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(M, { ...Te, "aria-hidden": !0 })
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
              onClick: () => l((I) => I === `${E}:dropdown` ? null : `${E}:dropdown`),
              children: /* @__PURE__ */ h(Xo, { ...Cr, "aria-hidden": !0 })
            }
          ) : null
        ] }, E);
      }),
      y.length ? /* @__PURE__ */ h(rE, { active: t, tabs: y, named: d === "more" }) : null
    ] }, v.id);
  }).filter(Boolean);
  return b.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    b,
    g ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: g }) : null
  ] }) : null;
}
function hM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function $l({ close: e, ...t }) {
  var a, i;
  const n = Qe(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (l) => () => {
    l(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Ft,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: hM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(ch, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Ft,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(uh, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Ft,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(dh, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function mM({ mode: e = "compare", ...t }) {
  var d;
  const n = Qe(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Ot, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : jm(r), i = s ? !s.shut && s.zoom > 0.86 : r > Bc + 1e-3, l = s ? !s.shut && s.zoom < 3.99 : r < eo - 1e-3, c = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : c ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Q,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Fr(r, -1)),
        children: /* @__PURE__ */ h(bc, { ...Te, "aria-hidden": !0 })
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
        disabled: !l,
        onClick: () => s ? s.onZoom(1) : o(Fr(r, 1)),
        children: /* @__PURE__ */ h(wc, { ...Te, "aria-hidden": !0 })
      }
    )
  ] });
}
function pM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = _(!1), [a, i] = _(`${e}`);
  C(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const l = () => {
    if (s(!1), !r || n <= 0)
      return;
    const c = Number(`${a}`.trim());
    r(Gc(c, n));
  };
  return o ? /* @__PURE__ */ L(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (c) => {
        c.preventDefault(), l();
      },
      children: [
        /* @__PURE__ */ h(
          rr,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: a,
            autoFocus: !0,
            onChange: (c) => i(c.target.value.replace(/[^\d]/g, "")),
            onBlur: l,
            onKeyDown: (c) => {
              c.key === "Escape" && (c.preventDefault(), s(!1), i(`${e}`));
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
const gM = 14;
function yM(e, t, n) {
  return t + 2 * (Math.max(e, n) + gM);
}
function bM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function wM(e, t) {
  const [n, r] = _(0), o = A([]);
  Le(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const l = (c) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${c}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = yM(l("start"), l("center"), l("end")), r(bM(n, o.current, i.clientWidth));
  }, a = A(s);
  return a.current = s, Le(() => {
    a.current();
  }), Le(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(() => a.current());
    for (const c of [i, ...i.children]) l.observe(c);
    return () => l.disconnect();
  }, [e]), n;
}
const vM = 72, kM = 2e3, SM = 24, Ll = 0.08;
function TM(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Ll, right: o - (o - r) * Ll }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function EM(e) {
  return e >= SM ? !1 : e <= -40 ? !0 : null;
}
function MM(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(or())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return TM({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function xM(e) {
  const [t, n] = _(!0), [r, o] = _(""), s = A({ near: !1, keyboard: !1, since: 0 });
  return C(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const l = s.current;
    l.since = performance.now();
    let c = i.getBoundingClientRect().bottom;
    const u = () => {
      c = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, p = !0;
    const k = (y) => {
      p = y, n(y);
    }, g = (y) => {
      const S = y.target;
      if (!(S instanceof HTMLElement) || !S.classList.contains(Us)) return;
      const E = { top: S.scrollTop, height: S.scrollHeight }, M = d;
      if (d = E, !M || M.height !== E.height) return;
      const P = E.top - M.top;
      f = Math.sign(P) === Math.sign(f) ? f + P : P;
      const I = EM(f);
      I !== null && (I ? k(!0) : !l.near && !l.keyboard && performance.now() - l.since >= kM && (p && o(MM(a, i).join(" ")), k(!1)));
    }, m = (y) => {
      y.pointerType !== "touch" && (l.near = c - y.clientY < vM, l.near && k(!0));
    }, b = () => {
      l.near = !1;
    }, v = (y) => {
      l.keyboard = y.target instanceof Element && y.target.matches(":focus-visible"), l.keyboard && k(!0);
    }, w = () => {
      l.keyboard = !1;
    };
    return a.addEventListener("focusin", v), a.addEventListener("focusout", w), a.addEventListener("pointerdown", w), i.addEventListener("scroll", g, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", b), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", v), a.removeEventListener("focusout", w), a.removeEventListener("pointerdown", w), i.removeEventListener("scroll", g, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", b), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function RM(e) {
  var g;
  const t = Qe(), n = bn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), l = (g = e.book) != null && g.on ? e.book : null, c = A(null), u = A(null), d = wM(c, l ? "book" : "pages"), { shown: f, covering: p } = xM(c), k = /* @__PURE__ */ h(mM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: c, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": l ? "true" : void 0, "data-revealed": f || l ? "true" : "false", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", "data-fades": p.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        uM,
        {
          scope: e.bookmarkScope,
          currentPage: s,
          pageTo: l == null ? void 0 : l.pageTo,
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
        l ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: l.shut, onClick: () => l.onTurn(-1), children: /* @__PURE__ */ h(Ds, { ...Te, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(pM, { currentPage: s, pageTo: l == null ? void 0 : l.pageTo, numPages: a, onGoToPage: i }),
        l ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: l.shut ? "翻开（→）" : "往后翻（→）", disabled: !l.shut && l.pageTo >= a, onClick: () => l.onTurn(1), children: /* @__PURE__ */ h(yc, { ...Te, "aria-hidden": !0 }) }) : null
      ] }),
      l == null ? void 0 : l.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h($l, { spread: e.spread, book: e.book }) : null,
      d < 2 ? k : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", "data-fades": p.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(Jn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Kb, { children: (m) => /* @__PURE__ */ L(Re, { children: [
        d > 1 ? k : null,
        /* @__PURE__ */ h($l, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(Jn.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Ft, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, v;
          m(), (v = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || v.click();
        }, children: /* @__PURE__ */ h(kc, { ...Te, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(YE, {}) })
    ] })
  ] });
}
function Cl(e) {
  var t, n;
  return jc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function PM(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: Cl(Ge(e))
  }));
  C(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Cl(Ge(e))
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
const As = "download-toast";
function IM({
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
function NM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    qo.dismiss(As);
    return;
  }
  qo.custom(
    () => /* @__PURE__ */ h(IM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: As, duration: 1 / 0 }
  );
}
function AM() {
  const e = $((t) => {
    t && (t.setState = NM, t.hide = () => qo.dismiss(As));
  }, []);
  return /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h(Uf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ol = { itemId: null, origin: null };
function _M() {
  let e = Ol;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ol : { itemId: n, origin: r };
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
const Dl = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, $M = [];
function LM({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(Q, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(gc, { ...Te, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function CM({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: s,
  term: a,
  focusSignal: i = 0,
  pinned: l = !1,
  bookmarkPane: c,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var P;
  const p = ((P = Qe()) == null ? void 0 : P.regions) ?? $M, k = W(() => Hg(p, a), [p, a]), [g, m] = _(-1);
  C(() => m(-1), [a]);
  const b = A(null), v = A(null), w = A(n);
  w.current = n, C(() => {
    if (l) return;
    const I = (T) => {
      var N, D;
      const x = T.target;
      !x || (N = v.current) != null && N.contains(x) || (D = x.closest) != null && D.call(x, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, R = (T) => {
      T.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", I, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", I, !0), document.removeEventListener("keydown", R);
    };
  }, [l]);
  const y = A(null);
  C(() => {
    var I;
    e === "search" && ((I = b.current) == null || I.focus());
  }, [e, i]), C(() => {
    var I, R, T;
    e === "search" && g >= 0 && ((T = (R = (I = y.current) == null ? void 0 : I.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || T.call(R, { block: "nearest" }));
  }, [e, g]);
  const S = (I) => {
    const R = k[I];
    R && (m(I), r(R.itemId));
  }, E = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], M = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: v, className: "reader-finder", "data-finder-tab": M, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Dl[M]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((I) => /* @__PURE__ */ L(Q, { className: "reader-finder-tab", role: "tab", "aria-selected": M === I, onClick: () => t(I), children: [
        Dl[I],
        I === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, I)) }),
      /* @__PURE__ */ h(Q, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(xt, { ...Te, "aria-hidden": !0 }) })
    ] }),
    M === "bookmarks" ? c : M === "visited" ? u : M === "issues" ? d : null,
    M !== "search" ? null : /* @__PURE__ */ L(Re, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          rr,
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
              ro(I.nativeEvent) || (I.key === "Enter" ? (I.preventDefault(), S(Ug(g, k.length, I.shiftKey))) : I.key === "Escape" && (I.preventDefault(), l ? I.currentTarget.blur() : n())), I.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: k.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${k.length >= 200 ? "200+ 处，只列前 200 处" : `${k.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: y, className: "reader-finder-list", children: k.map((I, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Q, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === g ? "true" : void 0, onClick: () => S(R), children: [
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
const OM = { part: "bar" }, DM = ["ask"];
function BM({ active: e, margins: t = !1 }) {
  const n = Qe(), r = A(null), o = ar().some(({ contribution: c }) => {
    var u;
    return (u = c.margin) == null ? void 0 : u.length;
  }), s = Zk(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = _(!1), l = W(() => ({ part: "more", close: () => i(!1) }), []);
  return C(() => {
    if (!a) return;
    const c = () => i(!1), u = (f) => {
      var p;
      (p = r.current) != null && p.contains(f.target) || c();
    }, d = (f) => {
      f.key === "Escape" && c();
    };
    return document.addEventListener("pointerdown", u, !0), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u, !0), document.removeEventListener("keydown", d);
    };
  }, [a]), /* @__PURE__ */ L("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": s ? "true" : void 0, "data-open": a ? "true" : void 0, children: [
    s ? null : /* @__PURE__ */ h(Jn.Provider, { value: OM, children: /* @__PURE__ */ h(un, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      Q,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((c) => !c),
        children: s ? /* @__PURE__ */ h(Ds, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(fc, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !a,
        onClick: (c) => {
          c.target.closest("button:not([aria-expanded])") && i(!1);
        },
        children: [
          /* @__PURE__ */ L(Jn.Provider, { value: l, children: [
            s ? /* @__PURE__ */ h(un, { place: "side", only: DM }) : null,
            /* @__PURE__ */ h(un, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(nM, {})
        ]
      }
    )
  ] });
}
const Bl = 4, FM = 0.25;
function zM(e, t, n) {
  const r = [];
  for (const i of [...e].sort((l, c) => l - c)) {
    const l = r[r.length - 1];
    l && i - l.left <= Bl ? l.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: l } of r)
    l < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * FM) && s.push(i);
  const a = s.filter((i) => i <= t + Bl).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const HM = 4e3;
function UM({ next: e, onDone: t }) {
  const n = A(null);
  C(() => {
    const a = setTimeout(t, HM), i = (l) => {
      var c;
      (c = n.current) != null && c.contains(l.target) || t();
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
function jM({ bar: e, onDone: t, ref: n }) {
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
            title: Yu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ca(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Os, { ...Ae, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Cs;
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
const WM = ".textLayer", Fl = 8, qM = 36, zl = 56, KM = 56, XM = 28, VM = 18, YM = 54;
function Xd(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function GM(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function JM(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function ZM(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Hl(e, t) {
  const n = Xd(e), r = n == null ? void 0 : n.closest(WM), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = GM(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), l = s.slice(i, Math.min(s.length, a + 61)), c = bv(JM(l), a - i);
  if (!c) return null;
  const u = ZM(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function QM(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Hl(t.startContainer, "start"), r = Hl(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function ex(e, t, n) {
  var l, c;
  const r = e.closest(`[${De}]`), o = r == null ? void 0 : r.closest(`.${dt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (l = globalThis.matchMedia) != null && l.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((c = n.current) == null ? void 0 : c.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = zM(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - VM;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= YM ? i : null;
}
function tx({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = _(null), [l, c] = _(null), u = $(() => c(null), []), d = A(null), f = A(null), p = $(() => {
    var x;
    o.current = 0;
    const g = t.current;
    if (!g) return;
    const m = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null, b = Wu(m), v = b.length && m ? jt(Xd(m.getRangeAt(0).startContainer)) : null, w = v ? b.flatMap((N) => v.project(N) ?? []) : b, y = v ? [] : w, S = g.getBoundingClientRect();
    for (; g.children.length > y.length; ) g.lastElementChild.remove();
    if (y.forEach((N, D) => {
      const O = g.children[D] ?? g.appendChild(document.createElement("div"));
      O.className = "reader-selection-band", O.style.left = `${N.left - S.left}px`, O.style.top = `${N.top - S.top}px`, O.style.width = `${N.right - N.left}px`, O.style.height = `${N.bottom - N.top}px`;
    }), !n.current) return;
    const E = zt(m);
    if (!E || !w.length) {
      n.current = !1, i(null);
      return;
    }
    const M = w[0], P = w[w.length - 1], I = (Math.min(...w.map((N) => N.left)) + Math.max(...w.map((N) => N.right))) / 2 - S.left, R = M.top - S.top - Fl - qM, T = v ? null : ex(E.layer, M.left, f);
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
        const U = (D.length + 1) * XM, K = (M.top + M.bottom) / 2 - S.top;
        z = { left: T - S.left, top: Math.min(Math.max(K - U / 2, zl), S.height - U - KM) };
      } else {
        const U = ((H = d.current) == null ? void 0 : H.offsetWidth) || 220;
        z = { left: Math.min(Math.max(I, U / 2 + 8), S.width - U / 2 - 8), top: R >= zl ? R : P.bottom - S.top + Fl };
      }
      return N && N.text === E.text && N.aside === O && Math.abs(N.left - z.left) < 0.5 && Math.abs(N.top - z.top) < 0.5 ? N : { aside: O, ...z, text: E.text, page: E.page, pane: E.pane, actions: D };
    });
  }, []), k = $(() => {
    o.current || (o.current = requestAnimationFrame(p));
  }, [p]);
  return C(() => {
    const g = t.current, m = g == null ? void 0 : g.parentElement, b = g == null ? void 0 : g.closest(`.${Oc}`);
    if (!g || !m) return;
    const v = () => {
      b && delete b.dataset.selectPane;
    }, w = (M) => {
      var R, T, x;
      const P = M.target;
      if (P && ((R = d.current) != null && R.contains(P))) return;
      n.current = !1, i(null);
      const I = (x = (T = P == null ? void 0 : P.closest) == null ? void 0 : T.call(P, `[${De}][${Oe}]`)) == null ? void 0 : x.getAttribute(Oe);
      r.current = !!(I || jt(P)) && M.button === 0, b && I && M.button === 0 && (b.dataset.selectPane = I);
    }, y = (M) => {
      var R;
      v();
      const P = r.current;
      if (r.current = !1, M.button !== 0 || !P) return;
      const I = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null;
      zt(I) && (QM(I), n.current = !0, k());
    }, S = (M) => {
      const P = zt();
      !P || !M.clipboardData || (M.clipboardData.setData("text/plain", P.text), M.preventDefault(), no({ text: P.text, page: P.page, pane: P.pane }));
    }, E = (M) => {
      M.key === "Escape" && n.current && (M.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", w, !0), window.addEventListener("pointerup", y), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", k), document.addEventListener("copy", S), document.addEventListener("keydown", E), m.addEventListener("scroll", k, { capture: !0, passive: !0 }), window.addEventListener("resize", k), () => {
      v(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", w, !0), window.removeEventListener("pointerup", y), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", k), document.removeEventListener("copy", S), document.removeEventListener("keydown", E), m.removeEventListener("scroll", k, { capture: !0 }), window.removeEventListener("resize", k);
    };
  }, [k]), /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      jM,
      {
        ref: d,
        bar: a,
        onDone: (g) => {
          n.current = !1, i(null), c(g.then ? { aside: a.aside, left: a.left, top: a.top, action: g.then } : null);
        }
      }
    ) : null,
    l && !a ? /* @__PURE__ */ h(UM, { next: l, onDone: u }) : null
  ] });
}
function nx(e) {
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
function rx(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const ox = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, sx = ["failed", "content", "layout"];
function ax(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ix(e, t, n) {
  const r = nx(e), [o, s] = _(-1);
  C(() => s(-1), [r]);
  const a = $((l) => {
    const c = r[l];
    !c || !n || (s(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, C(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || ax(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, k = rx(u, d, f, c.shiftKey);
      k < 0 || (c.preventDefault(), p(k));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: a };
}
function lx({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = We(a), l = Ls(a, r), c = [];
  return o && to(i) && c.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), l && c.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      au(l).then((u) => {
        u && no({ text: l, page: n, pane: r });
      });
    }
  }), s && c.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), c;
}
function cx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ux(e) {
  var r, o;
  if (e.shiftKey || cx(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Us}`)) && !jt(t)) return null;
  const n = Number((o = (r = Xn(e).target) == null ? void 0 : r.closest(`[${De}]`)) == null ? void 0 : o.getAttribute(De)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const dx = [];
function fx({
  menu: e,
  onClose: t,
  blockActions: n = dx,
  actions: r,
  sections: o
}) {
  const s = A(null);
  if (C(() => {
    if (!e) return;
    const c = (d) => {
      var f;
      (f = s.current) != null && f.contains(d.target) || t();
    }, u = (d) => {
      d.key === "Escape" && (d.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", c, !0), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c, !0), document.removeEventListener("keydown", u);
    };
  }, [e, t]), Le(() => {
    const c = s.current;
    if (!c) return;
    const u = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    u > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - u)}px`);
  }, [e]), !e) return null;
  const a = 380, i = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), l = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (r.length ? 40 : 0) - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: s, className: "reader-ink-menu", style: { left: i, top: l }, "data-ink-menu": "true", children: [
    [["这一段", n], ["书页", r]].map(([c, u]) => u.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": c, children: u.map((d) => /* @__PURE__ */ L(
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
    )) }, c) : null),
    o.map((c) => /* @__PURE__ */ h(Xr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function hx({ edit: e }) {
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
const Vd = "retainpdf:reader:doc-theme:v1", Ul = "data-reader-doc";
function Yd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function mx(e = Yd()) {
  try {
    return (e == null ? void 0 : e.getItem(Vd)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function px(e, t = Yd()) {
  try {
    t == null || t.setItem(Vd, e);
  } catch {
  }
}
function jl(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ul, "dark") : t.removeAttribute(Ul));
}
function gx() {
  const [e, t] = _(() => mx());
  C(() => {
    jl(e);
  }, [e]), C(() => () => jl("light"), []);
  const n = $(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return px(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function yx({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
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
function bx({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    sx.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          ox[o],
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
function wx(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function vx(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function kx({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = wx(t, s.page);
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
                vx(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function Sx({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, k = Qe(), g = bn(), m = (g == null ? void 0 : g.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ h(Re, { children: s ? /* @__PURE__ */ h(
    CM,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ h(
        yx,
        {
          scope: t,
          regions: k == null ? void 0 : k.regions,
          currentPage: m,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        kx,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ h(bx, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function Tx({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Re, { children: n ? /* @__PURE__ */ h(
    YS,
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
function Ex(e) {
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
const Mx = 720;
function xx(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Mx;
}
function Rx(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Px(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = _(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Ex({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Qp({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  C(() => {
    s(!1);
  }, [e.viewStateKey]), C(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return C(() => {
    d.current !== e.viewStateKey && ng({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Ix(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = eg(e.liveTranslation), i = $(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [l, c] = _(null);
  C(() => {
    s === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = l !== e.viewStateKey && rg({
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
const Gd = 36, Wl = 0.2;
function Nx(e, t, n) {
  const r = e.map(({ top: i, bottom: l, width: c }) => ({ top: i + (l - i) * Wl, bottom: l - (l - i) * Wl, width: c })), o = Math.min(n, t + Gd);
  let s = Math.min(t, n), a = 1 / 0;
  for (let i = s; i <= o; i += 1) {
    const l = r.reduce((c, u) => u.top < i && u.bottom > i ? c + u.width : c, 0);
    if (!(l >= a) && (s = i, a = l, !l)) {
      const c = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + c) / 2));
    }
  }
  return s;
}
const Ax = ".reader-layout-line, .textLayer span:not(.markedContent)";
function _x(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(Ax)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Gd ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Jd = 240, $x = 9, Lx = 96, Cx = 84, Zd = ".reader-margin, .reader-split, .reader-text-hover-layer";
function _s(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function ql(e, t) {
  _s(t);
  for (const n of e.children) {
    if (n.matches(Zd)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var l, c;
      (l = o[i]) != null && l.width && o[i].height && ((c = a.getContext("2d")) == null || c.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function Ox({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const l = A(null), c = A(null), u = A(null), [d, f] = _(null), [p, k] = _(0), [g, m] = _({ left: 0, width: 0 }), b = o ? 0 : p;
  Le(() => {
    var I;
    const y = (I = l.current) == null ? void 0 : I.parentElement, S = y == null ? void 0 : y.closest(".reader-stage");
    if (!y || !S) return;
    const E = t ? t.y * n : e * n + $x;
    f(Nx(_x(y, E), E, n));
    const M = y.getBoundingClientRect(), P = S.getBoundingClientRect();
    m({ left: P.left - M.left, width: P.width });
  }, [e, t == null ? void 0 : t.y, n]), Le(() => {
    const y = c.current;
    if (!y || d === null) return;
    const S = () => k(y.offsetHeight), E = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(E);
    const M = new ResizeObserver(S);
    return M.observe(y), () => {
      cancelAnimationFrame(E), M.disconnect();
    };
  }, [d]), Le(() => {
    var P;
    const y = (P = l.current) == null ? void 0 : P.parentElement, S = u.current;
    if (!y || !S || d === null) return;
    if (ql(y, S), typeof MutationObserver > "u") return () => _s(S);
    let E = 0;
    const M = new MutationObserver((I) => {
      E || I.every(({ target: R }) => {
        var T;
        return R === y || ((T = R instanceof Element ? R : R.parentElement) == null ? void 0 : T.closest(Zd));
      }) || (E = requestAnimationFrame(() => {
        E = 0, ql(y, S);
      }));
    });
    return M.observe(y, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(E), M.disconnect(), _s(S);
    };
  }, [d]);
  const v = A(i);
  v.current = i, Le(() => {
    var S;
    const y = (S = l.current) == null ? void 0 : S.parentElement;
    !y || d === null || (y.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${b}px)`, v.current({ at: d, height: b }));
  }, [d, b]), Le(() => {
    var S;
    const y = (S = l.current) == null ? void 0 : S.parentElement;
    return () => {
      y == null || y.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const w = d !== null && p > 0 && !o;
  return C(() => {
    if (!w) return;
    const y = setTimeout(() => {
      var T, x;
      const S = (T = l.current) == null ? void 0 : T.closest(".reader-react-scroll-shell"), E = (x = c.current) == null ? void 0 : x.getBoundingClientRect();
      if (!S || !E) return;
      const M = S.getBoundingClientRect(), P = E.bottom - (M.bottom - Cx), I = E.top - M.top - Lx, R = I < 0 ? I : Math.min(P, I);
      (R > 0 || I < 0) && S.scrollBy({ top: R, behavior: "smooth" });
    }, Jd);
    return () => clearTimeout(y);
  }, [w]), /* @__PURE__ */ L(
    "div",
    {
      ref: l,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: b }, children: /* @__PURE__ */ L(
          "div",
          {
            ref: c,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (y) => y.stopPropagation(),
            onKeyDown: (y) => {
              y.key === "Escape" && (y.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ h(Q, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": b ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (y) => {
          y.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const nn = 22, Kl = 3, Dx = 14, Bx = 8, Xl = { start: -12, lane: 4, end: 21 }, Fx = Ir(0);
function zx(e, t, n) {
  const [r, o] = _(Fx);
  return Le(() => {
    var c;
    const s = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => o((u) => {
      const d = oa(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${dt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(() => bh(a));
    return l.observe(i), () => l.disconnect();
  }, [e, t, n]), r;
}
function Hx(e) {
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
function Ux(e, t) {
  const [n, r] = _(() => /* @__PURE__ */ new Map()), o = A(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([l, c]) => i.get(l) === c) ? i : s);
  }, Le(() => {
    o.current();
  }), C(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function jx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function Wx(e) {
  const t = A(null), [, n] = _(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return C(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Jd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const qx = 18;
function Kx(e, t, n, r) {
  const o = A({ entries: n, height: r });
  o.current = { entries: n, height: r }, C(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (l) => {
      var p, k;
      if (l.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((k = (p = globalThis.getSelection) == null ? void 0 : p.call(globalThis)) == null ? void 0 : k.isCollapsed) === !1) return;
      const u = l.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: m }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + qx, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (l.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function Xx({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = A(null), { room: s, side: a, width: i } = zx(o, n, r), l = e.find((y) => y.open) ?? null, c = s === "wide" ? (l == null ? void 0 : l.key) ?? null : null, [u, d] = Hx(c), f = Ux(o, s === "wide"), p = s === "split", [k, g] = _(null), m = Wx(p ? l : null), [b, v] = _(null);
  Kx(o, p, e, t);
  const w = W(() => {
    const y = e.map(({ key: E, y: M }) => ({
      key: E,
      at: Math.max(0, Math.round(M * t) - Kl),
      height: E === c ? Math.max(nn, d) + Dx : s === "wide" ? Math.max(nn, f.get(E) ?? nn) + Bx : nn
    })), S = p && b ? y.findIndex(({ key: E }) => E === (m == null ? void 0 : m.key)) : -1;
    return b && S >= 0 ? vw(y, { at: b.at, gap: b.height, open: S }) : c ? Ni(y, c) : kw(Ni(y), y, t);
  }, [e, t, c, d, p, b, m == null ? void 0 : m.key, s, f]);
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
        "data-open": c ? "true" : void 0,
        style: s === "wide" ? { width: i } : void 0,
        children: [
          s === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: y, y: S }, E) => /* @__PURE__ */ h("path", { "data-open": y === c ? "true" : void 0, "data-over": y === k ? "true" : void 0, d: Sw(S * t + nn / 2 - Kl, (w.get(y) ?? 0) + nn / 2, { ...Xl, end: Xl.end - (E > 8 ? 7 : 0) }) }, y)) }) : null,
          e.map((y, S) => {
            const { key: E, kind: M, title: P, meta: I, label: R, away: T, toggle: x } = y, N = y.open && (Ur(s) || !T);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": E, "data-kind": M, "data-open": N ? "true" : void 0, style: { top: w.get(E) }, onPointerEnter: () => g(E), onPointerLeave: () => g(null), children: [
              /* @__PURE__ */ L(
                Q,
                {
                  className: "reader-margin-head",
                  "aria-expanded": N,
                  "aria-label": R,
                  title: s === "wide" ? void 0 : R,
                  onPointerDown: (D) => D.stopPropagation(),
                  onClick: () => !Ur(s) && T ? T() : x(!N),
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
                  children: y.body(s !== "wide")
                }
              ) : null
            ] }, E);
          })
        ]
      }
    ),
    p && m ? /* @__PURE__ */ h(
      Ox,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !l,
        onClose: () => m.toggle(!1),
        onGap: v,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function Vx(e, t, n = !1) {
  const r = e.flatMap(({ contribution: s }) => s.margin ?? []);
  if (!r.length) return [];
  const o = !n && e.some(({ contribution: s }) => s.rulerNames);
  return [{
    id: "margin",
    render: ({ page: s, pane: a, width: i, height: l }) => {
      if (n && !t && a === "source") return null;
      const c = jx(r, s, a, t || n);
      return c.length ? /* @__PURE__ */ h(Xx, { entries: c, width: i, height: l, names: o }) : null;
    }
  }];
}
function Yx({ page: e, onRemove: t }) {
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
function Gx(e, t) {
  const { bookmarks: n, remove: r } = fo(e);
  return W(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(Yx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function Jx() {
  const [e] = _(Xb), t = rw(e), n = Zb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Zx(e, t, n) {
  const r = A(e);
  C(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Qx(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: s,
  closeAssistant: a,
  openAssistant: i,
  visiblePdfMode: l,
  changeWorkspace: c,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: p,
  panelHost: k = null,
  goToPage: g,
  setNotesPinned: m
}) {
  const { session: b, panes: v } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const y = $(() => w.current, []), S = W(() => ({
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
    goToPage: g ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: k,
    notesPin: { on: e.shell.notesRoom > 0, fits: e.shell.notesFit, set: m },
    visibleMode: l,
    setWorkspace: c,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: y,
    translatedPane: p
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
    g,
    e.sourceOnly,
    e.liveTranslationAvailable,
    s,
    a,
    i,
    l,
    c,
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
  ]), { contributionStore: E, contributions: M, reserveRight: P } = t, I = l !== "compare", R = e.shell.notesRoom > 0 && (I || v.mountTranslated), T = Gx(e.viewStateKey, I), x = W(
    () => [...Vb(M), ...Vx(M, I, R), ...T ? [T] : []],
    [M, I, R, T]
  ), N = W(() => Qb(M), [M]), D = W(() => Jb(M), [M]), O = W(() => Yb(M), [M]), z = Gb(M);
  return { readerApi: S, contributionStore: E, contributions: M, pageLayers: x, compareVersion: N, textMarks: D, menuSections: O, pointerTakenId: z, reserveRight: P };
}
function eR() {
  try {
    return Ze().translationEdit ?? null;
  } catch {
    return null;
  }
}
const tR = "这本书正在处理（翻译或排版），处理完才能改。", nR = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function rR({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = eR(), a = `${e || ""}`.trim(), i = !!(s && a && r), l = qg(a), c = !t || Un(t), u = Jg(n), [d, f] = _(""), [p, k] = _(null), [g, m] = _(() => /* @__PURE__ */ new Map()), [b, v] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, y] = _(() => /* @__PURE__ */ new Map()), [S, E] = _({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  C(() => {
    k(null), M.drafts.clear(), M.generation.current = null, y(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [a]), C(() => {
    if (f(""), !i || l || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((z) => {
      O || f(`${z || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, l, s, a]), C(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !c) return;
    let O = !1;
    return s.fetchRevisions(d).then((z) => {
      O || m(Zg(z, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, c]);
  const P = S.phase === "running" && S.seenActive;
  C(() => {
    if (S.phase === "running") {
      if (!c) {
        P || E({ phase: "running", seenActive: !0 });
        return;
      }
      P && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, P, c, t]);
  const I = W(() => {
    const O = new Map(g);
    if (b.renderedAt === u)
      for (const [z, H] of b.edits) O.set(z, H);
    return O;
  }, [g, b, u]), R = $((O) => {
    const z = `${O || ""}`.trim();
    z && k({ itemId: z, page: Kg(z) });
  }, []), T = $(() => k(null), []), x = $((O, z) => {
    v((H) => {
      const U = new Map(H.renderedAt === u ? H.edits : []);
      return U.set(O, z), { renderedAt: u, edits: U };
    }), y((H) => new Map(H).set(O, (H.get(O) || 0) + 1));
  }, [u]), N = $(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await s.rerender(a), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), D = l ? nR : !c || S.phase === "running" || S.phase === "submitting" ? tR : "";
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
    savedCounts: w,
    markSaved: x,
    rerender: S,
    startRerender: N
  }), [i, D, s, d, p, R, T, M, I, w, x, S, N]);
}
function oR(e, t) {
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
function sR(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = rR({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, l = r.regions, c = s.memory.drafts, u = $((f, p) => {
    tu(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), a(f));
  }, [l, a, t, i, c]);
  oR(s.available ? u : null, n);
  const d = W(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, k] of s.savedCounts) f.set(p, (f.get(p) || 0) + k);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const aR = 3e3;
function iR({ documentId: e, ready: t, onMade: n }) {
  const [r, o] = _("idle"), [s, a] = _(""), [i, l] = _(null), [c, u] = _(null), d = A(n);
  d.current = n;
  const f = A(e);
  f.current = e, C(() => {
    o("idle"), a(""), l(null), u(null);
  }, [e]), C(() => {
    var m, b;
    if (!t || !e) return;
    let g = !1;
    return (b = (m = Lt()) == null ? void 0 : m.study) == null || b.pending(e).then((v) => {
      g || !v || (l((w) => w ?? v), o("making"));
    }).catch(() => {
    }), () => {
      g = !0;
    };
  }, [e, t]), C(() => {
    if (!i) return;
    let g = !1, m;
    const b = async () => {
      var w, y;
      const v = await (((y = (w = Lt()) == null ? void 0 : w.study) == null ? void 0 : y.state(i.jobIds)) ?? Promise.resolve("failed")).catch(() => "running");
      if (!g) {
        if (v === "running") {
          m = setTimeout(b, aR);
          return;
        }
        if (l(null), v === "failed") {
          o("failed"), a("学习版没生成成");
          return;
        }
        o("idle"), u(i), d.current(i);
      }
    };
    return b(), () => {
      g = !0, clearTimeout(m);
    };
  }, [i]);
  const p = $(() => {
    var m;
    const g = (m = Lt()) == null ? void 0 : m.study;
    !g || !e || (o("making"), a(""), g.start(e).then((b) => {
      f.current === e && l(b);
    }, (b) => {
      f.current === e && (o("failed"), a((b == null ? void 0 : b.message) || "学习版没生成成"));
    }));
  }, [e]), k = $(() => {
    o((g) => g === "failed" ? "idle" : g), a("");
  }, []);
  return { phase: r, error: s, made: c, start: p, dismiss: k };
}
function lR({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function cR() {
  var t;
  const e = (t = globalThis.document) == null ? void 0 : t.activeElement;
  return !!(e != null && e.closest("input, textarea, [contenteditable='true']"));
}
function uR({ documentId: e, jobId: t, versions: n, page: r, mode: o, translated: s }) {
  var N;
  const a = A(r);
  a.current = r;
  const { currentVersionId: i, loaded: l } = n, [c, u] = _(!1), [d, f] = _(""), [p, k] = _(!1), g = A(0), m = A(!1);
  C(() => {
    g.current += 1, m.current = !1, u(!1), f(""), k(!1);
  }, [e, t]), C(() => {
    o !== "translated" && (m.current = !1);
  }, [o]);
  const b = s && l && !!e && !!((N = Lt()) != null && N.study), v = iR({
    documentId: e,
    ready: b && !n.study,
    onMade: (D) => {
      m.current && !cR() ? S(!0, D) : k(!0), m.current = !1;
    }
  }), w = n.study ?? v.made, y = lR({ study: w, readingVersionId: n.readingVersionId }, t), S = (D, O) => {
    const z = Lt();
    if (!z) return;
    const H = ++g.current;
    u(!0), f(""), k(!1), (async () => {
      const K = i !== O.versionId, J = D ? O.versionId : K ? i : zf(e), Y = await z.resolveJob(e, J);
      if (!Y) throw new Error(D ? "学习版还没生成好。" : "没有能读的译文。");
      return await z.select(e, J), D && K && Hf(e, i), Y;
    })().then((K) => {
      var Y, re;
      if (H !== g.current) return;
      u(!1);
      const J = (Y = globalThis.location) == null ? void 0 : Y.href;
      J && ((re = globalThis.history) == null || re.replaceState(globalThis.history.state, "", Vu(J, K, a.current)));
    }).catch((K) => {
      H === g.current && (u(!1), f((K == null ? void 0 : K.message) || "换不过去，请稍后再试。"));
    });
  }, { phase: E, start: M, dismiss: P } = v, I = $((D) => {
    if (D || (k(!1), P()), !w) {
      m.current = D, D && E !== "making" && M();
      return;
    }
    D !== y && !c && S(D, w);
  }, [e, w, i, y, c, E, M, P]), R = w ? p && !y ? "fresh" : "ready" : E === "idle" ? "none" : E, T = !!w || b, x = d || v.error;
  return W(() => T ? { on: y, busy: c, error: x, state: R, choose: I } : null, [T, y, c, x, R, I]);
}
const dR = "reader-finder-input";
function fR(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function hR(e, t = typeof window > "u" ? null : window) {
  C(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!fR(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(dR) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Qd = "retainpdf.reader.sidebar.v1", mR = ["search", "bookmarks", "visited", "issues"], pR = 900;
function gR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Qd)) || "{}");
    return { tab: mR.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function yR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Qd, JSON.stringify(e));
  } catch {
  }
}
function bR() {
  const e = `(min-width: ${pR}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function wR(e, t) {
  const [n] = _(gR), [r, o] = _(null), [s, a] = _(n.tab), l = bR(), c = $((E) => {
    o(E), E && a(E);
  }, []);
  C(() => {
    yR({ tab: r || s });
  }, [r, s]);
  const u = $(() => o((E) => E ? null : s), [s]), d = $((E) => {
    o((M) => M === E ? null : E), a(E);
  }, []), [f, p] = _(""), [k, g] = _("");
  C(() => {
    const E = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => g(E), E ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [m, b] = _(0), v = $(() => {
    c("search"), b((E) => E + 1);
  }, [c]);
  hR(v);
  const w = $(() => {
    l || o(null);
  }, [l]), y = $((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), w();
  }, [e.jumpToAnchor, w, t]), S = $((E) => {
    t == null || t("书签"), e.goToPage(E), w();
  }, [e.goToPage, w, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: k,
    findFocus: m,
    jumpFromFinder: y,
    jumpToPageFromFinder: S
  };
}
const vR = 1500, kR = 30, SR = 450, Vl = { back: [], forward: [], visited: [] };
function ef(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, kR);
}
function TR(e, t, n) {
  const r = ef(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function ER(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function MR(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function xR({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(Vl), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), l = A(null);
  C(() => {
    o(Vl), a.current = 0;
  }, [n]), C(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = $(() => sn(s.current.shellEl, s.current.pane), []), u = $((g) => Ht(s.current.shellEl, g, "auto", s.current.pane), []), d = $((g) => {
    if (i.current) return;
    const m = c();
    if (!m) return;
    const b = Date.now(), v = b - a.current < vR;
    a.current = b, o((w) => TR(w, { ...m, at: b, source: "跳走前" }, v)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const w = c();
      w && !i.current && o((y) => ({ ...y, visited: ef(y.visited, { ...w, at: Date.now(), source: g }) }));
    }, SR);
  }, [c]), f = $((g, m) => (...b) => {
    d(g), m(...b);
  }, [d]), p = $((g) => {
    const m = c();
    if (!m) return !1;
    const b = ER(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, g);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [c, u]);
  C(() => {
    const g = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || MR(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [p]);
  const k = $(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: k };
}
const RR = 250, PR = 6, IR = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function NR(e) {
  const [t, n] = _(null), r = A(e);
  return r.current = e, C(() => {
    let o = null, s = null, a = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), s = null, !a) return;
      const { from: m, release: b } = a;
      a = null;
      let v = 0;
      const w = () => {
        if (!r.current.restore(m) && v < 6) {
          v += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      w(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var v, w;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (w = (v = m.target) == null ? void 0 : v.closest) == null ? void 0 : w.call(v, IR);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: b }, c(), o = window.setTimeout(() => {
        var E, M;
        o = null;
        const y = r.current.here();
        if (!s || !y) return;
        const S = r.current.pause();
        a = { from: y, release: S }, n(y.page), (M = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || M.removeAllRanges(), s.target.click();
      }, RR));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > PR && (c(), s = null);
    }, p = () => {
      a ? u() : (c(), s = null);
    }, k = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, g = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", k, !0), window.addEventListener("keydown", g, !0), () => {
      c(), l != null && window.clearTimeout(l), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", k, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function AR({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function _R(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ks(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function $R(e, t) {
  return t === null || e !== t;
}
function LR(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  C(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ge(e.viewStateKey), a = _R({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: qs()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      $R(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const CR = [];
function OR(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = $((m, b) => {
    r((v) => ({ ...v, [b]: { url: o.current[b], nodes: m } }));
  }, []), a = W(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : CR;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = _(0), u = $((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, c((v) => v + 1);
  }, []), [d, f] = _(null), p = $((m) => f(m), []), k = $(() => f(null), []);
  C(() => f(null), [e.viewStateKey]);
  const g = W(() => {
    const m = (b, v) => {
      const w = i.current[b];
      return w && w.url === v ? w.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: k, zoomDocuments: g };
}
const tf = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Pa = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], gI = (e) => {
  var t;
  return ((t = tf.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, yI = (e) => {
  var t;
  return ((t = Pa.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, DR = Vs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Re, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Yl = tf.map(({ key: e, label: t }) => ({ value: e, label: t })), Gl = Pa.map(({ key: e, label: t }) => ({ value: e, label: t }));
function BR({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = _(!1), i = A(null);
  return C(() => {
    if (!s) return;
    const l = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || a(!1);
    }, c = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), a(!1));
    };
    return document.addEventListener("pointerdown", l, !0), window.addEventListener("keydown", c, !0), () => {
      document.removeEventListener("pointerdown", l, !0), window.removeEventListener("keydown", c, !0);
    };
  }, [s]), /* @__PURE__ */ L("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((l) => !l), children: /* @__PURE__ */ h(fh, { ...Te, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(po, { label: "纸", value: e, options: DR, columns: Vs.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(po, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Yl, columns: Yl.length, onChange: (l) => o({ window: l }) }),
        /* @__PURE__ */ h(po, { label: "灯", value: r ? n.lamp : "", options: Gl, columns: Gl.length, onChange: (l) => o({ lamp: l }) })
      ] })
    ] }) : null
  ] });
}
function nf() {
  const e = ar();
  return W(() => {
    var n, r, o, s;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      words: ((s = t.find((a) => a.words)) == null ? void 0 : s.words) ?? (() => null),
      paint: (a, i) => t.flatMap((l) => {
        var c;
        return [...((c = l.paint) == null ? void 0 : c.call(l, a, i)) ?? []];
      })
    };
  }, [e]);
}
const FR = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function zR({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: l, onPaper: c, shut: u, onShut: d }) {
  const { ink: f, notes: p } = nf();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(td, { ink: f, titles: FR }),
    t || !p ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(hc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(mc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(hh, { ...Te, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(mh, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(BR, { paper: l, onPaper: c, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(ph, { ...Te, "aria-hidden": !0 }) })
  ] }) : null;
}
const HR = 120, Jl = 12, UR = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Er(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, l] = e[(o + 1) % e.length], c = Math.sign((i - s) * (n - a) - (l - a) * (t - s));
    if (c && r && c !== r) return !1;
    r || (r = c);
  }
  return r !== 0;
}
function jR(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Jl && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Jl) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Er(t, o, e.top) || Er(t, o, e.bottom) || Er(t, e.left, s) || Er(t, e.right, s)) return !0;
  }
  return !1;
}
function WR(e, t, n) {
  const r = () => e.querySelectorAll(UR);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: l } = t.getBoundingClientRect(), c = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - l, right: d.right - i, bottom: d.bottom - l };
      return [u, jR(f, a.book, a.things)];
    });
    for (const [u, d] of c) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, HR));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const qR = 5, Do = [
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
], Zl = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function KR({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: l }) {
  const c = A(null), u = A(null), d = a ? "pad" : lo(t);
  C(() => {
    const y = () => {
      var E, M;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((P) => [P.key, P]));
      for (const P of ((M = c.current) == null ? void 0 : M.querySelectorAll("[data-desk]")) ?? []) {
        const I = S.get(P.dataset.desk ?? "");
        if (P.hidden = !I, !I) continue;
        const R = `translate(${(I.x - I.w / 2).toFixed(1)}px, ${(I.y - I.h / 2).toFixed(1)}px) rotate(${I.turn.toFixed(3)}rad)`;
        P.style.transform !== R && Object.assign(P.style, { transform: R, width: `${I.w.toFixed(1)}px`, height: `${I.h.toFixed(1)}px` });
      }
    };
    return y(), l(y);
  }, [l, e, s]), C(() => {
    var y;
    return (y = e.current) == null ? void 0 : y.desk.lay(s);
  }, [e, s]), C(() => {
    var y, S;
    (y = e.current) == null || y.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), C(() => {
    const y = () => {
      var R;
      const E = c.current;
      if (!E) return;
      const [M, P, I] = ps("var(--bg)", E);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(io.map((T) => [T, ps(`var(--${T})`, E)])), M + P + I < 300);
    };
    y();
    const S = new MutationObserver(y);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (y) => {
    if (y === "lamp" || y === "shade") {
      o();
      return;
    }
    if (y === "pad") {
      i(!a);
      return;
    }
    i(!1), t && Qu(t, y === "cup" ? null : y);
  }, p = (y) => {
    const S = c.current.getBoundingClientRect();
    return [y.clientX - S.left, y.clientY - S.top];
  }, k = (y) => (S) => {
    var R;
    const E = (R = e.current) == null ? void 0 : R.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [M, P] = p(S), I = E.footOf(y);
    u.current = { thing: y, x: M, y: P, dx: I[0] - M, dy: I[1] - P, moved: !1 };
  }, g = (y) => {
    var P, I, R;
    const S = u.current, [E, M] = p(y);
    if (!S || !y.buttons) {
      const T = v(y.currentTarget.dataset.desk ?? "", [E, M]);
      y.currentTarget.title = w(T), (P = e.current) == null || P.desk.hover(T);
      return;
    }
    !S.moved && Math.hypot(E - S.x, M - S.y) < qR || (S.moved = !0, (I = c.current) == null || I.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(S.thing, E + S.dx, M + S.dy));
  }, m = () => {
    var y, S, E;
    (y = c.current) == null || y.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, b = (y) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? v(y, [S.x, S.y]) : y);
  }, v = (y, [S, E]) => {
    var M, P;
    return ((M = Do.find((I) => I.key === y)) == null ? void 0 : M.thing) === "cup" ? ((P = e.current) == null ? void 0 : P.desk.penAt(S, E)) ?? y : y;
  }, w = (y) => {
    var S;
    return y === "lamp" || y === "shade" ? `${n ? Zl[r][1] : Zl[r][0]}（按住能挪）` : d && (y === d || y === "cup") ? "放回去（Esc）" : ((S = Do.find((E) => E.key === y)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Do.filter(({ thing: y }) => y === "pad" ? s : t || y === "lamp").map(({ key: y, thing: S, label: E }) => {
    var P;
    const M = S === "lamp";
    return /* @__PURE__ */ h(
      Q,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": y,
        "aria-label": y === "lamp" ? (P = Pa.find((I) => I.key === r)) == null ? void 0 : P.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": M ? n : y === "cup" ? void 0 : d === y,
        title: w(y),
        onPointerDown: k(S),
        onPointerMove: g,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var I;
          return (I = e.current) == null ? void 0 : I.desk.hover(null);
        },
        onClick: b(y)
      },
      y
    );
  }) });
}
function XR({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Qe()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (C(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, l] = r.line, c = Kd(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, l - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, l - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      c ? /* @__PURE__ */ h("span", { children: c }) : null
    ] })
  ] });
}
function VR({ stage: e, bookmarks: t, onFrame: n }) {
  const r = A(null), o = t.map(({ page: a }) => a).join();
  C(() => {
    var a;
    (a = e.current) == null || a.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), C(() => {
    const a = () => {
      var i, l;
      for (const c of ((i = r.current) == null ? void 0 : i.querySelectorAll("[data-flag]")) ?? []) {
        const u = (l = e.current) == null ? void 0 : l.flagBox(c.dataset.flag);
        if (c.hidden = !u, !u) continue;
        const d = `translate(${(u.l - 3).toFixed(1)}px, ${(u.t - 3).toFixed(1)}px)`;
        c.style.transform !== d && Object.assign(c.style, { transform: d, width: `${(u.r - u.l + 6).toFixed(1)}px`, height: `${Math.max(0, u.b - u.t + 3).toFixed(1)}px` });
      }
    };
    return a(), n(a);
  }, [e, n, o]);
  const s = (a) => () => {
    var i;
    return (i = e.current) == null ? void 0 : i.raiseFlag(a);
  };
  return /* @__PURE__ */ h("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: a, label: i }) => {
    const l = `b${a}`, c = `第 ${a} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ h(
      Q,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-flag": l,
        "aria-label": `书签：${c}`,
        title: c,
        onPointerEnter: s(l),
        onPointerLeave: s(null),
        onFocus: s(l),
        onBlur: s(null),
        onClick: () => {
          var u;
          return (u = e.current) == null ? void 0 : u.openAt(a);
        }
      },
      l
    );
  }) });
}
const Ye = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Mr = 0.03, YR = 5e-3, Bo = { wide: 0.03, high: 0.034 }, rf = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ia = (e) => !e.source && !e.anchor.selectedText, GR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function of(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const JR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function sf(e, t, n = (Ye.wide - 2 * Ye.pad) / Ye.font, r = Ye.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let l = "";
    for (const c of i.match(JR) ?? []) {
      if (!l || t((l + c).trimEnd()) <= n) {
        for (l += c; t(l.trimEnd()) > n && [...l].length > 1; ) {
          let u = [...l].length - 1;
          for (; u > 1 && t([...l].slice(0, u).join("")) > n; ) u -= 1;
          o.push([...l].slice(0, u).join("")), l = [...l].slice(u).join("");
        }
        continue;
      }
      o.push(l.trimEnd()), l = c.trimStart();
    }
    if (o.push(l.trimEnd()), o.length > r) break;
  }
  if (o.length <= r) return o;
  const s = o.slice(0, r);
  let a = [...s[r - 1]];
  for (; a.length && t(`${a.join("")}…`) > n; ) a = a.slice(0, -1);
  return s[r - 1] = `${a.join("")}…`, s;
}
const Zn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function af(e, t, n) {
  const r = (2 * Ye.pad + Math.max(Ye.minLines, t) * Ye.font * Ye.line) / n, o = e ?? { x: 1 - Ye.wide / 2 - 0.02, y: 0.04 };
  return { x: Zn(o.x - Ye.wide / 2, 0, 1 - Ye.wide), y: Zn(o.y, 0, 1 - r), w: Ye.wide, h: r };
}
function lf(e, t, n) {
  const r = Bo.high / t;
  return { x: n ? 1 - Bo.wide : 0, y: Zn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Bo.wide, h: r };
}
function ZR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: l = () => 0 }) {
  const c = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ia(u)) {
      c.push({ id: u.id, kind: "tab", lines: [], box: lf(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = sf(of(u.body), o), k = af(d ? a : u.anchor.point, p.length, n), g = l(u.id), m = g > 0 ? { up: g, box: { ...k, h: Math.max(YR / n, k.h * Math.cos(g * Math.PI / 2)) } } : { box: k, corner: { x: k.x + k.w - Mr, y: k.y + k.h - Mr / n, w: Mr, h: Mr / n } };
    c.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return c.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function QR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function eP({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function tP(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Zn(e.x, 0, 1), y: Zn(e.y, 0, 1) },
    selectedText: ""
  };
}
let xr;
const Rr = /* @__PURE__ */ new Map();
function cf(e) {
  const t = Rr.get(e);
  if (t !== void 0) return t;
  if (xr ?? (xr = document.createElement("canvas").getContext("2d")), !xr) return [...e].length;
  xr.font = `100px ${rf}`;
  const n = xr.measureText(e).width / 100;
  return Rr.size > 5e3 && Rr.clear(), Rr.set(e, n), n;
}
const Ql = 900;
class nP {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (Ql + 40)}px`, s.pieces = oP(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Ql / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(De, `${t}`), s.setAttribute(Oe, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Hn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
      const l = i.bottom - i.top;
      return s >= i.left - l && s <= i.right + l && a >= i.top - 0.6 * l && a <= i.bottom + 0.6 * l;
    });
  }
  /** 这一处压着 pattern 认的词。 */
  onWord(t, n, r, o) {
    const s = this.pages.get(t);
    if (!s || !o) return !1;
    const { left: a, top: i } = s.slot.getBoundingClientRect();
    return !!yd(s.slot, o, a + n * s.width, i + r * s.height);
  }
  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(t, n, r) {
    const o = this.pages.get(t);
    if (!(o != null && o.pieces.length)) return null;
    const s = n * o.width, a = r * o.height;
    let i = null, l = 1 / 0;
    for (const c of o.pieces) {
      const u = Math.max(0, c.left - s, s - c.right), d = Math.max(0, c.top - a, a - c.bottom), f = d === 0 && u < o.width / 4 ? u / 100 : u + 3 * d;
      f < l && ([i, l] = [c, f]);
    }
    return i ? { node: i.node, offset: sP(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = rP(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function rP(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function ec(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function oP(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function sP(e, t) {
  var l;
  const n = document.createRange(), r = (c) => (n.setStart(e, 0), n.setEnd(e, c), n.getBoundingClientRect().right);
  let o = 0, s = e.length;
  for (; s - o > 1; ) {
    const c = o + s >> 1;
    r(c) <= t ? o = c : s = c;
  }
  const a = o ? r(o) : ((l = e.parentElement) == null ? void 0 : l.getBoundingClientRect().left) ?? 0, i = t > (a + r(s)) / 2 ? s : o;
  return /[\uDC00-\uDFFF]/.test(e.data[i] ?? "") ? i + 1 : i;
}
const aP = 420, Fo = 3, zo = 9, uf = 5, iP = 16, lP = 28, cP = 34, tc = (e) => e.pointerType === "mouse" ? uf : iP;
class uP {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], tc(t))) {
      rn(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const l = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (l && (o != null && o.sheet)) {
      rn(), this.doing = { kind: "stick", id: a };
      return;
    }
    const c = l && !s ? o == null ? void 0 : o.at(l) : null;
    if (l && c) {
      rn(), this.doing = { kind: "note", id: a, note: c, flip: !!c.up || eP(c, l.x, l.y), grab: [l.x - c.box.x - c.box.w / 2, l.y - c.box.y], moved: !1 };
      return;
    }
    if (l && s && n) {
      if (rn(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(l);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(l.page, l.x, l.y)) {
        const f = this.text.wordAt(l.page, l.x, l.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: l.page, from: f, words: !0, mark: !0 }, Ho(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: l.page }, this.live = { page: l.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: gs[s], points: [[l.x, l.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = rn(), d = l && !s && this.text.onText(l.page, l.x, l.y) ? this.text.caretAt(l.page, l.x, l.y) : null;
    if (l && d) {
      const f = { kind: "maybe", id: a, down: t, page: l.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(l), aP)), this.doing = f;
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
      if (this.stage.pointEdge([t.clientX, t.clientY], tc(t), lP) || !this.stage.hitPage(t.clientX, t.clientY)) return;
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
        s.points = od(s.points, nc(r.x), nc(r.y)), this.changed();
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && rn();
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
    if (n.pointEdge([t.clientX, t.clientY], uf)) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    const { ink: o, marker: s, pane: a, notes: i } = this.tools(), l = !!(o != null && o.tool || i != null && i.sheet);
    l && (n.hover.target = 0);
    const c = (l ? n.flying : n.inTheAir) ? null : n.spotAt(t.clientX, t.clientY);
    if (i != null && i.sheet) {
      r.cursor = n.desk.follows ? "none" : c ? "copy" : "default";
      return;
    }
    if (!(o != null && o.tool) && c && (i != null && i.at(c))) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    if (o != null && o.tool) {
      r.cursor = n.desk.follows ? "none" : c ? o.tool === "eraser" ? "cell" : "crosshair" : "default";
      return;
    }
    !c || !this.text.onText(c.page, c.x, c.y) || (n.hover.target = 0, r.cursor = s != null && s.at(c.page, a, c.x, c.y) || this.onWord(c) ? "pointer" : "text");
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
    const a = ec(s.start, n.from.start) ? s.start : n.from.start, i = ec(n.from.end, s.end) ? s.end : n.from.end;
    Ho(a, i);
  }
  /** 按在选区的把手上：另一头不动。 */
  gripAt(t, n) {
    var i, l;
    const r = (i = globalThis.getSelection) == null ? void 0 : i.call(globalThis);
    if (!(r != null && r.rangeCount) || r.isCollapsed) return null;
    const o = r.getRangeAt(0);
    if (o.startContainer.nodeType !== 3 || o.endContainer.nodeType !== 3) return null;
    const s = { node: o.startContainer, offset: o.startOffset }, a = { node: o.endContainer, offset: o.endOffset };
    for (const [c, u] of [[a, s], [s, a]]) {
      const d = (l = c.node.parentElement) == null ? void 0 : l.closest(".reader-book-flat-page"), f = d && this.text.pageOfSlot(d);
      if (!f) return null;
      const p = c.node.parentElement.getBoundingClientRect(), k = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(c.node, c.offset), g.collapse(!0);
      const m = g.getBoundingClientRect().left || p.right, b = this.stage.pointOf(f.page, (m - k.left) / f.width, ((c === s ? p.top : p.bottom) - k.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < cP) return { page: f.page, from: { start: u, end: u } };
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
    var l;
    const { ink: n, marker: r, pane: o } = this.tools();
    if (((l = this.doing) == null ? void 0 : l.kind) !== "erase" || !n) return;
    const s = this.text.slotOf(t.page), a = rd(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
    if (a.length) {
      const c = new Set(this.doing.strokes.map(({ id: u }) => u));
      this.doing.strokes.push(...n.strokes.filter(({ id: u }) => a.includes(u) && !c.has(u))), n.erase(a);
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
const nc = (e) => Math.min(1, Math.max(0, e));
function Ho(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function rn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const dP = 206, dn = 10, df = 60;
function fP({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: l, setError: c } = s;
  C(() => {
    if (!l || a) return;
    const p = setTimeout(() => c(""), 5e3);
    return () => clearTimeout(p);
  }, [l, a, c]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === $t ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return l ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: l }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(mP, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(hP, { ...f, sheet: Ia(u), children: /* @__PURE__ */ h(is, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function ff(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? af(t.point, n, o) : lf(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Kr = (e, t, n) => Math.max(t, Math.min(e, n));
function hP({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return Le(() => {
    const a = () => {
      const c = s.current, u = ff(e.current, t, Ye.minLines, r), d = c == null ? void 0 : c.parentElement;
      if (!c || !d || (c.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - c.offsetWidth - 8 : u.x + u.w + 8;
      c.style.left = `${Kr(p, dn, d.clientWidth - c.offsetWidth - dn)}px`, c.style.top = `${Kr(u.y, dn, d.clientHeight - c.offsetHeight - df)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const l = n(a);
    return () => {
      i.disconnect(), l();
    };
  }, [e, t, n, r]), /* @__PURE__ */ h("div", { ref: s, className: "reader-book-note", children: o });
}
function mP({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, l = A(null), c = A(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = A(!1), p = A(!1), k = A(r);
  k.current = r;
  const g = A({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: y } = g.current, S = w.trim();
    try {
      if (!r && S) {
        let { id: E } = await y.create(t, S);
        s.push({ undo: () => y.drop(E), redo: async () => {
          ({ id: E } = await y.create(t, S));
        } });
      } else r && !S ? await y.remove(r.id) : r && S !== r.body && await y.updateBody(r.id, S);
      p.current || y.close();
    } catch {
      f.current = !1;
    }
  }, b = A(m);
  b.current = m;
  const v = A(!1);
  return C(() => {
    a ? v.current = !0 : v.current && b.current();
  }, [a]), C(() => (p.current = !1, () => {
    var w;
    p.current = !0, g.current.text.trim() !== (((w = k.current) == null ? void 0 : w.body) ?? "") && b.current();
  }), []), Le(() => {
    const w = c.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Le(() => {
    const w = sf(of((r == null ? void 0 : r.body) ?? ""), cf).length;
    let y = !0;
    const S = () => {
      var N, D, O;
      const P = l.current, I = P == null ? void 0 : P.parentElement, R = ff(e.current, t, w, !0);
      if (!P || !I || (P.style.visibility = R ? "" : "hidden", !R)) return;
      const T = Math.max(R.w, dP);
      if (P.style.width = `${T}px`, P.style.fontSize = `${T / Ye.wide * Ye.font}px`, P.style.left = `${Kr(R.x + (R.w - T) / 2, dn, I.clientWidth - T - dn)}px`, P.style.top = `${Kr(R.y, dn, I.clientHeight - P.offsetHeight - df)}px`, !y) return;
      y = !1, P.style.setProperty("--from", `${R.w / T}`), (N = c.current) == null || N.focus({ preventScroll: !0 });
      const x = ((D = c.current) == null ? void 0 : D.value.length) ?? 0;
      (O = c.current) == null || O.setSelectionRange(x, x);
    };
    S();
    const E = new ResizeObserver(S);
    l.current && E.observe(l.current);
    const M = n(S);
    return () => {
      E.disconnect(), M();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: l,
      className: "reader-book-sticky",
      style: { fontFamily: rf },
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
          nr,
          {
            ref: c,
            rows: Ye.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var y;
              (y = l.current) != null && y.contains(w.relatedTarget) || m();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Yr, { ...Jr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const pP = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function gP({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = pP[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const hf = "retainpdf.reader.notes-up.v1", yP = 260;
function bP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(hf)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function wP(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(hf, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function vP(e) {
  var m, b;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = _(bP), i = A(/* @__PURE__ */ new Map()), l = $((v, w) => {
    if ((a.get(v) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const y = a.get(v) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : yP, M = () => {
      const P = E ? Math.min(1, (performance.now() - S) / E) : 1, I = y + (w - y) * P * P * (3 - 2 * P);
      I > 0 ? a.set(v, I) : a.delete(v), P < 1 ? i.current.set(v, requestAnimationFrame(M)) : (i.current.delete(v), wP([...a.keys()])), t.current.refresh();
    };
    M();
  }, [a]);
  C(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
  }, []);
  const c = (m = e.notes) == null ? void 0 : m.pointed;
  C(() => {
    c && l(c.id, 0);
  }, [c, l]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  C(() => {
    r && (d == null || d(null));
  }, [r, d]), C(() => {
    u && o(!1);
  }, [u, o]), C(() => {
    if (!r) return;
    const v = (w) => {
      w.key !== "Escape" || Wn(w.target) || (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  C(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const v = (y) => {
      var S;
      y.key !== "Escape" || y.defaultPrevented || Wn(y.target) || (y.preventDefault(), y.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const p = $((v, w = () => !1) => {
    var P;
    const { notes: y, stage: S } = t.current, E = (P = S.current) == null ? void 0 : P.aspectOf(v);
    if (!y || !E) return [];
    const { open: M } = y.state;
    return ZR({
      notes: y.state.notes,
      page: v,
      aspect: E,
      right: S.current.onRightHand(v),
      measure: cf,
      hidden: M != null && M.editing ? M.id : null,
      moved: s.current,
      up: (I) => a.get(I) ?? 0,
      pointed: y.pointed && w(y.pointed.serial) ? y.pointed : null
    });
  }, [a]), k = W(() => ({
    at: (v) => QR(p(v.page), v.x, v.y),
    leave: () => {
      var w, y, S;
      const v = (w = t.current.notes) == null ? void 0 : w.state;
      return v != null && v.open ? (v.open.editing ? (S = (y = document.activeElement) == null ? void 0 : y.blur) == null || S.call(y) : v.close(), !0) : !1;
    },
    open: (v) => {
      var S;
      const w = (S = t.current.notes) == null ? void 0 : S.state, y = w == null ? void 0 : w.notes.find((E) => E.id === v);
      y && w.setOpen({ id: v, editing: Ia(y) && !GR(y.body) });
    },
    flip: (v) => l(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: w, pane: y, setSheet: S } = t.current;
      S(!1), w == null || w.state.startDraft(tP(v, y, w.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var I, R;
      const v = s.current, { notes: w, history: y } = t.current, S = v && ((I = w == null ? void 0 : w.state.notes.find((T) => T.id === v.id)) == null ? void 0 : I.anchor), E = v && ((R = p(v.page).find((T) => T.id === v.id)) == null ? void 0 : R.box);
      if (s.current = null, !v || !S || !E) {
        t.current.refresh();
        return;
      }
      const M = { ...S, page: v.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, P = (T) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(v.id, T);
      };
      P(M), y.push({ undo: () => P(S), redo: () => P(M) });
    }
  }), [p, l, a]), g = $(() => t.current.notes ? { ...k, sheet: t.current.sheet } : null, [k]);
  return { on: p, forHand: g };
}
const rc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), oc = 1600;
function Uo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function kP(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function SP({ book: e }) {
  var se, ye;
  const t = ((se = bn()) == null ? void 0 : se.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: l, toggleLamp: c, lamp: u, onDesk: d, onLight: f, onPage: p, onZoom: k, page: g, pageTo: m, paper: b, single: v, keptZoom: w, title: y, shut: S, onShut: E } = e, { bookmarks: M } = fo(e.scope), P = A(null), I = A(null), R = A(null), T = A(null), x = nf(), N = A({ tools: x, history: s, pane: r });
  N.current = { tools: x, history: s, pane: r };
  const D = A(/* @__PURE__ */ new Set()), O = $((F) => (D.current.add(F), () => {
    D.current.delete(F);
  }), []), z = A({ serial: 0, over: 0 }), H = A(null), U = A(null), K = A(e.page);
  K.current = e.page;
  const J = A(b);
  J.current = b;
  const Y = A(y);
  Y.current = y;
  const re = A(v);
  re.current = v;
  const [de, ge] = _("loading"), pe = $((F) => (F !== z.current.serial && (z.current = { serial: F, over: performance.now() + oc }, setTimeout(() => fe.current(), oc + 20)), performance.now() < z.current.over), []), fe = A(() => {
  }), { on: _e, forHand: oe } = vP({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: l, stage: U, refresh: () => fe.current() }), ue = $(() => {
    var Se;
    const F = U.current, B = H.current;
    if (!F || !B) return;
    const V = T.current, ce = I.current, X = ((Se = globalThis.getSelection) == null ? void 0 : Se.call(globalThis)) ?? null, ie = !!(ce && (X != null && X.rangeCount) && !X.isCollapsed && ce.contains(X.getRangeAt(0).startContainer)) ? ir(X) : [], he = V != null && V.marking ? "mark" : "pick";
    F.setMarks((Pe) => {
      var Ee, Be;
      const Ce = _e(Pe, pe), G = N.current.tools.paint(Pe, N.current.pane).map(($e) => $e.kind === "highlight" && $e.pointed && !pe($e.pointed) ? { ...$e, pointed: void 0 } : $e);
      ((Ee = V == null ? void 0 : V.live) == null ? void 0 : Ee.page) === Pe && G.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const le = (Be = ie.find(($e) => $e.page === Pe)) == null ? void 0 : Be.rects;
      if (!G.length && !le && !Ce.length) return null;
      const be = !!(V != null && V.touch && !V.marking && ie.length === 1), Ie = JSON.stringify([
        G.map(($e) => $e.kind === "highlight" ? [$e.id, $e.pointed ?? 0, $e.rects.length] : [$e.id, $e.color, $e.points.length]),
        (le == null ? void 0 : le.map(($e) => [$e.x, $e.y, $e.w, $e.h].map((Ke) => +Ke.toFixed(5)))) ?? null,
        he,
        be,
        Ce
      ]);
      return { paints: G, notes: Ce, selection: le ? { rects: le, tone: he, ends: be } : null, key: Ie };
    }, (Pe) => Ju(`var(--${Pe})`, B));
  }, [_e, pe]);
  fe.current = ue, C(() => {
    const F = H.current;
    if (!F || !n || t < 1) return;
    let B = null, V = !1;
    ge("loading");
    const ce = rc(F.clientWidth), X = new ResizeObserver(() => {
      Object.assign(ce, rc(F.clientWidth)), B == null || B.resize();
    }), ee = WR(P.current.parentElement, F, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: le, y: be, w: Ie, h: Ee }) => ({ left: le - Ie / 2, right: le + Ie / 2, top: be - Ee / 2, bottom: be + Ee / 2 }))
    }), ie = () => B == null ? void 0 : B.setBackground(getComputedStyle(F).backgroundColor), he = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: le }, be] = await Promise.all([import("./book-stage-BDIeCYxf.js"), kP(n, t)]);
      if (V) return;
      B = U.current = new le({
        canvas: F,
        pdf: n,
        numPages: t,
        aspect: be,
        room: ce,
        onPage: p,
        onZoom: k,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Ee;
          return (Ee = P.current) == null ? void 0 : Ee.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Ee of D.current) Ee();
          d(!!(B != null && B.desk.on)), B && f({ lit: B.desk.lit, lamp: B.desk.lamp, window: B.desk.window }), ee.check();
        },
        page: K.current,
        single: re.current,
        zoom: w.current,
        onShut: E,
        paper: J.current,
        title: Y.current,
        bookId: e.scope,
        background: getComputedStyle(F).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ie = R.current = new nP(I.current, N.current.pane, n);
      T.current = new uP(B, Ie, () => ({
        notes: oe(),
        ink: N.current.tools.ink,
        marker: N.current.tools.marker,
        words: N.current.tools.words,
        history: N.current.history,
        pane: N.current.pane
      }), ue), o.current = {
        goToPage: (Ee) => B == null ? void 0 : B.goToPage(Ee),
        turn: (Ee) => B == null ? void 0 : B.turn(Ee),
        zoomBy: (Ee) => B == null ? void 0 : B.zoomBy(Ee),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp(),
        setLight: (Ee) => B == null ? void 0 : B.desk.setLight(Ee),
        toggleShut: () => (B == null ? void 0 : B.phase) === "shut" || (B == null ? void 0 : B.phase) === "closing" ? B.unshut() : B == null ? void 0 : B.shut()
      }, B.reportAgain(), ue(), X.observe(F), he.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ge("ready");
    })().catch((le) => {
      V || (console.warn("[reader] 书本没打开：", le), ge("failed"));
    });
    const Se = (le) => {
      le.preventDefault();
      const { deltaX: be, deltaY: Ie, deltaMode: Ee, ctrlKey: Be, metaKey: $e } = le;
      B == null || B.wheel({ ...Uo(le, F), deltaX: be, deltaY: Ie, deltaMode: Ee, ctrlKey: Be, metaKey: $e });
    }, Pe = (le) => {
      var Ee, Be;
      const be = gP(le);
      if (le.defaultPrevented || !be) return;
      const Ie = le.target;
      (Ee = Ie == null ? void 0 : Ie.closest) != null && Ee.call(Ie, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Wn(Ie) || le.key === " " && ((Be = Ie == null ? void 0 : Ie.closest) != null && Be.call(Ie, "button, a, summary, [role='button']")) || (le.preventDefault(), be.turn ? B == null || B.turn(be.dir) : B == null || B.readOn(be.dir, be.far));
    }, Ce = P.current;
    Ce == null || Ce.addEventListener("wheel", Se, { passive: !1 });
    const G = Ce ? bu(Ce, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const le = B.takeHold();
      return { move: (be, Ie) => B == null ? void 0 : B.carry(le, be, Ie), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Pe), () => {
      var le, be;
      V = !0, X.disconnect(), he.disconnect(), ee.stop(), Ce == null || Ce.removeEventListener("wheel", Se), G == null || G(), window.removeEventListener("keydown", Pe), o.current = null, E(!1), (le = T.current) == null || le.drop(), T.current = null, (be = R.current) == null || be.clear(), R.current = null, U.current = null, B == null || B.dispose();
    };
  }, [n, t, o, d, f, p, E, k, ue, oe, e.scope, w]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setPaper(b));
  }, [de, b]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setTitle(y));
  }, [de, y]), C(() => {
    var F;
    de === "ready" && ((F = U.current) == null || F.setSingle(v, w.current));
  }, [de, v, w]);
  const ke = (ye = x.ink) == null ? void 0 : ye.setTool;
  C(() => {
    var F, B, V;
    S && ((F = T.current) == null || F.drop(), ke == null || ke(null), l(!1), R.current && ((V = (B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) == null || V.removeAllRanges()));
  }, [S, ke, l]), C(() => {
    var F;
    de === "ready" && ((F = R.current) == null || F.show(g === m ? [g] : [g, m]).catch(() => {
    }));
  }, [de, g, m, n]), C(ue, [ue, x, de]), C(() => {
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
      return I0(F, {
        flatten: (B, V) => {
          var Se, Pe;
          const ce = H.current, X = ce == null ? void 0 : ce.getBoundingClientRect(), ee = X && ((Se = U.current) == null ? void 0 : Se.spotAt(B - X.left, V - X.top)), ie = ee && ((Pe = R.current) == null ? void 0 : Pe.slotOf(ee.page));
          if (!ie) return null;
          const he = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: he.left + ee.x * he.width, clientY: he.top + ee.y * he.height };
        },
        project: (B) => {
          var Se, Pe, Ce;
          const V = [...((Se = I.current) == null ? void 0 : Se.children) ?? []].find((G) => {
            const le = G.getBoundingClientRect();
            return B.left < le.right && B.right > le.left;
          }), ce = V && Ut(V), X = (Pe = H.current) == null ? void 0 : Pe.getBoundingClientRect();
          if (!ce || !X) return null;
          const ee = [];
          for (const G of [B.left, B.right])
            for (const le of [B.top, B.bottom]) {
              const be = (Ce = U.current) == null ? void 0 : Ce.pointOf(ce.page, (G - ce.left) / ce.width, (le - ce.top) / ce.height);
              if (!be) return null;
              ee.push(be);
            }
          const ie = ee.map((G) => G[0] + X.left), he = ee.map((G) => G[1] + X.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...he), bottom: Math.max(...he) };
        }
      });
  }, []), C(() => {
    const F = H.current, B = (V) => {
      var ce;
      (ce = T.current) != null && ce.dragged && V.stopPropagation();
    };
    return F == null || F.addEventListener("click", B), () => F == null ? void 0 : F.removeEventListener("click", B);
  }, [n]);
  const q = (F) => (B) => {
    var Ce;
    const V = T.current;
    if (!V || B.button > 0) return;
    if (F === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: G, clientY: le } = Uo(B, B.currentTarget);
      (Ce = U.current) == null || Ce.desk.point(F === "up" ? null : [G, le]);
    }
    const { pointerId: ce, pointerType: X, buttons: ee, width: ie, height: he, timeStamp: Se, type: Pe } = B;
    V[F]({ pointerId: ce, pointerType: X, buttons: ee, width: ie, height: he, timeStamp: Se, type: Pe, ...Uo(B, B.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: P, className: "reader-book", "data-reader-book": de, onPointerMoveCapture: (F) => {
    var V, ce;
    const B = F.pointerType === "touch" ? null : (V = H.current) == null ? void 0 : V.getBoundingClientRect();
    B && ((ce = U.current) == null || ce.desk.point([F.clientX - B.left, F.clientY - B.top]));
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
      Pr(n)
    ),
    de === "ready" ? /* @__PURE__ */ h(VR, { stage: U, bookmarks: M, onFrame: O }, `flags-${Pr(n)}`) : null,
    de === "ready" ? /* @__PURE__ */ h(KR, { stage: U, ink: x.ink, lit: a, lamp: u, onLamp: c, pad: !!x.notes, sheet: i, onSheet: l, onFrame: O }, `desk-${Pr(n)}`) : null,
    de === "ready" ? /* @__PURE__ */ h(XR, { stage: U, onFrame: O }, `edge-${Pr(n)}`) : null,
    de === "ready" && x.notes ? /* @__PURE__ */ h(fP, { stage: U, notes: x.notes, history: s, pages: [g, m], onFrame: O }) : null,
    /* @__PURE__ */ h("div", { ref: I, className: "reader-book-flat" }),
    de === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: de === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const jo = /* @__PURE__ */ new WeakMap();
let TP = 1;
function Pr(e) {
  return e ? (jo.has(e) || jo.set(e, TP++), jo.get(e)) : 0;
}
function EP(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  C(() => {
    var i, l;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((l = (i = Ze()).fetchDocument) == null ? void 0 : l.call(i, t)).then((c) => {
      a || o({ documentId: t, title: `${(c == null ? void 0 : c.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Nc(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function MP(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = _(0), a = $(() => s((p) => p + 1), []);
  C(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = $((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), l = $((p, k, g) => {
    const m = p.current.pop();
    m && (k.current.push(m), o.current = o.current.then(() => m[g]()).catch(() => {
    }), a());
  }, [a]), c = $(() => l(n, r, "undo"), [l]), u = $(() => l(r, n, "redo"), [l]);
  C(() => {
    if (!e) return;
    const p = (k) => {
      !(k.metaKey || k.ctrlKey) || k.altKey || k.key.toLowerCase() !== "z" || k.target instanceof Element && k.target.closest("input, textarea, select, [contenteditable='true']") || Wn(k.target) || !(k.shiftKey ? r : n).current.length || (k.preventDefault(), k.stopImmediatePropagation(), k.shiftKey ? u() : c());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, c, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: c, redo: u, canUndo: d, canRedo: f }), [i, c, u, d, f]);
}
const xP = 350, RP = 300, PP = 400, IP = 1200;
function NP({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: l, goToPage: c, handle: u }) {
  const [d, f] = _(() => {
    var X;
    return ((X = Ge(n)) == null ? void 0 : X.book) === !0;
  });
  C(() => {
    var X;
    return f(((X = Ge(n)) == null ? void 0 : X.book) === !0);
  }, [n]);
  const p = d && r, k = EP(p, e, t), [g, m] = _(() => {
    var X;
    return ((X = Ge(n)) == null ? void 0 : X.bookPaper) ?? Qa;
  });
  C(() => {
    var X;
    return m(((X = Ge(n)) == null ? void 0 : X.bookPaper) ?? Qa);
  }, [n]);
  const b = $((X) => {
    _t(n, { bookPaper: X }), m(X);
  }, [n]), [v, w] = _(l), y = A(v);
  y.current = v;
  const [S, E] = _(l), [M, P] = _(1), I = A(1);
  W(() => {
    var X;
    I.current = ((X = Ge(n)) == null ? void 0 : X.bookZoom) ?? 1;
  }, [n]);
  const R = A(void 0), T = $((X) => {
    P(X), !(!ge.current.single || ge.current.shut) && (I.current = Math.max(1, X), clearTimeout(R.current), R.current = setTimeout(() => _t(n, { bookZoom: Math.round(I.current * 100) / 100 }), PP));
  }, [n]), [x, N] = _(!1), [D, O] = _(!1), [z, H] = _("desk"), [U, K] = _("day"), [J, Y] = _(!1);
  C(() => Y(!1), [p, s, n]);
  const [re, de] = _(!1), ge = A({ single: o, shut: !1 });
  ge.current.single = o;
  const pe = $((X) => {
    ge.current.shut = X, de(X);
  }, []), fe = $(() => {
    var X;
    return (X = u.current) == null ? void 0 : X.toggleShut();
  }, [u]), _e = $(() => {
    var X;
    return (X = u.current) == null ? void 0 : X.toggleLamp();
  }, [u]), oe = $((X) => {
    var ee;
    return (ee = u.current) == null ? void 0 : ee.setLight(X);
  }, [u]), ue = $((X) => {
    O(X.lit), H(X.lamp), K(X.window);
  }, []), ke = MP(p, `${n}:${s}`), q = A({ page: l, goToPage: c, syncedAt: -1 / 0 });
  q.current.page = l, q.current.goToPage = c;
  const ne = A(void 0), se = $((X) => {
    X ? (w(q.current.page), P(1)) : ne.current && (clearTimeout(ne.current), ne.current = void 0, w((ee) => (queueMicrotask(() => q.current.goToPage(ee)), ee))), _t(n, { book: X }), f(X);
  }, [n]), ye = $(() => se(!d), [se, d]), F = $((X, ee) => {
    w(X), E(ee);
    const ie = (Se) => Uc(Se, ge.current.single ? "off" : "cover"), he = ie(X) === ie(y.current);
    y.current = X, !he && (clearTimeout(ne.current), ne.current = setTimeout(() => {
      ne.current = void 0, ie(X) !== ie(q.current.page) && (q.current.syncedAt = performance.now(), q.current.goToPage(X));
    }, xP));
  }, []);
  C(() => () => clearTimeout(ne.current), []), C(() => {
    if (!p) return;
    u.current || w(l);
    const X = setTimeout(() => {
      var ee;
      ne.current || performance.now() - q.current.syncedAt < IP || (ee = u.current) == null || ee.goToPage(l);
    }, RP);
    return () => clearTimeout(X);
  }, [l, p, u]);
  const B = a[s], [V, ce] = _(null);
  return C(() => {
    if (ce(null), !p || B || s !== "translated") return;
    let X = !1;
    return i().then((ee) => {
      X || ce(ee);
    }), () => {
      X = !0;
    };
  }, [p, B, s, i]), W(
    () => ({ on: p, single: o, keptZoom: I, title: k, pane: s, pdf: B ?? V, page: v, pageTo: Math.max(v, S), zoom: M, desk: x, lit: D, sheet: J, setSheet: Y, shut: re, onShut: pe, toggleShut: fe, scope: n, paper: g, setPaper: b, history: ke, handle: u, setOn: se, toggle: ye, toggleLamp: _e, onPage: F, onZoom: T, onDesk: N, lamp: z, window: U, setLight: oe, onLight: ue }),
    [p, o, pe, T, k, s, B, V, v, S, M, x, D, J, re, fe, n, g, b, ke, u, se, ye, _e, F, z, U, oe, ue]
  );
}
const mf = "retainpdf:reader:side-pins:v1";
function AP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(mf)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function _P() {
  const [e, t] = _(AP), [n, r] = _(!1);
  C(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(mf, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = $((i) => t((l) => ({ ...l, toc: i })), []), s = $((i) => t((l) => ({ ...l, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function $P({ onUnpin: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "旁注" }),
    /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Gr, { ...Ae, "aria-hidden": !0 }) })
  ] });
}
function LP(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var E;
  const { shellWidth: a, notesRoom: i, notesFit: l } = e.shell, c = t || e.layoutSpread !== "off", u = i + (n ? Mm : 0), d = vu(a, r && !c, (E = globalThis.document) == null ? void 0 : E.documentElement.clientWidth, o, c ? 0 : u), f = a + i, p = c || a <= 0 ? Ot : Ks(qs()) ? eo : Fc({ basis: d, stage: f + o, room: f }), { setZoomFrame: k } = e, g = a > 0, m = A(null);
  Le(() => {
    if (!g) return;
    const M = () => k({ paired: c, zoom: p });
    if (m.current !== c) {
      m.current = c, M();
      return;
    }
    const P = setTimeout(M, Xs);
    return () => clearTimeout(P);
  }, [k, g, c, p]);
  const b = Hc(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), w = i || (!c && l && (n || s) ? Dr : 0), y = Pm({ width: f - w, room: w, pages: b, compare: t }), S = i > 0 || y.blank >= Cc;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : p,
    notesHead: i > 0 && y.blank >= Dr - 10,
    style: w && S ? { "--reader-notes-pad": `${y.pad}px`, "--reader-notes-blank": `${y.blank}px` } : void 0
  };
}
const CP = ["ask"], OP = ["ink"], DP = { crop: "截图：书本里还不能用" };
function BP() {
  const e = _P(), t = fg(e.notes), { boot: n, panes: r, session: o } = t, s = xR({ shellEl: t.shell.shellEl, pane: t.panes.primaryPane, resetKey: t.viewStateKey }), { mark: a } = s, i = NR(s), l = A(null), c = $((Ne, Ue, Pt = "跳转") => {
    var wn;
    a(Pt), (wn = l.current) == null || wn.goToPage(Ne), t.goToPage(Ne, Ue);
  }, [a, t.goToPage]), u = $((Ne, Ue, Pt = "跳转") => {
    a(Pt), t.jumpToAnchor({ block_id: Ne }, Ue);
  }, [a, t.jumpToAnchor]), d = $((Ne) => c(Ne, void 0, "目录"), [c]), f = $((Ne) => u(Ne, void 0, "目录"), [u]), p = $((Ne) => c(Ne, void 0, "页码"), [c]), k = PM(t.viewStateKey), g = k.panel, m = k.setPanel, b = g !== null, v = Jx(), { reserveRight: w } = v, y = b || w > 0, S = g ? nE(g) : 0, E = b ? S : w, M = wR(t, a), { finder: P, findTerm: I } = M, R = !!P && M.pinned, { pinned: T, set: x } = e.tocAt(M.pinned), N = T && M.pinned, { notesRoom: D } = t.shell, O = $(() => {
    m(null);
  }, []);
  Zx(w, g, O);
  const { liveTranslationVisible: z, setLiveTranslationVisible: H, paneComposition: U, liveToggles: K, sourceViewOnly: J, visiblePdfMode: Y } = Px(
    t,
    b,
    xx(t.shell.shellWidth, y || R || N || D > 0)
  );
  LR(t, J);
  const re = g || (t.mode === "compare" ? "compare" : "reading"), { docDark: de, toggleDocDark: ge } = gx(), { latestLivePage: pe, jumpToLatestLivePage: fe, offerCompletion: _e, setCompletionDismissedKey: oe, sourcePaneAction: ue } = Ix(t, {
    liveTranslationVisible: z,
    setLiveTranslationVisible: H,
    liveToggles: K,
    sourceViewOnly: J,
    visiblePdfMode: Y
  }), ke = $((Ne) => {
    const Ue = Rx(Ne, t.liveTranslationAvailable);
    Ue !== null && H(Ue), t.setModeKeepingPage(Ne);
  }, [t.liveTranslationAvailable, t.setModeKeepingPage]), q = $((Ne) => {
    m(Ne);
  }, []), [ne] = _(_M), se = $((Ne) => t.jumpToAnchor({ block_id: Ne }), [t.jumpToAnchor]), ye = $((Ne) => u(Ne, void 0, "待改"), [u]), F = ix(t.sourceOnly ? "" : o.jobId, t.currentPage, ye), [B, V] = _(null), ce = u, { bookmarks: X, onPdfOutline: ee, onPdfDocument: ie, zoomItem: he, setZoomItem: Se, zoomBlock: Pe, closeZoom: Ce, zoomDocuments: G } = OR(t), { blockEdit: le, editBlock: be, revisedBlocks: Ie } = sR(t, Y, ne), [Ee, Be] = _(null), $e = $(() => Be(null), []), Ke = k0({ documentId: o.documentId, jobId: o.jobId }), [je, lt] = _(!1), Xe = je ? null : o.translatedLayout, ot = t.sessionFiles.translatedUrl, et = A(null), Rt = $(() => {
    var Ne;
    if (!ot) return Promise.resolve(null);
    if (((Ne = et.current) == null ? void 0 : Ne.url) !== ot) {
      const Ue = Ic(ot).catch((Pt) => (console.warn("[reader] 译文 PDF 没读到：", Pt), et.current = null, null));
      et.current = { url: ot, promise: Ue };
    }
    return et.current.promise;
  }, [ot]), xe = NP({
    documentId: o.documentId,
    jobTitle: o.title || "",
    persistenceKey: t.viewStateKey,
    available: Y !== "compare" && t.showHud,
    single: t.spread === "off",
    pane: Y === "translated" ? "translated" : "source",
    documents: G,
    loadTranslatedPdf: Rt,
    currentPage: t.currentPage,
    goToPage: t.goToPage,
    handle: l
  });
  bg({
    toggleDocDark: xe.on ? void 0 : ge,
    mode: Y,
    sourceOnly: t.sourceOnly,
    setMode: t.setModeKeepingPage,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
    zoomBook: xe.on ? l : void 0,
    currentPage: xe.on ? xe.page : t.currentPage,
    numPages: r.hudNumPages,
    goToPage: p,
    spread: xe.on && !xe.single ? "cover" : t.layoutSpread,
    toggleSpread: t.toggleSpread,
    enabled: t.showHud
  });
  const ae = W(
    () => ({
      canHtml: !!o.translatedLayout,
      usePdf: je,
      setUsePdf: lt,
      layout: Xe,
      loadPdf: Rt
    }),
    [o.translatedLayout, je, Xe, Rt]
  ), {
    readerApi: we,
    contributionStore: ve,
    contributions: j,
    pageLayers: te,
    compareVersion: Z,
    textMarks: me,
    menuSections: Me,
    pointerTakenId: rt
  } = Qx(t, v, {
    translationVersions: Ke,
    bookmarks: X,
    regionHover: ne,
    assistantPanel: g,
    closeAssistant: O,
    openAssistant: q,
    visiblePdfMode: Y,
    changeWorkspace: ke,
    jumpToBlockIn: ce,
    zoomDocuments: G,
    editBlock: le.available && !le.blockedReason ? be : null,
    translatedPane: ae,
    panelHost: B,
    goToPage: c,
    setNotesPinned: e.setNotes
  }), ft = !!rt, [ho, pf] = _([]), [gf, yf] = _([]), bf = W(() => ({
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
    jumpToBlock: se,
    revisedBlocks: Ie,
    onPdfOutline: ee,
    onPdfDocument: ie,
    zoomBlock: Pe,
    textMarks: me,
    pageLayers: te,
    editBlock: le.available ? be : void 0,
    blockEdit: le,
    editShowsSource: Y !== "compare",
    findTerm: P === "search" ? I : "",
    compareVersion: Z,
    translatedLayout: Xe,
    pointerTaken: ft,
    sourceOnly: t.sourceOnly,
    sourceViewOnly: J,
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
    se,
    Ie,
    ee,
    ie,
    Pe,
    me,
    te,
    le,
    be,
    Y,
    P,
    I,
    Z,
    Xe,
    ft,
    t.sourceOnly,
    J,
    t.download,
    p,
    q,
    O,
    de,
    ge
  ]), Na = W(() => ({
    currentPage: xe.on ? xe.page : t.currentPage,
    numPages: r.hudNumPages
  }), [xe.on, xe.page, t.currentPage, r.hudNumPages]), wf = [
    Oc,
    `is-workspace-${re}`,
    b ? "is-assistant-open" : "",
    P ? "is-finder-open" : "",
    R ? "is-sidebar-pinned" : "",
    N ? "is-toc-docked" : "",
    D ? "is-notes-pinned" : "",
    xe.on ? "is-book-open" : "",
    U.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), lr = LP(t, {
    comparing: Y === "compare",
    tocDocked: N,
    sideDocked: y,
    panelWidth: S,
    written: j.some(({ contribution: Ne }) => {
      var Ue;
      return !!((Ue = Ne.margin) != null && Ue.length);
    })
  }), vf = uR({ documentId: o.documentId, jobId: o.jobId, versions: Ke, page: Na.currentPage, mode: Y, translated: !J });
  return /* @__PURE__ */ h(tw, { api: we, store: ve, children: /* @__PURE__ */ h(Zy, { value: bf, hud: Na, children: /* @__PURE__ */ L(
    "div",
    {
      className: wf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": re,
      "data-pointer-taken": rt || void 0,
      onContextMenu: (Ne) => {
        var $a, La;
        const Ue = ux(Ne);
        if (!Ue) return;
        const Pt = Xn(Ne), wn = P0(), Aa = [...wn, ...Pi(j, { ...Pt, page: Ue.page })], _a = wn.length || ft ? [] : lx({
          regions: o.regions,
          itemId: ne.get().itemId,
          page: Ue.page,
          pane: ((La = ($a = Pt.target) == null ? void 0 : $a.closest(`[${Oe}]`)) == null ? void 0 : La.getAttribute(Oe)) === "translated" ? "translated" : "source",
          editBlock: le.available && !le.blockedReason ? be : null,
          zoomBlock: Pe
        });
        !Aa.length && !_a.length && !Me.length || (Ne.preventDefault(), pf(Aa), yf(_a), Be(Ue));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          N ? /* @__PURE__ */ h(il, { bookmarks: X, onJumpPage: d, onJumpBlock: f, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(Sx, { state: M, bookmarkScope: t.viewStateKey, issues: F, journal: s, outline: X }),
          /* @__PURE__ */ L("div", { className: "reader-stage", style: lr.style, children: [
            /* @__PURE__ */ h(
              qb,
              {
                mode: Y,
                documentReady: !!o.jobId,
                sourceViewOnly: J,
                onModeChange: ke,
                compareExtra: /* @__PURE__ */ h(un, { place: "compare" }),
                study: vf,
                liveTranslation: K.topBarPill ? {
                  visible: z,
                  state: t.liveTranslation,
                  onToggle: () => H((Ne) => !Ne),
                  latestPage: z ? pe : null,
                  currentPage: t.currentPage,
                  onJumpToLatest: fe
                } : null,
                completion: _e ? {
                  onOpenCompare: () => {
                    oe(t.viewStateKey), ke("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Mg, { onBeforeClose: o.prepareClose })
              }
            ),
            N ? null : /* @__PURE__ */ h(il, { bookmarks: X, onJumpPage: d, onJumpBlock: f, pinned: T, onPinChange: x }),
            lr.notesHead && !xe.on ? /* @__PURE__ */ h($P, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(BM, { active: g, margins: Y !== "compare" && !xe.on }),
            /* @__PURE__ */ h(tx, { menuItemsAt: (Ne) => Pi(j, Ne) }),
            /* @__PURE__ */ h(
              Ab,
              {
                paneComposition: U,
                markdownSplit: b,
                assistantSplit: y,
                fixedPanelWidth: S,
                keptWidth: lr.keptWidth,
                fit: lr.fit,
                liveTranslation: t.liveTranslation,
                sourcePaneAction: ue
              }
            ),
            xe.on ? /* @__PURE__ */ h(SP, { book: xe }) : null,
            /* @__PURE__ */ h(KE, { loading: n.loading, failed: n.failed, text: n.text, percent: n.percent, regionsError: !!o.readerErrors.regions, metadataError: !!o.readerErrors.metadata, onRetry: o.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              RM,
              {
                mode: Y,
                modeControls: null,
                bookmarkScope: t.viewStateKey,
                startSlot: /* @__PURE__ */ h(LM, { open: P, onToggle: M.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(hx, { edit: le }),
                askSlot: /* @__PURE__ */ h(un, { place: "side", only: CP }),
                toolsSlot: /* @__PURE__ */ h(un, { place: "bottom", without: xe.on ? OP : void 0, off: xe.on ? DP : void 0 }),
                spread: { on: t.spread !== "off", fits: t.spread === "off" || t.layoutSpread !== "off", available: Y !== "compare", onToggle: t.toggleSpread },
                book: {
                  on: xe.on,
                  available: Y !== "compare",
                  zoom: xe.zoom,
                  pageTo: xe.pageTo,
                  shut: xe.shut,
                  tray: /* @__PURE__ */ h(zR, { history: xe.history, desk: xe.desk, lit: xe.lit, onLamp: xe.toggleLamp, sheet: xe.sheet, onSheet: xe.setSheet, light: { lamp: xe.lamp, window: xe.window }, onLight: xe.setLight, paper: xe.paper, onPaper: xe.setPaper, shut: xe.shut, onShut: xe.toggleShut }),
                  onTurn: (Ne) => {
                    var Ue;
                    return (Ue = l.current) == null ? void 0 : Ue.turn(Ne);
                  },
                  onToggle: xe.toggle,
                  onZoom: (Ne) => {
                    var Ue;
                    return (Ue = l.current) == null ? void 0 : Ue.zoomBy(Ne);
                  },
                  onZoomReset: () => {
                    var Ne;
                    return (Ne = l.current) == null ? void 0 : Ne.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": E ? "extension" : b ? "panel" : void 0,
              style: E ? { "--reader-dock-width": `${E}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(oE, { active: g }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: V })
              ]
            }
          )
        ] }),
        b && !S ? /* @__PURE__ */ h(WE, {}) : null,
        /* @__PURE__ */ h(
          Tx,
          {
            session: o,
            zoomDocuments: G,
            translatedLayout: Xe,
            zoomItem: he,
            setZoomItem: Se,
            closeZoom: Ce,
            visiblePdfMode: Y
          }
        ),
        /* @__PURE__ */ h(fx, { menu: Ee, onClose: $e, blockActions: gf, actions: ho, sections: Me }),
        /* @__PURE__ */ h(nv, { extensions: uo }),
        /* @__PURE__ */ h(AM, {}),
        /* @__PURE__ */ h(AR, { page: i.peekingFrom })
      ]
    }
  ) }) });
}
function bI() {
  return /* @__PURE__ */ h(BP, {});
}
export {
  u0 as A,
  qw as B,
  rl as C,
  lI as D,
  ja as E,
  iw as F,
  cw as G,
  oI as H,
  nI as I,
  Qe as J,
  di as K,
  yI as L,
  gI as M,
  ra as N,
  Ye as O,
  cI as P,
  fk as Q,
  bI as R,
  gs as S,
  rf as T,
  BP as a,
  id as b,
  tT as c,
  da as d,
  hI as e,
  ud as f,
  nl as g,
  iI as h,
  uI as i,
  sI as j,
  dI as k,
  fI as l,
  rI as m,
  Hv as n,
  Uu as o,
  pI as p,
  ro as q,
  Mk as r,
  mI as s,
  aI as t,
  qe as u,
  uS as v,
  Xw as w,
  Kw as x,
  Ck as y,
  Yt as z
};
//# sourceMappingURL=ReaderApp-CmGh0Jnj.js.map

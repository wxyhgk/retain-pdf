var Ad = Object.defineProperty;
var ua = (e) => {
  throw TypeError(e);
};
var Nd = (e, t, n) => t in e ? Ad(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var lt = (e, t, n) => Nd(e, typeof t != "symbol" ? t + "" : t, n), da = (e, t, n) => t.has(e) || ua("Cannot " + n);
var bn = (e, t, n) => (da(e, t, "read from private field"), n ? n.call(e) : t.get(e)), fa = (e, t, n) => t.has(e) ? ua("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ha = (e, t, n, r) => (da(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Pe } from "react/jsx-runtime";
import { useState as N, useEffect as O, useMemo as j, useCallback as _, useRef as A, useLayoutEffect as Re, memo as dn, useContext as St, createContext as jt, Fragment as Cr, forwardRef as _d, useImperativeHandle as ms, useSyncExternalStore as Wt, Component as Ld, Suspense as Vn, lazy as fn, useId as Mc } from "react";
import { pdfjs as On, Page as Cd, Document as $d } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as rt } from "./adapters.js";
import { resolveReaderDownloadName as Od, resolveReaderDownloadUrls as Dd, READER_PROGRESS_COPY as gt, trimString as Er, READER_DOWNLOAD_ACTIONS as Bd, disabledReason as Fd } from "./runtime/state.js";
import { r as zd, b as Hd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Ro, isFinishedJobStatus as Dn } from "@retainpdf/domain/job";
import { n as Rc, d as Ud, f as Gr, k as ma, b as jd, c as Wd, j as Ke, p as tt, g as qd, l as et, i as $r, e as Pc, r as Kd } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Vd } from "@retainpdf/api/documents";
import { isReaderTransportError as Xd, createReaderTransportError as Yd, versionBeforeStudy as Jd, rememberBeforeStudy as Gd } from "./contracts.js";
import { toast as Po, Toaster as Zd } from "sonner";
import { BackIcon as Ic, BAR_ICON as Se, EditIcon as Ac, ITEM_ICON as Ae, EnlargeIcon as Qd, DoneIcon as Bn, CloseIcon as ht, CopyIcon as Or, UpIcon as ef, DownIcon as tf, HistoryIcon as nf, LoadingIcon as rf, SourceIcon as Nc, CompareIcon as _c, TranslatedIcon as Lc, StudyIcon as of, LiveIcon as sf, ArrowDownIcon as af, FinishedIcon as cf, MoreIcon as Cc, StickyIcon as $c, AskIcon as ps, DeleteIcon as Dr, AnnotateIcon as Xn, AttachPageIcon as lf, CropIcon as uf, VersionsIcon as df, HighlightIcon as ff, HtmlPageIcon as hf, UndoIcon as Oc, InkIcon as pa, MarkdownIcon as mf, QuizIcon as pf, PinnedIcon as gf, PinIcon as yf, SearchIcon as Dc, SMALL_ICON as gs, CaretIcon as Io, CARET_ICON as xr, CaretRightIcon as bf, PrevIcon as ys, NextIcon as Bc, ZoomOutIcon as Fc, PlusIcon as zc, BoardIcon as Hc, PlayIcon as wf, TraceIcon as vf, HelpIcon as Uc, BookmarkedIcon as kf, BookmarkIcon as Sf, SpreadIcon as Tf, BookIcon as Ef, DocDarkIcon as xf, StackIcon as Mf, RedoIcon as Rf, LampIcon as Pf, ClosedBookIcon as If } from "@retainpdf/icons";
import { Button as Y, Textarea as Yn, IconButton as _t, Input as Jn, SegmentedControl as Zr } from "@retainpdf/ui";
import { e as jc, m as Af, a as Wc, c as Nf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as mn, flushSync as _f } from "react-dom";
import { recordsOf as Lf, buildMaterial as Cf, createIndexedDbStore as $f } from "@retainpdf/quiz";
const Of = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Df = "", Bf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), bs = (e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, UR = (...e) => {
  var n;
  return (((n = rt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, jR = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => hn("defaultReaderDataPort"), ga = () => hn("defaultReaderPageConfigPort"), ya = {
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
}, qc = {
  messageTargetOrigin: () => ga().messageTargetOrigin(),
  readerJobId: () => ga().readerJobId()
}, Kc = () => {
  var e;
  return ((e = rt()) == null ? void 0 : e.liveTranslation) ?? null;
}, ln = () => {
  var t;
  const e = rt();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Je = () => {
  const e = rt();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => hn("fetchDocumentByJobId")(...n),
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
}, Ff = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, zf = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Hf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Uf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Od(...e);
}, jf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Dd(...e);
}, Wf = (...e) => hn("downloadProtectedResource")(...e), qf = (...e) => hn("failDownloadToast")(...e), WR = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), ba = "/api/v1", Vc = 2 * 1024 * 1024, Kf = [500, 2e3];
function Xc(e, { onFailure: t, retryDelays: n = Kf } = {}) {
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
let wa = !1;
function Yc() {
  if (wa)
    return;
  const e = ln().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (On.GlobalWorkerOptions.workerSrc = e, wa = !0);
}
const Vf = 48 * 1024 * 1024;
function Xf(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Yf = 2, nt = /* @__PURE__ */ new Map();
function Ao(e, t) {
  nt.delete(e), nt.set(e, t);
}
function va(e) {
  if (nt.size < Yf) return;
  const t = nt.keys().next().value;
  t && nt.delete(t);
}
async function Jf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function ws(e, t = ln().fetchProtected, n = {}) {
  var u, d, f, m, y, k, p, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (nt.has(r)) {
    const b = nt.get(r);
    return Ao(r, b), b;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (y = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || y.call(m, "abort", s);
  }
  if (!a.ok) {
    const b = new Error(`读取 PDF 失败 (${a.status})`);
    b.status = a.status;
    const g = await Jf(a);
    throw g && (b.reason = g), b;
  }
  const i = Gf(r, a, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return va(), nt.set(r, b), b;
  }
  (p = (k = n.signal) == null ? void 0 : k.addEventListener) == null || p.call(k, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return nt.has(r) ? Ao(r, l) : (va(), nt.set(r, l)), l;
}
function Gf(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Vf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Zf = { file: null, loading: !1, error: "" }, Qf = { file: null, loading: !0, error: "" };
function eh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (O(() => {
    if (t || !n) return;
    const a = nt.get(n);
    if (a) {
      Ao(n, a);
      return;
    }
    const i = new AbortController();
    return ws(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Zf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = nt.get(n);
  return s ? { file: s, loading: !1, error: "" } : Qf;
}
async function Jc(e, t) {
  Yc();
  const n = await ws(bs(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = ln(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Vc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await On.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = On.getDocument({ ...o, range: Xc(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function th() {
  const e = () => {
    var r;
    return zd(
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
          const y = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), y;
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
function nh() {
  const e = th(), t = j(() => Hf(qc), [e]), n = j(() => zf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function rh(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", y = n || f, [k, p] = N({
    jobId: "",
    documentId: ""
  }), v = k.jobId === y ? k.documentId : "", w = t || v, b = !!t && !y, [g, S] = N(null), E = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === w ? g : null, T = b || !!E, I = _((M) => {
    const x = `${M.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      p({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const R = `${M.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: R,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    S((M) => M && M.sessionIdentity !== r ? null : M);
  }, [r]);
  const P = _((M) => {
    switch (M.type) {
      case "resolved-document-job":
        l({ documentId: M.documentId, jobId: M.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: M.documentId, jobId: M.jobId });
        break;
      case "resolved-job-document":
        p((x) => x.jobId === M.jobId && x.documentId === M.documentId ? x : { jobId: M.jobId, documentId: M.documentId });
        break;
      case "committed-source":
        S({
          documentId: M.documentId,
          revision: M.revision,
          sessionIdentity: M.sessionIdentity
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
    resolvedJobDocument: k,
    setResolvedJobDocument: p,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: b,
    committedDocumentSource: g,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: P
  };
}
function ka(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function oh(e) {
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
function Sa(e, t) {
  return bs(Ro(e, t));
}
function Gc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function sh(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Gc(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function No({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Bf.progress,
        stage: n,
        percent: e,
        text: t
      },
      qc.messageTargetOrigin()
    );
  } catch {
  }
}
function Mr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), No({ percent: t, text: n, stage: r });
}
function ah(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [m, y] = N(0), k = d === n ? i : null, p = d === n ? l : null, v = ka(k), w = Dn(v), b = _(() => {
    y((P) => P + 1);
  }, []), g = _((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = _((P) => {
    c(null), u(null), f(P);
  }, []), E = A(""), T = A(""), I = _(async () => {
    const P = o.current;
    if (!P || E.current === P) return;
    const M = Je().loadJobPayload;
    if (typeof M != "function") return;
    const x = s.current.value;
    E.current = P;
    try {
      const R = await M(P);
      if (a.current || s.current.value !== x || o.current !== P || !R || typeof R != "object")
        return;
      const $ = ka(R);
      c(R), f(r.current), !Dn($) && T.current === P && (T.current = ""), $ === "succeeded" && T.current !== P && (T.current = P, y((B) => B + 1));
    } catch {
    } finally {
      E.current === P && (E.current = "");
    }
  }, []);
  return O(() => {
    T.current = "";
  }, [n]), O(() => {
    if (!t || w || !k) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [w, I, k, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: k,
    scopedManifestPayload: p,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: m,
    refreshJobArtifacts: b,
    refreshJobStatus: I,
    publishPayload: g,
    clearPayload: S
  };
}
function _o(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function ih(e, t) {
  e(t), _o(t);
}
function ch(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), _o(s));
  }, [e]), o = _((s) => {
    ih(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), _o(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ta(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function lh(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ta(n.active_job_id),
    activeVersionId: Ta(n.active_version_id)
  };
}
function uh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function dh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function fh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const hh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function mh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = hh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function ph(e) {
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
async function Lo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Mr(a, r, n, "download");
  const i = await ws(t, ln().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Mr(a, o, n, "download"), i);
}
async function gh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Mr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Lo({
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
    Lo({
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
function yh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function bh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Vd,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(yh(o.href, t, s)), !0);
}
function wh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, vs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function wn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Zc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: vs(c.fill) }] : [];
  }), o = Ea(t.blocks), s = Qr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Qr([c.cover])[0] ?? null, rules: Qr(c.rules), blocks: Ea(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function Qr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: vs(n.fill) }] : [];
  });
}
function Ea(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Oe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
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
      return { text: `${a.text || ""}`, x: Oe(a.x), baseline: Oe(a.baseline), width: Oe(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: vs(n.color), lines: o }];
  });
}
function vh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Zc(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function kh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return vh(s, o);
}
const Sh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Th = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Eh(e) {
  const t = `${e || ""}`.trim();
  return Sh.has(t) ? t : "not_kept";
}
const xa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, xh = (e) => `RPR ${e}`;
async function Co(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = xa(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Eh(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(s.pages) ? s.pages : []) {
    const w = v, b = Math.floor(Oe(w.index));
    b >= 0 && c.set(b + 1, `${w.url || `${r}/pages/${b}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: xh(`${w.family}`), weight: Oe(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((v) => `${v}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Oe(v))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(v) {
      const w = c.get(v);
      if (!w) return Promise.resolve(null);
      let b = y.get(v);
      return b || (b = n(w).then(async (g) => g.ok ? Zc(xa(await g.json())) : null).catch(() => null), y.set(v, b)), b;
    },
    loadMath(v) {
      let w = k.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), k.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Mh(e, t = fetch) {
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
function Qc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ma = /* @__PURE__ */ new Set();
async function Rh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ma.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ma.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function el(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Rh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Ph() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Ih = 5e3, Ah = 360;
function tl() {
  try {
    const e = ya.fetchProtected;
    return {
      apiPrefix: ya.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? bs(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Nh(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(Ph()).current, i = A(tl()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const y = await kh(a);
        d = y ? Mh(y) : null;
      } else {
        const y = await Co(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const k = Th.has(y.reason || "");
            r((p) => p.status === "generating" || k ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await el(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Qc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Ah) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Co(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((m) => m + 1));
      }).catch(() => {
      });
    }, Ih);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const _h = 3e3, Lh = ["erase", "tables"];
function Ch(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function $h(e) {
  return !!(e && e.fonts.length && Lh.every((t) => e.features.has(t)));
}
async function Oh(e, { signal: t, waitMs: n = _h } = {}) {
  const r = tl();
  if (!e || !r || Ch()) return null;
  const o = (async () => {
    const c = (await Co(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !$h(c) || t != null && t.aborted ? null : await el(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Qc(c.fonts) } : null;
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
const er = {
  regions: null,
  metadata: null
};
function Dh(e) {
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
    jobRefreshRevision: y,
    sessionEpochRef: k,
    closingRef: p,
    activeLoadAbortRef: v
  } = e, [w, b] = N(""), [g, S] = N(""), [E, T] = N(null), [I, P] = N(null), [M, x] = N(null), [R, $] = N(!1), [B, D] = N(""), [H, J] = N([]), [X, G] = N(!1), [ee, se] = N(() => ({
    source: null,
    translated: null
  })), [te, ke] = N(
    er
  ), [be, de] = N({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const ae = new AbortController(), Ee = k.current.value, ge = ph({
      sessionEpochRef: k,
      closingRef: p,
      abort: ae,
      sessionEpoch: Ee
    });
    v.current = ae;
    const ye = Je();
    if (p.current)
      return ae.abort(), () => {
        v.current === ae && (v.current = null);
      };
    let q = !1;
    function z(Q, ie) {
      ge.markFailed(), G(!0), de({
        loading: !1,
        percent: 100,
        text: Q,
        stage: "failed",
        failed: !0
      }), No({ percent: 100, text: ie, stage: "failed" });
    }
    function F() {
      $(!0), q || G(!0), de({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), No({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function C() {
      return l != null && l.documentId ? Sa(
        l.documentId,
        l.revision
      ) : Of() ? Df : ye.resolveResourceUrl(Ro(r));
    }
    async function V() {
      var ne;
      let Q = { activeJobId: "", activeVersionId: "" };
      try {
        const ue = await ((ne = ye.fetchDocument) == null ? void 0 : ne.call(ye, r));
        ue && (Q = lh(ue));
      } catch {
      }
      const ie = uh({
        link: Q,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ie.kind === "follow-active-job") {
        if (ge.isInactive()) return;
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
        if (ge.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const oe = C();
      if (ge.isInactive()) return;
      b(oe), S(""), D(""), f(c);
      const W = await Lo({
        url: oe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ge,
        setBoot: de
      });
      if (!ge.isInactive()) {
        if (!W) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(W), F();
      }
    }
    async function le() {
      var Qe;
      const Q = !l, ie = !!(Q && ye.loadSessionSnapshot && ye.loadReaderOptionalArtifacts), oe = ie ? ye.loadReaderOptionalArtifacts(t) : null, W = await ((Qe = ye.loadSessionSnapshot) == null ? void 0 : Qe.call(ye, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: Q && !ie
      })), ne = W ? {
        jobPayload: W.sourcePayload,
        manifestPayload: W.manifestPayload,
        readerMetadata: W.readerMetadata,
        regionsPayload: W.regions,
        readerErrors: W.readerErrors
      } : await ye.loadReaderPayload(t, {
        includeOptionalArtifacts: Q
      });
      if (ge.isInactive()) return;
      let ue = null;
      if (n && !r)
        if (W && W.linkedDocument !== void 0)
          ue = W.linkedDocument;
        else {
          try {
            ue = await ye.fetchDocumentByJobId(ba, t);
          } catch {
          }
          if (ge.isInactive()) return;
        }
      const he = oh(ne.jobPayload) || `${(ue == null ? void 0 : ue.document_id) || ""}`.trim();
      he && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: he
      });
      const ce = dh({
        payloadDocumentId: he,
        linkedActiveJobId: `${(ue == null ? void 0 : ue.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ue == null ? void 0 : ue.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ce.kind === "restore-committed-source") {
        if (ge.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ce.documentId,
          revision: ce.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const ve = ye.resolveReaderSourcePdf(ne.manifestPayload), Ne = ye.resolveReaderTranslatedPdfUrl(ne.jobPayload, ne.manifestPayload), xe = typeof ve == "string" ? ve : ye.resolveReaderArtifactUrl(ve), Be = r || he, Me = l != null && l.documentId ? Sa(
        l.documentId,
        l.revision
      ) : xe || (Be ? ye.resolveResourceUrl(Ro(Be)) : ""), Ze = l ? "" : Ne || "";
      b(Me || ""), S(Ze), D(sh(ne.jobPayload, t)), d({
        jobPayload: ne.jobPayload || null,
        manifestPayload: ne.manifestPayload || null,
        sessionIdentity: c
      });
      let ot = null;
      const st = () => (ot = Ze ? Oh(t, { signal: ge.signal }) : Promise.resolve(null), gh({
        sourceFinal: Me || "",
        translatedFinal: ot.then((we) => we ? "" : Ze),
        fence: ge,
        setBoot: de
      })), pt = !!(Me || Ze), Fe = oe && pt ? st() : null;
      Fe == null || Fe.catch(() => {
      });
      const Ve = (we) => {
        ge.isInactive() || (J(l ? [] : Rc(we.regionsPayload)), se(l ? { source: null, translated: null } : Ud(we.readerMetadata)), ke(l ? er : we.readerErrors ?? er), G(!0));
      };
      if (oe ? (q = !0, oe.then(Ve)) : Ve(ne), !pt) {
        z(gt.failed, gt.failed);
        return;
      }
      const Xe = await (Fe ?? st());
      if (Xe.status !== "inactive") {
        if (Xe.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Xe.sourceBytes), P(Xe.translatedBytes), x(await ot ?? null), F();
      }
    }
    async function fe() {
      $(!1), T(null), P(null), x(null), J([]), G(!1), se({ source: null, translated: null }), ke(er), Mr(de, 8, gt.metadata, "metadata");
      try {
        if (a) {
          await V();
          return;
        }
        if (!t) {
          z(gt.failed, gt.failed);
          return;
        }
        await le();
      } catch (Q) {
        if (ge.isClosedOrStale() || (Q == null ? void 0 : Q.name) === "AbortError") return;
        ge.markFailed();
        const ie = Number(Q == null ? void 0 : Q.status), oe = `${(Q == null ? void 0 : Q.reason) || ""}`, W = mh({ status: ie, reason: oe, sessionJobId: t });
        if (W && (await bh({
          apiPrefix: ba,
          documentId: W,
          expiredJobId: t
        }) || ge.isClosedOrStale()))
          return;
        if (fh({
          status: ie,
          reason: oe,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ne = Q instanceof Error ? Q.message : gt.failed;
        z(ne, ne);
      }
    }
    return fe(), () => {
      ae.abort(), v.current === ae && (v.current = null);
    };
  }, [t, r, o, s, a, i, l, y, n, c, u, d, f, m]), {
    sourceUrl: w,
    translatedUrl: g,
    sourceFile: E,
    translatedFile: I,
    translatedLayout: M,
    assetsReady: R,
    title: B,
    regions: H,
    regionsSettled: X,
    readerMetadata: ee,
    readerErrors: te,
    boot: be
  };
}
function Bh() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = nh(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = rh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: y,
    sourceOnly: k,
    sourceViewOnly: p
  } = f, { mode: v, setMode: w, switchSessionMode: b } = ch(p);
  u.current = () => {
    b("source");
  }, i.current = s, c.current = y, l.current = m;
  const g = ah({
    sessionJobId: m,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: E,
    jobStatus: T,
    jobTerminal: I,
    jobRefreshRevision: P,
    refreshJobArtifacts: M,
    refreshJobStatus: x
  } = g, R = Dh({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: k,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: b,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), $ = _(() => {
    var D;
    e.current = !0, (D = t.current) == null || D.abort();
  }, []), B = j(
    () => ({
      fetchProtected: Je().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: E,
      sourceUrl: R.sourceUrl,
      translatedUrl: R.translatedUrl,
      sourceOnly: p
    }),
    [m, S, E, R.sourceUrl, R.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: y,
    sessionIdentity: s,
    sourceOnly: k,
    mode: v,
    setMode: w,
    sourceUrl: R.sourceUrl,
    translatedUrl: R.translatedUrl,
    sourceFile: R.sourceFile,
    translatedFile: R.translatedFile,
    translatedLayout: R.translatedLayout,
    assetsReady: R.assetsReady,
    boot: R.boot,
    title: R.title,
    regions: R.regions,
    regionsSettled: R.regionsSettled,
    readerMetadata: R.readerMetadata,
    readerErrors: R.readerErrors,
    download: B,
    refreshJobArtifacts: M,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: $
  };
}
const Fh = 160, zh = 8, Hh = 0;
function Uh() {
  const e = A(null), [t, n] = N(null), [r, o] = N(Hh), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return O(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Fh || o((u) => Math.abs(u - l) < zh ? u : l);
    }, c = new ResizeObserver((l) => {
      var u, d;
      i(((d = (u = l[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? a.clientWidth);
    });
    return c.observe(a), i(a.clientWidth), () => c.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: s
  };
}
function jh(e) {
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
const eo = { source: 0, translated: 0 };
function Wh(e, t) {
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
  const [d, f] = N(() => ({
    identity: l,
    pages: eo
  })), [m, y] = N(() => ({ identity: l, tick: 0 })), k = d.identity === l ? d.pages : eo, p = m.identity === l ? m.tick : 0, v = jh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = v, b = _((x, R) => {
    u.current === l && f(($) => {
      const B = $.identity === l ? $.pages : eo;
      return B[R] === x && $.identity === l ? $ : {
        identity: l,
        pages: { ...B, [R]: x }
      };
    });
  }, [l]), g = A(null), S = _(() => {
    g.current && clearTimeout(g.current);
    const x = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === x && y((R) => ({
        identity: x,
        tick: R.identity === x ? R.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (g.current && (clearTimeout(g.current), g.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), y((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const E = j(
    () => Math.max(k.source, k.translated),
    [k]
  ), T = w === "translated" ? k.translated : k.source || k.translated, I = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, M = `${l}-${p}-${I}-${n}-${k.source}-${k.translated}-${P}`;
  return {
    ...v,
    numPagesByPane: k,
    hudNumPages: E,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: b,
    onMetrics: S,
    rowSyncRevision: M
  };
}
const _e = "data-reader-page", Le = "data-reader-pane", Br = "data-natural-height", nl = "reader-react-root", ks = "reader-react-grid", rl = "reader-react-scroll-shell", mt = "reader-react-pdf-pane", ol = "reader-react-pdf-page", Rr = "reader-react-pdf-page-placeholder", Ss = "reader-react-pdf-page-slot";
function $t(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function Fr() {
  return `.${Ss}[${_e}]`;
}
function zr(e) {
  return Number(e.getAttribute(_e));
}
const sl = 0.25, Pr = 1, qh = 0.05, Gn = 0.5, Kh = 16, Vh = 8, al = Kh + Vh, Xh = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function il(e) {
  return Number.isFinite(e) && e < Xh;
}
function en(e, t = Number.POSITIVE_INFINITY) {
  return il(t) && (e === "source" || e === "translated") ? Pr : Gn;
}
function kt(e) {
  return Number.isFinite(e) ? Math.min(Pr, Math.max(sl, e)) : Gn;
}
function Fn(e, t) {
  const n = kt(Number(e) + t * qh);
  return Math.round(n * 100) / 100;
}
function Yh(e) {
  return Math.round(kt(e) * 100);
}
function cl(e) {
  const n = (Number(e) || 0) - al;
  return Math.max(160, Math.floor(n));
}
function Jh(e, t = Gn) {
  const n = kt(t);
  return cl((Number(e) || 0) * n);
}
function Gh(e, t) {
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
const Zh = 8;
function Qh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Zh ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const ll = 200, Ts = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ra = "wove";
function em(e) {
  var t;
  return (t = Ts.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const tm = 960;
function nm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function rm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < tm ? "off" : e;
}
function Mn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function om(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Pa(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = om(Mn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const sm = [
  "markdown",
  "annotations",
  "whiteboard"
], am = sm;
function ul(e) {
  return am.includes(e);
}
const im = "retainpdf:reader:view:v1:", Ia = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), cm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function dl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $o(e) {
  return `${e || ""}`.trim();
}
function lm({
  documentId: e,
  jobId: t
}) {
  const n = $o(e);
  if (n) return `document:${n}`;
  const r = $o(t);
  return r ? `job:${r}` : "";
}
function fl(e) {
  const t = $o(e);
  return t ? `${im}${t}` : "";
}
function um(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function dm(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ia.has(t) || !Ia.has(n) || t === n))
    return { left: t, right: n };
}
function fm(e) {
  return e === null ? null : ul(e) ? e : void 0;
}
function hm(e) {
  return cm.has(e) ? e : void 0;
}
function hl(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = um(t.anchor), r = Number(t.zoom), o = hm(t.mode), s = nm(t.spread), a = em(t.bookPaper), i = dm(t.splitLayout), c = fm(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a ? { bookPaper: a } : {},
    ...i !== void 0 ? { splitLayout: i } : {},
    ...c !== void 0 ? { assistantPanel: c } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function qe(e, t = dl()) {
  const n = fl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? hl(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ot(e, t, n = dl()) {
  const r = fl(e);
  if (!r || !n) return null;
  const o = qe(e, n), s = hl({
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
function mm(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var m;
    return ((m = qe(n)) == null ? void 0 : m.zoom) ?? en(e, nn());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = qe(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var k;
    if (a.current === n) return;
    a.current = n;
    const m = (k = qe(n)) == null ? void 0 : k.zoom;
    c.current = m !== void 0;
    const y = m ?? en(e, nn());
    i.current = 1, s.current = y, o(y);
  }, [e, n]), O(() => {
    if (c.current) return;
    const m = en(e, nn()), y = s.current;
    Math.abs(m - y) < 5e-4 || (i.current = 1, s.current = m, o(m));
  }, [e]);
  const l = _((m, y) => {
    const k = kt(m), p = s.current;
    Math.abs(k - p) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : k / (p || 1), s.current = k, c.current = !0, Ot(a.current, { zoom: k }), o(k));
  }, []), u = _((m) => {
    l(Fn(s.current, m));
  }, [l]), d = _((m) => {
    l(en(m));
  }, [l]);
  return Re(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Gh(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function pm(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = qe(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, O(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = qe(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Ot(s.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const gm = 160, ym = 3e-3, Aa = 50, bm = 16, wm = 800;
function vm(e, t = 0) {
  const n = t === 1 ? bm : t === 2 ? wm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Aa, Math.min(Aa, r));
  return Math.exp(-o * ym);
}
function km(e, t, n = 0) {
  return kt(e * vm(t, n));
}
function Sm(e) {
  return Math.round(kt(e) * 100) / 100;
}
function Tm(e, t, n) {
  const r = kt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return kt(t) / r;
  const s = (o + al) / r;
  return cl(s * kt(t)) / o;
}
function Em(e) {
  return Array.from(e.querySelectorAll(Fr()));
}
function xm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Mm(e, t, n) {
  let r = null;
  for (const a of Em(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = xm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Rm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ml(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Fr()}[${_e}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Rm(n, e).scrollLeft += s);
}
function Pm(e, t, n, r) {
  const o = e.querySelector(`.${ks}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function vn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Im = 600, Am = 1e3;
function Nm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || ml(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Am);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function _m(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const s = A(null), a = A(null), i = A(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = Sm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        vn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, vn(f.grid));
      }, Im), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const k = a.current;
        k && (k.fallback && clearTimeout(k.fallback), a.current = null, vn(k.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Mm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = km(d.target, u.deltaY, u.deltaMode);
      const f = Tm(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = Pm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, gm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), vn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Re(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), vn(c.grid), !(!e || !c.anchor) && (ml(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Nm(e, c.anchor)));
  }, [t, e]);
}
function Lm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Es = 56;
function pl(e, t = Es) {
  return e.getBoundingClientRect().top + t;
}
function gl(e, t) {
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
  const o = zr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function rn(e, t, n = Es) {
  if (!e)
    return null;
  const r = $t(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = pl(e, n), i = gl(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Dt(e, t, n = "auto", r, o = Es) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector($t(s, r))), i || (i = e.querySelector($t(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Cm(e, t, n = "smooth", r) {
  return Dt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Oo(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    Dt(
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
function $m(e, t, n) {
  return Oo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function yl(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function at(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Om(e, t, n = !0, r = "", o) {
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
    const d = $t(void 0, o), f = () => {
      if (c) return;
      const k = Array.from(i.querySelectorAll(d));
      if (!k.length)
        return;
      const p = pl(i), v = gl(k, p);
      v && a(v.page);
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
  }, [e, t, n, r, o]), s;
}
const Dm = `canvas, .react-pdf__Page, .${ol}, .${Rr}`, Na = /* @__PURE__ */ new WeakMap();
function Bm(e) {
  const t = Number(e.getAttribute(Br));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Na.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Dm), Na.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Fm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function zm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Fr()).forEach((r) => {
    const o = zr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Bm(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Hm(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, Re(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const b = e.current;
      if (!b) return;
      const g = zm(b);
      Fm(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const y = window.setTimeout(m, 100), k = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => m()), w.observe(v)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(y), window.clearTimeout(k), window.clearTimeout(p), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Um = [0, 48, 140, 320, 560], jm = 700, Wm = [80, 200, 400], qm = 500, Km = 50, Vm = /* @__PURE__ */ new Set([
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
]), Xm = 180, _a = [0, 48, 140, 320, 700, 1200];
function Ym(e, t) {
  var R;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((R = qe(s)) == null ? void 0 : R.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), m = A(null), y = A(null), k = A(s), p = A(""), v = A(n);
  v.current = n;
  const w = _(() => {
    var $;
    ($ = d.current) == null || $.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !l.current && c.current == null || (w(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [w]), g = _(($ = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const B = () => {
      y.current = null, Ot(k.current, {
        anchor: at(i.current)
      });
    };
    $ ? B() : y.current = setTimeout(B, Xm);
  }, []), S = _(($) => {
    i.current = at($), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Km);
  }, []);
  O(() => {
    if (!o)
      return;
    let $ = !1, B = null, D = null, H = null;
    const J = () => {
      if ($) return;
      const X = e.current;
      if (!X) {
        H = setTimeout(J, 50);
        return;
      }
      B = X, D = () => {
        if (l.current)
          return;
        const G = rn(B, v.current);
        G && (i.current = G, g());
      }, B.addEventListener("scroll", D, { passive: !0 }), l.current || D();
    };
    return J(), () => {
      $ = !0, H != null && clearTimeout(H), B && D && B.removeEventListener("scroll", D);
    };
  }, [o, r, n, e, g]), O(() => {
    if (!o) return;
    const $ = e.current;
    if (!$) return;
    const B = (D) => {
      D.metaKey || D.ctrlKey || D.altKey || Vm.has(D.key) && b();
    };
    return $.addEventListener("wheel", b, { passive: !0 }), $.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", B), () => {
      $.removeEventListener("wheel", b), $.removeEventListener("touchmove", b), window.removeEventListener("keydown", B);
    };
  }, [o, e, b]), Re(() => {
    var B;
    if (k.current === s) return;
    g(!0), w(), m.current != null && (clearTimeout(m.current), m.current = null), k.current = s, p.current = "";
    const $ = (B = qe(s)) == null ? void 0 : B.anchor;
    i.current = $ ? at($) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, w]), O(() => {
    var B;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const $ = at(
      ((B = qe(s)) == null ? void 0 : B.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = $, c.current = $, l.current = !0, w(), d.current = Oo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: _a,
        onDone: () => S($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S($);
    }, Math.max(..._a) + 160), () => w();
  }, [o, a, s, e, S, w]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const $ = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = $, i.current = $, w(), d.current = Oo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Um,
        onDone: () => S($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S($);
    }, jm), () => {
      w();
    };
  }, [r, o, n, e, S, w]), O(() => () => {
    w(), m.current != null && (clearTimeout(m.current), m.current = null), g(!0);
  }, [w, g]);
  const E = _(() => {
    const $ = rn(
      e.current,
      v.current
    );
    return at($ || i.current);
  }, [e]), T = _(() => {
    l.current = !0;
    const $ = rn(
      e.current,
      v.current
    ), B = at($ ?? i.current);
    return i.current = B, c.current = B, g(), B;
  }, [e, g]), I = _(($, B, D) => {
    const H = D || v.current, J = yl($, B || 1), X = { page: J, fraction: 0 };
    i.current = X, l.current = !0, c.current = X, g(), w(), Cm(e.current, J, "smooth", H), d.current = $m(
      () => e.current,
      J,
      {
        behavior: "auto",
        pane: H,
        delaysMs: Wm,
        onDone: () => S(X)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(X);
    }, qm);
  }, [e, S, w, g]), P = _(() => at(i.current), []), M = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const $ = at(c.current);
    Dt(
      e.current,
      $,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: P,
    isRestoring: M,
    repinIfRestoring: x
  };
}
function Jm(e, t) {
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
function bl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Gm = [0, 80, 200, 400, 800], Zm = 120, Qm = 400;
function ep(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const m = A(i);
  m.current = i;
  const y = A(n);
  y.current = n, O(() => {
    var g, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const k = Ff(), p = Jm(k, f.current);
    if (p == null && (k != null && k.blockId) && !u) return;
    const v = bl(k, p, { jobId: c, documentId: l });
    if (t.current === v)
      return;
    if (p == null) {
      t.current = v, (g = y.current) == null || g.call(y);
      return;
    }
    t.current = v, k && ((S = m.current) == null || S.call(m, k, p));
    const w = [];
    let b = 0;
    for (const E of Gm)
      b = Math.max(b, E), w.push(
        setTimeout(() => {
          d.current(p);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = y.current) == null || E.call(y);
      }, b + Zm)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function tp(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function np(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Qm,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(s);
  u.current = s;
  const d = A(l);
  d.current = l;
  const f = A(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var v;
      const y = ((v = globalThis.location) == null ? void 0 : v.search) || "", k = Hd(y, o, u.current);
      if (f.current = o, k === null) return;
      const p = `${new URLSearchParams(k).get("block_id") || ""}`.trim();
      t.current = bl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || tp)(k);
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
function rp(e) {
  const t = A(""), [n, r] = N(!1), o = _(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  ep(s, t, o), np(e, t, n);
}
const kn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function op(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function La(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function wl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = La(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = La(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function sp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = wl(r, t, n);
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
function ap(e) {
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
function ip(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function cp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function lp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function up(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ca = [250, 500, 1e3, 2e3, 4e3], to = [80, 160, 320, 640, 1e3, 1500], $a = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Do(e, t) {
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
function xs(e) {
  return Xd(e) ? `${e.code || ""}`.trim() : "";
}
function tr(e, t) {
  const n = xs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function dp(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (wl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Yd(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = xs(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = to[Math.min(a, to.length - 1)];
    if (await Do(i, r), a >= to.length + 2) throw s;
  }
}
function fp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(kn), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Dn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = kn, s(kn);
      return;
    }
    const d = r === void 0 ? Kc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const b = {
        ...f ? a.current : kn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = b, s(b);
      return;
    }
    const m = new AbortController();
    let y = !1;
    const k = {
      ...f ? a.current : kn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = k, s(k);
    const p = (b) => {
      m.signal.aborted || s((g) => {
        const S = b(g);
        return a.current = S, S;
      });
    }, v = async () => {
      let b = 0;
      for (; !m.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: m.signal });
          y = !0, p((S) => ({
            ...S,
            layoutByPage: op(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const S = xs(g);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: tr(g, "实时译文暂不可用")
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
            error: tr(g, "正在等待 OCR 版面数据")
          })), await Do(Ca[Math.min(b, Ca.length - 1)], m.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await v(), !y || m.signal.aborted) return;
      let b = 0;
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
                S = await dp(
                  c,
                  g,
                  a.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, g.seq),
                  error: tr(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((E) => {
                const T = sp(E, g, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), b = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: tr(g, "实时译文连接已中断，正在重连")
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
        await Do($a[Math.min(b, $a.length - 1)], m.signal).catch(() => {
        }), b += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function hp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function mp(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Je().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(hp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const pp = 4500;
function gp(e) {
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
const yp = /* @__PURE__ */ new Set(["book", "translate"]);
function vl(e) {
  return !!(e.jobId && e.sourceUrl && yp.has(e.workflow));
}
function bp(e) {
  return !!(vl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function wp() {
  const e = Bh(), t = vl({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = bp({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Dn(o) && (r.current.running = !0);
  const s = fp({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Uh(), u = mp(e.jobId, !e.sourceOnly), d = lm({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: y } = mm(e.mode, a, d);
  _m(i, m, y);
  const k = Wh(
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
  ), p = A(null), { spread: v, toggleSpread: w } = pm(d, () => {
    var te;
    return (te = p.current) == null ? void 0 : te.call(p);
  }), b = rm(v, k.compareMode, c), g = b === "off" ? e.mode : `${e.mode}:${b}`, {
    beginModeSwitch: S,
    goToPage: E,
    repinIfRestoring: T
  } = Ym(a, {
    primaryPane: k.primaryPane,
    mode: g,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: k.primaryNumPages > 0
  });
  p.current = S, O(() => {
    T();
  }, [c, T]);
  const I = Hm(
    a,
    k.compareMode,
    k.rowSyncRevision,
    T
  ), P = Om(
    a,
    k.primaryNumPages,
    !e.boot.loading,
    `${g}-${m}-${k.metricsTick}`,
    k.primaryPane
  ), M = _((te, ke) => {
    var de, ae;
    const be = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((de = k.numPagesByPane) == null ? void 0 : de.source) || 0,
      Number((ae = k.numPagesByPane) == null ? void 0 : ae.translated) || 0
    );
    E(te, be, ke);
  }, [E, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [x, R] = N(null), $ = A(null), B = _((te) => {
    $.current && clearTimeout($.current), R(te), te && ($.current = setTimeout(() => R(null), pp));
  }, []);
  O(() => () => {
    $.current && clearTimeout($.current);
  }, []);
  const D = _((te) => {
    const ke = Gr(e.regions, te);
    return ke ? ma(ke, k.primaryPane).page : null;
  }, [e.regions, k.primaryPane]), H = _((te, ke) => {
    const be = ke || k.primaryPane, de = typeof te == "object" && te ? `${te.block_id || ""}`.trim() : "", ae = typeof te == "object" && te ? `${te.image_url || ""}`.trim() : "", Ee = typeof te == "object" && te ? te.page_idx != null ? Number(te.page_idx) + 1 : te.page != null ? Number(te.page) : null : typeof te == "number" ? te + 1 : null, ge = jd(e.regions, ae, Ee) || Gr(e.regions, de) || (typeof te == "object" ? Wd(e.regions, te) : null);
    let ye = ge ? ma(ge, be).page : null;
    ye == null && (ye = gp(te)), !(ye == null || ye < 1) && (B(ge), M(ye, be));
  }, [B, M, k.primaryPane, e.regions]);
  rp({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: P,
    goToPage: M,
    resolveBlockPage: D,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (te) => {
      B(Gr(e.regions, te.blockId));
    }
  });
  const { setModeKeepingPage: J } = Lm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  O(() => {
    B(null);
  }, [f, B]);
  const X = !e.boot.loading && !e.boot.failed, G = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), ee = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), se = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: y,
    spread: v,
    layoutSpread: b,
    toggleSpread: w,
    shell: G,
    panes: k,
    sessionFiles: ee,
    rowHeights: I,
    goToPage: M,
    activeRegion: x,
    jumpToAnchor: H,
    setModeKeepingPage: J,
    download: e.download,
    showHud: X,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, G, k, ee, I, M, x, H, J, X, m, y, v, b, w, d, s, n, u]);
  return j(() => ({
    ...se,
    currentPage: P
  }), [se, P]);
}
const vp = [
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
], kp = [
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
function Sp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of vp)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Tp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Ep = ".reader-notes-panel";
function zn(e) {
  return e instanceof Element ? !!e.closest(Ep) : !1;
}
function xp(e) {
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
    const y = (k) => {
      var w, b;
      if (k.defaultPrevented || k.metaKey || k.ctrlKey || k.altKey || Tp(k.target) || zn(k.target))
        return;
      const p = k.key, v = Sp(p);
      if (v) {
        if (v.mode) {
          if (n && v.mode !== "source")
            return;
          k.preventDefault(), r(v.mode);
          return;
        }
        if (v.action === "spread") {
          if (!d || t === "compare" || k.repeat) return;
          k.preventDefault(), d();
          return;
        }
        if (v.action === "doc-dark") {
          if (!l || k.repeat) return;
          k.preventDefault(), l();
          return;
        }
        if (!(v.requiresPages && i <= 0)) {
          if (k.preventDefault(), f && v.action.startsWith("zoom-")) {
            v.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (b = f.current) == null || b.zoomBy(v.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (v.action) {
            case "zoom-in":
              s(Fn(o, 1));
              return;
            case "zoom-out":
              s(Fn(o, -1));
              return;
            case "zoom-reset":
              s(en(t, nn()));
              return;
            case "next-page":
              c(Pa(a, 1, u, i));
              return;
            case "prev-page":
              c(Pa(a, -1, u, i));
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
const Mp = "retainpdf:soft-reader-close";
function Rp() {
  return new URL("./index.html", window.location.href).href;
}
function Pp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Mp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Ip(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Ap() {
  if (!(typeof window > "u") && !Pp()) {
    if (Ip(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Rp());
  }
}
function Np({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function _p({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Np, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Ap();
  }, children: [
    /* @__PURE__ */ h(Ic, { className: "reader-close-home-icon", ...Se, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Lp = 3e3, Cp = 8;
async function $p(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Op(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Dp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Lp;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Op(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, y = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), l.push(y), i < Cp && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, m));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await $p(e, i);
  })), s;
}
function Ms(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Bp(e, t) {
  let n = null;
  for (const r of Ms(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Fp(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = zr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const wt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), zp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Hp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Up = {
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
}, Oa = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Da(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Oa(o ?? s ?? "", zp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Oa(o ?? s ?? "", Hp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Up[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function jp(e) {
  return wt(e.translatedBlockText) || wt(e.translated.text) || wt(e.source.text);
}
const Wp = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function qp(e) {
  const t = [];
  for (const n of e) {
    if (!Wp(n)) continue;
    const r = Da(jp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = Da(wt(n.source.text));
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
const Kp = 24, Vp = 60;
function Ba(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Kp), o = Math.min(e.length, n + t.length + Vp), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Xp(e, t, n = 200) {
  const r = wt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = wt(s.translatedBlockText) || wt(s.translated.text), c = i ? Ba(i, r) : null, l = c ?? Ba(wt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function nr(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Rn(e, t) {
  const n = wt(t).toLowerCase();
  if (!n || !e) return nr(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${nr(e.slice(s, a))}<mark class="reader-find-mark">${nr(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + nr(e.slice(s));
}
function Yp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Jp = /^data-[a-z0-9-]+$/;
function Fa(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Gp(e, t, n = "") {
  if (!t.length) return Rn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += Rn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Jp.test(c)).map(([c, l]) => ` ${c}="${Fa(l)}"`).join("");
    o += `<mark class="${Fa(a.className)}"${i}>${Rn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + Rn(e.slice(s), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function Zp(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Qp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function eg(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const tg = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function kl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function ng(e) {
  const t = kl(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: tg[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function rg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function og(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function sg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = kl(e).sort((s, a) => De(s.ts).localeCompare(De(a.ts)));
  for (const s of o) {
    const a = new Date(De(s.ts)).getTime(), i = De(s.reader_item_id) || De(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, De(s.new_text));
  }
  return n;
}
const ag = {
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
function ig(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = ag[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const cg = /* @__PURE__ */ new Set(["text", "formula"]);
function Rs(e) {
  return cg.has(e);
}
function Sl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Rs(Ke(n));
}
function lg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Rs(Ke(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const ug = 300, dg = 72;
function fg(e, t) {
  if (e.width >= ug && e.height >= dg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Tl = "retainpdf:reader:copies:v1:", El = 30, hg = 2e3;
function xl() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Ml(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, hg), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function Bo(e, t = xl()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(Tl + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => Ml(r) ?? []).slice(0, El) : [];
  } catch {
    return [];
  }
}
function mg(e, t, { storage: n = xl(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = Bo(e, n), s = Ml({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, El);
  try {
    e && (n == null || n.setItem(Tl + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const Fo = /* @__PURE__ */ new Set();
function Ps(e) {
  for (const t of [...Fo]) t(e);
}
function pg(e) {
  return Fo.add(e), () => {
    Fo.delete(e);
  };
}
const gg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function yg(e, t, n) {
  return e.flatMap((r) => {
    if (!gg.has(Ke(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function za(e, t, n) {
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
async function bg(e) {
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
const wg = "reader-text-hover-copy", vg = "reader-text-hover-edit", kg = "reader-text-hover-zoom", Sg = "reader-text-hover-id";
function Tg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Rl = "reader-text-hover-tools";
function rr({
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
const Eg = 26, xg = 220;
function Mg(e, t = xg) {
  return e.height < Eg * 2 || e.width < t;
}
function Rg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Bn : e === "failed" ? ht : Or, { ...Ae, "aria-hidden": !0 });
}
function Pg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => Tg()), m = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    l("idle"), d("idle");
    const E = m.current;
    return () => {
      E.forEach((T) => window.clearTimeout(T)), m.current = [];
    };
  }, [y]), !e) return null;
  const k = qd(e.highlight.region, t), p = Ke(e.highlight.region), { page: v } = e.highlight.box, w = (E, T, I = !1) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const M = await bg(E);
    M && I && Ps({ text: E, page: v, pane: t === "translated" ? "translated" : "source" }), T(M ? "copied" : "failed"), m.current.push(window.setTimeout(() => T("idle"), 1200));
  }, b = p === "formula" ? "复制 LaTeX" : "复制", g = s || e.rect, S = a || (Mg(g) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: g,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: Rl,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              rr,
              {
                className: Sg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: w(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Rs(p) ? /* @__PURE__ */ h(
              rr,
              {
                className: vg,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (E) => {
                  E.preventDefault(), E.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Ac, { ...Ae, "aria-hidden": !0 })
              }
            ) : null,
            k ? /* @__PURE__ */ h(
              rr,
              {
                className: wg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : b,
                onClick: w(k, l, !0),
                children: /* @__PURE__ */ h(Rg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              rr,
              {
                className: kg,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (E) => {
                  E.preventDefault(), E.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Qd, { ...Ae, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Ig(e, t) {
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
function Ag(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = tt(
      Ig(e, s),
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
const Ng = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', _g = 256, Sn = /* @__PURE__ */ new Map();
function Lg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Pl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = jc(t, { bareLatex: !0 }), o = Lg(n), s = Af(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = Sn.get(t);
  if (!a && (a = Wc(o, r), Sn.set(t, a), Sn.size > _g)) {
    const i = Sn.keys().next().value;
    i !== void 0 && Sn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function no(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Cg(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = no(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, y = bt(n == null ? void 0 : n.leading_em), k = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Ng,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (no(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : no(e.kind) ? "center" : "justify",
    padding: k,
    exact: !!o
  };
}
function $g(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: m, height: y } = e(d), k = m <= t + 0.5 && y <= n + 0.5;
    return a.set(d, k), k;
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
const Og = 512, Tn = /* @__PURE__ */ new Map();
let zo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  zo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  zo += 1;
}));
function Dg(e, t, n, r) {
  return [
    zo,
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
function Is({ item: e, pageScale: t }) {
  const n = A(null), r = j(
    () => Pl(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = j(
    () => Cg(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Re(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, y, k] = a.padding, p = Math.max(1, e.rect.width - k - m), v = Math.max(1, e.rect.height - f - y), w = Dg(o, p, v, a);
    let b = Tn.get(w);
    if (b === void 0 && (b = $g(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      v,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Tn.set(w, b), Tn.size > Og)) {
      const g = Tn.keys().next().value;
      g !== void 0 && Tn.delete(g);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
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
function Bg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => Ag(e, t, n, r),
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
        Is,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Fg = dn(Bg);
function zg({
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
        Is,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: Ke(s.highlight.region),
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
const Hg = dn(zg), Il = 24, Mt = Il * 2 + 4, vt = 24, Ug = 4, jg = 6, Bt = (e) => e.left + e.width, At = (e) => e.top + e.height;
function Pn(e, t) {
  const n = Math.min(Bt(e), Bt(t)) - Math.max(e.left, t.left), r = Math.min(At(e), At(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ha = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Bt(t) && r >= t.top && r <= At(t);
}, Wg = (e) => e.height > 40 && e.height > e.width * 2.5;
function qg(e, t, n) {
  if (!t.length || e.height < vt || e.width < n + 8) return null;
  const r = Math.max(...t.map(At)), o = Bt(e) - 4 - n;
  for (const s of [r, At(e) - 2]) {
    const a = Math.max(e.top, s - vt), i = { left: o, top: a, width: n, height: vt };
    if (!t.some((c) => Pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function Kg(e, t) {
  const n = [], r = (s) => {
    const a = Il + Ug, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Bt(e), top: i, width: a, height: Mt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: Mt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - vt - 3, width: Mt, height: vt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: At(e), width: Mt, height: vt + 3 } }), r(!0);
  const o = qg(e, t, Mt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Bt(e) - 4 - Mt, top: e.top + o, width: Mt, height: vt } }), n;
}
function Vg(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((w) => w.width > 0 && w.height > 0 && !Wg(w)), i = a.filter((w) => Ha(w, t)), c = a.filter((w) => !Ha(w, t)), l = n.filter((w) => w !== t && Pn(w, t) < t.width * t.height * 0.5), u = Kg(t, i).filter(({ box: w, overhang: b }) => {
    const g = b ? jg : 0;
    return w.left >= -g && Bt(w) <= r + g && w.top >= 0 && At(w) <= o;
  }), d = ({ placement: w, tailTop: b }) => b === void 0 ? { placement: w } : { placement: w, tailTop: b }, f = ({ box: w }) => !c.some((b) => Pn(w, b) > 0), m = u.filter((w) => w.placement !== "tail"), y = m.find((w) => f(w) && !l.some((b) => Pn(w.box, b) > 0));
  if (y) return d(y);
  const k = m.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (k) return d(k);
  let p = null, v = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const b = c.reduce((g, S) => g + Pn(w.box, S), 0);
    b < v && (p = w, v = b);
  }
  return p ? d(p) : { placement: "outside" };
}
function Xg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - vt - 3 : At(r);
  return t >= r.left - 4 && t <= r.left + Mt + 4 && n >= s && n <= s + vt + 3;
}
const ro = (e) => e.left + e.width, oo = (e) => e.top + e.height;
function Yg(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > ro(e) || d < e.top || d > oo(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, ro(l)), i = Math.max(i, oo(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(ro(e) + r, a + n) - c.left, c.height = Math.min(oo(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Jg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Gg(e, t, n, r) {
  const [o, s] = N(null);
  return Re(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Jg(a) : [], c = Ke(t.highlight.region) === "figure", l = i.length && !c ? Yg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Vg({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Hr(e) {
  return e.isComposing || e.keyCode === 229;
}
function Zg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [m, y] = N(""), [k, p] = N(!1), [v, w] = N(null), [b, g] = N([]), S = r.drafts, E = r.generation, T = _(async (x, R) => {
    if (e)
      try {
        u(ng(await e.fetchRevisions(x, R)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), w(null), g([]), y(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((R) => {
      if (x) return;
      const $ = R == null ? void 0 : R.item;
      if (!$) throw new Error("找不到这一段的译文。");
      const B = `${(R == null ? void 0 : R.item_id) || n}`, { source: D, translated: H } = eg($);
      a({ readerItemId: n, itemId: B, source: D, current: H }), f(S.get(n) ?? H);
    }).catch((R) => {
      x || w({ tone: "error", message: (R == null ? void 0 : R.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const I = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), P = _(async (x, R) => {
    if (!e || !s || k) return !1;
    const $ = x ?? d;
    if (!$.trim()) return !1;
    p(!0), w(null), g([]);
    try {
      const B = await e.revise(t, s.itemId, {
        translated_text: $,
        source: "user",
        reason: (R ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), D = Number(B == null ? void 0 : B.generation);
      return Number.isFinite(D) && (E.current = D), S.delete(s.readerItemId), a({ ...s, current: $ }), f($), y(""), (B == null ? void 0 : B.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, $), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (B) {
      const D = B;
      return (D == null ? void 0 : D.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (D == null ? void 0 : D.message) || "保存失败，请稍后再试。" }), g(ig(D == null ? void 0 : D.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, k, d, m, t, o, T, S, E]), M = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: m,
    setReason: y,
    saving: k,
    status: v,
    issues: b,
    save: P,
    discardDraft: M
  };
}
const Al = "reader-inline-edit";
function Qg({ text: e }) {
  const [t, n] = N("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Pl(e);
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
function ey({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var M;
  const a = e.itemId, i = Zg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), m = fg(e.rect, t), y = j(() => lg(o), [o]), k = y.indexOf(a), { loaded: p } = i, v = i.saving || i.loading, w = n.blockedReason, b = !p || i.draft === p.current, { close: g, select: S } = n, E = _((x) => {
    const R = y[k + x];
    R && (S(R), s == null || s(R));
  }, [y, k, S, s]), T = _(() => {
    i.discardDraft(), g();
  }, [i, g]), I = _(async (x, R) => {
    await i.save(x, R) && g();
  }, [i, g]);
  O(() => {
    const x = (R) => {
      !R.altKey || R.key !== "ArrowUp" && R.key !== "ArrowDown" || (R.preventDefault(), E(R.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [E]), Re(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const R = m.mode === "inline" ? m.minHeight : 0;
    x.style.height = `${Math.max(R, x.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ L(Pe, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${Al} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((M = n.target) == null ? void 0 : M.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            Y,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: p.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Yn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), b || I()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Qg, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(_t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: k <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(ef, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(_t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: k < 0 || k >= y.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(tf, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Jn,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Hr(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), b || I()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(nf, { ...Ae, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(Y, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!w || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, R) => {
            const $ = x.text === p.current, B = [rg(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": x.label, "data-current": $ ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  B,
                  $ ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                $ ? null : /* @__PURE__ */ h(
                  Y,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      I(x.text, `回到「${B.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${R}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Ua = 6e3;
function Nl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function _l(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Ua && (a *= Ua / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function Zn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = A(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), k = _l(n, m, r, y), p = a.current, v = p == null ? void 0 : p.getContext("2d");
        if (!p || !v) return;
        p.width = k.canvasWidth, p.height = k.canvasHeight, c({ status: "loading", cssHeight: k.cssHeight });
        const w = f.getViewport({ scale: k.scale, offsetX: k.offsetX, offsetY: k.offsetY }), b = f.render({ canvasContext: v, viewport: w });
        d = b, await b.promise, u || c({ status: "ready", cssHeight: k.cssHeight });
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
        /* @__PURE__ */ h("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const ty = 1600, Ur = { left: 0, top: 0, width: 1, height: 1 };
function Ll(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function ny(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function ry(e, t, n = Ur, r = ty) {
  const o = await e.getPage(t), s = _l(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, Ll(a);
}
async function oy(e, t = Ur) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), Ll(a);
}
function sy(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Cl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const En = /* @__PURE__ */ new Map(), ay = 512;
function ja(e) {
  let t = En.get(e);
  if (!t && (t = Nf(e, !1).then(Cl), En.set(e, t), En.size > ay)) {
    const n = En.keys().next().value;
    n !== void 0 && En.delete(n);
  }
  return t;
}
function iy(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Wa = "rgb(40, 110, 215)", cy = 70, ly = 1400, uy = 520, dy = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function fy(e) {
  if (dy() || typeof e.animate != "function") return;
  const t = iy(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Wa }, { color: Wa, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function hy(e, t, n) {
  return !t || !n ? ja(e) : n(t).then((r) => Cl(r) ?? ja(e));
}
function my({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const b of w.lines) for (const g of b.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await hy(v, w, a)])).then((v) => {
      p && f(new Map(v));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const m = Date.now() - o < 1500, y = A(null);
  O(() => {
    const p = y.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const v = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of v) g.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), b = new IntersectionObserver((g) => {
      for (const S of g) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), b.unobserve(E);
        const T = E.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          w.delete(I), E.setAttribute("data-risen", "done");
        }, Math.min(T * cy, ly) + uy + 100);
        w.add(I);
      }
    }, { threshold: 0.2 });
    for (const g of v) b.observe(g);
    return () => {
      b.disconnect();
      for (const g of w) clearTimeout(g);
    };
  }, [s, e]);
  const k = (p) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || fy(p.currentTarget);
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      ref: y,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, v) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: wn(p.fill) }, `erase:${v}`)),
        e.covers.map((p, v) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: wn(p.fill)
          },
          `${p.block}:${v}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((v) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: wn(v.fill) }, `${p.id}:cover`)),
          ...p.rules.map((v, w) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: wn(v.fill) }, `${p.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, v) => {
          const w = wn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: w,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: w },
              children: p.lines.map((b, g) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? py(b, c).map(([S, E], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: b.baseline - p.fontSize * 0.9,
                    width: E - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                b.items.map((S, E) => {
                  const T = `${g}:${E}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const P = wh(S, b.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": b.baseline,
                        onClick: k,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: b.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? gy(b, l, e.index + 1).map(({ mark: S, x0: E, x1: T }, I) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: b.baseline - p.fontSize * 0.9, width: T - E, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: T, y1: b.baseline + p.fontSize * 0.18, y2: b.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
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
function py(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = As(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push($l(e, a, a + n.length));
  return s;
}
function As(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function $l(e, t, n) {
  const { starts: r } = As(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function gy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = As(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = $l(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Ns({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var b;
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
  const y = j(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), k = j(() => (g) => e.loadMath(g), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Pe, { children: [
    i && w ? /* @__PURE__ */ h(Zn, { pdf: i, page: w, region: Ur, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      my,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: k,
        fontByKey: y,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Ol = jt(null), Dl = jt(null);
function yy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Ol.Provider, { value: e, children: /* @__PURE__ */ h(Dl.Provider, { value: t, children: n }) });
}
function Ge() {
  return St(Ol);
}
function pn() {
  return St(Dl);
}
const Bl = 1.414;
function by({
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
  onHoverRegion: y,
  liveTranslationLayout: k,
  liveTranslationPage: p,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ie, oe;
  const b = Ge(), g = b == null ? void 0 : b.revisedBlocks, S = b == null ? void 0 : b.blockEdit, E = S == null ? void 0 : S.pendingEdits, T = b == null ? void 0 : b.editBlock, I = (b == null ? void 0 : b.findTerm) || "", P = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", M = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, x = !!(M != null && M.source.pages.has(e)), R = b == null ? void 0 : b.textMarks, $ = j(
    () => R ? ({ str: W }) => Gp(W, R(W, { page: e, pane: P }), I) : I ? ({ str: W }) => Rn(W, I) : void 0,
    [I, R, e, P]
  ), B = A(c ?? Bl), [D, H] = N(B.current);
  O(() => {
    c != null && Math.abs(c - B.current) >= 1e-3 && (B.current = c, H(c));
  }, [c]);
  const J = A(u);
  J.current = u;
  const X = A(null), G = A((W) => {
    var ne;
    X.current = W, (ne = J.current) == null || ne.call(J, W);
  }).current, ee = A(null), se = A(`${t}@${n}`);
  Re(() => {
    const W = `${t}@${n}`;
    se.current !== W && (se.current = W, o && vy(X.current, ee.current));
  }, [o, n, t]), O(() => {
    o || so(ee.current);
  }, [o]), O(() => () => so(ee.current), []);
  const te = Math.max(120, Math.floor(t * D)), ke = Math.max(te, Math.ceil(a || 0)), be = tt(d, t, te), de = j(
    () => yg(f, t, te),
    [te, f, t]
  ), [ae, Ee] = N(null), ge = typeof y == "function", ye = ge ? m ?? null : ae, q = (W) => {
    ge ? W !== (m ?? null) && (y == null || y(W)) : Ee((ne) => ne === W ? ne : W);
  }, z = j(
    () => de.find((W) => W.itemId === ye) || null,
    [ye, de]
  ), F = r === "translated" && ((ie = S == null ? void 0 : S.target) == null ? void 0 : ie.itemId) || "", C = j(
    () => F && de.find((W) => W.itemId === F) || null,
    [F, de]
  ), V = Gg(X, o ? z : null, de, t), le = (W) => {
    var ve, Ne, xe, Be;
    if (W.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      q(null);
      return;
    }
    if (W.buttons !== 0) {
      q(null);
      return;
    }
    if ((Ne = (ve = W.target) == null ? void 0 : ve.closest) != null && Ne.call(ve, `.${Rl}`) || (Be = (xe = W.target) == null ? void 0 : xe.closest) != null && Be.call(xe, `.${Al}`)) return;
    const ne = W.currentTarget.getBoundingClientRect(), ue = W.clientX - ne.left, he = W.clientY - ne.top;
    if (Xg(V, ue, he)) return;
    const ce = za(de, ue, he);
    q((ce == null ? void 0 : ce.itemId) || null);
  }, fe = (W) => {
    if (W.pointerType === "mouse") return;
    const ne = W.currentTarget.getBoundingClientRect(), ue = za(
      de,
      W.clientX - ne.left,
      W.clientY - ne.top
    );
    q((ue == null ? void 0 : ue.itemId) || null);
  }, Q = (W) => {
    !Number.isFinite(W) || W <= 0 || Math.abs(B.current - W) < 1e-3 || (B.current = W, H(W), l == null || l(e, W));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: G,
      [_e]: e,
      [Le]: r,
      [Br]: te,
      className: Ss,
      onPointerMoveCapture: le,
      onPointerDown: fe,
      onDoubleClick: (W) => {
        const ne = b == null ? void 0 : b.zoomBlock;
        !ne || b != null && b.pointerTaken || !z || Ke(z.highlight.region) === "figure" && (W.preventDefault(), ne(z.itemId));
      },
      onPointerLeave: (W) => {
        W.pointerType === "mouse" && q(null);
      },
      style: {
        width: t,
        height: ke,
        minHeight: ke
      },
      children: [
        o ? /* @__PURE__ */ h(
          Cd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: $,
            renderAnnotationLayer: !1,
            className: ol,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Rr,
                style: { width: t, height: te }
              }
            ),
            onLoadSuccess: (W) => {
              try {
                const ne = W.getViewport({ scale: 1 });
                if (ne.width > 0) {
                  const ue = ne.height / ne.width;
                  Q(ue);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              so(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Rr,
            style: { width: t, height: te },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        be ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: be,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && v ? /* @__PURE__ */ h(
          Fg,
          {
            layoutPage: k,
            pageState: p,
            width: t,
            height: te
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(Hg, { targets: de, edits: E, width: t, excludeId: C == null ? void 0 : C.itemId }) : null,
        o && C && S ? /* @__PURE__ */ h(
          ey,
          {
            target: C,
            page: { width: t, height: te },
            edit: S,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((W) => g.has(W.itemId)).map((W) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": W.itemId,
            style: { left: W.rect.left, top: W.rect.top, height: W.rect.height }
          },
          W.itemId
        )) }) : null,
        o && M && x ? /* @__PURE__ */ h(
          Ns,
          {
            source: M.source,
            page: e,
            width: t,
            height: te,
            fontFamily: M.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: R,
            coverWhileLoading: !0
          }
        ) : null,
        (oe = b == null ? void 0 : b.pageLayers) == null ? void 0 : oe.map((W) => /* @__PURE__ */ h(Cr, { children: W.render({ page: e, width: t, height: te, pane: P, active: o }) }, W.id)),
        /* @__PURE__ */ h(
          Pg,
          {
            target: o && !(b != null && b.pointerTaken) && (z == null ? void 0 : z.itemId) !== (C == null ? void 0 : C.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (g == null ? void 0 : g.get(z.itemId)) || 0,
            onEdit: T,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: V == null ? void 0 : V.rect,
            placement: V == null ? void 0 : V.placement,
            tailTop: V == null ? void 0 : V.tailTop
          }
        )
      ]
    }
  );
}
const wy = dn(by);
function vy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function so(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const ao = 5, ky = "120% 0px", Sy = 120, Ty = "25% 0px";
let qa = 1;
const Ka = /* @__PURE__ */ new WeakMap();
function Ey(e) {
  if (!e) return 0;
  const t = Ka.get(e);
  if (t) return t;
  const n = qa;
  return qa += 1, Ka.set(e, n), n;
}
function xy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const My = _d(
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
    onDocument: y,
    onMissingPart: k,
    onLoadError: p,
    onNumPagesChange: v,
    activeRegion: w = null,
    regions: b = [],
    readerMetadata: g = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: M
  }, x) {
    Yc();
    const { file: R, loading: $, error: B } = eh(n, r), D = `${n}\0${Ey(R)}`, H = A(D);
    H.current = D;
    const [J, X] = N(null), G = j(() => {
      const U = Xf(R);
      if (!U) return null;
      if ("ranged" in U) {
        const Z = Xc(U.ranged, {
          onFailure: () => X({ identity: D, retry: Z.retry })
        });
        return { range: Z };
      }
      return U;
    }, [R, n]), ee = (J == null ? void 0 : J.identity) === D ? J : null, [se, te] = N(0), ke = se > 0;
    O(() => {
      if (!(!ee || !k))
        return k(t, { opened: ke, retry: () => {
          X(null), ee.retry();
        } }), () => k(t, null);
    }, [ee, k, ke, t]);
    const [be, de] = N(""), [ae, Ee] = N(null), [ge, ye] = N(480), q = A(null), z = A(0), F = j(() => xy(), []), C = j(() => ({
      cMapUrl: ln().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: ln().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Vc,
      disableAutoFetch: !0
    }), []);
    ms(x, () => ae, [ae]), O(() => {
      const U = (pe) => {
        z.current = pe, ye(pe);
      }, Z = (pe) => {
        const Ce = Qh(pe, z.current);
        if (Ce !== "ignore") {
          if (q.current && clearTimeout(q.current), Ce === "immediate") {
            U(pe);
            return;
          }
          q.current = setTimeout(() => U(pe), ll);
        }
      }, re = !!(c && c >= 80);
      Z(re ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ie = !re && i && typeof ResizeObserver < "u" ? new ResizeObserver((pe) => {
        var Ce, Ue;
        Z(((Ue = (Ce = pe[0]) == null ? void 0 : Ce.contentRect) == null ? void 0 : Ue.width) ?? i.clientWidth);
      }) : null;
      return Ie && i && Ie.observe(i), () => {
        Ie == null || Ie.disconnect(), q.current && clearTimeout(q.current);
      };
    }, [c, i, s]);
    const V = j(
      () => Jh(ge, o),
      [ge, o]
    ), [le, fe] = N(() => /* @__PURE__ */ new Map()), [Q, ie] = N(() => /* @__PURE__ */ new Set()), [oe, W] = N(() => /* @__PURE__ */ new Set()), ne = A(/* @__PURE__ */ new Map()), ue = A(null), he = A(null), [ce, ve] = N(() => /* @__PURE__ */ new Set()), Ne = A(/* @__PURE__ */ new Map()), xe = _((U, Z) => {
      fe((re) => {
        if (re.get(U) === Z) return re;
        const me = new Map(re);
        return me.set(U, Z), me;
      });
    }, []), Be = _((U, Z) => {
      const re = ne.current, me = re.get(U), Ie = [ue.current, he.current];
      if (me)
        for (const pe of Ie)
          try {
            pe == null || pe.unobserve(me);
          } catch {
          }
      if (Z) {
        re.set(U, Z);
        for (const pe of Ie)
          try {
            pe == null || pe.observe(Z);
          } catch {
          }
      } else
        re.delete(U);
    }, []), Me = A(/* @__PURE__ */ new Map()), Ze = _((U) => {
      const Z = Me.current;
      let re = Z.get(U);
      return re || (re = (me) => Be(U, me), Z.set(U, re)), re;
    }, [Be]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = Ne.current, Z = new IntersectionObserver(
        (re) => {
          const { entering: me, leaving: Ie } = Fp(re, (pe) => ne.current.get(pe));
          if ((me.length || Ie.length) && ie((pe) => {
            let Ce = null;
            for (const Ue of me)
              pe.has(Ue) || (Ce = Ce || new Set(pe), Ce.add(Ue));
            for (const Ue of Ie)
              pe.has(Ue) && (Ce = Ce || new Set(pe), Ce.delete(Ue));
            return Ce || pe;
          }), me.length) {
            for (const pe of me) {
              const Ce = U.get(pe);
              Ce && (clearTimeout(Ce), U.delete(pe));
            }
            W((pe) => {
              let Ce = null;
              for (const Ue of me)
                pe.has(Ue) || (Ce = Ce || new Set(pe), Ce.add(Ue));
              return Ce || pe;
            });
          }
          for (const pe of Ie)
            U.has(pe) || U.set(pe, setTimeout(() => {
              U.delete(pe), W((Ce) => {
                if (!Ce.has(pe)) return Ce;
                const Ue = new Set(Ce);
                return Ue.delete(pe), Ue;
              });
            }, Sy));
        },
        { root: i, rootMargin: ky, threshold: 0 }
      );
      ue.current = Z;
      for (const re of ne.current.values())
        try {
          Z.observe(re);
        } catch {
        }
      return () => {
        Z.disconnect(), ue.current === Z && (ue.current = null);
        for (const re of U.values()) clearTimeout(re);
        U.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = new IntersectionObserver(
        (Z) => {
          ve((re) => {
            let me = null;
            for (const Ie of Z) {
              const pe = zr(Ie.target);
              !Number.isFinite(pe) || Ie.isIntersecting === re.has(pe) || (me = me || new Set(re), Ie.isIntersecting ? me.add(pe) : me.delete(pe));
            }
            return me || re;
          });
        },
        { root: i, rootMargin: Ty, threshold: 0 }
      );
      he.current = U;
      for (const Z of ne.current.values())
        try {
          U.observe(Z);
        } catch {
        }
      return () => {
        U.disconnect(), he.current === U && (he.current = null);
      };
    }, [i]);
    const ot = !!i && typeof IntersectionObserver < "u";
    Re(() => {
      te(0), de(""), ie(/* @__PURE__ */ new Set()), W(/* @__PURE__ */ new Set()), fe(/* @__PURE__ */ new Map()), ne.current.clear();
      const U = Ne.current;
      for (const Z of U.values()) clearTimeout(Z);
      U.clear(), v == null || v(0, t);
    }, [D, v, t]);
    const st = _(
      (U) => {
        if (H.current !== D) return;
        const Z = U.numPages;
        te(Z), de(""), v == null || v(Z, t), f == null || f({ numPages: Z, pane: t }), y && typeof U.getPage == "function" && y(U, t), m && typeof U.getOutline == "function" && Dp(U).then((re) => {
          H.current === D && m(re, t);
        }, () => {
        });
      },
      [D, f, m, y, v, t]
    ), pt = _(
      (U) => {
        if (H.current !== D) return;
        const Z = (U == null ? void 0 : U.message) || "PDF 解析失败";
        de(Z), te(0), v == null || v(0, t), p == null || p(U, t);
      },
      [D, p, v, t]
    ), Fe = j(
      () => se > 0 ? Array.from({ length: se }, (U, Z) => Z + 1) : [],
      [se]
    );
    O(() => {
      typeof IntersectionObserver < "u" || W(new Set(Fe));
    }, [Fe]);
    const Ve = j(
      () => et(w, g, t),
      [w, g, t]
    ), Xe = j(() => {
      const U = /* @__PURE__ */ new Map();
      for (const Z of b) {
        const re = et(Z, g, t);
        if (!re) continue;
        const me = U.get(re.box.page) || [];
        me.push(re), U.set(re.box.page, me);
      }
      return U;
    }, [t, g, b]), Qe = j(() => {
      const U = /* @__PURE__ */ new Set();
      if (!S) return U;
      for (const [Z, re] of Xe)
        re.some((me) => me.itemId === S) && U.add(Z);
      return U;
    }, [S, Xe]), we = j(() => {
      if (se === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Fe);
      if (Q.size === 0) {
        const me = Math.min(se, ao * 2 + 1);
        return new Set(Array.from({ length: me }, (Ie, pe) => pe + 1));
      }
      const Z = /* @__PURE__ */ new Set(), re = l === "off" ? ao : ao * 2;
      for (const me of Q)
        for (let Ie = -re; Ie <= re; Ie++) {
          const pe = me + Ie;
          pe >= 1 && pe <= se && Z.add(pe);
        }
      return Z;
    }, [se, Fe, i, s, Q, l]), Vt = !n || !!B || !!be, K = n && (B || be) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Ee,
        className: `reader-panel ${mt}${s ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          M ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: M }) : null,
          P ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Vt && !$ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: K }) : null,
          $ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          G && !B ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${V}px` },
              children: /* @__PURE__ */ h(
                $d,
                {
                  file: G,
                  loading: null,
                  error: null,
                  options: C,
                  onLoadSuccess: st,
                  onLoadError: pt,
                  className: "reader-react-pdf-document",
                  children: Fe.map((U) => {
                    if (we.has(U))
                      return /* @__PURE__ */ h(
                        wy,
                        {
                          pane: t,
                          pageNumber: U,
                          width: V,
                          devicePixelRatio: F,
                          active: oe.has(U),
                          textLayer: !ot || ce.has(U),
                          syncedMinHeight: (u == null ? void 0 : u.get(U)) || 0,
                          onMetrics: d,
                          cachedAspect: le.get(U),
                          onAspectChange: xe,
                          sentinelRef: Ze(U),
                          regionHighlight: (Ve == null ? void 0 : Ve.box.page) === U ? Ve : null,
                          regionTargets: Xe.get(U),
                          hoveredRegionId: S && Qe.has(U) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(U - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(U - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: cp(T, U - 1)
                        },
                        `${t}-${U}`
                      );
                    const re = le.get(U) ?? Bl, me = Math.max(120, Math.floor(V * re)), Ie = Math.max(me, Math.ceil((u == null ? void 0 : u.get(U)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ze(U),
                        [_e]: U,
                        [Le]: t,
                        [Br]: me,
                        className: `${Ss} is-placeholder`,
                        style: {
                          width: V,
                          height: Ie,
                          minHeight: Ie
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Rr,
                            style: { width: V, height: me },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${U}`
                    );
                  })
                },
                D
              )
            }
          ) : null
        ]
      }
    );
  }
), Va = dn(My), Ry = 2e3, Py = 6, Iy = 500, Xa = "reader-react-resizing";
function Ay(e, t) {
  const n = A(null), r = A(null);
  Re(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const g = Ny(e), S = rn(e, g);
      if (!S) return;
      a = { pane: g, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, m = f, y = 0, k = l;
    const p = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((g) => {
      let S = !1;
      for (const E of g) {
        const T = Math.round(E.contentRect.height);
        p.has(E.target) && p.get(E.target) !== T && (S = !0), p.set(E.target, T);
      }
      S && Dt(e, c, "auto", i);
    }), w = () => {
      var g;
      d && clearTimeout(d), cancelAnimationFrame(u), v == null || v.disconnect(), e.classList.remove(Xa);
      for (const S of Ya) e.removeEventListener(S, w);
      ((g = r.current) == null ? void 0 : g.stop) === w && (r.current = null);
    }, b = () => {
      Dt(e, c, "auto", i);
      const g = e.scrollHeight;
      y = g === m ? y + 1 : 0, m = g;
      const S = performance.now() - k;
      y >= Py && (g !== f || S > Iy) || S > Ry ? w() : u = requestAnimationFrame(b);
    };
    for (const g of Ya) e.addEventListener(g, w, { passive: !0 });
    for (const g of Array.from(e.children)) v == null || v.observe(g);
    e.classList.add(Xa), r.current = { ...a, stop: w }, d = setTimeout(() => {
      d = null, k = performance.now(), f = e.scrollHeight, m = f, y = 0, u = requestAnimationFrame(b);
    }, ll);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Ny(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const Ya = ["wheel", "touchstart", "keydown", "pointerdown"], _y = 3;
function Fl(e, t) {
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
      if (Math.hypot(l, u) < _y) return;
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
function Ly(e) {
  O(() => {
    if (e)
      return Fl(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${mt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Cy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function $y(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(mt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function Oy(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!$y(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${mt}[${Le}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Cy(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Dy(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function By(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Ja = 12;
function _s(e) {
  return Array.from(e.querySelectorAll(`.${mt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Fy(e) {
  const t = e.getBoundingClientRect();
  return _s(e).map((n) => {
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
function zy(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Hy(e, t) {
  return e ? _s(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function Uy({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = Fy(e);
      n((i) => zy(i, a) ? i : a);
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
        for (const d of _s(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(jy, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function jy({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ja * 2), r = Dy(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const m = Hy(t, e.pane);
    m && (m.scrollLeft = f);
  }, a = (f) => {
    var m, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (m = f.currentTarget).setPointerCapture) == null || y.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || s(m.startScroll + By(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, y, k;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (k = (y = f.currentTarget).releasePointerCapture) == null || k.call(y, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), y = f.clientX - m.left, k = e.width * 0.8;
    s(e.scrollLeft + (y < r.offset ? -k : k));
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
      style: { left: e.left + Ja, width: n },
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
function zl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Wy(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function qy({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(
        Y,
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: zl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Bn, { ...Ae, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(rf, { ...Ae, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        Y,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(Bn, { ...Ae, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        Y,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(ht, { ...Ae, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ga({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Wy(t), s = [e === "compare" ? "对比" : "正在读", r, zl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function Ky({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return Re(() => {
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
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Ga, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Ga, { role: "reading", ...n }) }) : null
  ] });
}
const Vy = () => () => {
}, Za = () => null;
function Xy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Yy(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Jy(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Gy(e) {
  const t = Ge(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, y = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Gn, k = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, v = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, g = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, E = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, M = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), R = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), $ = t == null ? void 0 : t.onPdfOutline, B = t == null ? void 0 : t.onPdfDocument, D = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), H = e.regions ?? (t == null ? void 0 : t.regions) ?? [], J = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), X = (t == null ? void 0 : t.regionHover) ?? null, [G, ee] = N(null), se = Wt(
    X ? X.subscribe : Vy,
    X ? () => X.get().itemId : Za,
    X ? () => X.get().itemId : Za
  ), te = X ? se : G, ke = _((z) => {
    X ? X.set(z, "pdf") : ee(z);
  }, [X]), be = Xy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ae = Number.isFinite(p) && p > 0 ? Yy(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !be.compareMode && k === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Ay(m, ae), Oy(m, be.compareMode), Ly(m);
  const [Ee, ge] = N({}), ye = _((z, F) => {
    ge((C) => ({ ...C, [z]: F }));
  }, []), q = [be.showSource && Ee.source, be.showTranslated && Ee.translated].filter((z) => !!z);
  return /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: rl,
        "data-reader-region-count": H.length,
        "data-reader-structured-region-count": H.filter($r).length,
        "data-reader-metadata-ready": J ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ks} reader-mode-${be.mode}`,
              "data-reader-mode": be.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ h(
                  Va,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: P,
                    userZoom: y,
                    visible: be.showSource,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: k,
                    rowHeights: be.compareMode ? v : void 0,
                    onMetrics: x,
                    emptyLabel: g ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: R,
                    onOutline: S ? void 0 : $,
                    onDocument: S ? void 0 : B,
                    onMissingPart: ye,
                    activeRegion: D,
                    regions: (S == null ? void 0 : S.regions) ?? H,
                    readerMetadata: J,
                    hoveredRegionId: te,
                    onHoverRegion: ke,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Jy(s) : "",
                    paneAction: d && be.showTranslated ? /* @__PURE__ */ L(Pe, { children: [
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
                b ? /* @__PURE__ */ h(
                  Va,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: M,
                    userZoom: y,
                    visible: be.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: k,
                    rowHeights: be.compareMode ? v : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: R,
                    onOutline: T ? void 0 : $,
                    onDocument: T ? void 0 : B,
                    onMissingPart: ye,
                    activeRegion: D,
                    regions: H,
                    readerMetadata: J,
                    hoveredRegionId: te,
                    onHoverRegion: ke,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Uy, { shellEl: m }),
          S ? /* @__PURE__ */ h(Ky, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    q.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: q.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Y, { variant: "ghost", size: "sm", onClick: () => q.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Zy = 72, or = 1500, Qy = 2e3, eb = 1200;
function tb(e, t) {
  return e - t < Zy;
}
function nb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function rb(e, t) {
  const [n, r] = N(!0), o = A(null), s = A(!1), a = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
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
      S.pointerType !== "touch" && (tb(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(or)));
    }, y = () => {
      s.current && (s.current = !1, c(or));
    }, k = (S) => {
      a.current = S.target instanceof Element && nb(S.target), a.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const E = S.relatedTarget;
      if (E instanceof Node && ((I = e.current) != null && I.contains(E))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(or);
    }, v = () => {
      s.current || (r(!0), c(or));
    }, w = () => {
      a.current = !1;
    }, b = e.current;
    return c(Qy), b == null || b.addEventListener("focusin", k), b == null || b.addEventListener("focusout", p), b == null || b.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", k), b == null || b.removeEventListener("focusout", p), b == null || b.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(eb)));
  }, [t, c]), n;
}
const ob = [
  { id: "source", label: "原文", Icon: Nc },
  { id: "compare", label: "对照", Icon: _c },
  { id: "translated", label: "译文", Icon: Lc }
];
function sb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ab(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function ib({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = ob.map(({ id: c, label: l, Icon: u }) => {
    const d = ab({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: of,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function cb({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = sb(e.state);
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
            /* @__PURE__ */ h(sf, { ...Se, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ L(
        Y,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(af, { ...Se, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    Y,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(cf, { ...Se, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function lb(e) {
  const t = Ge(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = A(null), i = rb(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: ib({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: m, pick: y }) => /* @__PURE__ */ L(Cr, { children: [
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
              onClick: y,
              children: /* @__PURE__ */ h(u, { ...Se, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(cb, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function ub({ children: e }) {
  const [t, n] = N(!1), r = A(null), o = () => n(!1);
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
  }, [t]), /* @__PURE__ */ L("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(Cc, { ...Se, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Lt({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(Y, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(Y, { className: r, ...o, children: n });
}
const Hl = [];
function db() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Hl;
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
function Qa(e, t) {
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
function fb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function hb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function mb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function pb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function gb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function yb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function bb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const jr = jt(null), Ul = jt(null);
function wb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(jr.Provider, { value: r, children: n });
}
function He() {
  const e = St(jr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const vb = () => () => {
}, ei = () => Hl;
function kb(e) {
  return Wt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Qn() {
  var t;
  const e = (t = St(jr)) == null ? void 0 : t.store;
  return Wt((e == null ? void 0 : e.subscribe) ?? vb, (e == null ? void 0 : e.getSnapshot) ?? ei, (e == null ? void 0 : e.getSnapshot) ?? ei);
}
function ct(e) {
  var s;
  const t = (s = St(jr)) == null ? void 0 : s.store, n = St(Ul);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Sb extends Ld {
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
const Tb = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Pe, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Sb, { id: n, children: /* @__PURE__ */ h(Eb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Eb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Ul.Provider, { value: r, children: n });
}
let sr = null;
function xb() {
  return sr || (sr = import("marked").catch((e) => {
    throw sr = null, e;
  })), sr;
}
function Mb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Rb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Mb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function jl(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await xb(), { text: a, slots: i } = jc(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Wc(c, i) : c;
        o && Rb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Pt = "draft";
function ar(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Ls(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Pb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [m, y] = N(0), k = _(() => y((M) => M + 1), []), p = A(t);
  p.current = t;
  const v = A(r);
  v.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let M = !0;
    return e.list(t).then(
      (x) => {
        M && (o(ar(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!M) return;
        const R = x instanceof Error ? x.message : String(x);
        u(R), f({ status: "failed", message: R });
      }
    ), () => {
      M = !1;
    };
  }, [e, t, n, m]);
  const w = (M) => {
    throw u(M instanceof Error ? M.message : String(M)), M;
  }, b = _(async (M, x, R) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const $ = await e.create({ documentId: t, anchor: M, body: x, ...R ? { source: R } : {} }).catch(w);
    return p.current === t && o((B) => ar([...B.filter((D) => D.id !== $.id), $])), $;
  }, [e, t]), g = _(async (M, x) => {
    if (!e) return null;
    u("");
    const R = await e.update(t, M, { body: x }).catch(w);
    return p.current === t && o(($) => ar($.map((B) => B.id === R.id ? R : B))), R;
  }, [e, t]), S = _(async (M, x) => {
    if (e) {
      if (M === Pt) {
        if (!i) return;
        const R = await b(i, x);
        c(null), a({ id: R.id, editing: !1 });
        return;
      }
      await g(M, x), a({ id: M, editing: !1 });
    }
  }, [e, i, b, g]), E = _(async (M) => {
    if (M === Pt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, M).catch(w), o((x) => x.filter((R) => R.id !== M)), a((x) => (x == null ? void 0 : x.id) === M ? null : x));
  }, [e, t]), T = _(async (M, x) => {
    const R = v.current.find((B) => B.id === M);
    if (!e || !R) return;
    const $ = (B) => o((D) => ar(D.map((H) => H.id === M ? { ...H, anchor: B } : H)));
    u(""), $(x);
    try {
      await e.update(t, M, { anchor: x });
    } catch (B) {
      if (p.current !== t) return;
      $(R.anchor), u(`便签没挪成：${B instanceof Error ? B.message : String(B)}`);
    }
  }, [e, t]), I = _((M) => {
    c(M), a({ id: Pt, editing: !0 });
  }, []), P = _(() => {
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
      reload: k,
      create: b,
      save: S,
      updateBody: g,
      move: T,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: I,
      close: P
    }),
    [e, r, s, i, l, d, k, b, S, g, T, E, I, P]
  );
}
const Ib = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Ab(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Ib, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Cs({ body: e, onCite: t }) {
  const n = A(null);
  return jl(n, j(() => Ab(e), [e])), /* @__PURE__ */ h(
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
function Ho({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? Pt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Ls(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h($c, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ht, { ...Ae, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Yn,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => c(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(a, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Y, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Y, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Pe, { children: [
          /* @__PURE__ */ h(Cs, { body: e.body, onCite: s }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(Y, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(ps, { ...Ae, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(Y, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Dr, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Ac, { ...Ae, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function Nb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const Wl = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), io = /* @__PURE__ */ new Map();
function _b({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = N(() => io.get(s) ?? null), [c, l] = N("");
  O(() => {
    if (io.has(s)) return;
    let d = !0;
    return Nb(t, n, e).then(
      (f) => {
        f && io.set(s, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ L(Pe, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Wl(e) }),
    a ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Cs, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Y, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function Lb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, y = Wl(c), k = () => {
      s(null), a(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: y,
      label: `问过：${y.slice(0, 80)}`,
      open: o === m,
      toggle: (v) => s(v ? m : null),
      body: () => /* @__PURE__ */ h(_b, { mark: c, port: n, documentId: r, onOpen: k, onCite: i }),
      away: k
    };
  });
}
const Cb = 34, $b = 222, Ob = 372, Db = 60, Bb = 10, Fb = 600, Uo = (e) => e === "wide" || e === "split";
function Sr(e, t = "right") {
  const n = Math.min(Ob, Math.floor(e) - Db);
  return n >= $b ? { room: "wide", side: t, width: n } : Math.floor(e) - Bb >= Cb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function ql(e) {
  const t = e == null ? void 0 : e.closest(`.${mt}`);
  if (!e || !t) return Sr(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= Fb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? Sr(r.left - o.left, "left") : Sr(o.right - r.right);
}
function ti(e, t = null) {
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
function zb(e, { at: t, gap: n, open: r }) {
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
function Hb(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Ub(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const jb = "retainpdf:reader:favorites:v1:", Wb = 500, $s = 2e3;
function Os() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Kl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${jb}${t}` : "";
}
function qb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, $s), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Nn(e, t = Os()) {
  const n = Kl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = qb(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const jo = /* @__PURE__ */ new Set();
function Kb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return jo.add(n), () => {
    jo.delete(n);
  };
}
function Vl(e, t, n) {
  const r = Kl(e), o = t.slice(0, Wb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...jo]) s(e);
  return o;
}
function Vb(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, $s);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Xb(e, t, { storage: n = Os(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Jb } = {}) {
  const s = Nn(e, n), a = `${t.text || ""}`.trim().slice(0, $s), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Vb(s, a, i) ? s : Vl(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Yb(e, t, n = Os()) {
  return Vl(e, Nn(e, n).filter((r) => r.id !== t), n);
}
function Jb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Gb(e) {
  const [t, n] = N(() => Nn(e));
  O(() => (n(Nn(e)), Kb(e, () => n(Nn(e)))), [e]);
  const r = _(
    (s) => n(Xb(e, s)),
    [e]
  ), o = _((s) => n(Yb(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const ir = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Zb(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((y) => y + 1), []), d = A(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (k) => {
        y || (r(k), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (k) => {
        if (y) return;
        const p = (k == null ? void 0 : k.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: ir(k) }), p || s(`高亮没读出来：${ir(k)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const y = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = _(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const k = { ...y, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, k]);
    try {
      const p = await e.create(t, y);
      return r((v) => v.map((w) => w.id === k.id ? p : w)), p;
    } catch (p) {
      return r((v) => v.filter((w) => w.id !== k.id)), s(ir(p)), null;
    }
  }, [e, t]), m = _(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let k;
    r((p) => (k = p.find((v) => v.id === y), p.filter((v) => v.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (k && r((v) => [...v, k]), s(ir(p)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: m, error: o, load: a, reload: u }), [n, f, m, o, a, u]);
}
const _n = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Xl(e, t) {
  const n = _n(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === _n(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Yl(e) {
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
function Qb({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Xl(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: _n(i.text),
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
      y: ((a = i.anchor.point) == null ? void 0 : a.y) ?? 0,
      quote: _n(i.anchor.selectedText),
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
      quote: _n(i.text),
      body: "",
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
function ew(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function tw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function nw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function qR(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of tw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(nw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const KR = "page", rw = "retainpdf:reader:annotation-draft:v1:", ni = /* @__PURE__ */ new Map();
function ow(e) {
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
function sw(e) {
  const t = ni.get(e);
  if (t) return t;
  const n = `${rw}${e}:`, r = e ? ow(n) : /* @__PURE__ */ new Map(), o = {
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
  return ni.set(e, o), o;
}
const co = (e, t) => e.trim() === t.trim();
function aw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = sw(e), m = A({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const y = A(/* @__PURE__ */ new Map()), k = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), v = A(/* @__PURE__ */ new Set()), w = _((E) => {
    const { key: T } = E, I = () => k.current.has(T) ? k.current.get(T) : (m.current.annotations.find((R) => R.key === T) ?? E).note, P = async () => {
      const R = f.get(T);
      if (!R || v.current.has(T)) return;
      const $ = I(), B = ($ == null ? void 0 : $.body) ?? "";
      let D = R.text.trim(), H = !1;
      if (!(co(D, R.base) && !p.current.has(T)) && !co(D, B)) {
        if (B.trim() && !co(B, R.base) && B.trim() !== p.current.get(T) && (D = D ? `${B.trim()}

${D}` : B.trim(), H = !0), $)
          D ? k.current.set(T, await a($.id, D)) : E.highlight && (await i($), k.current.set(T, null));
        else if (D && E.highlight) {
          const { status: G } = m.current.notesLoad;
          if (m.current.documentId === e && G !== "ready") throw new Error(G === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          k.current.set(T, await s(Yl(E.highlight), D));
        }
        p.current.set(T, D);
      }
      const X = f.get(T);
      X && X.text !== R.text ? f.set(T, { text: H ? `${D}

${X.text}` : X.text, base: D }) : f.set(T, null), H && d((G) => ({ ...G, [T]: (G[T] ?? 0) + 1 }));
    }, M = (y.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((R) => {
        if (!(T in R)) return R;
        const { [T]: $, ...B } = R;
        return B;
      }),
      (R) => {
        throw l(($) => ({ ...$, [T]: R instanceof Error ? R.message : String(R) })), R;
      }
    );
    y.current.set(T, M);
    const x = () => {
      y.current.get(T) === M && (y.current.delete(T), k.current.delete(T));
    };
    return M.then(x, x), M;
  }, [e, f, s, a, i]), b = _(async (E) => {
    v.current.add(E.key);
    const T = y.current.get(E.key);
    if (!T) return E.note;
    let I = E.note;
    return await T.catch(() => {
    }).then(() => {
      k.current.has(E.key) && (I = k.current.get(E.key));
    }), I;
  }, []), g = _((E, T) => {
    if (!T) {
      v.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: I, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return O(() => {
    if (S)
      for (const E of f.keys()) {
        const T = m.current.annotations.find((I) => I.key === E);
        T && w(T).catch(() => {
        });
      }
  }, [S, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: w, close: b, closed: g }), [f, c, u, w, b, g]);
}
const iw = 6e3;
function cw(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), iw);
    return () => clearTimeout(i);
  }, [t]);
  const s = _((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), a = _(() => {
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
const Hn = "annotations", Jl = jt(null);
function gn() {
  const e = St(Jl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function lw() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function uw({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = He(), a = j(lw, []), i = Zb(a.highlights, t), c = Pb({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = Gb(n), f = j(
    () => Qb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = A(0), y = A({}), [k, p] = N(null), [v, w] = N(null), [b, g] = N(null), { removed: S, offerUndo: E, undo: T } = cw(n), [I, P] = N(""), [M, x] = N(null), [R, $] = N(!1), B = j(() => ({ host: M, setHost: x, taken: R, setTaken: $ }), [M, R]);
  O(() => {
    p(null), w(null), g(null), P("");
  }, [n]), O(() => {
    if (!I) return;
    const Q = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(Q);
  }, [I]);
  const D = _((Q, ie) => {
    m.current += 1, p({ key: Q, from: ie, serial: m.current });
  }, []), { close: H, open: J } = c, X = _((Q) => {
    g(Q), Q && (H(), w(null));
  }, [H]);
  O(() => {
    (J || v) && g(null);
  }, [J, v]);
  const G = j(() => ({ open: b, setOpen: X }), [b, X]), ee = _((Q) => {
    var W;
    const ie = `highlight:${Q.id}`;
    H(), w(ie);
    const oe = (W = s == null ? void 0 : s.closest(".reader-stage")) != null && W.querySelector(":scope > .reader-book") ? null : s;
    o !== Hn && oe && Uo(ql(oe.querySelector($t(Q.page, Q.pane))).room) || (D(ie, "page"), r(Hn));
  }, [r, D, o, s, H]), se = !!(a.notes && t), { create: te, updateBody: ke, remove: be } = c, de = _(async (Q) => {
    await be(Q.id);
    const ie = i.highlights.some((oe) => Xl(Q, oe)) ? "批注" : "笔记";
    E(ie, async () => {
      await te(Q.anchor, Q.body, Q.source);
    });
  }, [i.highlights, be, te, E]), ae = aw({
    documentId: t,
    canWrite: se,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: te,
    updateBody: ke,
    removeNote: de
  }), { add: Ee, remove: ge } = i, { drafts: ye, close: q, closed: z } = ae, F = _(async (Q) => {
    var ue;
    const { key: ie, highlight: oe, favorite: W } = Q;
    if (W) {
      d(W.id), E("收藏", async () => u(W));
      return;
    }
    let ne = !1;
    try {
      const he = await q(Q);
      if (!oe) {
        he && await de(he), ne = !0;
        return;
      }
      const ce = ((ue = ye.get(ie)) == null ? void 0 : ue.text.trim()) || (he == null ? void 0 : he.body) || "";
      he && await be(he.id);
      const ve = (he == null ? void 0 : he.anchor) ?? Yl(oe);
      ne = await ge(oe.id);
      let Ne = !ne;
      if (!ne && !he) return;
      E(ne ? "高亮" : "批注", async () => {
        const { id: xe, createdAt: Be, ...Me } = oe;
        if (!Ne && !await Ee(Me)) throw new Error("高亮没存成");
        Ne = !0, ce && await te(ve, ce, he == null ? void 0 : he.source);
      });
    } catch (he) {
      throw P(`没删成：${he instanceof Error ? he.message : String(he)}`), he;
    } finally {
      z(ie, ne);
    }
  }, [d, u, de, ge, be, Ee, te, E, ye, q, z]), C = _(async (Q) => {
    const ie = f.find(({ note: oe }) => (oe == null ? void 0 : oe.id) === Q);
    ie != null && ie.note ? ie.highlight ? await de(ie.note) : await F(ie) : await be(Q);
  }, [f, be, de, F]), V = j(() => ({ ...c, remove: C }), [c, C]), le = !!(a.highlights && t), fe = j(
    () => ({ canHighlight: le, canWrite: se, highlights: i, notes: V, annotations: f, focus: k, point: D, editing: v, setEditing: w, annotate: ee, saver: ae, remove: F, removed: S, undo: T, offerUndo: E, top: B, margin: G, problem: I, bridge: y }),
    [le, se, i, V, f, k, D, v, ee, ae, F, S, T, E, B, G, I]
  );
  return /* @__PURE__ */ h(Jl.Provider, { value: fe, children: e });
}
const dw = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(uw, { children: /* @__PURE__ */ h(Tb, { extensions: t }) });
});
function Gl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function fw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Zl(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Gl(o, t));
}
function hw(e, t, n = 0.06) {
  var y, k;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, v) => p - v), a = (k = e.sentenceBoxes) != null && k.length ? s[Math.floor(s.length / 2)] : 0;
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
function mw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const pw = 4200, gw = 314, yw = 1.1;
function bw(e) {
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
function ww({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? hw(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(gw, Math.round(s.width * r.width * yw));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(Zn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Zl(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: mw(i, s) }, c))
  ] });
}
function vw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function kw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var g, S;
    const b = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((g = et(b, r, "source")) == null ? void 0 : g.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === w.page)) ?? null;
  };
  const m = A(() => null);
  m.current = (w, b) => {
    const g = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, S = et(g, r, "translated"), E = S && S.box.page === b ? tt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const y = _(async (w) => {
    const b = f.current(w);
    if (b || !w.page || !s) return b;
    const g = w.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  O(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), pw);
    return () => clearTimeout(w);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const k = _((w) => {
    const b = fw(w, a);
    if (!b) return;
    const { pane: g, page: S } = b;
    o(S, g, "出处");
    const E = Date.now();
    if (g === "translated") {
      const T = m.current(w, S);
      T ? l({ pane: g, page: S, boxes: T, serial: E }) : y(w).then((I) => l({ pane: g, page: S, boxes: I && w.blockBox ? [Gl(w.blockBox, I)] : [], serial: E }));
      return;
    }
    y(w).then((T) => l({ pane: g, page: S, boxes: Zl(w, T), serial: E }));
  }, [o, y, a]), p = _(async (w) => {
    let b = i.current.get(w);
    !b && u && t && ([b] = await u(t, [w]).catch(() => []), b && i.current.set(w, b)), b && k(b);
  }, [u, t, k]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const b = await u(t, w);
      for (const g of b) i.current.set(g.ref, g);
      return b.map(bw);
    },
    open: (w) => {
      const b = i.current.get(w.ref);
      b && k(b);
    },
    preview: s ? (w) => {
      const b = i.current.get(w.ref);
      return b != null && b.page ? /* @__PURE__ */ h(ww, { pdf: s, citation: b, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, k, s, y]), flash: c, openRef: u && t ? p : null };
}
async function Ds(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return ry(s, t, r);
  const a = o ?? document.querySelector(`[${Le}="${n}"] [${_e}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return oy(a, r);
}
const Sw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ri = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Tw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Sw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Ew(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Ew(e) {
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
    t += ri.test(o) || ri.test(s) ? r : ` ${r}`;
  }
  return t;
}
const xw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function oi(e) {
  return xw.test(e);
}
function Mw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Rw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (oi(c.text) || Mw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) oi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Pw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? si(a) : null;
    i && Iw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = si(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function si(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Iw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Wo = ".textLayer, .reader-layout-page, .reader-html-page", cr = ".reader-layout-page", ai = "svg.reader-layout-math";
function qo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Aw(e) {
  var t, n;
  return ((t = qo(e.startContainer)) == null ? void 0 : t.closest(Wo)) ?? ((n = qo(e.endContainer)) == null ? void 0 : n.closest(Wo)) ?? null;
}
const Nw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, _w = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Lw(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${ai}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(ai))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const k = l.textContent || "", p = l.firstChild;
      let v = 0, w = k.length;
      p && p === e.startContainer && (v = e.startOffset), p && p === e.endContainer && (w = e.endOffset), u = k.slice(v, w), m = l.getAttribute("y");
      let b = 0;
      try {
        b = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, v > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const k = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > k * 0.2 && Nw.test(n) && _w.test(u) && (n += " ");
    }
    n += u, r = m, o = y, s = f;
  }
  return n;
}
function Cw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = qo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(cr)) ?? (n != null && n.querySelector(cr) ? n : null);
  if (r) {
    const o = r.matches(cr) ? [r] : [...r.querySelectorAll(cr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Lw(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ql(e) {
  return Tw(Cw(e));
}
const $w = 4e3;
function Ow(e, t, n) {
  if (e.length) {
    const o = Bp(e, n), s = o ? Ms(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ii(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${_e}]`)) ?? null;
  return r ? { text: Ql(e).slice(0, $w), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Wr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = et(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = tt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Dw({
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
  const c = Number(e.getAttribute(_e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? s.find((y) => y.itemId === r) ?? null : null) ?? (d ? Wr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Ow(a, s, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const Bw = 50, Ko = 1, Fw = 200;
function zw(e, t) {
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
function ci(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function li(e, t, n) {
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
const Hw = 8;
function ui(e, t) {
  const n = ci(e), r = ci(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = li(n.chars, r, !1), a = li(n.chars, r, !0), i = Math.min(Hw, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function di(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Uw(e, t, n, r, o, s = 0) {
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
    for (const [d, f, m, y] of u.boxes) {
      const k = i < f ? f - i : i > y ? i - y : 0, p = a < d ? d - a : a > m ? a - m : 0, v = k * 4 + p;
      (!c || v < c.distance) && (c = { index: u.index, distance: v });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function jw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Ko), s = Math.min(r, n[1] + Ko);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function Ww(e, t, n) {
  if (e.selection) {
    const a = ui(e.sourceText, e.selection);
    if (a) return di(t, a, "source");
    const i = t.every((c) => c.translated) ? ui(e.translatedText, e.selection) : null;
    return i ? di(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Uw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const qw = 1200;
function Kw(e, t, n = qw) {
  return Promise.race([Vw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Vw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Fw) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || $r(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Ko || i > Bw || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (y, k) => `${e.itemId}#${k + 1}`), l = zw(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((y) => ({ ...y, translated: null })), d = et(s, o, e.pane), f = d ? tt(d, 1, 1) : null, m = Ww(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return m ? jw(e, u, m) : e;
  } catch {
    return e;
  }
}
function Xw(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function eu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), s = A(null), a = A(null);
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
      return Xw(l, u);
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
        const f = ny(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
const fi = 5e4, Yw = 2e4;
function lo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function VR(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Jw(e, t = null) {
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
function Gw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function tu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function XR(e, t) {
  var r;
  const n = tu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function YR(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Zw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Qw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Qw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function ev(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Zw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Gw(o.selection, n),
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
function tv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: lo(e.question.text, fi), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: lo(e.answer.text, fi),
      thought: e.answer.thought ? lo(e.answer.thought, Yw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function nv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function rv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function ov(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function sv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const av = 50, nu = 2, uo = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function iv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function hi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function cv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(uo), [l, u] = N(!1), [d, f] = N(""), [m, y] = N("idle"), [k, p] = N(null), [v, w] = N(0), [b, g] = N([]), S = _((z) => {
    p(z), g([]);
  }, []), E = _((z) => g((F) => [...F, z].slice(-nu)), []), [T, I] = N(() => /* @__PURE__ */ new Map()), P = A(/* @__PURE__ */ new Set()), M = A(/* @__PURE__ */ new Map()), x = (z) => {
    if (!z) return null;
    const F = M.current.get(z);
    return F || (R.current.records.some((C) => C.message_id === z) ? z : null);
  }, R = A(i);
  R.current = i;
  const $ = A(t);
  $.current = t;
  const B = A(0), D = _(async (z, F, C, V = []) => {
    if (!r) return;
    const le = await r.messages(z.conversation_id, { limit: av, ...C ? { beforeSeq: C } : {} }), fe = [...le.messages, ...V];
    B.current += 1;
    const Q = {
      conversation: z,
      main: F ?? z,
      records: fe,
      compactions: le.compactions || [],
      hasMore: le.has_more,
      key: `${z.conversation_id}:${B.current}`,
      initial: ev(fe, le.compactions || [], $.current.documentId)
    };
    R.current = Q, c(Q);
  }, [r]), H = _(async () => {
    a(!0);
    const z = R.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const F = await r.main($.current.documentId || void 0);
        await D(F, F);
      } catch (F) {
        f(F instanceof Error ? F.message : String(F));
      } finally {
        u(!1);
      }
    }
  }, [r, D]), J = _((z) => {
    S(z), H();
  }, [H]), X = A(t.documentId);
  O(() => {
    X.current !== t.documentId && (X.current = t.documentId, R.current = uo, c(uo), S(null), I(/* @__PURE__ */ new Map()), M.current.clear(), s && H());
  }, [t.documentId, s, H]);
  const G = _(async () => {
    const z = R.current, F = z.records[0];
    if (!(!z.conversation || !F || !z.hasMore)) {
      u(!0);
      try {
        await D(z.conversation, z.main, F.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [D]), ee = _(async (z) => {
    const F = () => R.current.records.some((C) => C.message_id === z);
    for (let C = 0; C < 20 && !F() && R.current.hasMore; C += 1) await G();
    for (const [C, V] of M.current) if (V === z) return C;
    return F() ? z : null;
  }, [G]), se = _(async (z) => {
    const C = R.current.conversation;
    if (!r || !C) return;
    for (const oe of z.memoryIds) P.current.add(oe);
    let V = z.memoryIds;
    if (!V.length && o && z.startedAt) {
      const oe = rv(
        await o.list({ source_conversation_id: C.conversation_id, created_after: nv(z.startedAt) }).catch(() => []),
        P.current
      );
      for (const ne of oe) P.current.add(ne.id);
      V = oe.map((ne) => ne.id);
      const W = z.answerId;
      oe.length && W && I((ne) => new Map(ne).set(W, oe));
    }
    const le = tv({ ...z, memoryIds: V }, $.current.documentId, iv(), x(z.editedFrom));
    let fe;
    try {
      fe = await r.append(C.conversation_id, le);
    } catch (oe) {
      if (C.kind !== "side" || !/ask_conversation_not_open/.test(hi(oe))) throw oe;
      await r.reopen(C.conversation_id), fe = await r.append(C.conversation_id, le);
    }
    const [Q, ie] = fe.messages;
    z.questionId && Q && M.current.set(z.questionId, Q.message_id), z.answerId && ie && M.current.set(z.answerId, ie.message_id), c((oe) => {
      var W;
      return ((W = oe.conversation) == null ? void 0 : W.conversation_id) === C.conversation_id ? { ...oe, conversation: fe.conversation, records: [...oe.records, ...fe.messages] } : oe;
    }), n == null || n(fe.messages), fe.compaction_due && C.kind === "main" && r.compact(C.conversation_id).then(() => w((oe) => oe + 1), () => {
    });
  }, [r, o, n]), te = _(async (z) => {
    const F = R.current.conversation, C = x(z);
    if (!r || !F || !C) return null;
    try {
      await r.supersede(F.conversation_id, C);
    } catch (fe) {
      if (!/ask_message_superseded/.test(hi(fe))) throw fe;
    }
    const V = R.current.records.find((fe) => fe.message_id === C), le = R.current.records.findIndex((fe) => fe.message_id === C);
    return c((fe) => ({ ...fe, records: fe.records.map((Q, ie) => ie >= le && le >= 0 && !Q.superseded_at ? { ...Q, superseded_at: "now" } : Q) })), (V == null ? void 0 : V.selection) ?? null;
  }, [r]), ke = _((z) => {
    se(z).catch((F) => f(`这一轮没存上：${F instanceof Error ? F.message : String(F)}`));
  }, [se]), be = _(async (z) => {
    var V;
    const F = R.current, C = F.main;
    if (!(!r || !C || ((V = F.conversation) == null ? void 0 : V.kind) !== "main")) {
      f("");
      try {
        const le = ov(F.records, z), fe = await r.fork({
          parent_id: C.conversation_id,
          ...le ? { forked_from_message_id: le } : {},
          title: sv(z.text),
          ...$.current.documentId ? { document_id: $.current.documentId } : {}
        });
        await D(fe, C);
      } catch (le) {
        f(`开不了副对话：${le instanceof Error ? le.message : String(le)}`);
      }
    }
  }, [r, D]), de = _(async (z) => {
    const F = R.current.main;
    if (r)
      try {
        await D(await r.get(z), F);
      } catch (C) {
        f(`打不开副对话：${C instanceof Error ? C.message : String(C)}`);
      }
  }, [r, D]), ae = _(async () => {
    const z = R.current.main;
    z && await D(z, z).catch(() => {
    });
  }, [D]), Ee = _(async () => {
    const z = R.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      y("busy");
      try {
        await r.close(z.conversation_id), y("idle"), await ae();
      } catch {
        y("failed");
      }
    }
  }, [r, ae]), ge = _(async () => r != null && r.archived ? r.archived($.current.documentId) : [], [r]), ye = _(async (z) => {
    f(""), S(null);
    try {
      await D(z, R.current.main);
    } catch (F) {
      f(`打不开这个对话：${F instanceof Error ? F.message : String(F)}`);
    }
  }, [D, S]), q = _(async () => {
    const z = R.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const F = await r.main($.current.documentId || void 0);
    await D(F, F);
  }, [r, D]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: k,
    compacted: v,
    setPending: S,
    extras: b,
    addExtra: E,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: H,
    ask: J,
    close: _(() => a(!1), []),
    loadEarlier: G,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ke,
    rewrite: te,
    fork: be,
    openSide: de,
    backToMain: ae,
    closeSide: Ee,
    archiveMain: q,
    listArchived: ge,
    viewArchived: ye,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function mi(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Jw({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function lv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var m, y;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (k) => {
      !d && k.length && s((p) => [...p, ...k]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (k) => f(k.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (k) => f(k.map((p) => mi(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => mi(m, c(), i.current)).filter((m) => !!m);
    f.length && s((m) => [...m.filter((y) => !f.some((k) => k.messageId === y.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function uv(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function dv(e, t, n) {
  var o;
  const r = tu(e);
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
function fv({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Xn, { ...Ae, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function hv({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h(Xn, { ...Ae, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(Y, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const mv = fn(() => import("./ReaderAskPanel-CFhPapE3.js"));
function pv({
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
  pdfDocuments: y,
  loadTranslatedPdf: k,
  currentPage: p,
  visibleMode: v,
  activePanel: w = null,
  panelHost: b = null
}) {
  const g = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((K, U, Z) => {
    const re = K ? s.find((pe) => pe.itemId === K) : null, me = re ? et(re, a, U) : null, Ie = me && me.box.page === Z ? tt(me, 1, 1) : null;
    return Ie ? { x: Ie.left, y: Ie.top } : null;
  }, [s, a]), E = lv({ port: e, documentId: n, resetKey: l, pointOf: S }), T = cv({ port: e, book: g, onAppended: E.addRecords }), I = kw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: y.source, visibleMode: v }), [P, M] = N(null), [x, R] = N(null), $ = _(
    (K, U, Z, re) => Dw({
      pageElement: (K == null ? void 0 : K.closest(`[${_e}]`)) ?? null,
      clientX: U,
      clientY: Z,
      itemId: c(),
      selection: re,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), B = _(() => {
    var U;
    const K = ii(((U = globalThis.getSelection) == null ? void 0 : U.call(globalThis)) ?? null);
    return !K.text || !K.element || !K.rect ? null : $(K.element, K.rect.left + K.rect.width / 2, K.rect.top + K.rect.height / 2, K.text);
  }, [$]), [D, H] = N(null), [J, X] = N(null), G = A({ visible: T.visible, pending: T.pending, legacy: x });
  G.current = { visible: T.visible, pending: T.pending, legacy: x };
  const ee = A(0), se = _((K) => {
    const U = ++ee.current;
    Kw(K, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((Z) => {
      U === ee.current && te(Z);
    });
  }, [e, r, s, a, T.ask]), te = (K) => {
    const { visible: U, pending: Z, legacy: re } = G.current;
    if (U && !re && Z && !gv(Z, K)) {
      H(K);
      return;
    }
    H(null), R(null), T.ask(K);
  };
  O(() => {
    (!T.pending || !T.visible) && H(null);
  }, [T.pending, T.visible]);
  const ke = j(() => D ? {
    label: yv(D),
    replace: () => {
      H(null), T.setPending(D);
    },
    ...T.extras.length < nu ? {
      add: () => {
        H(null), T.addExtra(D);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [D, T.extras.length, T.setPending, T.addExtra]);
  O(() => {
    if (!e) return;
    const K = (U) => {
      var me;
      if (U.key !== "?" || U.metaKey || U.ctrlKey || U.altKey || U.defaultPrevented) return;
      const Z = U.target;
      if ((me = Z == null ? void 0 : Z.closest) != null && me.call(Z, "input, textarea, select, [contenteditable='true']")) return;
      const re = B();
      re && (U.preventDefault(), U.stopImmediatePropagation(), se(re));
    };
    return window.addEventListener("keydown", K, !0), () => window.removeEventListener("keydown", K, !0);
  }, [e, B, se]);
  const be = A(y);
  be.current = y;
  const de = A(k);
  de.current = k;
  const ae = _(async ({ page: K, pane: U, region: Z, canvas: re }) => {
    const me = await Ds({ ...be.current, loadTranslated: () => {
      var Ie;
      return ((Ie = de.current) == null ? void 0 : Ie.call(de)) ?? Promise.resolve(null);
    } }, { page: K, pane: U, region: Z, canvas: re });
    return new File([me], sy(K, Z), { type: "image/png" });
  }, []), [Ee, ge] = N(null), ye = A(T.pending);
  ye.current = T.pending;
  const q = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(lf, { ...Ae, "aria-hidden": !0 }),
    run: () => {
      const K = ye.current, U = (K == null ? void 0 : K.pane) || (v === "translated" ? "translated" : "source");
      return ae({ page: (K == null ? void 0 : K.page) || p() || 1, pane: U, region: Ur });
    }
  }], [ae, p, v]), [z, F] = N(!1), [C, V] = N(""), le = _(async (K) => {
    F(!1), V("");
    try {
      const U = await ae(K), Z = $(K.point.target, K.point.x, K.point.y, "");
      ge((re) => ({ id: ((re == null ? void 0 : re.id) || 0) + 1, files: [U] })), Z ? se({ ...Z, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (U) {
      V(U instanceof Error ? U.message : String(U));
    }
  }, [ae, $, se]), fe = _(() => F(!1), []), Q = _(() => {
    V(""), F((K) => !K);
  }, []), ie = _(async (K) => {
    if (K.threadId && (e != null && e.threads) && n) {
      try {
        const U = await e.threads.get(n, K.threadId);
        R({ anchor: U.anchor || K.anchor, messages: U.messages || [], mark: K });
      } catch {
        R({ anchor: K.anchor, messages: [], mark: K });
      }
      return;
    }
    await oe(K.messageId);
  }, [e, n]), oe = async (K) => {
    R(null), await T.openMain();
    const U = K ? await T.locate(K) : null;
    U && X((Z) => ({ id: U, serial: ((Z == null ? void 0 : Z.serial) || 0) + 1 }));
  }, W = A(oe);
  W.current = oe;
  const ne = _((K) => {
    var U;
    return void W.current((U = K.source) == null ? void 0 : U.messageId);
  }, []), ue = j(() => t.enabled ? fv({
    anchorOf: (K) => dv(K, S, v === "translated" ? "translated" : "source"),
    sourceOf: (K) => {
      var re;
      const U = (re = T.view.conversation) == null ? void 0 : re.conversation_id, Z = K ? T.storedIdOf(K) : null;
      return U && Z ? { conversationId: U, messageId: Z } : null;
    },
    save: (K, U, Z) => {
      t.create(K, U, Z).then(
        (re) => M((me) => ({ note: re, error: "", serial: ((me == null ? void 0 : me.serial) || 0) + 1 })),
        (re) => M((me) => ({ note: null, error: re instanceof Error ? re.message : String(re), serial: ((me == null ? void 0 : me.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, v, T.view.conversation, T.storedIdOf]), he = _((K) => {
    u(K.anchor.page, K.anchor.pane, "笔记"), t.setOpen({ id: K.id, editing: !1 }), M(null);
  }, [u, t.setOpen]), ce = _((K) => {
    var re;
    if (!e) return [];
    const U = ii(((re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) ?? null), Z = $(K.target, K.clientX, K.clientY, U.element ? U.text : "");
    return Z ? [{
      key: "ask",
      label: Z.selection ? "问这段" : "在这里提问",
      hint: Z.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Z.selection ? "提问" : void 0,
      onSelect: () => se(Z)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        V(""), F(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Z.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(uv(Z, o))
    }] : []] : [];
  }, [e, $, se, t.enabled, t.startDraft, o]), ve = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => R(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), E.removeMark(x.mark.key), R(null);
    } : void 0
  } : null, Ne = j(() => f ? (K, U) => {
    f(K, U ?? void 0), requestAnimationFrame(() => m(K, "translated"));
  } : null, [f, m]), xe = _((K) => Sl(s, K), [s]), [Be, Me] = N(0), Ze = _(({ mode: K, width: U }) => {
    Me(K === "dock" ? Math.round(U) : 0);
  }, []), ot = !T.persistent || !!T.view.conversation || !!T.error, [st, pt] = N(0);
  O(() => {
    if (!T.visible) return;
    pt(p());
    let K = 0;
    const U = () => {
      window.clearTimeout(K), K = window.setTimeout(() => pt(p()), 200);
    };
    return document.addEventListener("scroll", U, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", U, { capture: !0 }), window.clearTimeout(K);
    };
  }, [T.visible, p]);
  const Fe = e && (T.visible && ot || x) ? /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(
    mv,
    {
      port: e,
      jobId: r,
      book: g,
      ask: T,
      legacy: ve,
      onShowSelection: ({ page: K, pane: U }) => u(K, U, "提问"),
      onJumpToPage: (K) => u(K, void 0, "提问"),
      pageCount: d,
      onLayout: Ze,
      dockTaken: w !== null,
      dockHost: b,
      onEditBlock: Ne,
      canEditBlock: xe,
      attachTools: q,
      attachRequest: Ee,
      reading: st > 0 ? { page: st, pane: v === "translated" ? "translated" : "source" } : null,
      contextOffer: ke,
      focusMessage: J,
      extraAnswerActions: ue ? [ue] : void 0,
      citations: I.citations
    }
  ) }) : null, Ve = _(() => M(null), []), Xe = z || C || P ? /* @__PURE__ */ L(Pe, { children: [
    z ? /* @__PURE__ */ h(eu, { onDone: (K) => void le(K), onCancel: fe }) : null,
    C ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => V(""), children: [
      "截图没成：",
      C
    ] }) : null,
    /* @__PURE__ */ h(hv, { saved: P, onShow: he, onDone: Ve })
  ] }) : null, Qe = T.visible && ot || !!x, we = T.close, Vt = _(() => {
    if (Qe) {
      R(null), we();
      return;
    }
    T.openMain();
  }, [Qe, we, T.openMain]);
  return { marks: E.marks, pointOf: S, onMark: ie, menuItems: ce, panel: Fe, overlay: Xe, cropping: z, toggleCrop: Q, open: T.openMain, toggle: Vt, showing: Qe, reserveRight: Qe ? Be : 0, enabled: !!e, backToConversation: ne, citationFlash: I.flash, openCitation: I.openRef };
}
function gv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function yv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const bv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function wv() {
  const e = He(), t = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = gn(), s = pv({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: y, toggle: k, showing: p, reserveRight: v, backToConversation: w, citationFlash: b, openCitation: g } = s;
  O(() => (r.current = y ? { backToConversation: w, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, y, w, g]);
  const { documentId: S } = e, E = j(
    () => t ? Lb({ marks: a, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [a, i, t, S, o, c, g]
  ), T = j(() => y ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ps,
      pressed: p,
      onClick: k
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: uf,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: E,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: b ? ({ page: I, width: P, height: M, pane: x }) => /* @__PURE__ */ h(vw, { flash: b, page: I, pane: x, width: P, height: M }) : void 0,
    shortcuts: bv,
    reserveRight: v,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [y, l, E, k, p, v, f, m, b]);
  return ct(T), /* @__PURE__ */ L(Pe, { children: [
    u,
    d
  ] });
}
const vv = { id: "ask", title: "提问", Component: wv };
function kv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = N(() => {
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
  return O(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Yn,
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
          Hr(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function Sv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: s, setEditing: a, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Pe, { children: [
    d,
    /* @__PURE__ */ h(kv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Pe, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var y, k;
          !l || m.target.closest("a, sup.reader-note-cite") || ((k = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : k.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(Cs, { body: e.body, onCite: (m) => {
          var y, k;
          return (k = (y = c.current).openCitation) == null ? void 0 : k.call(y, m);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ h(Y, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var m, y;
        return (y = (m = c.current).backToConversation) == null ? void 0 : y.call(m, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Tv({ notes: e }) {
  const [t, n] = N(""), r = A(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Pt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Yn,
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
          Hr(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function Ev() {
  const { activePanel: e } = He(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, remove: a, bridge: i, canWrite: c } = gn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === Hn;
  return j(() => {
    var w;
    if (!c) return [];
    const y = { saver: s, setEditing: o, remove: a, bridge: i, canWrite: c }, k = (b) => {
      var g, S;
      return (S = (g = i.current).backToConversation) == null ? void 0 : S.call(g, b);
    }, p = (b) => {
      var g, S;
      return (S = (g = i.current).openCitation) == null ? void 0 : S.call(g, b);
    }, v = t.flatMap((b) => {
      var H;
      const { key: g, note: S, page: E, pane: T, y: I } = b, P = !m && r === g, M = !m && !!s.failures[g], x = P || M;
      if (!S && !x) return [];
      const R = x || !!(S && (l == null ? void 0 : l.id) === S.id), $ = () => {
        o((J) => J === g ? null : J), f();
      }, B = S ? Ls(S.body, 80) : "正在写", D = (H = b.highlight) == null ? void 0 : H.rects.at(-1);
      return [{
        key: g,
        kind: "note",
        page: E,
        pane: T,
        y: I,
        title: B,
        ...D ? { foot: { x: D.x, y: D.y + D.h } } : null,
        label: `${S ? "笔记" : "批注"}：${B}`,
        open: R,
        toggle: (J) => {
          J ? S && (o(null), d({ id: S.id, editing: !1 })) : $();
        },
        body: (J) => {
          const X = /* @__PURE__ */ h(
            Sv,
            {
              entry: b,
              writing: x,
              focused: P,
              state: y,
              onDone: () => o((G) => G === g ? null : G)
            }
          );
          return J ? S && !x ? /* @__PURE__ */ h(Ho, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? k : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: X }) : X;
        }
      }];
    });
    return u && v.push({
      key: `note:${Pt}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((w = u.point) == null ? void 0 : w.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === Pt,
      toggle: (b) => {
        b || f();
      },
      body: (b) => b ? /* @__PURE__ */ h(Ho, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ h(Tv, { notes: n })
    }), v;
  }, [t, n, l, u, d, f, r, o, s, a, i, c, m]);
}
function xv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Y, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Bs(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Mv = fn(() => import("./AnnotationsPanel-BOn7OA--.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), ru = { id: Hn, label: "批注", short: "批注", Icon: Xn, needsJob: !1, width: 340 };
function Rv() {
  const e = He(), t = e.activePanel === ru.id;
  if (!Bs(t)) return null;
  const r = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(Mv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? mn(r, e.panelHost) : r;
}
function Pv() {
  const { activePanel: e, versionId: t } = He(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = gn(), l = Ev(), u = j(() => s ? {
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
  return ct(u), /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h(Rv, {}),
    /* @__PURE__ */ h(xv, { removed: n, onUndo: r }),
    o && e !== Hn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Iv = {
  id: "annotations",
  title: "批注",
  Component: Pv,
  panels: [ru]
};
function Ir() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Av(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Nv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function ou(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function _v({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null);
  O(() => {
    r([]), i(null);
    const l = Ir();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : Nv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function Lv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((y) => {
    const k = Ir(), p = n.find((w) => w.versionId === y);
    if (!k || !p || !e) return;
    const v = ++u.current;
    i(y), l(""), (async () => {
      const w = Je(), b = await k.resolveJob(e, y);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const g = await w.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: p.name, jobId: b, url: S, regions: Av(Rc(g.regionsPayload)) };
    })().then((w) => {
      v === u.current && s(w);
    }).catch((w) => {
      v === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), m = _(async () => {
    var p, v;
    const y = Ir();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const k = (p = globalThis.location) == null ? void 0 : p.href;
    k && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", ou(k, o.jobId))), s(null);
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
function Cv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: df,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(qy, { compare: e, onDone: t })
  } : null;
}
function $v(e) {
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
function Ov() {
  var i;
  const e = He(), t = Lv({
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
    const c = Cv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: $v(t) };
  }, [t]);
  return ct(a), null;
}
const Dv = { id: "compare", title: "对比版本", Component: Ov }, Vo = "data-page-surface", Xo = /* @__PURE__ */ new WeakMap();
function Bv(e, t) {
  return Xo.set(e, t), e.setAttribute(Vo, ""), () => {
    Xo.delete(e), e.removeAttribute(Vo);
  };
}
function Ft(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Vo}]`);
  return t ? Xo.get(t) ?? null : null;
}
function qr(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ft(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function su(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : au(e.getRangeAt(0));
}
function au(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(Wo);
    if (!c) continue;
    const l = c.closest(`.${mt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), y = Math.min(f.right, u.right);
        y - m > 0.5 && r.push({ left: m, top: f.top, right: y, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Pw(r);
}
const lr = (e) => Math.min(1, Math.max(0, e));
function iu(e, t) {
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
function yn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Br)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Kr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = su(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Le}]`)) {
    const s = yn(o);
    s && r.push(s);
  }
  return iu(n, r);
}
const pi = 4, Fv = 0.25;
function zv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= pi ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * Fv) && s.push(i);
  const a = s.filter((i) => i <= t + pi).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const Hv = ".textLayer", gi = 8, Uv = 36, yi = 56, jv = 56, Wv = 28, qv = 18, Kv = 54;
function cu(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ct(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Aw(n);
  if (!r) return null;
  const o = Ql(e);
  if (!o) return null;
  const s = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(_e)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Vv(e) {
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
async function Fs({ text: e, page: t, pane: n }) {
  const r = await Vv(e);
  return r && Ps({ text: e, page: t, pane: n }), r;
}
const lu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Xv() {
  const e = Ct();
  return e ? [{ key: "copy", label: "复制", hint: lu ? "⌘C" : "Ctrl+C", onSelect: () => {
    Fs(e);
  } }] : [];
}
function Yv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Jv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Gv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function bi(e, t) {
  const n = cu(e), r = n == null ? void 0 : n.closest(Hv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Yv(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = Rw(Jv(c), a - i);
  if (!l) return null;
  const u = Gv(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Zv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = bi(t.startContainer, "start"), r = bi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Qv(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${mt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = zv(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - qv;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= Kv ? i : null;
}
function e0({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = A(null), u = _(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, y = su(m), k = y.length && m ? Ft(cu(m.getRangeAt(0).startContainer)) : null, p = k ? y.flatMap((M) => k.project(M) ?? []) : y, v = k ? [] : p, w = f.getBoundingClientRect();
    for (; f.children.length > v.length; ) f.lastElementChild.remove();
    if (v.forEach((M, x) => {
      const R = f.children[x] ?? f.appendChild(document.createElement("div"));
      R.className = "reader-selection-band", R.style.left = `${M.left - w.left}px`, R.style.top = `${M.top - w.top}px`, R.style.width = `${M.right - M.left}px`, R.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const b = Ct(m);
    if (!b || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], S = p[p.length - 1], E = (Math.min(...p.map((M) => M.left)) + Math.max(...p.map((M) => M.right))) / 2 - w.left, T = g.top - w.top - gi - Uv, I = k ? null : Qv(b.layer, g.left, l);
    i((M) => {
      var B;
      const x = M && M.text === b.text ? M.actions : s.current({
        target: b.layer,
        clientX: (y[0].left + y[0].right) / 2,
        clientY: (y[0].top + y[0].bottom) / 2,
        page: b.page
      }).filter((D) => D.inSelectionBar), R = I !== null;
      let $ = { left: 0, top: 0 };
      if (R) {
        const D = (x.length + 1) * Wv, H = (g.top + g.bottom) / 2 - w.top;
        $ = { left: I - w.left, top: Math.min(Math.max(H - D / 2, yi), w.height - D - jv) };
      } else {
        const D = ((B = c.current) == null ? void 0 : B.offsetWidth) || 220;
        $ = { left: Math.min(Math.max(E, D / 2 + 8), w.width - D / 2 - 8), top: T >= yi ? T : S.bottom - w.top + gi };
      }
      return M && M.text === b.text && M.aside === R && Math.abs(M.left - $.left) < 0.5 && Math.abs(M.top - $.top) < 0.5 ? M : { aside: R, ...$, text: b.text, page: b.page, pane: b.pane, actions: x };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${nl}`);
    if (!f || !m) return;
    const k = () => {
      y && delete y.dataset.selectPane;
    }, p = (g) => {
      var T, I, P;
      const S = g.target;
      if (S && ((T = c.current) != null && T.contains(S))) return;
      n.current = !1, i(null);
      const E = (P = (I = S == null ? void 0 : S.closest) == null ? void 0 : I.call(S, `[${_e}][${Le}]`)) == null ? void 0 : P.getAttribute(Le);
      r.current = !!(E || Ft(S)) && g.button === 0, y && E && g.button === 0 && (y.dataset.selectPane = E);
    }, v = (g) => {
      var T;
      k();
      const S = r.current;
      if (r.current = !1, g.button !== 0 || !S) return;
      const E = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Ct(E) && (Zv(E), n.current = !0, d());
    }, w = (g) => {
      const S = Ct();
      !S || !g.clipboardData || (g.clipboardData.setData("text/plain", S.text), g.preventDefault(), Ps({ text: S.text, page: S.page, pane: S.pane }));
    }, b = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", k), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", b), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      k(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", k), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", b), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      t0,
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
function t0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return O(() => {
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
          Y,
          {
            className: "reader-selection-action",
            title: lu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Fs(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Bn, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Or, { ...Ae, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? ps;
          return /* @__PURE__ */ L(
            Y,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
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
function ur(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function wi(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function n0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const r0 = 4e3, o0 = 104;
function uu(e, t) {
  const n = Ct();
  if (!n) return null;
  const r = Kr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, r0), s = r.map((i) => n0(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const m = u.rects[0], y = Wr(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
      return t.add({
        page: u.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (y == null ? void 0 : y.itemId) ?? null,
        rects: u.rects.slice(0, 200),
        text: o,
        color: "yellow"
      });
    });
    return (l = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || l.removeAllRanges(), i;
  }, sames: s, done: s.every(Boolean) };
}
function s0(e, t, n = null) {
  const r = uu(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: ff,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Xn,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function a0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, m, y;
      o.current = u, a.current = u, (y = (m = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || y.call(m, { block: "center", behavior: "smooth" });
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
function i0({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = N(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ L(Y, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(Xn, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(Y, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Fs(e.highlight).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Or, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(Y, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Dr, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function c0() {
  const e = He(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = gn(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: m, versionId: y } = e;
  O(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, I = (x) => {
      var J, X, G, ee;
      if (x.button !== 0 || ((X = (J = globalThis.getSelection) == null ? void 0 : J.call(globalThis)) == null ? void 0 : X.isCollapsed) === !1) return;
      const R = qr(x), $ = (ee = (G = R.target) == null ? void 0 : G.closest) == null ? void 0 : ee.call(G, `[${_e}][${Le}]`), B = $ ? yn($) : null;
      if (!B) {
        Ft(R.target) && u(null);
        return;
      }
      const D = ur(t.highlights, B.page, B.pane, y), H = wi(D, (R.clientX - B.left) / B.width, (R.clientY - B.top) / B.height);
      u(H ? { highlight: H, left: Math.max(o0, x.clientX), top: Math.max(8, x.clientY - 42) } : null), H && a(`highlight:${H.id}`, "page");
    }, P = () => u(null), M = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), P());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", M), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", M);
    };
  }, [m, r, t.highlights, y, a]);
  const { highlights: k, add: p, remove: v } = t, { regions: w, metadata: b } = e, g = _(() => s0({ regions: w, metadata: b, versionId: y }, { highlights: k, add: p }, o ? i : null), [w, b, y, k, p, o, i]), S = j(() => ({
    mark: async () => {
      const T = uu({ regions: w, metadata: b, versionId: y }, { highlights: k, add: p });
      return T ? (await Promise.all(T.mark())).filter((P, M) => !!P && !T.sames[M]) : [];
    },
    at: (T, I, P, M) => wi(ur(k, T, I, y), P, M),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: P }) => (I == null ? void 0 : I.id) === T && P),
    remove: ({ id: T }) => v(T),
    restore: ({ id: T, createdAt: I, ...P }) => p(P)
  }), [w, b, y, k, p, v, n]), E = j(() => r ? {
    menuItems: g,
    pageLayer: ({ page: T, pane: I, width: P, height: M, active: x }) => x && I !== "compare" ? /* @__PURE__ */ h(a0, { highlights: ur(k, T, I, y), width: P, height: M, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, I) => ur(k, T, I, y).map(({ id: P, rects: M }) => ({
        kind: "highlight",
        id: P,
        rects: M,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${P}` ? s.serial : void 0
      }))
    }
  } : {}, [r, g, k, y, s, S]);
  return ct(E), /* @__PURE__ */ L(Pe, { children: [
    l ? /* @__PURE__ */ h(
      i0,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: I }) => (I == null ? void 0 : I.id) === l.highlight.id);
          T && c(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const l0 = { id: "highlights", title: "高亮", Component: c0 }, u0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', dr = 1.5;
function d0(e, t) {
  const n = Ke(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function f0(e) {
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
function h0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, y) => (m.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const m of d) {
      const y = d0(m, s);
      if (!y) continue;
      const k = et(m, o, "source");
      if (!k || k.box.page !== e) continue;
      const p = tt(k, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = k.pageSize) != null && f.width) && (u = t / k.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: m.source.text || "",
          typography: s === "source" && y.kind !== "display_formula" ? { font_family: u0 } : void 0,
          rect: {
            left: p.left - dr,
            top: p.top - dr,
            width: p.width + dr * 2,
            height: p.height + dr * 2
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
      children: /* @__PURE__ */ h(Is, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const m0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], vi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function p0() {
  var E;
  const e = He(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = j(() => f0(e.regions), [e.regions]), c = Nh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [y, k] = N(null);
  O(() => {
    if (k(null), !m) return;
    const T = new AbortController();
    return Jc(m, T.signal).then((I) => {
      !T.signal.aborted && I && k(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: b, translatedPane: g } = e, S = j(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && w === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: hf,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          m0.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            Y,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                T(P.value), I();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Pe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              vi[d.reason] || vi.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              Y,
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
          t === "translated" && f ? /* @__PURE__ */ L(Pe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ L(Pe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(Pe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: P, height: M, pane: x, active: R }) => !R || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Ns,
        {
          source: l.source,
          page: I,
          width: P,
          height: M,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ h(
        h0,
        {
          page: I,
          width: P,
          height: M,
          regions: i.get(I) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, p, w, b, l, s, d, f, u, y, g]);
  return ct(S), null;
}
const g0 = { id: "html-page", title: "HTML 页", Component: p0 };
function du(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Yo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = du(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Vr = ["danger", "accent", "ok"], fu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Xr(e) {
  return e != null && e.tool ? e.tool === "pen" ? Vr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function hu(e, t) {
  !t || t === Xr(e) ? e.setTool(null) : Vr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const mu = (e, t) => Vr.includes(e) ? Yo(`var(--${e})`, t) : [0, 0, 0];
function y0({ tool: e, picture: t }) {
  const n = A(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", mu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function pu({ ink: e, titles: t, onPick: n }) {
  const r = Xr(e);
  return /* @__PURE__ */ h(Pe, { children: fu.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    Y,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        hu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(y0, { tool: o, picture: s })
    },
    o
  )) });
}
function b0(e) {
  const t = Xr(e), [n, r] = N(null);
  return O(() => {
    var a;
    const o = (a = fu.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, mu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function w0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function v0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h(pu, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Y, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Oc, { ...Se, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Dr, { ...Se, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(ht, { ...Se, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ki({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(v0, { ink: e, page: t, onPick: n }) });
}
function k0(e) {
  const t = A(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (w0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const S0 = "danger", Jo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function gu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Si = 0.015, Go = "retainpdf.reader.ink.v1:";
function Ti(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Go + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function T0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Go + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Go + e);
    } catch {
    }
}
function yu(e, t, n, r, o, s) {
  const a = Si * Si;
  return e.filter((i) => zs(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function zs(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function bu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function E0(e) {
  const [t, n] = N(null), [r, o] = N(S0), [s, a] = N(() => Ti(e)), i = A(s), c = A([]);
  O(() => {
    const p = Ti(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, a(p), T0(e, p);
  }, [e]), u = _((p) => {
    const v = i.current, w = p(v);
    w !== v && (c.current = [...c.current.slice(-49), v], l(w));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const v = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...p, id: v }]), v;
  }, [u]), f = _((p) => {
    u((v) => [...v, ...p.filter((w) => !v.some(({ id: b }) => b === w.id))]);
  }, [u]), m = _((p) => {
    p.length && u((v) => v.filter((w) => !p.includes(w.id)));
  }, [u]), y = _((p) => {
    u((v) => v.some((w) => w.page === p) ? v.filter((w) => w.page !== p) : v);
  }, [u]), k = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: k, clearPage: y }),
    [t, r, s, d, f, m, k, y]
  );
}
const x0 = "reader-ink-layer";
function M0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ei({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: M0(e.points, t, n),
      style: { stroke: gu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function R0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((v) => zs(v, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (v) => {
    const w = v.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (v.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (v.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, m = (v, w) => o.erase(yu(o.strokes, e, t, v, w, r / Math.max(1, n))), y = (v) => {
    if (!o.tool || v.button !== 0) return;
    v.preventDefault(), v.stopPropagation(), v.currentTarget.setPointerCapture(v.pointerId), c.current = !0;
    const [w, b] = f(v);
    o.tool === "eraser" ? m(w, b) : i([[w, b]]);
  }, k = (v) => {
    if (!c.current || !o.tool) return;
    v.stopPropagation();
    const [w, b] = f(v);
    o.tool === "eraser" ? m(w, b) : i((g) => g ? bu(g, w, b) : [[w, b]]);
  }, p = (v) => {
    c.current && (c.current = !1, v.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Jo[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: x0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: y,
      onPointerMove: k,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((v) => /* @__PURE__ */ h(Ei, { stroke: v, width: n, height: r }, v.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ei, { stroke: { tool: o.tool, color: d, width: Jo[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const P0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function I0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: pa,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(pa, { ...Se }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: gu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(ki, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(ki, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(R0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => zs(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: P0
  };
}
function A0() {
  const e = He(), t = E0(e.resetKey);
  k0(t);
  const n = b0(t), r = j(() => I0(t, n), [t, n]);
  return ct(r), null;
}
const N0 = { id: "ink", title: "画笔", Component: A0 }, _0 = fn(() => import("./ReaderMarkdownPanel-BSr6-vo6.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), wu = { id: "markdown", label: "Markdown", short: "MD", Icon: mf, needsJob: !0 };
function L0() {
  const e = He(), t = e.activePanel === wu.id;
  if (!Bs(t)) return null;
  const r = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(_0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? mn(r, e.panelHost) : r;
}
const C0 = {
  id: "markdown",
  title: "Markdown",
  Component: L0,
  panels: [wu]
}, $0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), O0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), vu = (e) => `${e.subType || ""}`.toLowerCase();
function ku(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Ke(e) === "formula" && r ? `$$${Pc(r)}$$` : r;
}
function D0(e, t) {
  return e.flatMap((n) => {
    const r = vu(n);
    if ($0.has(r) || Ke(n) === "figure" && !n.source.text.trim()) return [];
    const o = ku(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...O0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function JR(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: vu(t) || (t.headingLevel ? "heading" : t.regionType), text: ku(t, "source") }));
}
function Su(e, t, n) {
  const r = et(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function B0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Su(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Hs(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Su(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function F0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = Hs(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function GR(e, t, n) {
  const r = e.length ? Ms(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function z0({ body: e, inline: t = !1, className: n = "" }) {
  const r = A(null);
  return jl(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const H0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function U0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Pe, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(z0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function j0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: H0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(U0, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function W0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const fr = { questions: [], attempts: [] }, fo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Xt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function q0(e, t, n) {
  const [r, o] = N(fr), [s, a] = N("loading"), [i, c] = N(""), l = A(fr), u = A(null), d = A(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Xt(S, E)), a("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${fo(S)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(fr), c(""), f();
  }, [f]);
  const m = _(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = fr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (E) => {
      u.current = null, l.current = Xt(S, l.current), c(`没存下来：${fo(E)}`);
    }));
  }, [e]), y = _((S) => {
    o((E) => Xt(E, S)), l.current = Xt(l.current, S), m();
  }, [m]), k = A(r);
  k.current = r;
  const p = _((S) => {
    const E = new Set(S), T = (M) => ({ questions: M.questions.filter(({ id: x }) => !E.has(x)), attempts: M.attempts.filter(({ questionId: x }) => !E.has(x)) }), I = { questions: k.current.questions.filter(({ id: M }) => E.has(M)), attempts: k.current.attempts.filter(({ questionId: M }) => E.has(M)) };
    if (!e || !I.questions.length) return;
    const P = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const M of S) await e.remove(M);
      } catch (M) {
        if (d.current !== P) return;
        o((x) => Xt(x, I)), c(`没删成：${fo(M)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === P && o((M) => Xt(I, M));
      });
    })();
  }, [e, t, n]), v = _(() => {
    s === "failed" && f(), m();
  }, [s, f, m]), w = _((S) => y({ questions: [...S] }), [y]), b = _((S) => y({ attempts: [S] }), [y]), g = j(() => Lf(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: s, records: g, problem: i, retry: v, add: w, record: b, remove: p }), [r, s, g, i, v, w, b, p]);
}
const xi = 12, K0 = (e, t, n) => Math.max(t, Math.min(e, n));
function ZR({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = K0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + xi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - xi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function V0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const X0 = /[\p{L}\p{N}]/u;
function Tu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) X0.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function Y0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Tu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function J0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Tu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const hr = 12;
function ho(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < hr * 2) return null;
  const o = e.indexOf(t.slice(0, hr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-hr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + hr] : null;
}
function G0(e, t, n = () => !0) {
  const r = J0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = Y0(e), [a, ...i] = r;
  for (let c = 0, l = ho(o, a, c); l; c = l[0] + 1, l = ho(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const m = ho(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Mi = 30, Z0 = 120, Eu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function Q0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function xu(e, t) {
  var r;
  const n = Eu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${$t(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector($t(t.page, t.pane))) ?? null;
}
const Ri = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ft(e);
  return o ? o.project(r) : r;
};
function Pi(e, t, n = []) {
  const r = t && xu(e, t), o = r && yn(r), s = o && Ri(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Ri(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function ek(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && yn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = iu(au(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = G0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function tk(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = N([]), o = A(0), s = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((y) => Hs(y, t.current)), [d] = u;
    if (!d) return;
    Pi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (y) => {
      var b, g, S;
      const { shellEl: k } = t.current, p = Eu(t.current), v = (b = Pi(t.current, d, y)) == null ? void 0 : b.source;
      if (!k || !p || !v || p.querySelector(":scope > .reader-book")) return;
      const w = V0({ room: Q0(p), source: v, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      w && ((S = k.scrollTo) == null || S.call(k, { top: k.scrollTop + w, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let y = 0; y <= Mi; y += 1) {
      const k = y === Mi;
      if (u.forEach((p, v) => {
        if (m[v]) return;
        const w = xu(t.current, p), b = p.quote && w ? ek(w, p) : p.quote ? null : [];
        if (b === null && !k) return;
        const g = b != null && b.length ? b : p.box ? [p.box] : [], S = w != null && w.closest(".reader-book") ? w.getAttribute(Le) : p.pane;
        m[v] = { page: p.page, pane: S, rects: g }, v === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (y === 0 && f([]), await new Promise((p) => setTimeout(p, Z0)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const nk = fn(() => import("./QuizCard-BRvDHig5.js")), rk = fn(() => import("./QuizReview-DnDBuc-j.js")), ok = "(max-width: 899px)";
function sk() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? $f() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function ak() {
  const e = He(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l } = gn(), u = j(sk, []), d = q0(u.learning, t, i), f = tk(e), [m, y] = N(null), k = A(0);
  O(() => y(null), [n]);
  const p = _((B) => {
    k.current += 1, y({ ...B, serial: k.current });
  }, []), v = _(() => y(null), []), w = _((B) => {
    const D = Ct(), H = D ? Kr() : [], J = B.target.closest(`[${_e}]`), X = J && yn(J), G = (D == null ? void 0 : D.pane) ?? ((X == null ? void 0 : X.pane) === "translated" ? "translated" : "source");
    let ee = D ? B0(r, o, H) : [];
    if (!ee.length && X) {
      const se = Wr(r, o, G, X.page, { x: (B.clientX - X.left) / X.width, y: (B.clientY - X.top) / X.height });
      ee = se ? [se.itemId] : [];
    }
    return Cf(D0(r, G), ee, { pane: G, selection: D == null ? void 0 : D.text });
  }, [r, o]), { questions: b, records: g, status: S } = d, E = !!u.learning, T = _((B) => {
    if (!E || !B.target.closest(`[${_e}]`)) return [];
    const D = r.length ? w(B) : null, H = new Set(D == null ? void 0 : D.focus), J = b.filter((ee) => ee.focus.some((se) => H.has(se))), X = [...J.filter(({ id: ee }) => {
      var se;
      return ((se = g.get(ee)) == null ? void 0 : se.last) !== "right";
    }), ...J.filter(({ id: ee }) => {
      var se;
      return ((se = g.get(ee)) == null ? void 0 : se.last) === "right";
    })].map(({ id: ee }) => ee), G = t ? r.length ? D ? S === "loading" ? "题库还没读好，等一下" : !X.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: pf,
      disabled: G || void 0,
      onSelect: () => {
        var se, te;
        if (!D) return;
        const ee = D.blocks.find((ke) => ke.ref === D.focus[0]);
        (te = (se = globalThis.getSelection) == null ? void 0 : se.call(globalThis)) == null || te.removeAllRanges(), p({ kind: "ask", ids: X, material: D, spot: ee ? Hs({ ref: ee.ref, page: ee.page, quote: "", pane: D.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [E, t, r, o, s, w, b, g, S, u, p]), I = j(() => F0(b, (B) => {
    const D = g.get(B);
    return D ? D.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [b, g, r, o, s]), P = _((B) => p({ kind: "review", ids: B.ids, material: null, spot: null }), [p]), M = j(() => j0({ dots: I, questions: b, open: l.open, setOpen: l.setOpen, onOpen: P }), [I, b, l, P]), { marks: x } = f, R = j(() => ({
    menuItems: T,
    margin: M,
    ...x.length ? {
      pageLayer: ({ page: B, pane: D, width: H, height: J, active: X }) => X ? /* @__PURE__ */ h(W0, { marks: x.filter((G) => G.page === B && G.pane === D), width: H, height: J }) : null
    } : {},
    ...x.length ? {
      book: { paint: (B, D) => x.filter((H) => H.page === B && H.pane === D).map(({ rects: H }, J) => ({ kind: "highlight", id: `quiz-${J}`, rects: H })) }
    } : {}
  }), [T, x, M]);
  ct(R);
  const $ = _((B) => {
    var D;
    (D = globalThis.matchMedia) != null && D.call(globalThis, ok).matches && a(), p({ kind: "review", ids: B, material: null, spot: null });
  }, [p, a]);
  return /* @__PURE__ */ L(Vn, { fallback: null, children: [
    m ? /* @__PURE__ */ h(nk, { session: m, book: d, port: u.ask, source: f, onClose: v }, m.serial) : null,
    c.host && E && t ? mn(/* @__PURE__ */ h(rk, { book: d, onStart: $, onTaken: c.setTaken }), c.host) : null
  ] });
}
const ik = { id: "quiz", title: "考考我", Component: ak }, ck = "(max-width: 899px)", Ii = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, ck).matches);
};
function lk() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = He();
  return _((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const mo = "零一二三四五六七八九";
function uk(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? mo.indexOf(n) : 1) * 10 + (o ? mo.indexOf(o) : 0)) : n && !o ? String(mo.indexOf(n)) : "";
}
const dk = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function fk(e) {
  const t = e.trim();
  for (const n of dk) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? uk(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Mu(e, t = []) {
  for (const n of e)
    t.push(n), Mu(n.children, t);
  return t;
}
const hk = 24, xn = 28, Ai = 15;
function Ru(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Ni = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function _i(e, t) {
  const n = Ni(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Ni(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function mk(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!fk(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function pk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: _i(a, t),
      page: a.page,
      depth: 1,
      children: Mu(a.children).map((i) => ({ id: i.id, title: _i(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = mk(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function Us(e, t) {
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
function gk(e, t) {
  const n = Ru(e) > hk, r = Math.max(1, Math.ceil(e.length / xn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= xn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(xn / 2)), o.length - xn);
  return o.slice(a, a + xn);
}
function yk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const bk = [];
function Pu(e) {
  var n;
  const t = ((n = Ge()) == null ? void 0 : n.regions) ?? bk;
  return j(() => pk(e, qp(t)), [e, t]);
}
function Li({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var P;
  const a = ((P = pn()) == null ? void 0 : P.currentPage) ?? 1, i = Pu(e), c = j(() => Us(i, a), [i, a]), l = j(() => gk(i, c), [i, c]), u = Ru(i), [d, f] = N(""), m = j(() => yk(i, d), [i, d]), [y, k] = N(() => /* @__PURE__ */ new Set()), p = A(null), v = A(!1), w = () => {
    c.chapterId && !y.has(c.chapterId) && k((M) => new Set(M).add(c.chapterId)), v.current = !0;
  };
  if (O(() => {
    (r || o) && w();
  }, [r, o]), Re(() => {
    var M, x, R;
    v.current && (v.current = !1, (R = (x = (M = p.current) == null ? void 0 : M.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || R.call(x, { block: "center" }));
  }), !i.length) return null;
  const b = (M) => k((x) => {
    const R = new Set(x);
    return R.has(M) ? R.delete(M) : R.add(M), R;
  }), g = (M, x) => {
    k((R) => R.has(x) ? R : new Set(R).add(x)), M.itemId ? n(M.itemId) : M.page !== null && t(M.page);
  }, S = !!d.trim(), E = (M, x) => /* @__PURE__ */ L(
    Y,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(M.depth, 3),
      "aria-current": M.id === c.nodeId ? "location" : void 0,
      disabled: !M.itemId && M.page === null,
      title: M.page === null ? "这条书签没有指到页" : `${M.title}（第 ${M.page} 页）`,
      onClick: () => g(M, x),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: M.title }),
        M.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          M.page
        ] }) : null
      ]
    }
  ), T = r ? "取消固定" : "固定在左边", I = /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Y, { className: "reader-toc-pin", "aria-label": T, title: T, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(gf, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(yf, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    u > Ai ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Dc, { ...Ae, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Jn,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (M) => f(M.target.value),
          onKeyDown: (M) => {
            M.stopPropagation(), M.key === "Escape" && (d ? f("") : (M.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(Y, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(ht, { ...gs, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: p, children: m.length ? m.map((M) => {
      const x = S || y.has(M.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          M.children.length ? /* @__PURE__ */ h(
            Y,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${M.title}」`,
              onClick: () => b(M.id),
              children: x ? /* @__PURE__ */ h(Io, { ...xr, "aria-hidden": !0 }) : /* @__PURE__ */ h(bf, { ...xr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(M, M.id)
        ] }),
        x ? M.children.map((R) => /* @__PURE__ */ h("div", { children: E(R, M.id) }, R.id)) : null
      ] }, M.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: I }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : w,
      onKeyDown: (M) => {
        r && M.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (M) => {
        !r && !M.currentTarget.contains(M.relatedTarget) && w();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((M) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": M.kind, "data-state": M.state || void 0, "aria-hidden": !0 }, M.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Ai ? "true" : void 0, children: I })
      ]
    }
  );
}
const wk = 0.06, vk = 600, kk = 34;
function Sk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + kk : t > 0 && e + t * wk < n;
}
function Iu(e, t, n = !1) {
  const [r, o] = N(!1), s = A(0);
  return Re(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = () => {
      const u = i.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (s.current = u.right - a.getBoundingClientRect().left), i.querySelector(":scope > .reader-book")) {
        o(u.width <= vk);
        return;
      }
      const d = [...i.querySelectorAll(Fr())].slice(-3).map((m) => m.getBoundingClientRect()), f = Math.max(...d.map((m) => m.right));
      d.length && o(Sk(u.right - f, d[0].width, s.current, n));
    };
    if (c(), typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(c);
    l.observe(i);
    for (const u of i.querySelectorAll(`.${ks}, .${mt}`)) l.observe(u);
    return () => l.disconnect();
  }, [e, t, n]), r;
}
function Tk(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    annotation: s
  })), o = t.map(({ key: s, page: a, pane: i, y: c, title: l }) => ({ key: s, kind: "ask", page: a, pane: i, y: c, title: l, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const Zo = (e, t, n) => Math.min(n, Math.max(t, e));
function Qo(e, t, n) {
  return n > 0 ? Zo((e - 1 + Zo(t, 0, 1)) / n, 0, 1) : 0;
}
const Ln = 7, Ek = 4;
function xk(e, t, n) {
  const r = Math.floor(n / Ln);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map();
  for (const { page: a, y: i } of e) {
    const c = Math.min(r - 1, Math.floor(Qo(a, i, t) * r));
    o.set(c, (o.get(c) ?? 0) + 1);
  }
  const s = Math.max(Ek, ...o.values());
  return [...o].sort(([a], [i]) => a - i).map(([a, i]) => ({ row: a, weight: i / s }));
}
function Mk(e, t, n) {
  const r = n > 0 ? Ln / n : 0, o = (s) => Zo(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const Rk = 5, Ci = { note: 0, ask: 1, highlight: 2 };
function Pk(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Ci[s.entry.kind] - Ci[a.entry.kind] || s.index - a.index).slice(0, Rk).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function Ik(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function Ak(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(ew(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, annotation: i }) => t !== "all" && t !== s ? !1 : i ? o.has(i) : r.every((c) => a.toLowerCase().includes(c)));
}
function Nk(e, t) {
  const { nodeId: n } = Us(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function _k(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, Us(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function Lk(e) {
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
const Ck = { note: "批注", highlight: "高亮", ask: "问过" };
function es({ kind: e, title: t, page: n, onOpen: r, children: o }) {
  return /* @__PURE__ */ L("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ L(Y, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${Ck[e]}：` : ""}${t}，第 ${n} 页`, onClick: r, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    o
  ] });
}
const $k = [
  { value: "all", label: "全部" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function Ok({ text: e }) {
  const [t, n] = N(!1);
  return O(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(Y, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void Lk(e).then(n), children: t ? /* @__PURE__ */ h(Bn, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Or, { ...Ae, "aria-hidden": !0 }) });
}
function Dk({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: c, onOpenCopy: l, onClose: u }) {
  const d = A(null), f = a === "copied", m = j(() => _k(e, n), [e, n]), y = j(() => {
    const v = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: w }) => v.every((b) => w.toLowerCase().includes(b)));
  }, [t, o]), k = f ? y.length : e.length, p = !o.trim() && a === "all";
  return Re(() => {
    const v = d.current;
    if (!v) return;
    const w = p ? [...v.querySelectorAll("[data-page]")].find((b) => Number(b.dataset.page) >= r) : null;
    v.scrollTop = w ? w.offsetTop - v.offsetTop - 28 : 0;
  }, [p, a, r]), /* @__PURE__ */ L("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        Jn,
        {
          autoFocus: !0,
          size: "sm",
          className: "reader-ruler-input",
          value: o,
          placeholder: "找笔记",
          "aria-label": "找笔记",
          onChange: (v) => s(v.target.value),
          onKeyDown: (v) => {
            v.stopPropagation(), v.key === "Escape" && u();
          }
        }
      ),
      /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
        k,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: $k.map(({ value: v, label: w }) => /* @__PURE__ */ h(Y, { className: "reader-ruler-filter", "aria-pressed": a === v, onClick: () => i(v), children: w }, v)) }),
    /* @__PURE__ */ L("div", { className: "reader-ruler-list", ref: d, children: [
      f ? y.map((v) => /* @__PURE__ */ h(es, { title: v.text.replace(/\s+/g, " "), page: v.page, onOpen: () => l(v), children: /* @__PURE__ */ h(Ok, { text: v.text }) }, `${v.page}:${v.text}`)) : m.map((v) => /* @__PURE__ */ L("section", { children: [
        v.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: v.title }) : null,
        v.entries.map((w) => /* @__PURE__ */ h(es, { kind: w.kind, title: w.title, page: w.page, onOpen: () => c(w) }, w.key))
      ] }, `${v.id}:${v.entries[0].key}`)),
      k ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function Bk({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s }) {
  var u;
  const { shown: a, more: i } = Pk(e, t), c = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, l = Nk(r, ((u = a[0]) == null ? void 0 : u.page) ?? t.from);
  return /* @__PURE__ */ L("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${c}的笔记`, children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: l || c }),
      l ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: c }) : null
    ] }),
    a.map((d) => /* @__PURE__ */ h(es, { kind: d.kind, title: d.title, page: d.page, onOpen: () => o(d) }, d.key)),
    /* @__PURE__ */ L("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: i ? `这几页还有 ${i} 条` : a.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(Y, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function Fk(e) {
  const [t, n] = N(() => Bo(e));
  return O(() => (n(Bo(e)), pg((r) => n(mg(e, r)))), [e]), t;
}
const zk = 80, Hk = 220, mr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function Uk() {
  const [e, t] = N(null), [n, r] = N(0);
  return Re(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function jk() {
  var r;
  const { shellEl: e } = He(), t = ((r = pn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? mn(/* @__PURE__ */ h(Wk, { shell: e, pageCount: t }), n) : null;
}
function Wk({ shell: e, pageCount: t }) {
  var ye;
  const { resetKey: n, bookmarks: r } = He(), o = Ge(), s = ((ye = pn()) == null ? void 0 : ye.currentPage) ?? 1, { annotations: a, point: i, margin: c } = gn(), l = Qn(), u = Pu(r), d = Fk(n), f = lk(), m = j(
    () => Tk(a, l.flatMap(({ contribution: q }) => q.margin ?? []).filter(({ kind: q }) => q === "ask"), (q) => Ls(q, 80)),
    [a, l]
  ), [y, k] = N(null), [p, v] = N(""), [w, b] = N("all"), g = (y == null ? void 0 : y.kind) === "find", S = j(() => g ? Ak(m, w, p) : m, [g, m, w, p]), E = g && w !== "copied" && (w !== "all" || !!p.trim()), T = A(null), [I, P] = Uk(), M = Iu(T, [o == null ? void 0 : o.userZoom, o == null ? void 0 : o.spread, o == null ? void 0 : o.mountSource, o == null ? void 0 : o.mountTranslated, o == null ? void 0 : o.shellWidth].join()), x = j(() => xk(E ? S : m, t, P), [E, S, m, t, P]), R = (y == null ? void 0 : y.kind) === "spot" ? Mk(y.at, t, P) : null, $ = A(void 0), B = A(0), D = (q, z) => {
    clearTimeout($.current), $.current = setTimeout(q, z);
  }, H = _(() => {
    clearTimeout($.current), k(null);
  }, []);
  O(() => () => clearTimeout($.current), []), O(() => {
    k(null), v(""), b("all");
  }, [n]);
  const J = !!y;
  O(() => {
    if (!J) return;
    const q = (F) => {
      var C;
      (C = T.current) != null && C.contains(F.target) || H();
    }, z = (F) => {
      F.key === "Escape" && (F.stopPropagation(), H());
    };
    return document.addEventListener("pointerdown", q, !0), document.addEventListener("keydown", z, !0), () => {
      document.removeEventListener("pointerdown", q, !0), document.removeEventListener("keydown", z, !0);
    };
  }, [J, H]);
  const X = !m.length && !d.length, G = (q) => {
    const z = q.currentTarget.getBoundingClientRect();
    return z.height > 0 ? Math.min(1, Math.max(0, (q.clientY - z.top) / z.height)) : 0;
  }, ee = (q) => k((z) => X || (z == null ? void 0 : z.kind) === "find" ? z : { kind: "spot", at: q }), se = (q) => {
    B.current = G(q), q.pointerType !== "mouse" ? q.buttons && ee(B.current) : y ? ee(B.current) : D(() => ee(B.current), zk);
  }, te = (q) => {
    q.pointerType === "mouse" && (g ? clearTimeout($.current) : D(() => k((z) => (z == null ? void 0 : z.kind) === "spot" ? null : z), Hk));
  }, ke = (q) => {
    if (q.target !== q.currentTarget) return;
    const z = (R == null ? void 0 : R.from) ?? s, F = q.key === "ArrowDown" ? 1 : q.key === "ArrowUp" ? -1 : 0, C = F ? Ik(m, F > 0 ? (R == null ? void 0 : R.to) ?? z : z, F) : null;
    if (F && C) ee(Qo(C, 0.5, t));
    else if (q.key === "Enter") f(z, void 0, "尺子");
    else if (!F) return;
    q.preventDefault(), q.stopPropagation();
  }, be = _((q) => {
    f(q.page, q.pane, q.kind === "ask" ? "提问" : "批注"), q.annotation ? i(q.key, "list") : c.setOpen(q.key), Ii() && H();
  }, [f, i, c, H]), de = _((q) => {
    f(q.page, q.pane, "尺子"), Ii() && H();
  }, [f, H]), [ae, Ee] = M ? [mr.tightShort, mr.tightLong] : [mr.short, mr.long], ge = (y == null ? void 0 : y.kind) === "spot" ? y.at : 0;
  return /* @__PURE__ */ L(
    "aside",
    {
      ref: T,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": M ? "true" : void 0,
      "data-open": y == null ? void 0 : y.kind,
      onPointerEnter: () => {
        y && clearTimeout($.current);
      },
      onPointerLeave: te,
      onBlur: (q) => {
        !g && !q.currentTarget.contains(q.relatedTarget) && !q.currentTarget.matches(":hover") && H();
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
            "aria-label": `全书的尺子，记过 ${m.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (R == null ? void 0 : R.from) ?? s,
            "aria-valuetext": `第 ${(R == null ? void 0 : R.from) ?? s} 页`,
            onPointerMove: se,
            onPointerDown: (q) => {
              var z, F;
              q.pointerType !== "mouse" && ((F = (z = q.currentTarget).setPointerCapture) == null || F.call(z, q.pointerId), ee(G(q)));
            },
            onClick: (q) => {
              if (q.nativeEvent.pointerType === "touch") return;
              const { top: z, height: F } = q.currentTarget.getBoundingClientRect();
              F > 0 && f(Math.min(t, Math.floor(Math.min(1, Math.max(0, (q.clientY - z) / F)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: ke,
            onWheel: (q) => {
              q.ctrlKey || e.scrollBy({ top: q.deltaY });
            },
            children: [
              x.map(({ row: q, weight: z }) => {
                const F = (y == null ? void 0 : y.kind) === "spot" && Math.abs((q + 0.5) * Ln - ge * P) <= Ln * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": F || E ? "true" : void 0, style: { top: q * Ln, width: E ? Ee : ae + Math.round((Ee - ae) * z) }, "aria-hidden": !0 }, q);
              }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${Qo(s, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        R ? /* @__PURE__ */ h(Bk, { entries: m, spot: R, at: ge, chapters: u, onOpen: be, onFind: () => k({ kind: "find", from: R.from }) }) : null,
        (y == null ? void 0 : y.kind) === "find" ? /* @__PURE__ */ h(Dk, { found: S, copies: d, chapters: u, from: y.from, query: p, onQuery: v, filter: w, onFilter: b, onOpen: be, onOpenCopy: de, onClose: H }) : null
      ]
    }
  );
}
const qk = { id: "ruler", title: "全书的尺子", Component: jk };
function Au(e, t, n, r) {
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
const ts = "retainpdf:reader:study-words:v1", Kk = 200, Vk = 1e3, Ar = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Nr() {
  try {
    const e = JSON.parse(localStorage.getItem(ts) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function Nu(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(ts, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(ts);
  } catch {
  }
}
function _u(e, { clicks: t = [], seen: n = [] }) {
  const r = Nr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Ar));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Ar(a)))].slice(-3e3)
  }, Nu(r);
}
function Xk(e, t) {
  const n = Nr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Ar));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Ar(a))) }, Nu(n);
}
let po = null;
function Yk(e) {
  return po ?? (po = (async () => {
    for (const t of Object.keys(Nr()))
      for (; ; ) {
        const n = Nr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, Kk)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, Vk)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        Xk(t, r);
      }
  })().finally(() => {
    po = null;
  })), po;
}
const Lu = "reader-study-word", Cu = "data-study-word", Jk = 0.06, Gk = 1e3, _r = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), Zk = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Qk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function eS(e) {
  const t = [...new Set(e.map(({ word: n }) => _r(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => Zk(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function tS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: Lu,
    attrs: { [Cu]: _r(n[0]) }
  }));
}
function nS(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (_r(s.word.word) !== _r(n)) continue;
    const a = et(s.region, t, "translated"), i = a ? tt(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > Jk) continue;
    const l = Math.max(1, $u(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function $u(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function rS({ region: e, word: t }) {
  const n = $u(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, Gk);
}
const oS = 6e3, $i = 1e3, sS = 5e3;
function ns() {
  try {
    return Je().studyWords ?? null;
  } catch {
    return null;
  }
}
function aS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function iS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function cS({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = A(null), s = _(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ns();
    i && Yk(i);
  }, []), a = _(() => {
    o.current ?? (o.current = window.setTimeout(s, sS));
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
    if (!e || !t.size || !n || !ns()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + $i : 0, c = d;
      const f = aS(), m = `${c}|${f}`;
      if (l < oS || i.has(m)) return;
      i.add(m);
      const y = iS(t, c, f);
      y.length && (_u(e, { seen: y }), a());
    }, $i);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const rs = 6, go = 8;
function lS(e, t, n) {
  const r = e.top - rs - t.height;
  return {
    left: Math.max(go, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - go)),
    top: r >= go ? r : e.bottom + rs
  };
}
function uS({ place: { word: e }, anchor: t }) {
  const n = A(null), [r, o] = N({ left: t.left, top: t.bottom + rs });
  return Re(() => {
    const s = n.current;
    s && o(lS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function dS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = He(), c = j(() => Qk(e), [e]), l = j(() => new Map([...c].map(([y, k]) => [y, eS(k)])), [c]), u = cS({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const y = (v) => {
      var J, X, G;
      const w = v.target, b = Ft(w), g = qr(v), S = (J = g.target) == null ? void 0 : J.closest(`[${_e}]`), E = Number(S == null ? void 0 : S.getAttribute(_e)), T = l.get(E), I = b ? null : w == null ? void 0 : w.closest(`.${Lu}`), P = I ? { text: I.getAttribute(Cu) || "", rect: I.getBoundingClientRect() } : b && (S == null ? void 0 : S.getAttribute(Le)) === "translated" && T ? Au(S, T, g.clientX, g.clientY) : null, M = S == null ? void 0 : S.getBoundingClientRect();
      if (!P || !(M != null && M.width) || !M.height || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((X = window.getSelection) == null ? void 0 : X.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const x = nS(c.get(E) ?? [], t, P.text, { x: (g.clientX - M.left) / M.width, y: (g.clientY - M.top) / M.height });
      if (!x || (f({ place: x, anchor: (b == null ? void 0 : b.project(P.rect)) ?? P.rect }), !r || !ns())) return;
      const { word: { lemma: R, word: $, zh: B, kind: D }, region: H } = x;
      _u(r, {
        clicks: [{
          click_id: `c_${((G = crypto.randomUUID) == null ? void 0 : G.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: R,
          word: $,
          zh: B,
          kind: D,
          page: E,
          block_id: H.itemId,
          sentence: rS(x),
          clicked_at: Date.now()
        }]
      }), u();
    }, k = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", y), n.addEventListener("scroll", k, { passive: !0 }), p.addEventListener("wheel", k, { passive: !0 }), document.addEventListener("keydown", k), () => {
      p.removeEventListener("click", y), n.removeEventListener("scroll", k), p.removeEventListener("wheel", k), document.removeEventListener("keydown", k);
    };
  }, [n, c, l, t, r, o, u]);
  const m = j(() => ({
    textMarks: c.size ? (y, { page: k, pane: p }) => {
      const v = p === "translated" ? l.get(k) : null;
      return v ? tS(y, v) : [];
    } : void 0,
    book: c.size ? { words: (y, k) => k === "translated" ? l.get(y) ?? null : null } : void 0
  }), [c, l]);
  return ct(m), d ? /* @__PURE__ */ h(uS, { ...d }) : null;
}
const fS = { id: "study", title: "学习版（点词看意思）", Component: dS };
function hS() {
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
const Oi = { figure: "图", table: "表", formula: "公式", text: "文字" }, xt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function js(e, t, n) {
  const r = et(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Nl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function mS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Nl({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function pS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function gS(e, t) {
  const n = (o) => {
    const s = Ke(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function yS({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var M;
  const c = t.find((x) => x.itemId === e) ?? null, l = j(() => c ? gS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(xt.indexOf(1)), m = xt[d], y = A(null), [k, p] = N(0);
  Re(() => {
    const x = y.current;
    if (!x) return;
    const R = () => p(x.clientWidth);
    R();
    const $ = typeof ResizeObserver == "function" ? new ResizeObserver(R) : null;
    return $ == null || $.observe(x), () => $ == null ? void 0 : $.disconnect();
  }, []);
  const v = _((x) => {
    const R = l[u + x];
    R && a(R.itemId);
  }, [l, u, a]);
  O(() => {
    const x = (R) => {
      if (R.key === "Escape")
        R.preventDefault(), i();
      else if (R.key === "ArrowLeft")
        R.preventDefault(), v(-1);
      else if (R.key === "ArrowRight")
        R.preventDefault(), v(1);
      else if (R.key === "+" || R.key === "=")
        R.preventDefault(), f(($) => Math.min(xt.length - 1, $ + 1));
      else if (R.key === "-" || R.key === "_")
        R.preventDefault(), f(($) => Math.max(0, $ - 1));
      else if (R.key === "0")
        R.preventDefault(), f(xt.indexOf(1));
      else
        return;
      R.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, v]), O(() => {
    const x = y.current;
    if (!x) return;
    const R = ($) => {
      !$.ctrlKey && !$.metaKey || ($.preventDefault(), f((B) => Math.max(0, Math.min(xt.length - 1, B + ($.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", R, { passive: !1 }), () => x.removeEventListener("wheel", R);
  }, []);
  const w = A(null);
  if (!c) return null;
  const b = Ke(c), g = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: js(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, E * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), I = g.length ? pS(Math.max(120, (k - S * (g.length - 1) - 32) / g.length), T, g.map((x) => x.where.aspect)) : 0, P = ((M = g[0]) == null ? void 0 : M.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Oi[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          Oi[b] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(_t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ h(ys, { ...Se, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(_t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => v(1), children: /* @__PURE__ */ h(Bc, { ...Se, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(_t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Fc, { ...Se, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(Y, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(xt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(_t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === xt.length - 1, onClick: () => f((x) => Math.min(xt.length - 1, x + 1)), children: /* @__PURE__ */ h(zc, { ...Se, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(_t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ht, { ...Se, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const R = y.current;
            !R || x.button !== 0 || (w.current = { x: x.clientX, y: x.clientY, left: R.scrollLeft, top: R.scrollTop }, R.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const R = y.current, $ = w.current;
            !R || !$ || (R.scrollLeft = $.left - (x.clientX - $.x), R.scrollTop = $.top - (x.clientY - $.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: g.length && k ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: g.map(({ pane: x, pdf: R, where: $ }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ h(Ou, { layout: s, pdf: R, where: $, cssWidth: I * m }) : /* @__PURE__ */ h(
              Zn,
              {
                className: "reader-zoom-canvas",
                pdf: R,
                page: $.page,
                region: $.fraction,
                cssWidth: I * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${$.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: k ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Ou({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Zn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          Ns,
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
const bS = 4e3;
function wS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!$r(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? tt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function vS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${_e}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && $r(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = wS(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function kS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = js(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Ds({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function SS(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: Hc }, s = Ct();
  if (s) {
    const y = s.text.slice(0, bS), k = (f = Kr()[0]) == null ? void 0 : f.rects[0], p = k ? Wr(e.regions, e.metadata, s.pane, s.page, { x: k.x + Math.min(k.w, 0.01), y: k.y + k.h / 2 }) : null, v = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, w = (b) => {
      var g, S;
      (S = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || S.removeAllRanges(), n(b);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => w({ kind: "quote", text: y, source: v }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => w({ kind: "teach", text: y, source: v }) }
    ];
  }
  const a = vS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((m = js(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => kS(e, i, c), d = Ke(i) === "formula" ? Pc(Kd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const TS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, ES = fn(() => import("./ReaderWhiteboardPanel-DpHbZETI.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), os = { id: "whiteboard", label: "白板", short: "白板", Icon: Hc, needsJob: !1 };
function xS() {
  const e = He(), t = e.activePanel === os.id, n = Bs(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = j(() => hS(), [r]), d = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((T) => {
    u.put(T), l(os.id);
  }, [u, l]), [m, y] = N(!1), k = _(() => y(!1), []);
  O(() => {
    t || y(!1);
  }, [t]);
  const p = ({ page: T, pane: I, region: P, canvas: M }) => {
    y(!1), f({ kind: "picture", source: { page: T, pane: I }, picture: () => Ds({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: I, region: P, canvas: M }) });
  }, v = j(() => ({
    onCrop: () => y(!0),
    ...t && TS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [w, b] = N(""), g = _((T) => SS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), S = j(() => ({ menuItems: g, takesPointer: m }), [g, m]);
  if (ct(S), !n) return null;
  const E = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(ES, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: v, onUnsaved: b }) });
  return /* @__PURE__ */ L(Pe, { children: [
    e.panelHost ? mn(E, e.panelHost) : E,
    m ? /* @__PURE__ */ h(eu, { then: "放上白板", onDone: p, onCancel: k }) : null,
    w && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      w,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const MS = {
  id: "whiteboard",
  title: "白板",
  Component: xS,
  panels: [os]
}, Du = "reader-xref", ss = "data-xref", In = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, RS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${In})`), PS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function as(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function IS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function AS(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function NS(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Ke(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function _S(e, t, n) {
  return (e.find((o) => Ke(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function LS(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = Ke(r), a = AS(r);
    if (s === "formula") {
      for (const y of a.matchAll(PS)) {
        const k = as(y[1]);
        k && n({ key: `equation:${k}`, kind: "equation", label: k, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = RS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = IS(i[1]), u = as(i[2]), d = NS(e, o, l), f = [...d.map((y) => y.itemId), r.itemId], m = new Map(e.map((y, k) => [y.itemId, k]));
    f.sort((y, k) => (m.get(y) ?? 0) - (m.get(k) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: _S(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const CS = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${In})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${In})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${In})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${In})\s*[）)]`, "g"), kind: () => "equation" }
];
function $S(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of CS) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = as(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function OS(e, t) {
  return $S(e, t).map((n) => ({ start: n.start, end: n.end, className: Du, attrs: { [ss]: n.key } }));
}
const DS = { figure: "图", table: "表", equation: "式" };
function Di(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${DS[e.kind]} ${e.label}`;
}
const BS = 380, FS = 320, Yt = 8;
function zS(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, s = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: s };
}
function HS({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((m) => t.find((y) => y.itemId === m)).filter((m) => !!m);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of a) {
    const y = m === "translated" && !r.translated ? o : null, k = y ? r.source : r[m], p = k ? mS(s, n, m) : null;
    if (k && p) {
      i = { pdf: k, where: p, layout: y };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(BS, FS / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = zS(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Di(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Ou, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Zn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Di(e.target) })
  ] });
}
const US = 250;
function jS(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function WS(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function qS({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), [a, i] = N({ back: [], forward: [] }), c = A(a);
  c.current = a;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: m, primaryPane: y } = u.current;
    return rn(m, y);
  }, []);
  O(() => {
    if (!e) return;
    const m = (b) => {
      var g, S;
      return (S = (g = b.target) == null ? void 0 : g.closest) == null ? void 0 : S.call(g, `.${Du}`);
    }, y = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, k = (b) => {
      var T;
      const g = m(b);
      if (!g) return;
      const S = u.current.index.get(g.getAttribute(ss) || "");
      if (!S) return;
      const E = ((T = g.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), l.current = window.setTimeout(() => {
        const I = g.getBoundingClientRect();
        s({ target: S, pane: E, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, US);
    }, p = (b) => {
      const g = m(b);
      !g || g.contains(b.relatedTarget) || (y(), s(null));
    }, v = (b) => {
      var I, P;
      const g = m(b);
      if (!g || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(g.getAttribute(ss) || "");
      if (!S) return;
      b.preventDefault(), b.stopPropagation(), y(), s(null);
      const E = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((M) => jS(M, T)), u.current.follow(S, E);
    }, w = () => {
      y(), s(null);
    };
    return e.addEventListener("pointerover", k), e.addEventListener("pointerout", p), e.addEventListener("click", v, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", k), e.removeEventListener("pointerout", p), e.removeEventListener("click", v, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = _((m) => {
    const y = d();
    if (!y) return !1;
    const k = WS(c.current, y, m);
    if (!k) return !1;
    const { shellEl: p, primaryPane: v } = u.current;
    return Dt(p, k.to, "auto", v) ? (i(k.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const KS = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function VS() {
  const e = He(), t = j(() => LS(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = qS({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => OS(a, t) : void 0,
    shortcuts: KS
  }), [t]);
  return ct(s), /* @__PURE__ */ L(Pe, { children: [
    o.preview ? /* @__PURE__ */ h(HS, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(Y, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Ic, { ...Ae, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const XS = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: VS }, Bi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Bu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, YS = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function JS(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function yo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function it(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? JS(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ut(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Fi(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function GS(e) {
  return e.role === "reviewer" ? `审校${yo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${yo(e.range)}` : `翻译${yo(e.range)}`;
}
function ZS(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Bu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = it(l, r, u.map((d) => d.id), (d) => ut(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = it(c, r, [l], (d) => ut(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return it({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: GS(l) }, r, o, (m) => ut(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return it(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return it(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => ut(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = it(s, r, t.ok_ids, (f) => ut(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = it(u, r, d, (f) => ut(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = it(s, r, o, (u) => ut(u, n, `${YS[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Fi(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Fi(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function QS(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function eT(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const tT = Bu, nT = 1800;
function rT() {
  let e = Bi, t = [];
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
      a && t.push(s), e = ZS(e, s), o();
    },
    finish() {
      e = QS(e), o();
    },
    reset(s = !0) {
      e = Bi, s || (t = []), o();
    },
    recorded: () => t
  };
}
function oT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), nT) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Fu(e, t) {
  return Wt(e.subscribe, () => e.get().pages[t]);
}
function sT(e) {
  return Wt(e.subscribe, e.get);
}
function aT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => rT(), [r]), s = Wt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [m, y] = N("");
  O(() => {
    n && y(r);
  }, [n, r]);
  const k = m === r;
  O(() => {
    if (!e || !t || !k) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, k, o]), O(() => {
    if (!s || !t) return;
    const v = Kc();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (b) => l(new Map(b.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), O(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const p = _((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = oT(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const iT = 58, cT = 96, lT = 720;
function uT(e) {
  const [t, n] = N(null);
  return Re(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= lT ? cT : iT;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function dT({ trace: e, shellEl: t, total: n }) {
  const r = sT(e.store), o = uT(t), [s, a] = N(0);
  if (O(() => {
    r.counts.terms && a((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const y of Object.values(m.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return mn(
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Pe, { children: [
              /* @__PURE__ */ L(Y, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(wf, { ...gs, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(Y, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(Y, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ht, { ...Ae, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const fT = 45, hT = 0.9;
function mT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function pT(e, t = !0) {
  const n = [...e], r = !t || mT() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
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
      const y = c - i.current, k = Math.max(fT, y / hT);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(k * m))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const zi = {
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
function gT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function yT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = pT(e.draft, !n), o = { fontSize: `${t}px` };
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
function bT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(Y, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ht, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function wT({ store: e, pageIdx: t }) {
  const n = Fu(e, t);
  if (!n) return null;
  const { done: r, active: o } = eT(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${tT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function vT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && gT(t) ? /* @__PURE__ */ h(yT, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(Y, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${zi.skipped} · ${t.note}` : zi[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(bT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function kT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Fu(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(vT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(wT, { store: e, pageIdx: o })
  ] });
}
function ST() {
  const e = He(), t = j(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = aT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: vf,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(kT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ct(l), o && s ? /* @__PURE__ */ h(dT, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const TT = { id: "translation-trace", title: "翻译过程", Component: ST }, Yr = [N0, C0, Iv, Dv, XS, fS, l0, vv, ik, MS, TT, g0, qk];
function Ws(e = Yr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function ET(e, t = Yr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function xT(e) {
  const t = Ge(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Pe, { children: (e.tabs ?? Ws()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Lt,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...Se, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function MT(e) {
  const t = Ge(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Ws().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: y }) => /* @__PURE__ */ L(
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
          /* @__PURE__ */ h(u, { ...Ae, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ h(ht, { ...Se, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function RT(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function PT(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function IT(e) {
  return e / 100 * window.innerHeight;
}
function AT(e) {
  return e / 100 * window.innerWidth;
}
function NT(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function An({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = NT(n);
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
      r = PT(t, o);
      break;
    }
    case "em": {
      r = RT(t, o);
      break;
    }
    case "vh": {
      r = IT(o);
      break;
    }
    case "vw": {
      r = AT(o);
      break;
    }
  }
  return r;
}
function Ye(e) {
  return parseFloat(e.toFixed(3));
}
function un({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function is(e) {
  const { panels: t } = e, n = un({ group: e });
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
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Ye(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Ye(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Ye(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Ye(u / n * 100);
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
function $e(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function cs(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? _T : LT
  );
}
function _T(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function LT(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function zu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Hu(e, t) {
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
function CT({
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
    const { x: i, y: c } = Hu(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return $e(o, "No rect found"), o;
}
let pr;
function $T() {
  return pr === void 0 && (typeof matchMedia == "function" ? pr = !!matchMedia("(pointer:coarse)").matches : pr = !1), pr;
}
function Uu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = cs(
    n,
    Array.from(t.children).filter(zu).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let y = -1;
    for (const k of s)
      k.hasAttribute("data-panel") && (y++, k.hasAttribute("data-disabled") || (d++, l === -1 && (l = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const k of s)
      if (k.hasAttribute("data-panel")) {
        y++;
        const p = r.find(
          (v) => v.element === k
        );
        if (p) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = k.getBoundingClientRect();
            let b;
            if (c) {
              const g = n === "horizontal" ? new DOMRect(
                v.right,
                v.top,
                0,
                v.height
              ) : new DOMRect(
                v.left,
                v.bottom,
                v.width,
                0
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (m.length) {
                case 0: {
                  b = [
                    g,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = m[0], T = CT({
                    orientation: n,
                    rects: [v, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  b = [
                    E,
                    T === v ? S : g
                  ];
                  break;
                }
                default: {
                  b = m;
                  break;
                }
              }
            } else
              m.length ? b = m : b = [
                n === "horizontal" ? new DOMRect(
                  v.right,
                  w.top,
                  w.left - v.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  v.bottom,
                  w.width,
                  w.top - v.bottom
                )
              ];
            for (const g of b) {
              let S = "width" in g ? g : g.element.getBoundingClientRect();
              const E = $T() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < E) {
                const I = E - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < E) {
                const I = E - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const T = y <= l || y > u;
              !i && !T && a.push({
                group: e,
                groupSize: un({ group: e }),
                panels: [f, p],
                separator: "width" in g ? void 0 : g,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (k.hasAttribute("data-separator")) {
        k.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (v) => v.element === k
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return a;
}
var Rt;
class ju {
  constructor() {
    fa(this, Rt, {});
  }
  addListener(t, n) {
    const r = bn(this, Rt)[t];
    return r === void 0 ? bn(this, Rt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = bn(this, Rt)[t];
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
    ha(this, Rt, {});
  }
  removeListener(t, n) {
    const r = bn(this, Rt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Rt = new WeakMap();
let on = {
  cursorFlags: 0,
  state: "inactive"
};
const qs = new ju();
function zt() {
  return on;
}
function OT(e) {
  return qs.addListener("change", e);
}
function DT(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, qs.emit("change", {
    prev: t,
    next: n
  });
}
function sn(e) {
  const t = on;
  on = e, qs.emit("change", {
    prev: t,
    next: e
  });
}
const BT = (e) => e, bo = () => {
}, Wu = 1, qu = 2, Ku = 4, Vu = 8, Hi = 3, Ui = 12;
let gr;
function ji() {
  return gr === void 0 && (gr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (gr = !0)), gr;
}
function FT({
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
        if (e && ji()) {
          const s = (e & Wu) !== 0, a = (e & qu) !== 0, i = (e & Ku) !== 0, c = (e & Vu) !== 0;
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
    return ji() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Wi = /* @__PURE__ */ new WeakMap();
function Ks(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Wi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = zt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = FT({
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
  Wi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ft = /* @__PURE__ */ new Map();
const Xu = new ju();
function zT(e) {
  ft = new Map(ft), ft.delete(e);
}
function qi(e, t) {
  for (const [n] of ft)
    if (n.id === e)
      return n;
}
function It(e, t) {
  for (const [n, r] of ft)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function qt() {
  return ft;
}
function Vs(e, t) {
  return Xu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Tt(e, t, n) {
  const r = ft.get(e);
  ft = new Map(ft), ft.set(e, t), Xu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Yu(e) {
  const t = zt();
  let n = !1;
  switch (t.state) {
    case "active":
      sn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Ks(e), n = !0, t.hitRegions.forEach((r) => {
        const o = It(r.group.id, !0);
        Tt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ki(e) {
  e.defaultPrevented || Yu(e.currentTarget);
}
function HT(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Hu(n, s.rect);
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
function UT(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function jT(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Yi(e),
    b: Yi(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  $e(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Xi(Vi(n.a)),
    b: Xi(Vi(n.b))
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
const WT = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function qT(e) {
  const t = getComputedStyle(Ju(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function KT(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || qT(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || WT.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Vi(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if ($e(n, "Missing node"), KT(n)) return n;
  }
  return null;
}
function Xi(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Yi(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Ju(e);
  return t;
}
function Ju(e) {
  const { parentNode: t } = e;
  return UT(t) ? t.host : t;
}
function VT(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function XT({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!zu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (jT(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (VT(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Xs(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Uu(o), a = HT(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && XT({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function YT(e, t) {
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
  if (dt(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      dt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ye(r), r;
}
function Un({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (je(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  $e(u != null, "Invalid first pivot index"), $e(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const k = e < 0 ? d : u, p = n[k];
        $e(
          p,
          `Panel constraints not found for index ${k}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = p;
        if (w) {
          const g = i[k];
          if ($e(
            g != null,
            `Previous layout not found for panel index ${k}`
          ), je(g, v)) {
            const S = b - g;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const k = e < 0 ? u : d, p = n[k];
        $e(
          p,
          `No panel constraints found for index ${k}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = p;
        if (w) {
          const g = i[k];
          if ($e(
            g != null,
            `Previous layout not found for panel index ${k}`
          ), je(g, b)) {
            const S = g - v;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const k = e < 0 ? d : u, p = n[k];
      $e(
        p,
        `Panel constraints not found for index ${k}`
      );
      const v = i[k], { collapsible: w, collapsedSize: b, minSize: g } = p;
      if (w && dt(v, g) < 0)
        if (e > 0) {
          const S = g - b, E = S / 2, T = v + e;
          dt(T, g) < 0 && (e = dt(e, E) <= 0 ? 0 : S);
        } else {
          const S = g - b, E = 100 - S / 2, T = v - e;
          dt(T, g) < 0 && (e = dt(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const k = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const b = i[p];
      $e(
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: b,
        size: 100
      }) - b;
      if (v += g, p += k, p < 0 || p >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let k = e < 0 ? u : d;
    for (; k >= 0 && k < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), v = i[k];
      $e(
        v != null,
        `Previous layout not found for panel index ${k}`
      );
      const w = v - p, b = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[k],
        prevSize: v,
        size: w
      });
      if (!je(v, b) && (f += v - b, l[k] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? k-- : k++;
    }
  }
  if (YT(c, l))
    return o;
  {
    const k = e < 0 ? d : u, p = i[k];
    $e(
      p != null,
      `Previous layout not found for panel index ${k}`
    );
    const v = p + f, w = tn({
      overrideDisabledPanels: a,
      panelConstraints: n[k],
      prevSize: p,
      size: v
    });
    if (l[k] = w, !je(w, v)) {
      let b = v - w, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const S = l[g];
        $e(
          S != null,
          `Previous layout not found for panel index ${g}`
        );
        const E = S + b, T = tn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: S,
          size: E
        });
        if (je(S, T) || (b -= T - S, l[g] = T), je(b, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (k, p) => p + k,
    0
  );
  if (!je(m, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return l.reduce((k, p, v) => (k[y[v]] = p, k), {});
}
function Ht(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || dt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Ut({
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
      $e(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    $e(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    $e(l != null, `No layout data found for index ${i}`);
    const u = tn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!je(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      $e(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = tn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, je(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function Gu({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = qt();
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
    const f = s(), m = l.findIndex((p) => p.id === t), y = m === 0, k = m === l.length - 1;
    if (k && c < f && (y || l.slice(0, m).every((p, v) => {
      const w = d[v];
      return (w == null ? void 0 : w.collapsible) && je(w.collapsedSize, u[w.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((v, w) => v + u[w.id], 0);
      return {
        ...u,
        [t]: Ye(100 - p)
      };
    }
    return Un({
      delta: k ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: k ? [m - 1, m] : [m, m + 1],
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
      layout: y,
      separatorToPanels: k
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), v = Ut({
      layout: p,
      panelConstraints: d
    });
    Ht(y, v) || Tt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: v,
      separatorToPanels: k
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
      return c && je(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = un({ group: l }), f = An({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ye(f / d * 100);
      i(m);
    }
  };
}
function Ji(e) {
  if (e.defaultPrevented)
    return;
  const t = qt();
  Xs(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Gu({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Tr(e) {
  const t = qt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Zu({
  groupId: e
}) {
  const t = () => {
    const n = qt();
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
      } = t(), l = Ut({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ht(i, l) || Tt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Nt(e, t) {
  const n = Tr(e), r = It(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  $e(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  $e(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Zu({ groupId: n.id }).getLayout(), c = Un({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Ut({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ht(i, l) || Tt(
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
function Gi(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Tr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Nt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Nt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Nt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Nt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Nt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Tr(t), o = It(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        $e(c, "Matching separator not found");
        const l = i.get(c);
        $e(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if ($e(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Nt(t, m - f);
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
        $e(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Nt(t, -100);
        break;
      }
    }
}
function Zi(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = qt(), n = Xs(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), sn({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Qu({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: y } = u.mutableState;
    let k = 0;
    s ? f === "horizontal" ? k = (t.clientX - s.x) / d * 100 : k = (t.clientY - s.y) / d * 100 : f === "horizontal" ? k = t.clientX < 0 ? -100 : 100 : k = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), v = o.get(u);
    if (!p || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: b,
      groupSize: g,
      layout: S,
      separatorToPanels: E
    } = v;
    if (b && S && E) {
      const T = Un({
        delta: k,
        initialLayout: p,
        panelConstraints: b,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ht(T, S)) {
        if (k !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= k < 0 ? Wu : qu;
              break;
            }
            case "vertical": {
              i |= k < 0 ? Ku : Vu;
              break;
            }
          }
      } else
        Tt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: b,
          groupSize: g,
          layout: T,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Hi : c |= i & Hi, t.movementY === 0 ? c |= a & Ui : c |= i & Ui, DT(c), Ks(e);
}
function Qi(e) {
  const t = qt(), n = zt();
  switch (n.state) {
    case "active":
      Qu({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function ec(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = zt(), n = qt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        sn({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = It(s.group.id, !0);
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
      Qu({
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
      const s = Xs(e, n);
      s.length === 0 ? t.state !== "inactive" && sn({
        cursorFlags: 0,
        state: "inactive"
      }) : sn({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Ks(e.currentTarget);
      break;
    }
  }
}
function tc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (zt().state) {
      case "hover":
        sn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function nc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Yu(e.currentTarget) && e.preventDefault();
}
function rc(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Ye(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Ye((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function JT(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = un({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Ye(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function GT(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function ZT({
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
        const m = f / 100 * n, y = Ye(
          m / t * 100
        );
        i.set(d.id, y), o += y;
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
      u[d] = Ye(
        f / s * l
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
function QT(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Jt = /* @__PURE__ */ new Map();
function eE(e) {
  let t = !0;
  $e(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((y) => {
    for (const k of y) {
      const { borderBoxSize: p, target: v } = k;
      if (v === e.element) {
        if (t) {
          const w = un({ group: e });
          if (w === 0)
            return;
          const b = It(e.id);
          if (!b)
            return;
          const g = is(e), S = b.defaultLayoutDeferred ? rc(g) : b.layout, E = ZT({
            group: e,
            nextGroupSize: w,
            prevGroupSize: b.groupSize,
            prevLayout: S
          }), T = Ut({
            layout: E,
            panelConstraints: g
          });
          if (!b.defaultLayoutDeferred && Ht(b.layout, T) && GT(
            b.derivedPanelConstraints,
            g
          ) && b.groupSize === w)
            return;
          Tt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: w,
            layout: T,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        JT(e, v, p);
    }
  });
  s.observe(e.element), e.panels.forEach((y) => {
    $e(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && s.observe(y.element);
  });
  const a = un({ group: e }), i = is(e), c = e.panels.map(({ id: y }) => y).join(",");
  let l = e.mutableState.defaultLayout;
  l && (QT(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? rc(i), d = Ut({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Jt.set(
    f,
    (Jt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Uu(e).forEach((y) => {
    y.separator && m.set(y.separator, y.panels);
  }), Tt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((y) => {
    $e(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", Gi);
  }), Jt.get(f) === 1 && (f.addEventListener("contextmenu", Ki, !0), f.addEventListener("dblclick", Ji, !0), f.addEventListener("pointerdown", Zi, !0), f.addEventListener("pointerleave", Qi), f.addEventListener("pointermove", ec), f.addEventListener("pointerout", tc), f.addEventListener("pointerup", nc, !0)), function() {
    t = !1, Jt.set(
      f,
      Math.max(0, (Jt.get(f) ?? 0) - 1)
    ), zT(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", Gi);
    }), Jt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ki,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ji,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Zi,
      !0
    ), f.removeEventListener("pointerleave", Qi), f.removeEventListener("pointermove", ec), f.removeEventListener("pointerout", tc), f.removeEventListener("pointerup", nc, !0)), s.disconnect();
  };
}
function tE() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function Ys(e) {
  const t = Mc();
  return `${e ?? t}`;
}
const Kt = typeof window < "u" ? Re : O;
function Cn(e) {
  const t = A(e);
  return Kt(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Js(...e) {
  return Cn((t) => {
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
function Gs(e) {
  const t = A({ ...e });
  return Kt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const ed = jt(null);
function nE(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: BT
  });
  ms(t, () => n.current, []), Kt(() => {
    Object.assign(
      n.current,
      Zu({ groupId: e })
    );
  });
}
function td({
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
  const y = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), k = Cn((x) => {
    Ht(y.current.onLayoutChange, x) || (y.current.onLayoutChange = x, c == null || c(x));
  }), p = Cn(
    (x, R) => {
      Ht(y.current.onLayoutChanged, x) || (y.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: R }));
    }
  ), v = Ys(i), w = A(null), [b, g] = tE(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Js(w, s);
  nE(v, a);
  const T = Cn(
    (x, R) => {
      const $ = zt(), B = qi(x), D = It(x);
      if (D) {
        let H = !1;
        switch ($.state) {
          case "active": {
            H = $.hitRegions.some(
              (J) => J.group === B
            );
            break;
          }
        }
        return {
          flexGrow: D.layout[R] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[R])
        return {
          flexGrow: n == null ? void 0 : n[R]
        };
    }
  ), I = Gs({
    defaultLayout: n,
    disableCursor: r
  }), P = j(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: v,
      orientation: u,
      registerPanel: (x) => {
        const R = S.current;
        return R.panels = cs(u, [
          ...R.panels,
          x
        ]), g(), () => {
          R.panels = R.panels.filter(
            ($) => $ !== x
          ), g();
        };
      },
      registerSeparator: (x) => {
        const R = S.current;
        return R.separators = cs(u, [
          ...R.separators,
          x
        ]), g(), () => {
          R.separators = R.separators.filter(
            ($) => $ !== x
          ), g();
        };
      },
      updatePanelProps: (x, { disabled: R }) => {
        const $ = S.current.panels.find(
          (H) => H.id === x
        );
        $ && ($.panelConstraints.disabled = R);
        const B = qi(v), D = It(v);
        B && D && Tt(B, {
          ...D,
          derivedPanelConstraints: is(B)
        });
      },
      updateSeparatorProps: (x, {
        disabled: R,
        disableDoubleClick: $
      }) => {
        const B = S.current.separators.find(
          (D) => D.id === x
        );
        B && (B.disabled = R, B.disableDoubleClick = $);
      }
    }),
    [T, v, g, u, I]
  ), M = A(null);
  return Kt(() => {
    const x = w.current;
    if (x === null)
      return;
    const R = S.current;
    let $;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === R.panels.length) {
      $ = {};
      for (const ee of R.panels) {
        const se = I.defaultLayout[ee.id];
        se !== void 0 && ($[ee.id] = se);
      }
    }
    const B = {
      disabled: !!o,
      element: x,
      id: v,
      mutableState: {
        defaultLayout: $,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: R.panels,
      resizeTargetMinimumSize: R.resizeTargetMinimumSize,
      separators: R.separators
    };
    M.current = B;
    const D = eE(B), { defaultLayoutDeferred: H, derivedPanelConstraints: J, layout: X } = It(B.id, !0);
    !H && J.length > 0 && (k(X), p(X, !1));
    const G = Vs(v, (ee) => {
      const { defaultLayoutDeferred: se, derivedPanelConstraints: te, layout: ke } = ee.next;
      if (se || te.length === 0)
        return;
      const be = B.panels.map(({ id: ae }) => ae).join(",");
      B.mutableState.layouts[be] = ke, te.forEach((ae) => {
        if (ae.collapsible) {
          const { layout: Ee } = ee.prev ?? {};
          if (Ee) {
            const ge = je(
              ae.collapsedSize,
              ke[ae.panelId]
            ), ye = je(
              ae.collapsedSize,
              Ee[ae.panelId]
            );
            ge && !ye && (B.mutableState.expandedPanelSizes[ae.panelId] = Ee[ae.panelId]);
          }
        }
      });
      const de = zt().state !== "active";
      k(ke), de && p(ke, ee.isUserInteraction);
    });
    return () => {
      M.current = null, D(), G();
    };
  }, [
    o,
    v,
    p,
    k,
    u,
    b,
    I
  ]), O(() => {
    const x = M.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(ed.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": v,
      id: v,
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
td.displayName = "Group";
function Zs() {
  const e = St(ed);
  return $e(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function rE(e, t) {
  const { id: n } = Zs(), r = A({
    collapse: bo,
    expand: bo,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: bo
  });
  ms(t, () => r.current, []), Kt(() => {
    Object.assign(
      r.current,
      Gu({ groupId: n, panelId: e })
    );
  });
}
function ls({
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
  ...y
}) {
  const k = !!c, p = Ys(c), v = Gs({
    disabled: s
  }), w = A(null), b = Js(w, a), {
    getPanelStyles: g,
    id: S,
    orientation: E,
    registerPanel: T,
    updatePanelProps: I
  } = Zs(), P = d !== null, M = Cn(
    (B, D, H) => {
      d == null || d(B, c, H);
    }
  );
  Kt(() => {
    const B = w.current;
    if (B !== null) {
      const D = {
        element: B,
        id: p,
        idIsStable: k,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? M : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: v.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return T(D);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    k,
    l,
    u,
    M,
    T,
    v
  ]), O(() => {
    I(p, { disabled: s });
  }, [s, p, I]), rE(p, f);
  const x = () => {
    const B = g(S, p);
    if (B)
      return JSON.stringify(B);
  }, R = Wt(
    (B) => Vs(S, B),
    x,
    x
  );
  let $;
  return R ? $ = JSON.parse(R) : o !== void 0 ? $ = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : $ = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...y,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: b,
      style: {
        ...oE,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...$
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
            touchAction: E === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
ls.displayName = "Panel";
const oE = {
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
function sE({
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
    s = Ut({
      layout: Un({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Ut({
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
function nd({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Ys(s), l = Gs({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, m] = N("inactive"), [y, k] = N(!1), p = A(null), v = Js(p, o), {
    disableCursor: w,
    id: b,
    orientation: g,
    registerSeparator: S,
    updateSeparatorProps: E
  } = Zs(), T = g === "horizontal" ? "vertical" : "horizontal";
  Kt(() => {
    const M = p.current;
    if (M !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: M,
        id: c
      }, R = S(x), $ = OT(
        (D) => {
          m(
            D.next.state !== "inactive" && D.next.hitRegions.some(
              (H) => H.separator === x
            ) ? D.next.state : "inactive"
          );
        }
      ), B = Vs(
        b,
        (D) => {
          const { derivedPanelConstraints: H, layout: J, separatorToPanels: X } = D.next, G = X.get(x);
          if (G) {
            const ee = G[0], se = G.indexOf(ee);
            d(
              sE({
                layout: J,
                panelConstraints: H,
                panelId: ee.id,
                panelIndex: se
              })
            );
          }
        }
      );
      return () => {
        $(), B(), R();
      };
    }
  }, [b, c, S, l]), O(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let I;
  n && !w && (I = "not-allowed");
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
        y ? P = "focus" : P = f;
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
      onBlur: () => k(!1),
      onFocus: () => k(!0),
      ref: v,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: I,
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
nd.displayName = "Separator";
const Qs = 30, ea = 65, jn = 50, aE = 100 - ea, iE = 100 - Qs;
function cE(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ea, Math.max(Qs, t)) : jn;
}
function ta(e) {
  return 100 - e;
}
function Gt(e) {
  return `${e}%`;
}
const na = "reader-document", Wn = "reader-assistant", rd = "retainpdf.reader.ai-split-layout.v1", lE = {
  [na]: ta(jn),
  [Wn]: jn
};
function ra(e) {
  const t = cE(e == null ? void 0 : e[Wn]);
  return {
    [na]: ta(t),
    [Wn]: t
  };
}
function uE() {
  try {
    const e = JSON.parse(localStorage.getItem(rd) || "null");
    return ra(e);
  } catch {
    return lE;
  }
}
function dE(e) {
  try {
    localStorage.setItem(rd, JSON.stringify(ra(e)));
  } catch {
  }
}
function wo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ra(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Wn]}vw`
  );
}
function fE() {
  const e = A(null), [t] = N(uE);
  Re(() => {
    const o = e.current;
    return wo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    wo(e.current, o);
  }, []), r = _((o, s) => {
    wo(e.current, o), s.isUserInteraction && dE(o);
  }, []);
  return /* @__PURE__ */ L(
    td,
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
          ls,
          {
            id: na,
            defaultSize: Gt(ta(jn)),
            minSize: Gt(aE),
            maxSize: Gt(iE)
          }
        ),
        /* @__PURE__ */ h(
          nd,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          ls,
          {
            id: Wn,
            defaultSize: Gt(jn),
            minSize: Gt(Qs),
            maxSize: Gt(ea)
          }
        )
      ]
    }
  );
}
function hE({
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
  return /* @__PURE__ */ L("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ L("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(Y, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function mE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(hE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Pe, { children: [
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
      a ? /* @__PURE__ */ h(Y, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function pE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function gE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function yE() {
  const [e, t] = N(!1), n = Mc(), r = A(null), o = Qn(), s = j(() => [...kp, ...bb(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || pE(i.target)) return;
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
        children: /* @__PURE__ */ h(Uc, { ...Se, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: gE(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const bE = ["source", "sideBySide", "translated"], wE = { source: "", translated: "", sideBySide: "" };
function vE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Er(e.sourceUrl), n = Er(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return jf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function kE(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? vE(e) : wE,
    [e]
  ), o = j(
    () => bE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = Er(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Uf(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Wf(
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
        qf(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const SE = {
  source: Nc,
  sideBySide: _c,
  translated: Lc
}, TE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function EE(e) {
  const t = Ge(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = kE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = Bd[i], l = Er(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : Fd(i, r), m = SE[i];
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
          /* @__PURE__ */ h(m, { ...Se, "aria-hidden": !0 }),
          /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
              TE[i],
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
const xE = "retainpdf:reader:bookmarks:v1:", ME = 200;
function oa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function od(e) {
  const t = `${e || ""}`.trim();
  return t ? `${xE}${t}` : "";
}
function RE(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function $n(e, t = oa()) {
  const n = od(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = RE(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const us = /* @__PURE__ */ new Set();
function PE(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return us.add(n), () => {
    us.delete(n);
  };
}
function ds(e, t, n) {
  const r = od(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, ME);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...us]) s(e);
  return o;
}
function IE(e, t, n = "", { storage: r = oa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = $n(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? ds(e, s.filter((i) => i.page !== a), r) : ds(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function AE(e, t, n = oa()) {
  return ds(e, $n(e, n).filter((r) => r.page !== t), n);
}
function sd(e, t) {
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
function Jr(e, t) {
  const [n, r] = N(() => $n(e));
  O(() => (r($n(e)), PE(e, () => r($n(e)))), [e]);
  const o = _((a) => {
    r(IE(e, a, sd(t, a)));
  }, [e, t]), s = _((a) => r(AE(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function NE({ filled: e }) {
  return e ? /* @__PURE__ */ h(kf, { ...Se, "aria-hidden": !0 }) : /* @__PURE__ */ h(Sf, { ...Se, "aria-hidden": !0 });
}
function _E({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = Jr(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Lt,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(NE, { filled: l })
    }
  ) });
}
const oc = ["ask"];
function LE(e) {
  const t = (n) => {
    const r = oc.indexOf(n.id);
    return r < 0 ? oc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const qn = jt(null), CE = ["ink", "ask"];
function an({
  place: e,
  active: t = null,
  extensions: n = Yr,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? LE(n) : n, [i, c] = N(null), l = Qn(), u = St(qn), d = e === "compare" || u == null ? void 0 : u.part, f = (w) => !d || !!o || CE.includes(w) === (d === "bar"), m = (w) => {
    var b;
    return (((b = l.find((g) => g.id === w)) == null ? void 0 : b.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, y = () => c(null), k = (() => {
    if (!i) return null;
    for (const { id: w } of a)
      for (const b of m(w)) {
        if (`${w}:${b.key}:popup` === i && b.popup) return b.popup(y);
        if (`${w}:${b.key}:dropdown` === i && b.dropdown) return b.dropdown(y);
      }
    return null;
  })(), p = A(null);
  O(() => {
    if (!i) return;
    const w = (g) => {
      var S;
      (S = p.current) != null && S.contains(g.target) || y();
    }, b = (g) => {
      g.key === "Escape" && y();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", b), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", b);
    };
  }, [i]);
  const v = a.map((w) => {
    const b = m(w.id), g = e === "side" && !o && d !== "bar" ? Ws([w]) : [];
    return !b.length && !g.length ? null : /* @__PURE__ */ L(Cr, { children: [
      b.map((S) => {
        var I;
        const E = `${w.id}:${S.key}`, T = S.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Lt,
            {
              name: d === "more" ? S.label : void 0,
              note: (I = s == null ? void 0 : s[S.key]) == null ? void 0 : I.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (s == null ? void 0 : s[S.key]) ?? (S.title || S.label),
              disabled: !!(s != null && s[S.key]),
              "aria-pressed": !!S.pressed || i === `${E}:popup`,
              "aria-expanded": S.popup ? i === `${E}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var P, M;
                if (S.popup) {
                  c((x) => x === `${E}:popup` ? null : `${E}:popup`);
                  return;
                }
                (P = S.onClick) == null || P.call(S), y(), (M = u == null ? void 0 : u.close) == null || M.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Io, { ...xr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...Se, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            Y,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${E}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((P) => P === `${E}:dropdown` ? null : `${E}:dropdown`),
              children: /* @__PURE__ */ h(Io, { ...xr, "aria-hidden": !0 })
            }
          ) : null
        ] }, E);
      }),
      g.length ? /* @__PURE__ */ h(xT, { active: t, tabs: g, named: d === "more" }) : null
    ] }, w.id);
  }).filter(Boolean);
  return v.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    v,
    k ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: k }) : null
  ] }) : null;
}
function $E(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function sc({ close: e, ...t }) {
  var a, i;
  const n = Ge(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Lt,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : $E(t.spread),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Tf, { ...Se, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Lt,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Ef, { ...Se, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Lt,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(xf, { ...Se, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function OE({ mode: e = "compare", ...t }) {
  var d;
  const n = Ge(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Gn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Yh(r), i = s ? !s.shut && s.zoom > 0.86 : r > sl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < Pr - 1e-3, l = en(e, nn()), u = s ? "恢复整本刚好放下" : l >= Pr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Y,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Fn(r, -1)),
        children: /* @__PURE__ */ h(Fc, { ...Se, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      Y,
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
      Y,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Fn(r, 1)),
        children: /* @__PURE__ */ h(zc, { ...Se, "aria-hidden": !0 })
      }
    )
  ] });
}
function DE({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  O(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(yl(l, n));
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
          Jn,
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
    Y,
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
const BE = 14;
function FE(e, t, n) {
  return t + 2 * (Math.max(e, n) + BE);
}
function zE(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function HE(e, t) {
  const [n, r] = N(0), o = A([]);
  Re(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = FE(c("start"), c("center"), c("end")), r(zE(n, o.current, i.clientWidth));
  }, a = A(s);
  return a.current = s, Re(() => {
    a.current();
  }), Re(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function UE(e) {
  var m;
  const t = Ge(), n = pn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = A(null), u = A(null), d = HE(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(OE, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        _E,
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
        c ? /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ys, { ...Se, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(DE, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Bc, { ...Se, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(sc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(qn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(ub, { children: (y) => /* @__PURE__ */ L(Pe, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(sc, { spread: e.spread, book: e.book, close: y }),
        /* @__PURE__ */ h(qn.Provider, { value: { part: "more", close: y }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Lt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var k, p;
          y(), (p = (k = u.current) == null ? void 0 : k.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(Uc, { ...Se, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(yE, {}) })
    ] })
  ] });
}
function ac(e) {
  var t, n;
  return ul(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function jE(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: ac(qe(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: ac(qe(e))
    });
  }, [e]), O(() => {
    t.scope === e && Ot(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = _((o) => {
    n((s) => ({
      scope: s.scope,
      panel: typeof o == "function" ? o(s.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const fs = "download-toast";
function WE({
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
function qE(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Po.dismiss(fs);
    return;
  }
  Po.custom(
    () => /* @__PURE__ */ h(WE, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: fs, duration: 1 / 0 }
  );
}
function KE() {
  const e = _((t) => {
    t && (t.setState = qE, t.hide = () => Po.dismiss(fs));
  }, []);
  return /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h(Zd, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const ic = { itemId: null, origin: null };
function VE() {
  let e = ic;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? ic : { itemId: n, origin: r };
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
const cc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, XE = [];
function YE({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(Y, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Dc, { ...Se, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function JE({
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
  var I;
  const m = ((I = Ge()) == null ? void 0 : I.regions) ?? XE, y = j(() => Xp(m, a), [m, a]), [k, p] = N(-1);
  O(() => p(-1), [a]);
  const v = A(null), w = A(null), b = A(n);
  b.current = n, O(() => {
    if (c) return;
    const P = (x) => {
      var $, B;
      const R = x.target;
      !R || ($ = w.current) != null && $.contains(R) || (B = R.closest) != null && B.call(R, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, M = (x) => {
      x.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const g = A(null);
  O(() => {
    var P;
    e === "search" && ((P = v.current) == null || P.focus());
  }, [e, i]), O(() => {
    var P, M, x;
    e === "search" && k >= 0 && ((x = (M = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : M.scrollIntoView) == null || x.call(M, { block: "nearest" }));
  }, [e, k]);
  const S = (P) => {
    const M = y[P];
    M && (p(P), r(M.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${cc[T]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((P) => /* @__PURE__ */ L(Y, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        cc[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(Y, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ht, { ...Se, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ L(Pe, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Jn,
          {
            ref: v,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              Hr(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(Yp(k, y.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${k >= 0 ? `第 ${k + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${k < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: y.map((P, M) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Y, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": M === k ? "true" : void 0, onClick: () => S(M), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
const GE = { part: "bar" }, ZE = ["ask"];
function QE({ active: e, margins: t = !1 }) {
  const n = Ge(), r = A(null), o = Qn().some(({ contribution: l }) => {
    var u;
    return (u = l.margin) == null ? void 0 : u.length;
  }), s = Iu(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = N(!1), c = j(() => ({ part: "more", close: () => i(!1) }), []);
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
  }, [a]), /* @__PURE__ */ L("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": s ? "true" : void 0, "data-open": a ? "true" : void 0, children: [
    s ? null : /* @__PURE__ */ h(qn.Provider, { value: GE, children: /* @__PURE__ */ h(an, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      Y,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((l) => !l),
        children: s ? /* @__PURE__ */ h(ys, { ...Se, "aria-hidden": !0 }) : /* @__PURE__ */ h(Cc, { ...Se, "aria-hidden": !0 })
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
          /* @__PURE__ */ L(qn.Provider, { value: c, children: [
            s ? /* @__PURE__ */ h(an, { place: "side", only: ZE }) : null,
            /* @__PURE__ */ h(an, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(EE, {})
        ]
      }
    )
  ] });
}
function ex(e) {
  const [t, n] = N([]);
  return O(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Je().loadIssues;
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
  const r = ex(e), [o, s] = N(-1);
  O(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || ox(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, y = tx(u, d, f, l.shiftKey);
      y < 0 || (l.preventDefault(), m(y));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function ax(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ix(e) {
  var r, o;
  if (e.shiftKey || ax(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${rl}`)) && !Ft(t)) return null;
  const n = Number((o = (r = qr(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function cx({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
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
  }, [e, t]), Re(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ L(
      Y,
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
    r.map((c) => /* @__PURE__ */ h(Cr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function lx({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
      Y,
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
const ad = "retainpdf:reader:doc-theme:v1", lc = "data-reader-doc";
function id() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ux(e = id()) {
  try {
    return (e == null ? void 0 : e.getItem(ad)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function dx(e, t = id()) {
  try {
    t == null || t.setItem(ad, e);
  } catch {
  }
}
function uc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(lc, "dark") : t.removeAttribute(lc));
}
function fx() {
  const [e, t] = N(() => ux());
  O(() => {
    uc(e);
  }, [e]), O(() => () => uc("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return dx(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function hx({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = Jr(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      Y,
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
    /* @__PURE__ */ h(Y, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function mx({ nav: e }) {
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
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Y, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function px(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function gx(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function yx({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = px(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        Y,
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
                gx(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function bx({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, y = Ge(), k = pn(), p = (k == null ? void 0 : k.currentPage) ?? 1, v = n.issues.length;
  return /* @__PURE__ */ h(Pe, { children: s ? /* @__PURE__ */ h(
    JE,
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
        hx,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: p,
          numPages: (k == null ? void 0 : k.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        yx,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: v ? /* @__PURE__ */ h(mx, { nav: n }) : void 0,
      issueCount: v
    }
  ) : null });
}
function wx({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Pe, { children: n ? /* @__PURE__ */ h(
    yS,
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
function vx(e) {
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
const kx = 720;
function Sx(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= kx;
}
function Tx(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Ex(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = vx({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = ap({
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
  const d = A(null);
  return O(() => {
    d.current !== e.viewStateKey && lp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function xx(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = ip(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && up({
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
const cd = 36, dc = 0.2;
function Mx(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * dc, bottom: c - (c - i) * dc, width: l })), o = Math.min(n, t + cd);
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
const Rx = ".reader-layout-line, .textLayer span:not(.markedContent)";
function Px(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(Rx)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + cd ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const ld = 240, Ix = 9, Ax = 96, Nx = 84, ud = ".reader-margin, .reader-split, .reader-text-hover-layer";
function hs(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function fc(e, t) {
  hs(t);
  for (const n of e.children) {
    if (n.matches(ud)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function _x({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = A(null), l = A(null), u = A(null), [d, f] = N(null), [m, y] = N(0), [k, p] = N({ left: 0, width: 0 }), v = o ? 0 : m;
  Re(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, S = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !S) return;
    const E = t ? t.y * n : e * n + Ix;
    f(Mx(Px(g, E), E, n));
    const T = g.getBoundingClientRect(), I = S.getBoundingClientRect();
    p({ left: I.left - T.left, width: I.width });
  }, [e, t == null ? void 0 : t.y, n]), Re(() => {
    const g = l.current;
    if (!g || d === null) return;
    const S = () => y(g.offsetHeight), E = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(E);
    const T = new ResizeObserver(S);
    return T.observe(g), () => {
      cancelAnimationFrame(E), T.disconnect();
    };
  }, [d]), Re(() => {
    var I;
    const g = (I = c.current) == null ? void 0 : I.parentElement, S = u.current;
    if (!g || !S || d === null) return;
    if (fc(g, S), typeof MutationObserver > "u") return () => hs(S);
    let E = 0;
    const T = new MutationObserver((P) => {
      E || P.every(({ target: M }) => {
        var x;
        return M === g || ((x = M instanceof Element ? M : M.parentElement) == null ? void 0 : x.closest(ud));
      }) || (E = requestAnimationFrame(() => {
        E = 0, fc(g, S);
      }));
    });
    return T.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(E), T.disconnect(), hs(S);
    };
  }, [d]);
  const w = A(i);
  w.current = i, Re(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${v}px)`, w.current({ at: d, height: v }));
  }, [d, v]), Re(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), w.current(null);
    };
  }, []);
  const b = d !== null && m > 0 && !o;
  return O(() => {
    if (!b) return;
    const g = setTimeout(() => {
      var x, R;
      const S = (x = c.current) == null ? void 0 : x.closest(".reader-react-scroll-shell"), E = (R = l.current) == null ? void 0 : R.getBoundingClientRect();
      if (!S || !E) return;
      const T = S.getBoundingClientRect(), I = E.bottom - (T.bottom - Nx), P = E.top - T.top - Ax, M = P < 0 ? P : Math.min(I, P);
      (M > 0 || P < 0) && S.scrollBy({ top: M, behavior: "smooth" });
    }, ld);
    return () => clearTimeout(g);
  }, [b]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: k.left, width: k.width, height: v }, children: /* @__PURE__ */ L(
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
              /* @__PURE__ */ h(Y, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": v ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const Zt = 22, hc = 3, Lx = 14, Cx = 8, mc = { start: -12, lane: 4, end: 21 }, $x = Sr(0);
function Ox(e, t) {
  const [n, r] = N($x);
  return Re(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, s = () => r((l) => {
      const u = ql(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    s();
    const a = o == null ? void 0 : o.closest(`.${mt}`);
    if (!a || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => _f(s));
    return i.observe(a), () => i.disconnect();
  }, [e, t]), n;
}
function Dx(e) {
  const t = A(null), [n, r] = N(0);
  return Re(() => {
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
function Bx(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = A(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Re(() => {
    o.current();
  }), O(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function Fx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function zx(e) {
  const t = A(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, ld + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const Hx = 18;
function Ux(e, t, n, r) {
  const o = A({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var m, y;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((y = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : y.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: k, foot: p }) => u >= k * o.current.height - 2 && u <= Math.max(k * o.current.height + Hx, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((k) => k.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function jx({ entries: e, height: t, width: n }) {
  const r = A(null), { room: o, side: s, width: a } = Ox(r, n), i = e.find((v) => v.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = Dx(c), d = Bx(r, o === "wide"), f = o === "split", m = zx(f ? i : null), [y, k] = N(null);
  Ux(r, f, e, t);
  const p = j(() => {
    const v = e.map(({ key: b, y: g }) => ({
      key: b,
      at: Math.max(0, Math.round(g * t) - hc),
      height: b === c ? Math.max(Zt, u) + Lx : o === "wide" ? Math.max(Zt, d.get(b) ?? Zt) + Cx : Zt
    })), w = f && y ? v.findIndex(({ key: b }) => b === (m == null ? void 0 : m.key)) : -1;
    return y && w >= 0 ? zb(v, { at: y.at, gap: y.height, open: w }) : c ? ti(v, c) : Hb(ti(v), v, t);
  }, [e, t, c, u, f, y, m == null ? void 0 : m.key, o, d]);
  return /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: r,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": o,
        "data-side": s,
        "data-open": c ? "true" : void 0,
        style: o === "wide" ? { width: a } : void 0,
        children: [
          o === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: v, y: w }, b) => /* @__PURE__ */ h("path", { "data-open": v === c ? "true" : void 0, d: Ub(w * t + Zt / 2 - hc, (p.get(v) ?? 0) + Zt / 2, { ...mc, end: mc.end - (b > 8 ? 7 : 0) }) }, v)) }) : null,
          e.map((v, w) => {
            const { key: b, kind: g, title: S, meta: E, label: T, away: I, toggle: P } = v, M = v.open && (Uo(o) || !I);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": b, "data-kind": g, "data-open": M ? "true" : void 0, style: { top: p.get(b) }, children: [
              /* @__PURE__ */ L(
                Y,
                {
                  className: "reader-margin-head",
                  "aria-expanded": M,
                  "aria-label": T,
                  title: o === "wide" ? void 0 : T,
                  onPointerDown: (x) => x.stopPropagation(),
                  onClick: () => !Uo(o) && I ? I() : P(!M),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: w + 1 }),
                    o === "wide" && !M ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      S,
                      E ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: E }) : null
                    ] }) : null
                  ]
                }
              ),
              M && !f ? /* @__PURE__ */ h(
                "div",
                {
                  ref: o === "wide" ? l : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (x) => x.stopPropagation(),
                  onKeyDown: (x) => {
                    x.key === "Escape" && (x.stopPropagation(), P(!1));
                  },
                  children: v.body(o !== "wide")
                }
              ) : null
            ] }, b);
          })
        ]
      }
    ),
    f && m ? /* @__PURE__ */ h(
      _x,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !i,
        onClose: () => m.toggle(!1),
        onGap: k,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function Wx(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: s, height: a }) => {
      const i = Fx(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(jx, { entries: i, width: s, height: a }) : null;
    }
  }] : [];
}
function qx({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    Y,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function Kx(e, t) {
  const { bookmarks: n, remove: r } = Jr(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(qx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function Vx() {
  const [e] = N(db), t = kb(e), n = gb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Xx(e, t, n) {
  const r = A(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Yx(e, t, {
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
  panelHost: y = null,
  goToPage: k
}) {
  const { session: p, panes: v } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const b = _(() => w.current, []), g = j(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    title: p.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: v.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: k ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: y,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: b,
    translatedPane: m
  }), [
    p.documentId,
    p.jobId,
    p.title,
    n,
    p.regions,
    p.readerMetadata,
    r,
    v.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    k,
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
    y,
    m
  ]), { contributionStore: S, contributions: E, reserveRight: T } = t, I = c !== "compare", P = Kx(e.viewStateKey, I), M = j(
    () => [...fb(E), ...Wx(E, I), ...P ? [P] : []],
    [E, I, P]
  ), x = j(() => yb(E), [E]), R = j(() => pb(E), [E]), $ = j(() => hb(E), [E]), B = mb(E);
  return { readerApi: g, contributionStore: S, contributions: E, pageLayers: M, compareVersion: x, textMarks: R, menuSections: $, pointerTakenId: B, reserveRight: T };
}
function Jx() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Gx = "这本书正在处理（翻译或排版），处理完才能改。", Zx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Qx({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Jx(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Zp(a), l = !t || Dn(t), u = og(n), [d, f] = N(""), [m, y] = N(null), [k, p] = N(() => /* @__PURE__ */ new Map()), [v, w] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, g] = N(() => /* @__PURE__ */ new Map()), [S, E] = N({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    y(null), T.drafts.clear(), T.generation.current = null, g(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let D = !1;
    return s.resolveOwnerJobId(a).then((H) => {
      D || f(`${H || a}`.trim() || a);
    }).catch(() => {
      D || f(a);
    }), () => {
      D = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let D = !1;
    return s.fetchRevisions(d).then((H) => {
      D || p(sg(H, u));
    }).catch(() => {
    }), () => {
      D = !0;
    };
  }, [s, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  O(() => {
    if (S.phase === "running") {
      if (!l) {
        I || E({ phase: "running", seenActive: !0 });
        return;
      }
      I && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const P = j(() => {
    const D = new Map(k);
    if (v.renderedAt === u)
      for (const [H, J] of v.edits) D.set(H, J);
    return D;
  }, [k, v, u]), M = _((D) => {
    const H = `${D || ""}`.trim();
    H && y({ itemId: H, page: Qp(H) });
  }, []), x = _(() => y(null), []), R = _((D, H) => {
    w((J) => {
      const X = new Map(J.renderedAt === u ? J.edits : []);
      return X.set(D, H), { renderedAt: u, edits: X };
    }), g((J) => new Map(J).set(D, (J.get(D) || 0) + 1));
  }, [u]), $ = _(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await s.rerender(a), E({ phase: "running", seenActive: !1 }), await o();
      } catch (D) {
        E({ phase: "failed", message: (D == null ? void 0 : D.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), B = c ? Zx : !l || S.phase === "running" || S.phase === "submitting" ? Gx : "";
  return j(() => ({
    available: i,
    blockedReason: B,
    port: s,
    ownerJobId: d,
    target: m,
    select: M,
    close: x,
    memory: T,
    pendingEdits: P,
    savedCounts: b,
    markSaved: R,
    rerender: S,
    startRerender: $
  }), [i, B, s, d, m, M, x, T, P, b, R, S, $]);
}
function eM(e, t) {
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
function tM(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = Qx({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, m) => {
    Sl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), a(f));
  }, [c, a, t, i, l]);
  eM(s.available ? u : null, n);
  const d = j(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, y] of s.savedCounts) f.set(m, (f.get(m) || 0) + y);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function nM({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function rM({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = A(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = nM(n, t), [c, l] = N(!1), [u, d] = N(""), f = A(0);
  O(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const m = _((y) => {
    const k = Ir();
    if (!k || !s || y === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const w = a !== s.versionId, b = y ? s.versionId : w ? a : Jd(e), g = await k.resolveJob(e, b);
      if (!g) throw new Error(y ? "学习版还没生成好。" : "没有能读的译文。");
      return await k.select(e, b), y && w && Gd(e, a), g;
    })().then((w) => {
      var g, S;
      if (p !== f.current) return;
      l(!1);
      const b = (g = globalThis.location) == null ? void 0 : g.href;
      b && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", ou(b, w, o.current)));
    }).catch((w) => {
      p === f.current && (l(!1), d((w == null ? void 0 : w.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return j(() => s ? { on: i, busy: c, error: u, choose: m } : null, [s, i, c, u, m]);
}
const oM = "reader-finder-input";
function sM(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function aM(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!sM(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(oM) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const dd = "retainpdf.reader.sidebar.v1", iM = ["search", "bookmarks", "visited", "issues"], cM = 900;
function lM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(dd)) || "{}");
    return { tab: iM.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function uM(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(dd, JSON.stringify(e));
  } catch {
  }
}
function dM() {
  const e = `(min-width: ${cM}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function fM(e, t) {
  const [n] = N(lM), [r, o] = N(null), [s, a] = N(n.tab), c = dM(), l = _((E) => {
    o(E), E && a(E);
  }, []);
  O(() => {
    uM({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((E) => E ? null : s), [s]), d = _((E) => {
    o((T) => T === E ? null : E), a(E);
  }, []), [f, m] = N(""), [y, k] = N("");
  O(() => {
    const E = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => k(E), E ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, v] = N(0), w = _(() => {
    l("search"), v((E) => E + 1);
  }, [l]);
  aM(w);
  const b = _(() => {
    c || o(null);
  }, [c]), g = _((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), b();
  }, [e.jumpToAnchor, b, t]), S = _((E) => {
    t == null || t("书签"), e.goToPage(E), b();
  }, [e.goToPage, b, t]);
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
    jumpFromFinder: g,
    jumpToPageFromFinder: S
  };
}
const hM = 1500, mM = 30, pM = 450, pc = { back: [], forward: [], visited: [] };
function fd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, mM);
}
function gM(e, t, n) {
  const r = fd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function yM(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function bM(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function wM({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(pc), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  O(() => {
    o(pc), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => rn(s.current.shellEl, s.current.pane), []), u = _((k) => Dt(s.current.shellEl, k, "auto", s.current.pane), []), d = _((k) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const v = Date.now(), w = v - a.current < hM;
    a.current = v, o((b) => gM(b, { ...p, at: v, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const b = l();
      b && !i.current && o((g) => ({ ...g, visited: fd(g.visited, { ...b, at: Date.now(), source: k }) }));
    }, pM);
  }, [l]), f = _((k, p) => (...v) => {
    d(k), p(...v);
  }, [d]), m = _((k) => {
    const p = l();
    if (!p) return !1;
    const v = yM(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, k);
    return !v || !u(v.to) ? !1 : (a.current = 0, o(v.history), !0);
  }, [l, u]);
  O(() => {
    const k = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || bM(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", k), () => window.removeEventListener("keydown", k);
  }, [m]);
  const y = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: y };
}
const vM = 250, kM = 6, SM = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function TM(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, O(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: v } = a;
      a = null;
      let w = 0;
      const b = () => {
        if (!r.current.restore(p) && w < 6) {
          w += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), v();
        });
      };
      b(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var w, b;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const v = (b = (w = p.target) == null ? void 0 : w.closest) == null ? void 0 : b.call(w, SM);
      v && (v.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: v }, l(), o = window.setTimeout(() => {
        var E, T;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const S = r.current.pause();
        a = { from: g, release: S }, n(g.page), (T = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, vM));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > kM && (l(), s = null);
    }, m = () => {
      a ? u() : (l(), s = null);
    }, y = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, k = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", y, !0), window.addEventListener("keydown", k, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", k, !0);
    };
  }, []), { peekingFrom: t };
}
function EM({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function xM(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : il(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function MM(e, t) {
  return t === null || e !== t;
}
function RM(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = qe(e.viewStateKey), a = xM({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      MM(e.mode, o.current) && (o.current = null, Ot(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const PM = [];
function IM(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((p, v) => {
    r((w) => ({ ...w, [v]: { url: o.current[v], nodes: p } }));
  }, []), a = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : PM;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = _((p, v) => {
    i.current[v] = { url: o.current[v], pdf: p }, l((w) => w + 1);
  }, []), [d, f] = N(null), m = _((p) => f(p), []), y = _(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const k = j(() => {
    const p = (v, w) => {
      const b = i.current[v];
      return b && b.url === w ? b.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: y, zoomDocuments: k };
}
const hd = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], sa = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], QR = (e) => {
  var t;
  return ((t = hd.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, eP = (e) => {
  var t;
  return ((t = sa.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, AM = Ts.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Pe, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), gc = hd.map(({ key: e, label: t }) => ({ value: e, label: t })), yc = sa.map(({ key: e, label: t }) => ({ value: e, label: t }));
function NM({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = N(!1), i = A(null);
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
  }, [s]), /* @__PURE__ */ L("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Mf, { ...Se, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Zr, { label: "纸", value: e, options: AM, columns: Ts.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Zr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: gc, columns: gc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Zr, { label: "灯", value: r ? n.lamp : "", options: yc, columns: yc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function md() {
  const e = Qn();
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
const _M = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function LM({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = md();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(pu, { ink: f, titles: _M }),
    t || !m ? null : /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h($c, { ...Se, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Oc, { ...Se, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Rf, { ...Se, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Pf, { ...Se, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(NM, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(If, { ...Se, "aria-hidden": !0 }) })
  ] }) : null;
}
const CM = 120, bc = 12, $M = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function yr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function OM(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > bc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > bc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (yr(t, o, e.top) || yr(t, o, e.bottom) || yr(t, e.left, s) || yr(t, e.right, s)) return !0;
  }
  return !1;
}
function DM(e, t, n) {
  const r = () => e.querySelectorAll($M);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, OM(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, CM));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const BM = 5, vo = [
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
], wc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function FM({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = a ? "pad" : Xr(t);
  O(() => {
    const g = () => {
      var E, T;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(I.dataset.desk ?? "");
        if (I.hidden = !P, !P) continue;
        const M = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        I.style.transform !== M && Object.assign(I.style, { transform: M, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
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
      var M;
      const E = l.current;
      if (!E) return;
      const [T, I, P] = Yo("var(--bg)", E);
      (M = e.current) == null || M.desk.dress(Object.fromEntries(Vr.map((x) => [x, Yo(`var(--${x})`, E)])), T + I + P < 300);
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
    i(!1), t && hu(t, g === "cup" ? null : g);
  }, m = (g) => {
    const S = l.current.getBoundingClientRect();
    return [g.clientX - S.left, g.clientY - S.top];
  }, y = (g) => (S) => {
    var M;
    const E = (M = e.current) == null ? void 0 : M.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, I] = m(S), P = E.footOf(g);
    u.current = { thing: g, x: T, y: I, dx: P[0] - T, dy: P[1] - I, moved: !1 };
  }, k = (g) => {
    var I, P, M;
    const S = u.current, [E, T] = m(g);
    if (!S || !g.buttons) {
      const x = w(g.currentTarget.dataset.desk ?? "", [E, T]);
      g.currentTarget.title = b(x), (I = e.current) == null || I.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(E - S.x, T - S.y) < BM || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (M = e.current) == null || M.desk.drag(S.thing, E + S.dx, T + S.dy));
  }, p = () => {
    var g, S, E;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, v = (g) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? w(g, [S.x, S.y]) : g);
  }, w = (g, [S, E]) => {
    var T, I;
    return ((T = vo.find((P) => P.key === g)) == null ? void 0 : T.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, E)) ?? g : g;
  }, b = (g) => {
    var S;
    return g === "lamp" || g === "shade" ? `${n ? wc[r][1] : wc[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((S = vo.find((E) => E.key === g)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: vo.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: S, label: E }) => {
    var I;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      Y,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (I = sa.find((P) => P.key === r)) == null ? void 0 : I.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": T ? n : g === "cup" ? void 0 : d === g,
        title: b(g),
        onPointerDown: y(S),
        onPointerMove: k,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: v(g)
      },
      g
    );
  }) });
}
function zM({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ge()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = sd(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function HM({ stage: e, bookmarks: t, onFrame: n }) {
  const r = A(null), o = t.map(({ page: a }) => a).join();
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
      Y,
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
const We = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, br = 0.03, UM = 5e-3, ko = { wide: 0.03, high: 0.034 }, pd = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', aa = (e) => !e.source && !e.anchor.selectedText, jM = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function gd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const WM = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function yd(e, t, n = (We.wide - 2 * We.pad) / We.font, r = We.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(WM) ?? []) {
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
function bd(e, t, n) {
  const r = (2 * We.pad + Math.max(We.minLines, t) * We.font * We.line) / n, o = e ?? { x: 1 - We.wide / 2 - 0.02, y: 0.04 };
  return { x: Kn(o.x - We.wide / 2, 0, 1 - We.wide), y: Kn(o.y, 0, 1 - r), w: We.wide, h: r };
}
function wd(e, t, n) {
  const r = ko.high / t;
  return { x: n ? 1 - ko.wide : 0, y: Kn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: ko.wide, h: r };
}
function qM({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!aa(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: wd(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = yd(gd(u.body), o), y = bd(d ? a : u.anchor.point, m.length, n), k = c(u.id), p = k > 0 ? { up: k, box: { ...y, h: Math.max(UM / n, y.h * Math.cos(k * Math.PI / 2)) } } : { box: y, corner: { x: y.x + y.w - br, y: y.y + y.h - br / n, w: br, h: br / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function KM(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function VM({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function XM(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Kn(e.x, 0, 1), y: Kn(e.y, 0, 1) },
    selectedText: ""
  };
}
let wr;
const vr = /* @__PURE__ */ new Map();
function vd(e) {
  const t = vr.get(e);
  if (t !== void 0) return t;
  if (wr ?? (wr = document.createElement("canvas").getContext("2d")), !wr) return [...e].length;
  wr.font = `100px ${pd}`;
  const n = wr.measureText(e).width / 100;
  return vr.size > 5e3 && vr.clear(), vr.set(e, n), n;
}
const vc = 900;
class YM {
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
    for (const [o, s] of this.pages)
      t.includes(o) || (s.slot.remove(), this.pages.delete(o));
    for (const o of t) {
      if (this.pages.has(o)) continue;
      const s = await this.lay(o);
      if (r !== this.serial) return;
      this.pages.set(o, s);
      const a = [...this.pages.values()].find((i) => i.page > o);
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (vc + 40)}px`, s.pieces = GM(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = vc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(_e, `${t}`), s.setAttribute(Le, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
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
    return !!Au(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: ZM(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = JM(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function JM(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function kc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function GM(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function ZM(e, t) {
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
const QM = 420, So = 3, To = 9, kd = 5, eR = 16, tR = 28, nR = 34, Sc = (e) => e.pointerType === "mouse" ? kd : eR;
class rR {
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
    const s = (n == null ? void 0 : n.tool) ?? null, a = t.pointerId, i = !!(s || o != null && o.sheet);
    if (i && this.stage.flying) {
      this.doing = { kind: "idle", id: a };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Sc(t))) {
      Qt(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Qt(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Qt(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || VM(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (Qt(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Eo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: Jo[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Qt(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), QM)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > So && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? So : To)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Sc(t), tR) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? So : To;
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
        s.points = bu(s.points, Tc(r.x), Tc(r.y)), this.changed();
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
      !r && o <= To && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Qt();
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
    if (n.pointEdge([t.clientX, t.clientY], kd)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Eo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = kc(s.start, n.from.start) ? s.start : n.from.start, i = kc(n.from.end, s.end) ? s.end : n.from.end;
    Eo(a, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), y = f.slot.getBoundingClientRect(), k = document.createRange();
      k.setStart(l.node, l.offset), k.collapse(!0);
      const p = k.getBoundingClientRect().left || m.right, v = this.stage.pointOf(f.page, (p - y.left) / f.width, ((l === s ? m.top : m.bottom) - y.top) / f.height);
      if (v && Math.hypot(v[0] - t, v[1] - n) < nR) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = yu(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const Tc = (e) => Math.min(1, Math.max(0, e));
function Eo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Qt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const oR = 206, cn = 10, Sd = 60;
function sR({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, a, l]);
  const u = a ? s.notes.find((m) => m.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Pt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(iR, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(aR, { ...f, sheet: aa(u), children: /* @__PURE__ */ h(Ho, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Td(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? bd(t.point, n, o) : wd(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Lr = (e, t, n) => Math.max(t, Math.min(e, n));
function aR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return Re(() => {
    const a = () => {
      const l = s.current, u = Td(e.current, t, We.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Lr(m, cn, d.clientWidth - l.offsetWidth - cn)}px`, l.style.top = `${Lr(u.y, cn, d.clientHeight - l.offsetHeight - Sd)}px`;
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
function iR({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), m = A(!1), y = A(r);
  y.current = r;
  const k = A({ text: u, state: i, shown: a });
  k.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: b, state: g } = k.current, S = b.trim();
    try {
      if (!r && S) {
        let { id: E } = await g.create(t, S);
        s.push({ undo: () => g.drop(E), redo: async () => {
          ({ id: E } = await g.create(t, S));
        } });
      } else r && !S ? await g.remove(r.id) : r && S !== r.body && await g.updateBody(r.id, S);
      m.current || g.close();
    } catch {
      f.current = !1;
    }
  }, v = A(p);
  v.current = p;
  const w = A(!1);
  return O(() => {
    a ? w.current = !0 : w.current && v.current();
  }, [a]), O(() => (m.current = !1, () => {
    var b;
    m.current = !0, k.current.text.trim() !== (((b = y.current) == null ? void 0 : b.body) ?? "") && v.current();
  }), []), Re(() => {
    const b = l.current;
    b && (b.style.height = "0", b.style.height = `${b.scrollHeight}px`);
  }, [u]), Re(() => {
    const b = yd(gd((r == null ? void 0 : r.body) ?? ""), vd).length;
    let g = !0;
    const S = () => {
      var $, B, D;
      const I = c.current, P = I == null ? void 0 : I.parentElement, M = Td(e.current, t, b, !0);
      if (!I || !P || (I.style.visibility = M ? "" : "hidden", !M)) return;
      const x = Math.max(M.w, oR);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / We.wide * We.font}px`, I.style.left = `${Lr(M.x + (M.w - x) / 2, cn, P.clientWidth - x - cn)}px`, I.style.top = `${Lr(M.y, cn, P.clientHeight - I.offsetHeight - Sd)}px`, !g) return;
      g = !1, I.style.setProperty("--from", `${M.w / x}`), ($ = l.current) == null || $.focus({ preventScroll: !0 });
      const R = ((B = l.current) == null ? void 0 : B.value.length) ?? 0;
      (D = l.current) == null || D.setSelectionRange(R, R);
    };
    S();
    const E = new ResizeObserver(S);
    c.current && E.observe(c.current);
    const T = n(S);
    return () => {
      E.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: pd },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (b) => b.stopPropagation(),
      onMouseDown: (b) => {
        b.target === b.currentTarget && b.preventDefault();
      },
      onContextMenu: (b) => b.stopPropagation(),
      onWheel: (b) => b.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          Yn,
          {
            ref: l,
            rows: We.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (b) => d(b.target.value),
            onBlur: (b) => {
              var g;
              (g = c.current) != null && g.contains(b.relatedTarget) || p();
            },
            onKeyDown: (b) => {
              b.key !== "Escape" && !(b.key === "Enter" && (b.metaKey || b.ctrlKey)) || (b.preventDefault(), b.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (b) => b.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Dr, { ...gs, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Ed = "retainpdf.reader.notes-up.v1", cR = 260;
function lR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ed)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function uR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ed, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function dR(e) {
  var p, v;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(lR), i = A(/* @__PURE__ */ new Map()), c = _((w, b) => {
    if ((a.get(w) ?? 0) === b) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const g = a.get(w) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : cR, T = () => {
      const I = E ? Math.min(1, (performance.now() - S) / E) : 1, P = g + (b - g) * I * I * (3 - 2 * I);
      P > 0 ? a.set(w, P) : a.delete(w), I < 1 ? i.current.set(w, requestAnimationFrame(T)) : (i.current.delete(w), uR([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  O(() => () => {
    for (const w of i.current.values()) cancelAnimationFrame(w);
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
    const w = (b) => {
      b.key !== "Escape" || zn(b.target) || (b.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((v = e.notes) != null && v.state.open && !e.notes.state.open.editing);
  O(() => {
    var b;
    if (!f) return;
    if (r) {
      (b = t.current.notes) == null || b.state.close();
      return;
    }
    const w = (g) => {
      var S;
      g.key !== "Escape" || g.defaultPrevented || zn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const m = _((w, b = () => !1) => {
    var I;
    const { notes: g, stage: S } = t.current, E = (I = S.current) == null ? void 0 : I.aspectOf(w);
    if (!g || !E) return [];
    const { open: T } = g.state;
    return qM({
      notes: g.state.notes,
      page: w,
      aspect: E,
      right: S.current.onRightHand(w),
      measure: vd,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: g.pointed && b(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), y = j(() => ({
    at: (w) => KM(m(w.page), w.x, w.y),
    leave: () => {
      var b, g, S;
      const w = (b = t.current.notes) == null ? void 0 : b.state;
      return w != null && w.open ? (w.open.editing ? (S = (g = document.activeElement) == null ? void 0 : g.blur) == null || S.call(g) : w.close(), !0) : !1;
    },
    open: (w) => {
      var S;
      const b = (S = t.current.notes) == null ? void 0 : S.state, g = b == null ? void 0 : b.notes.find((E) => E.id === w);
      g && b.setOpen({ id: w, editing: aa(g) && !jM(g.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: b, pane: g, setSheet: S } = t.current;
      S(!1), b == null || b.state.startDraft(XM(w, g, b.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var P, M;
      const w = s.current, { notes: b, history: g } = t.current, S = w && ((P = b == null ? void 0 : b.state.notes.find((x) => x.id === w.id)) == null ? void 0 : P.anchor), E = w && ((M = m(w.page).find((x) => x.id === w.id)) == null ? void 0 : M.box);
      if (s.current = null, !w || !S || !E) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: w.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, I = (x) => {
        var R;
        return (R = t.current.notes) == null ? void 0 : R.state.move(w.id, x);
      };
      I(T), g.push({ undo: () => I(S), redo: () => I(T) });
    }
  }), [m, c, a]), k = _(() => t.current.notes ? { ...y, sheet: t.current.sheet } : null, [y]);
  return { on: m, forHand: k };
}
const Ec = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), xc = 1600;
function xo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function fR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function hR({ book: e }) {
  var q, z;
  const t = ((q = pn()) == null ? void 0 : q.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: y, page: k, pageTo: p, paper: v, title: w, shut: b, onShut: g } = e, { bookmarks: S } = Jr(e.scope), E = A(null), T = A(null), I = A(null), P = A(null), M = md(), x = A({ tools: M, history: s, pane: r });
  x.current = { tools: M, history: s, pane: r };
  const R = A(/* @__PURE__ */ new Set()), $ = _((F) => (R.current.add(F), () => {
    R.current.delete(F);
  }), []), B = A({ serial: 0, over: 0 }), D = A(null), H = A(null), J = A(e.page);
  J.current = e.page;
  const X = A(v);
  X.current = v;
  const G = A(w);
  G.current = w;
  const [ee, se] = N("loading"), te = _((F) => (F !== B.current.serial && (B.current = { serial: F, over: performance.now() + xc }, setTimeout(() => ke.current(), xc + 20)), performance.now() < B.current.over), []), ke = A(() => {
  }), { on: be, forHand: de } = dR({ notes: M.notes, ink: M.ink, pane: r, history: s, sheet: i, setSheet: c, stage: H, refresh: () => ke.current() }), ae = _(() => {
    var W;
    const F = H.current, C = D.current;
    if (!F || !C) return;
    const V = P.current, le = T.current, fe = ((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null, ie = !!(le && (fe != null && fe.rangeCount) && !fe.isCollapsed && le.contains(fe.getRangeAt(0).startContainer)) ? Kr(fe) : [], oe = V != null && V.marking ? "mark" : "pick";
    F.setMarks((ne) => {
      var xe, Be;
      const ue = be(ne, te), he = x.current.tools.paint(ne, x.current.pane).map((Me) => Me.kind === "highlight" && Me.pointed && !te(Me.pointed) ? { ...Me, pointed: void 0 } : Me);
      ((xe = V == null ? void 0 : V.live) == null ? void 0 : xe.page) === ne && he.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const ce = (Be = ie.find((Me) => Me.page === ne)) == null ? void 0 : Be.rects;
      if (!he.length && !ce && !ue.length) return null;
      const ve = !!(V != null && V.touch && !V.marking && ie.length === 1), Ne = JSON.stringify([
        he.map((Me) => Me.kind === "highlight" ? [Me.id, Me.pointed ?? 0, Me.rects.length] : [Me.id, Me.color, Me.points.length]),
        (ce == null ? void 0 : ce.map((Me) => [Me.x, Me.y, Me.w, Me.h].map((Ze) => +Ze.toFixed(5)))) ?? null,
        oe,
        ve,
        ue
      ]);
      return { paints: he, notes: ue, selection: ce ? { rects: ce, tone: oe, ends: ve } : null, key: Ne };
    }, (ne) => du(`var(--${ne})`, C));
  }, [be, te]);
  ke.current = ae, O(() => {
    const F = D.current;
    if (!F || !n || t < 1) return;
    let C = null, V = !1;
    se("loading");
    const le = Ec(F.clientWidth), fe = new ResizeObserver(() => {
      Object.assign(le, Ec(F.clientWidth)), C == null || C.resize();
    }), Q = DM(E.current.parentElement, F, () => C && {
      book: C.outline(),
      things: C.desk.spots().map(({ x: ce, y: ve, w: Ne, h: xe }) => ({ left: ce - Ne / 2, right: ce + Ne / 2, top: ve - xe / 2, bottom: ve + xe / 2 }))
    }), ie = () => C == null ? void 0 : C.setBackground(getComputedStyle(F).backgroundColor), oe = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: ce }, ve] = await Promise.all([import("./book-stage-hIxCn8PO.js"), fR(n, t)]);
      if (V) return;
      C = H.current = new ce({
        canvas: F,
        pdf: n,
        numPages: t,
        aspect: ve,
        room: le,
        onPage: m,
        onZoom: y,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var xe;
          return (xe = E.current) == null ? void 0 : xe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const xe of R.current) xe();
          d(!!(C != null && C.desk.on)), C && f({ lit: C.desk.lit, lamp: C.desk.lamp, window: C.desk.window }), Q.check();
        },
        page: J.current,
        onShut: g,
        paper: X.current,
        title: G.current,
        bookId: e.scope,
        background: getComputedStyle(F).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ne = I.current = new YM(T.current, x.current.pane, n);
      P.current = new rR(C, Ne, () => ({
        notes: de(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        words: x.current.tools.words,
        history: x.current.history,
        pane: x.current.pane
      }), ae), o.current = {
        goToPage: (xe) => C == null ? void 0 : C.goToPage(xe),
        turn: (xe) => C == null ? void 0 : C.turn(xe),
        zoomBy: (xe) => C == null ? void 0 : C.zoomBy(xe),
        zoomReset: () => C == null ? void 0 : C.zoomReset(),
        toggleLamp: () => C == null ? void 0 : C.desk.toggleLamp(),
        setLight: (xe) => C == null ? void 0 : C.desk.setLight(xe),
        toggleShut: () => (C == null ? void 0 : C.phase) === "shut" || (C == null ? void 0 : C.phase) === "closing" ? C.unshut() : C == null ? void 0 : C.shut()
      }, C.reportAgain(), ae(), fe.observe(F), oe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), se("ready");
    })().catch((ce) => {
      V || (console.warn("[reader] 书本没打开：", ce), se("failed"));
    });
    const W = (ce) => {
      ce.preventDefault();
      const { deltaX: ve, deltaY: Ne, deltaMode: xe, ctrlKey: Be, metaKey: Me } = ce;
      C == null || C.wheel({ ...xo(ce, F), deltaX: ve, deltaY: Ne, deltaMode: xe, ctrlKey: Be, metaKey: Me });
    }, ne = (ce) => {
      var Ne;
      if (ce.defaultPrevented || ce.metaKey || ce.ctrlKey || ce.altKey || ce.shiftKey || ce.key !== "ArrowLeft" && ce.key !== "ArrowRight") return;
      const ve = ce.target;
      (Ne = ve == null ? void 0 : ve.closest) != null && Ne.call(ve, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || zn(ve) || (ce.preventDefault(), C == null || C.turn(ce.key === "ArrowRight" ? 1 : -1));
    }, ue = E.current;
    ue == null || ue.addEventListener("wheel", W, { passive: !1 });
    const he = ue ? Fl(ue, () => {
      if (!(C != null && C.zoomed) || C.pointers.size) return null;
      const ce = C.takeHold();
      return { move: (ve, Ne) => C == null ? void 0 : C.carry(ce, ve, Ne), cursor: C.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ne), () => {
      var ce, ve;
      V = !0, fe.disconnect(), oe.disconnect(), Q.stop(), ue == null || ue.removeEventListener("wheel", W), he == null || he(), window.removeEventListener("keydown", ne), o.current = null, g(!1), (ce = P.current) == null || ce.drop(), P.current = null, (ve = I.current) == null || ve.clear(), I.current = null, H.current = null, C == null || C.dispose();
    };
  }, [n, t, o, d, f, m, g, y, ae, de, e.scope]), O(() => {
    var F;
    ee === "ready" && ((F = H.current) == null || F.setPaper(v));
  }, [ee, v]), O(() => {
    var F;
    ee === "ready" && ((F = H.current) == null || F.setTitle(w));
  }, [ee, w]);
  const Ee = (z = M.ink) == null ? void 0 : z.setTool;
  O(() => {
    var F, C, V;
    b && ((F = P.current) == null || F.drop(), Ee == null || Ee(null), c(!1), I.current && ((V = (C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) == null || V.removeAllRanges()));
  }, [b, Ee, c]), O(() => {
    var F;
    ee === "ready" && ((F = I.current) == null || F.show(k === p ? [k] : [k, p]).catch(() => {
    }));
  }, [ee, k, p, n]), O(ae, [ae, M, ee]), O(() => {
    let F = 0;
    const C = () => {
      cancelAnimationFrame(F), F = requestAnimationFrame(ae);
    };
    return document.addEventListener("selectionchange", C), () => {
      cancelAnimationFrame(F), document.removeEventListener("selectionchange", C);
    };
  }, [ae]), O(() => {
    const F = E.current;
    if (F)
      return Bv(F, {
        flatten: (C, V) => {
          var W, ne;
          const le = D.current, fe = le == null ? void 0 : le.getBoundingClientRect(), Q = fe && ((W = H.current) == null ? void 0 : W.spotAt(C - fe.left, V - fe.top)), ie = Q && ((ne = I.current) == null ? void 0 : ne.slotOf(Q.page));
          if (!ie) return null;
          const oe = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: oe.left + Q.x * oe.width, clientY: oe.top + Q.y * oe.height };
        },
        project: (C) => {
          var W, ne, ue;
          const V = [...((W = T.current) == null ? void 0 : W.children) ?? []].find((he) => {
            const ce = he.getBoundingClientRect();
            return C.left < ce.right && C.right > ce.left;
          }), le = V && yn(V), fe = (ne = D.current) == null ? void 0 : ne.getBoundingClientRect();
          if (!le || !fe) return null;
          const Q = [];
          for (const he of [C.left, C.right])
            for (const ce of [C.top, C.bottom]) {
              const ve = (ue = H.current) == null ? void 0 : ue.pointOf(le.page, (he - le.left) / le.width, (ce - le.top) / le.height);
              if (!ve) return null;
              Q.push(ve);
            }
          const ie = Q.map((he) => he[0] + fe.left), oe = Q.map((he) => he[1] + fe.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...oe), bottom: Math.max(...oe) };
        }
      });
  }, []), O(() => {
    const F = D.current, C = (V) => {
      var le;
      (le = P.current) != null && le.dragged && V.stopPropagation();
    };
    return F == null || F.addEventListener("click", C), () => F == null ? void 0 : F.removeEventListener("click", C);
  }, [n]);
  const ge = (F) => (C) => {
    var ue;
    const V = P.current;
    if (!V || C.button > 0) return;
    if (F === "down" && C.currentTarget.setPointerCapture(C.pointerId), C.pointerType === "touch") {
      const { clientX: he, clientY: ce } = xo(C, C.currentTarget);
      (ue = H.current) == null || ue.desk.point(F === "up" ? null : [he, ce]);
    }
    const { pointerId: le, pointerType: fe, buttons: Q, width: ie, height: oe, timeStamp: W, type: ne } = C;
    V[F]({ pointerId: le, pointerType: fe, buttons: Q, width: ie, height: oe, timeStamp: W, type: ne, ...xo(C, C.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: E, className: "reader-book", "data-reader-book": ee, onPointerMoveCapture: (F) => {
    var V, le;
    const C = F.pointerType === "touch" ? null : (V = D.current) == null ? void 0 : V.getBoundingClientRect();
    C && ((le = H.current) == null || le.desk.point([F.clientX - C.left, F.clientY - C.top]));
  }, onPointerLeave: () => {
    var F, C;
    !((F = M.ink) != null && F.tool) && !i && ((C = H.current) == null || C.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: D,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": b ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ge("down"),
        onMouseDown: (F) => {
          var C;
          (C = P.current) != null && C.dragged && F.preventDefault();
        },
        onPointerMove: ge("move"),
        onPointerUp: ge("up"),
        onPointerCancel: ge("up"),
        onPointerLeave: () => {
          var F;
          return (F = P.current) == null ? void 0 : F.leave();
        }
      },
      kr(n)
    ),
    ee === "ready" ? /* @__PURE__ */ h(HM, { stage: H, bookmarks: S, onFrame: $ }, `flags-${kr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ h(FM, { stage: H, ink: M.ink, lit: a, lamp: u, onLamp: l, pad: !!M.notes, sheet: i, onSheet: c, onFrame: $ }, `desk-${kr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ h(zM, { stage: H, onFrame: $ }, `edge-${kr(n)}`) : null,
    ee === "ready" && M.notes ? /* @__PURE__ */ h(sR, { stage: H, notes: M.notes, history: s, pages: [k, p], onFrame: $ }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    ee === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: ee === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Mo = /* @__PURE__ */ new WeakMap();
let mR = 1;
function kr(e) {
  return e ? (Mo.has(e) || Mo.set(e, mR++), Mo.get(e)) : 0;
}
function pR(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  O(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = Je()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Gc(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function gR(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = _(() => s((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], a();
  }, [a]), c = _((m, y, k) => {
    const p = m.current.pop();
    p && (y.current.push(p), o.current = o.current.then(() => p[k]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const m = (y) => {
      !(y.metaKey || y.ctrlKey) || y.altKey || y.key.toLowerCase() !== "z" || y.target instanceof Element && y.target.closest("input, textarea, select, [contenteditable='true']") || zn(y.target) || !(y.shiftKey ? r : n).current.length || (y.preventDefault(), y.stopImmediatePropagation(), y.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const yR = 350, bR = 300, wR = 1200;
function vR({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: s, loadTranslatedPdf: a, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = N(() => {
    var C;
    return ((C = qe(n)) == null ? void 0 : C.book) === !0;
  });
  O(() => {
    var C;
    return d(((C = qe(n)) == null ? void 0 : C.book) === !0);
  }, [n]);
  const f = u && r, m = pR(f, e, t), [y, k] = N(() => {
    var C;
    return ((C = qe(n)) == null ? void 0 : C.bookPaper) ?? Ra;
  });
  O(() => {
    var C;
    return k(((C = qe(n)) == null ? void 0 : C.bookPaper) ?? Ra);
  }, [n]);
  const p = _((C) => {
    Ot(n, { bookPaper: C }), k(C);
  }, [n]), [v, w] = N(i), b = A(v);
  b.current = v;
  const [g, S] = N(i), [E, T] = N(1), [I, P] = N(!1), [M, x] = N(!1), [R, $] = N("desk"), [B, D] = N("day"), [H, J] = N(!1);
  O(() => J(!1), [f, o, n]);
  const [X, G] = N(!1), ee = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleShut();
  }, [l]), se = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleLamp();
  }, [l]), te = _((C) => {
    var V;
    return (V = l.current) == null ? void 0 : V.setLight(C);
  }, [l]), ke = _((C) => {
    x(C.lit), $(C.lamp), D(C.window);
  }, []), be = gR(f, `${n}:${o}`), de = A({ page: i, goToPage: c, syncedAt: -1 / 0 });
  de.current.page = i, de.current.goToPage = c;
  const ae = A(void 0), Ee = _((C) => {
    C ? (w(de.current.page), T(1)) : ae.current && (clearTimeout(ae.current), ae.current = void 0, w((V) => (queueMicrotask(() => de.current.goToPage(V)), V))), Ot(n, { book: C }), d(C);
  }, [n]), ge = _(() => Ee(!u), [Ee, u]), ye = _((C, V) => {
    w(C), S(V);
    const le = Mn(C, "cover") === Mn(b.current, "cover");
    b.current = C, !le && (clearTimeout(ae.current), ae.current = setTimeout(() => {
      ae.current = void 0, Mn(C, "cover") !== Mn(de.current.page, "cover") && (de.current.syncedAt = performance.now(), de.current.goToPage(C));
    }, yR));
  }, []);
  O(() => () => clearTimeout(ae.current), []), O(() => {
    if (!f) return;
    l.current || w(i);
    const C = setTimeout(() => {
      var V;
      ae.current || performance.now() - de.current.syncedAt < wR || (V = l.current) == null || V.goToPage(i);
    }, bR);
    return () => clearTimeout(C);
  }, [i, f, l]);
  const q = s[o], [z, F] = N(null);
  return O(() => {
    if (F(null), !f || q || o !== "translated") return;
    let C = !1;
    return a().then((V) => {
      C || F(V);
    }), () => {
      C = !0;
    };
  }, [f, q, o, a]), j(
    () => ({ on: f, title: m, pane: o, pdf: q ?? z, page: v, pageTo: Math.max(v, g), zoom: E, desk: I, lit: M, sheet: H, setSheet: J, shut: X, onShut: G, toggleShut: ee, scope: n, paper: y, setPaper: p, history: be, handle: l, setOn: Ee, toggle: ge, toggleLamp: se, onPage: ye, onZoom: T, onDesk: P, lamp: R, window: B, setLight: te, onLight: ke }),
    [f, m, o, q, z, v, g, E, I, M, H, X, ee, n, y, p, be, l, Ee, ge, se, ye, R, B, te, ke]
  );
}
const kR = ["ask"], SR = ["ink"], TR = { crop: "截图：书本里还不能用" };
function ER() {
  const e = wp(), { boot: t, panes: n, session: r } = e, o = wM({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = TM(o), i = A(null), c = _((Te, ze, Et = "跳转") => {
    var la;
    s(Et), (la = i.current) == null || la.goToPage(Te), e.goToPage(Te, ze);
  }, [s, e.goToPage]), l = _((Te, ze, Et = "跳转") => {
    s(Et), e.jumpToAnchor({ block_id: Te }, ze);
  }, [s, e.jumpToAnchor]), u = _((Te) => c(Te, void 0, "目录"), [c]), d = _((Te) => l(Te, void 0, "目录"), [l]), f = _((Te) => c(Te, void 0, "页码"), [c]), m = jE(e.viewStateKey), y = m.panel, k = m.setPanel, p = y !== null, v = Vx(), { reserveRight: w } = v, b = p || w > 0, g = y ? ET(y) : 0, S = p ? g : w, E = fM(e, s), { finder: T, findTerm: I } = E, P = !!T && E.pinned, [M, x] = N(!1), R = M && E.pinned, $ = _(() => {
    k(null);
  }, []);
  Xx(w, y, $);
  const { liveTranslationVisible: B, setLiveTranslationVisible: D, paneComposition: H, liveToggles: J, sourceViewOnly: X, visiblePdfMode: G } = Ex(
    e,
    p,
    Sx(e.shell.shellWidth, b || P || R)
  );
  RM(e, X);
  const ee = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: se, toggleDocDark: te } = fx(), { latestLivePage: ke, jumpToLatestLivePage: be, offerCompletion: de, setCompletionDismissedKey: ae, sourcePaneAction: Ee } = xx(e, {
    liveTranslationVisible: B,
    setLiveTranslationVisible: D,
    liveToggles: J,
    sourceViewOnly: X,
    visiblePdfMode: G
  }), ge = _((Te) => {
    const ze = Tx(Te, e.liveTranslationAvailable);
    ze !== null && D(ze), e.setModeKeepingPage(Te);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ye = _((Te) => {
    k(Te);
  }, []), [q] = N(VE), z = _((Te) => e.jumpToAnchor({ block_id: Te }), [e.jumpToAnchor]), F = _((Te) => l(Te, void 0, "待改"), [l]), C = sx(e.sourceOnly ? "" : r.jobId, e.currentPage, F), [V, le] = N(null), fe = l, { bookmarks: Q, onPdfOutline: ie, onPdfDocument: oe, zoomItem: W, setZoomItem: ne, zoomBlock: ue, closeZoom: he, zoomDocuments: ce } = IM(e), { blockEdit: ve, editBlock: Ne, revisedBlocks: xe } = tM(e, G, q), [Be, Me] = N(null), Ze = _(() => Me(null), []), ot = _v({ documentId: r.documentId, jobId: r.jobId }), [st, pt] = N(!1), Fe = st ? null : r.translatedLayout, Ve = e.sessionFiles.translatedUrl, Xe = A(null), Qe = _(() => {
    var Te;
    if (!Ve) return Promise.resolve(null);
    if (((Te = Xe.current) == null ? void 0 : Te.url) !== Ve) {
      const ze = Jc(Ve).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Xe.current = null, null));
      Xe.current = { url: Ve, promise: ze };
    }
    return Xe.current.promise;
  }, [Ve]), we = vR({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: G !== "compare" && e.showHud,
    pane: G === "translated" ? "translated" : "source",
    documents: ce,
    loadTranslatedPdf: Qe,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Vt = _(() => {
    we.on && we.setOn(!1), (!we.on || e.spread === "off") && e.toggleSpread();
  }, [we, e.spread, e.toggleSpread]);
  xp({
    toggleDocDark: we.on ? void 0 : te,
    mode: G,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: we.on ? i : void 0,
    currentPage: we.on ? we.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: we.on ? "cover" : e.layoutSpread,
    toggleSpread: Vt,
    enabled: e.showHud
  });
  const K = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: st,
      setUsePdf: pt,
      layout: Fe,
      loadPdf: Qe
    }),
    [r.translatedLayout, st, Fe, Qe]
  ), {
    readerApi: U,
    contributionStore: Z,
    contributions: re,
    pageLayers: me,
    compareVersion: Ie,
    textMarks: pe,
    menuSections: Ce,
    pointerTakenId: Ue
  } = Yx(e, v, {
    translationVersions: ot,
    bookmarks: Q,
    regionHover: q,
    assistantPanel: y,
    closeAssistant: $,
    openAssistant: ye,
    visiblePdfMode: G,
    changeWorkspace: ge,
    jumpToBlockIn: fe,
    zoomDocuments: ce,
    editBlock: ve.available && !ve.blockedReason ? Ne : null,
    translatedPane: K,
    panelHost: V,
    goToPage: c
  }), ia = !!Ue, [xd, Md] = N([]), Rd = j(() => ({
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
    regionHover: q,
    jumpToBlock: z,
    revisedBlocks: xe,
    onPdfOutline: ie,
    onPdfDocument: oe,
    zoomBlock: ue,
    textMarks: pe,
    pageLayers: me,
    editBlock: ve.available ? Ne : void 0,
    blockEdit: ve,
    editShowsSource: G !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: Ie,
    translatedLayout: Fe,
    pointerTaken: ia,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: X,
    download: e.download,
    goToPage: f,
    assistant: { select: ye, close: $ },
    docDark: se,
    toggleDocDark: te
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
    q,
    z,
    xe,
    ie,
    oe,
    ue,
    pe,
    me,
    ve,
    Ne,
    G,
    T,
    I,
    Ie,
    Fe,
    ia,
    e.sourceOnly,
    X,
    e.download,
    f,
    ye,
    $,
    se,
    te
  ]), ca = j(() => ({
    currentPage: we.on ? we.page : e.currentPage,
    numPages: n.hudNumPages
  }), [we.on, we.page, e.currentPage, n.hudNumPages]), Pd = [
    nl,
    `is-workspace-${ee}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    R ? "is-toc-docked" : "",
    H.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), Id = rM({ documentId: r.documentId, jobId: r.jobId, versions: ot, page: ca.currentPage });
  return /* @__PURE__ */ h(wb, { api: U, store: Z, children: /* @__PURE__ */ h(yy, { value: Rd, hud: ca, children: /* @__PURE__ */ L(
    "div",
    {
      className: Pd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ee,
      "data-pointer-taken": Ue || void 0,
      onContextMenu: (Te) => {
        const ze = ix(Te);
        if (!ze) return;
        const Et = [
          ...Xv(),
          ...Qa(re, { ...qr(Te), page: ze.page })
        ];
        !Et.length && !Ce.length || (Te.preventDefault(), Md(Et), Me(ze));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          R ? /* @__PURE__ */ h(Li, { bookmarks: Q, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(bx, { state: E, bookmarkScope: e.viewStateKey, issues: C, journal: o, outline: Q }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              lb,
              {
                mode: G,
                documentReady: !!r.jobId,
                sourceViewOnly: X,
                onModeChange: ge,
                compareExtra: /* @__PURE__ */ h(an, { place: "compare" }),
                study: Id,
                liveTranslation: J.topBarPill ? {
                  visible: B,
                  state: e.liveTranslation,
                  onToggle: () => D((Te) => !Te),
                  latestPage: B ? ke : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: be
                } : null,
                completion: de ? {
                  onOpenCompare: () => {
                    ae(e.viewStateKey), ge("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(_p, { onBeforeClose: r.prepareClose })
              }
            ),
            R ? null : /* @__PURE__ */ h(Li, { bookmarks: Q, onJumpPage: u, onJumpBlock: d, pinned: M, onPinChange: x }),
            /* @__PURE__ */ h(QE, { active: y, margins: G !== "compare" && !we.on }),
            /* @__PURE__ */ h(e0, { menuItemsAt: (Te) => Qa(re, Te) }),
            /* @__PURE__ */ h(
              Gy,
              {
                paneComposition: H,
                markdownSplit: p,
                assistantSplit: b,
                fixedPanelWidth: g,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Ee
              }
            ),
            we.on ? /* @__PURE__ */ h(hR, { book: we }) : null,
            /* @__PURE__ */ h(mE, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              UE,
              {
                mode: G,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(YE, { open: T, onToggle: E.toggleSidebar, issueCount: C.issues.length }),
                leftSlot: /* @__PURE__ */ h(lx, { edit: ve }),
                askSlot: /* @__PURE__ */ h(an, { place: "side", only: kR }),
                toolsSlot: /* @__PURE__ */ h(an, { place: "bottom", without: we.on ? SR : void 0, off: we.on ? TR : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: G !== "compare", onToggle: Vt },
                book: {
                  on: we.on,
                  available: G !== "compare",
                  zoom: we.zoom,
                  pageTo: we.pageTo,
                  shut: we.shut,
                  tray: /* @__PURE__ */ h(LM, { history: we.history, desk: we.desk, lit: we.lit, onLamp: we.toggleLamp, sheet: we.sheet, onSheet: we.setSheet, light: { lamp: we.lamp, window: we.window }, onLight: we.setLight, paper: we.paper, onPaper: we.setPaper, shut: we.shut, onShut: we.toggleShut }),
                  onTurn: (Te) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.turn(Te);
                  },
                  onToggle: we.toggle,
                  onZoom: (Te) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.zoomBy(Te);
                  },
                  onZoomReset: () => {
                    var Te;
                    return (Te = i.current) == null ? void 0 : Te.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !b,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(MT, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: le })
              ]
            }
          )
        ] }),
        p && !g ? /* @__PURE__ */ h(fE, {}) : null,
        /* @__PURE__ */ h(
          wx,
          {
            session: r,
            zoomDocuments: ce,
            translatedLayout: Fe,
            zoomItem: W,
            setZoomItem: ne,
            closeZoom: he,
            visiblePdfMode: G
          }
        ),
        /* @__PURE__ */ h(cx, { menu: Be, onClose: Ze, actions: xd, sections: Ce }),
        /* @__PURE__ */ h(dw, { extensions: Yr }),
        /* @__PURE__ */ h(KE, {}),
        /* @__PURE__ */ h(EM, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function tP() {
  return /* @__PURE__ */ h(ER, {});
}
export {
  kv as A,
  ya as B,
  xb as C,
  Rb as D,
  WR as E,
  UR as F,
  Ge as G,
  Da as H,
  eP as I,
  QR as J,
  We as K,
  Jo as L,
  pd as M,
  Cs as N,
  KR as P,
  z0 as Q,
  tP as R,
  ER as a,
  ku as b,
  TS as c,
  Hs as d,
  JR as e,
  Eu as f,
  Pi as g,
  Lk as h,
  Hr as i,
  nw as j,
  tw as k,
  lk as l,
  gn as m,
  ew as n,
  Ii as o,
  ZR as p,
  qR as q,
  Q0 as r,
  GR as s,
  VR as t,
  He as u,
  XR as v,
  YR as w,
  jR as x,
  Jw as y,
  tu as z
};
//# sourceMappingURL=ReaderApp-plQI4-hE.js.map

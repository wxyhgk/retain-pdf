var Vd = Object.defineProperty;
var xa = (e) => {
  throw TypeError(e);
};
var Xd = (e, t, n) => t in e ? Vd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var dt = (e, t, n) => Xd(e, typeof t != "symbol" ? t + "" : t, n), Ra = (e, t, n) => t.has(e) || xa("Cannot " + n);
var vn = (e, t, n) => (Ra(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ia = (e, t, n) => t.has(e) ? xa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Pa = (e, t, n, r) => (Ra(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as _, jsx as h, Fragment as Me } from "react/jsx-runtime";
import { useState as A, useEffect as O, useMemo as j, useCallback as L, useRef as N, useLayoutEffect as Ie, memo as hn, createContext as Kt, useContext as Mt, Fragment as Cr, forwardRef as Yd, useImperativeHandle as fs, useSyncExternalStore as Vt, Component as Jd, Suspense as Kn, lazy as mn, useId as hs } from "react";
import { pdfjs as Dn, Page as Gd, Document as Zd } from "react-pdf";
import { requireAdapter as pn, getReaderAdapters as it } from "./adapters.js";
import { resolveReaderDownloadName as Qd, resolveReaderDownloadUrls as ef, READER_PROGRESS_COPY as yt, trimString as kr, READER_DOWNLOAD_ACTIONS as tf, disabledReason as nf } from "./runtime/state.js";
import { r as rf, b as of } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Po, isFinishedJobStatus as Bn } from "@retainpdf/domain/job";
import { n as Wc, d as sf, f as Zr, k as Na, b as af, c as cf, j as Xe, p as et, g as lf, l as Qe, i as $r, e as qc, r as uf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as df } from "@retainpdf/api/documents";
import { isReaderTransportError as ff, createReaderTransportError as hf, versionBeforeStudy as mf, rememberBeforeStudy as pf } from "./contracts.js";
import { Button as X, Textarea as Vn, IconButton as $t, Input as Or, SegmentedControl as Qr } from "@retainpdf/ui";
import { BackIcon as Kc, BAR_ICON as ke, EditIcon as Vc, ITEM_ICON as Le, EnlargeIcon as gf, DoneIcon as Sr, CloseIcon as gt, CopyIcon as ms, UpIcon as yf, DownIcon as bf, HistoryIcon as wf, LoadingIcon as vf, SourceIcon as Xc, CompareIcon as Yc, TranslatedIcon as Jc, StudyIcon as kf, LiveIcon as Sf, ArrowDownIcon as Tf, FinishedIcon as Ef, MoreIcon as Mf, StickyIcon as Gc, AskIcon as Tr, DeleteIcon as Dr, AnnotateIcon as gn, AttachPageIcon as xf, CropIcon as Rf, VersionsIcon as If, HighlightIcon as Zc, HtmlPageIcon as Pf, UndoIcon as Br, InkIcon as Aa, EraserIcon as Nf, MarkdownIcon as Af, QuizIcon as eo, PrevIcon as ps, NextIcon as Qc, ZoomOutIcon as el, ZoomInIcon as tl, BoardIcon as nl, PlayIcon as _f, SMALL_ICON as gs, TraceIcon as Lf, HelpIcon as ys, DownloadIcon as Cf, BookmarkedIcon as $f, BookmarkIcon as Of, CaretIcon as rl, CARET_ICON as No, SpreadIcon as Df, BookIcon as Bf, DocDarkOnIcon as Ff, DocDarkIcon as zf, SearchIcon as bs, PinnedIcon as Hf, PinIcon as Uf, CaretRightIcon as jf, OutlineIcon as ol, PapersIcon as Wf, RedoIcon as qf, LampIcon as Kf, ClosedBookIcon as Vf } from "@retainpdf/icons";
import { e as sl, m as Xf, a as al, c as Yf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Xn, flushSync as Jf } from "react-dom";
import { recordsOf as Gf, buildMaterial as Zf, createIndexedDbStore as Qf } from "@retainpdf/quiz";
import { toast as Ao, Toaster as eh } from "sonner";
const th = (...e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, nh = "", rh = Object.freeze({
  progress: "retainpdf-reader-progress"
}), ws = (e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, eI = (...e) => {
  var n;
  return (((n = it()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, tI = () => {
  var e, t;
  return ((t = (e = it()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, bt = () => pn("defaultReaderDataPort"), _a = () => pn("defaultReaderPageConfigPort"), La = {
  get apiPrefix() {
    return bt().apiPrefix;
  },
  fetchProtected: (...e) => bt().fetchProtected(...e),
  loadMarkdownPayload: (e) => bt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => bt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => bt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => bt().loadJobPayload(e),
  loadReaderPayload: (e, t) => bt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => bt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return bt().liveTranslation;
  }
}, il = {
  messageTargetOrigin: () => _a().messageTargetOrigin(),
  readerJobId: () => _a().readerJobId()
}, cl = () => {
  var e;
  return ((e = it()) == null ? void 0 : e.liveTranslation) ?? null;
}, dn = () => {
  var t;
  const e = it();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Je = () => {
  const e = it();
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
}, oh = (...e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, sh = () => {
  var e, t;
  return ((t = (e = it()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, ah = (...e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, ih = (...e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Qd(...e);
}, ch = (...e) => {
  var t, n;
  return ((n = (t = it()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? ef(...e);
}, lh = (...e) => pn("downloadProtectedResource")(...e), uh = (...e) => pn("failDownloadToast")(...e), nI = (e, t) => pn("resolveMarkdownAssetUrl")(e, t), Ca = "/api/v1", ll = 2 * 1024 * 1024, dh = [500, 2e3];
function ul(e, { onFailure: t, retryDelays: n = dh } = {}) {
  const r = new Dn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
  const e = dn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Dn.GlobalWorkerOptions.workerSrc = e, $a = !0);
}
const fh = 48 * 1024 * 1024;
function hh(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const mh = 2, at = /* @__PURE__ */ new Map();
function _o(e, t) {
  at.delete(e), at.set(e, t);
}
function Oa(e) {
  if (at.size < mh) return;
  const t = at.keys().next().value;
  t && at.delete(t);
}
async function ph(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function vs(e, t = dn().fetchProtected, n = {}) {
  var u, d, f, m, y, g, p, k, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (at.has(r)) {
    const v = at.get(r);
    return _o(r, v), v;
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
    const v = new Error(`读取 PDF 失败 (${a.status})`);
    v.status = a.status;
    const b = await ph(a);
    throw b && (v.reason = b), v;
  }
  const i = gh(r, a, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Oa(), at.set(r, v), v;
  }
  (p = (g = n.signal) == null ? void 0 : g.addEventListener) == null || p.call(g, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || w.call(k, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return at.has(r) ? _o(r, l) : (Oa(), at.set(r, l)), l;
}
function gh(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < fh ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const yh = { file: null, loading: !1, error: "" }, bh = { file: null, loading: !0, error: "" };
function wh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (O(() => {
    if (t || !n) return;
    const a = at.get(n);
    if (a) {
      _o(n, a);
      return;
    }
    const i = new AbortController();
    return vs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return yh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = at.get(n);
  return s ? { file: s, loading: !1, error: "" } : bh;
}
async function fl(e, t) {
  dl();
  const n = await vs(ws(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = dn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: ll,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Dn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Dn.getDocument({ ...o, range: ul(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function vh() {
  const e = () => {
    var r;
    return rf(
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
function kh() {
  const e = vh(), t = j(() => ah(il), [e]), n = j(() => sh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Sh(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", y = n || f, [g, p] = A({
    jobId: "",
    documentId: ""
  }), k = g.jobId === y ? g.documentId : "", w = t || k, v = !!t && !y, [b, S] = A(null), T = (b == null ? void 0 : b.sessionIdentity) === r && b.documentId === w ? b : null, E = v || !!T, R = L((I) => {
    const M = `${I.documentId || ""}`.trim();
    if (!M || s.current && s.current !== M) return;
    if (!s.current && a.current)
      p({
        jobId: a.current,
        documentId: M
      });
    else if (!s.current)
      return;
    const x = `${I.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: M,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    S((I) => I && I.sessionIdentity !== r ? null : I);
  }, [r]);
  const P = L((I) => {
    switch (I.type) {
      case "resolved-document-job":
        l({ documentId: I.documentId, jobId: I.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: I.documentId, jobId: I.jobId });
        break;
      case "resolved-job-document":
        p((M) => M.jobId === I.jobId && M.documentId === I.documentId ? M : { jobId: I.jobId, documentId: I.documentId });
        break;
      case "committed-source":
        S({
          documentId: I.documentId,
          revision: I.revision,
          sessionIdentity: I.sessionIdentity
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
    resolvedJobDocument: g,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: b,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: T,
    sourceViewOnly: E,
    refreshCommittedDocument: R,
    applyIdentityEvent: P
  };
}
function Da(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Th(e) {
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
function Ba(e, t) {
  return ws(Po(e, t));
}
function hl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Eh(e, t) {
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
function Lo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: rh.progress,
        stage: n,
        percent: e,
        text: t
      },
      il.messageTargetOrigin()
    );
  } catch {
  }
}
function Er(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Lo({ percent: t, text: n, stage: r });
}
function Mh(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, y] = A(0), g = d === n ? i : null, p = d === n ? l : null, k = Da(g), w = Bn(k), v = L(() => {
    y((P) => P + 1);
  }, []), b = L((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = L((P) => {
    c(null), u(null), f(P);
  }, []), T = N(""), E = N(""), R = L(async () => {
    const P = o.current;
    if (!P || T.current === P) return;
    const I = Je().loadJobPayload;
    if (typeof I != "function") return;
    const M = s.current.value;
    T.current = P;
    try {
      const x = await I(P);
      if (a.current || s.current.value !== M || o.current !== P || !x || typeof x != "object")
        return;
      const C = Da(x);
      c(x), f(r.current), !Bn(C) && E.current === P && (E.current = ""), C === "succeeded" && E.current !== P && (E.current = P, y((B) => B + 1));
    } catch {
    } finally {
      T.current === P && (T.current = "");
    }
  }, []);
  return O(() => {
    E.current = "";
  }, [n]), O(() => {
    if (!t || w || !g) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [w, R, g, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: w,
    jobRefreshRevision: m,
    refreshJobArtifacts: v,
    refreshJobStatus: R,
    publishPayload: b,
    clearPayload: S
  };
}
function Co(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function xh(e, t) {
  e(t), Co(t);
}
function Rh(e) {
  const [t, n] = A(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), Co(s));
  }, [e]), o = L((s) => {
    xh(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), Co(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Fa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Ih(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Fa(n.active_job_id),
    activeVersionId: Fa(n.active_version_id)
  };
}
function Ph(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Nh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Ah(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const _h = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Lh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = _h.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Ch(e) {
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
async function $o(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Er(a, r, n, "download");
  const i = await vs(t, dn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Er(a, o, n, "download"), i);
}
async function $h(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Er(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    $o({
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
    $o({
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
function Oh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Dh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = df,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(Oh(o.href, t, s)), !0);
}
function Bh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, ks = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function kn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ml(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: ks(c.fill) }] : [];
  }), o = za(t.blocks), s = to(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: to([c.cover])[0] ?? null, rules: to(c.rules), blocks: za(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function to(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: ks(n.fill) }] : [];
  });
}
function za(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: ks(n.color), lines: o }];
  });
}
function Fh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = ml(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function zh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Fh(s, o);
}
const Hh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Uh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function jh(e) {
  const t = `${e || ""}`.trim();
  return Hh.has(t) ? t : "not_kept";
}
const Ha = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Wh = (e) => `RPR ${e}`;
async function Oo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ha(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: jh(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(s.pages) ? s.pages : []) {
    const w = k, v = Math.floor(Oe(w.index));
    v >= 0 && c.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((k) => {
    const w = k;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Wh(`${w.family}`), weight: Oe(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((k) => `${k}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Oe(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const w = f.indexOf(k - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const w = c.get(k);
      if (!w) return Promise.resolve(null);
      let v = y.get(k);
      return v || (v = n(w).then(async (b) => b.ok ? ml(Ha(await b.json())) : null).catch(() => null), y.set(k, v)), v;
    },
    loadMath(k) {
      let w = g.get(k);
      return w || (w = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), g.set(k, w)), w;
    },
    async loadFont(k) {
      const w = await n(k.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function qh(e, t = fetch) {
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
const Ua = /* @__PURE__ */ new Set();
async function Kh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ua.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ua.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function gl(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Kh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Vh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Xh = 5e3, Yh = 360;
function yl() {
  try {
    const e = La.fetchProtected;
    return {
      apiPrefix: La.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? ws(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Jh(e, t) {
  const [n, r] = A({ status: "idle" }), [o, s] = A(0), a = N(Vh()).current, i = N(yl()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const y = await zh(a);
        d = y ? qh(y) : null;
      } else {
        const y = await Oo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const g = Uh.has(y.reason || "");
            r((p) => p.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await gl(f.fonts, (y) => f.loadFont(y));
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
      if (u += 1, u > Yh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Oo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((m) => m + 1));
      }).catch(() => {
      });
    }, Xh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Gh = 3e3, Zh = ["erase", "tables"];
function Qh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function em(e) {
  return !!(e && e.fonts.length && Zh.every((t) => e.features.has(t)));
}
async function tm(e, { signal: t, waitMs: n = Gh } = {}) {
  const r = yl();
  if (!e || !r || Qh()) return null;
  const o = (async () => {
    const c = (await Oo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !em(c) || t != null && t.aborted ? null : await gl(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: pl(c.fonts) } : null;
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
const Zn = {
  regions: null,
  metadata: null
};
function nm(e) {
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
    sessionEpochRef: g,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [w, v] = A(""), [b, S] = A(""), [T, E] = A(null), [R, P] = A(null), [I, M] = A(null), [x, C] = A(!1), [B, D] = A(""), [U, H] = A([]), [q, K] = A(!1), [ee, se] = A(() => ({
    source: null,
    translated: null
  })), [G, pe] = A(
    Zn
  ), [le, ae] = A({
    loading: !0,
    percent: 4,
    text: yt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const re = new AbortController(), be = g.current.value, Se = Ch({
      sessionEpochRef: g,
      closingRef: p,
      abort: re,
      sessionEpoch: be
    });
    k.current = re;
    const ye = Je();
    if (p.current)
      return re.abort(), () => {
        k.current === re && (k.current = null);
      };
    let Ee = !1;
    function W(ce, ve) {
      Se.markFailed(), K(!0), ae({
        loading: !1,
        percent: 100,
        text: ce,
        stage: "failed",
        failed: !0
      }), Lo({ percent: 100, text: ve, stage: "failed" });
    }
    function z() {
      C(!0), Ee || K(!0), ae({
        loading: !1,
        percent: 100,
        text: yt.ready,
        stage: "ready",
        failed: !1
      }), Lo({ percent: 100, text: yt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? Ba(
        l.documentId,
        l.revision
      ) : th() ? nh : ye.resolveResourceUrl(Po(r));
    }
    async function J() {
      var ne;
      let ce = { activeJobId: "", activeVersionId: "" };
      try {
        const Q = await ((ne = ye.fetchDocument) == null ? void 0 : ne.call(ye, r));
        Q && (ce = Ih(Q));
      } catch {
      }
      const ve = Ph({
        link: ce,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ve.kind === "follow-active-job") {
        if (Se.isInactive()) return;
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
        if (Se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const fe = $();
      if (Se.isInactive()) return;
      v(fe), S(""), D(""), f(c);
      const V = await $o({
        url: fe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: Se,
        setBoot: ae
      });
      if (!Se.isInactive()) {
        if (!V) {
          W("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        E(V), z();
      }
    }
    async function ue() {
      var ot;
      const ce = !l, ve = !!(ce && ye.loadSessionSnapshot && ye.loadReaderOptionalArtifacts), fe = ve ? ye.loadReaderOptionalArtifacts(t) : null, V = await ((ot = ye.loadSessionSnapshot) == null ? void 0 : ot.call(ye, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ce && !ve
      })), ne = V ? {
        jobPayload: V.sourcePayload,
        manifestPayload: V.manifestPayload,
        readerMetadata: V.readerMetadata,
        regionsPayload: V.regions,
        readerErrors: V.readerErrors
      } : await ye.loadReaderPayload(t, {
        includeOptionalArtifacts: ce
      });
      if (Se.isInactive()) return;
      let Q = null;
      if (n && !r)
        if (V && V.linkedDocument !== void 0)
          Q = V.linkedDocument;
        else {
          try {
            Q = await ye.fetchDocumentByJobId(Ca, t);
          } catch {
          }
          if (Se.isInactive()) return;
        }
      const ge = Th(ne.jobPayload) || `${(Q == null ? void 0 : Q.document_id) || ""}`.trim();
      ge && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: ge
      });
      const oe = Nh({
        payloadDocumentId: ge,
        linkedActiveJobId: `${(Q == null ? void 0 : Q.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(Q == null ? void 0 : Q.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (oe.kind === "restore-committed-source") {
        if (Se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: oe.documentId,
          revision: oe.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const we = ye.resolveReaderSourcePdf(ne.manifestPayload), Pe = ye.resolveReaderTranslatedPdfUrl(ne.jobPayload, ne.manifestPayload), xe = typeof we == "string" ? we : ye.resolveReaderArtifactUrl(we), Re = r || ge, Ae = l != null && l.documentId ? Ba(
        l.documentId,
        l.revision
      ) : xe || (Re ? ye.resolveResourceUrl(Po(Re)) : ""), Ue = l ? "" : Pe || "";
      v(Ae || ""), S(Ue), D(Eh(ne.jobPayload, t)), d({
        jobPayload: ne.jobPayload || null,
        manifestPayload: ne.manifestPayload || null,
        sessionIdentity: c
      });
      let Ze = null;
      const tt = () => (Ze = Ue ? tm(t, { signal: Se.signal }) : Promise.resolve(null), $h({
        sourceFinal: Ae || "",
        translatedFinal: Ze.then((st) => st ? "" : Ue),
        fence: Se,
        setBoot: ae
      })), je = !!(Ae || Ue), Be = fe && je ? tt() : null;
      Be == null || Be.catch(() => {
      });
      const nt = (st) => {
        Se.isInactive() || (H(l ? [] : Wc(st.regionsPayload)), se(l ? { source: null, translated: null } : sf(st.readerMetadata)), pe(l ? Zn : st.readerErrors ?? Zn), K(!0));
      };
      if (fe ? (Ee = !0, fe.then(nt)) : nt(ne), !je) {
        W(yt.failed, yt.failed);
        return;
      }
      const rt = await (Be ?? tt());
      if (rt.status !== "inactive") {
        if (rt.status === "incomplete") {
          W("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(rt.sourceBytes), P(rt.translatedBytes), M(await Ze ?? null), z();
      }
    }
    async function de() {
      C(!1), E(null), P(null), M(null), H([]), K(!1), se({ source: null, translated: null }), pe(Zn), Er(ae, 8, yt.metadata, "metadata");
      try {
        if (a) {
          await J();
          return;
        }
        if (!t) {
          W(yt.failed, yt.failed);
          return;
        }
        await ue();
      } catch (ce) {
        if (Se.isClosedOrStale() || (ce == null ? void 0 : ce.name) === "AbortError") return;
        Se.markFailed();
        const ve = Number(ce == null ? void 0 : ce.status), fe = `${(ce == null ? void 0 : ce.reason) || ""}`, V = Lh({ status: ve, reason: fe, sessionJobId: t });
        if (V && (await Dh({
          apiPrefix: Ca,
          documentId: V,
          expiredJobId: t
        }) || Se.isClosedOrStale()))
          return;
        if (Ah({
          status: ve,
          reason: fe,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ne = ce instanceof Error ? ce.message : yt.failed;
        W(ne, ne);
      }
    }
    return de(), () => {
      re.abort(), k.current === re && (k.current = null);
    };
  }, [t, r, o, s, a, i, l, y, n, c, u, d, f, m]), {
    sourceUrl: w,
    translatedUrl: b,
    sourceFile: T,
    translatedFile: R,
    translatedLayout: I,
    assetsReady: x,
    title: B,
    regions: U,
    regionsSettled: q,
    readerMetadata: ee,
    readerErrors: G,
    boot: le
  };
}
function rm() {
  const e = N(!1), t = N(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = kh(), a = N({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = N(s), c = N(""), l = N(""), u = N(() => {
  }), d = L(() => u.current(), []), f = Sh({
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
    sourceOnly: g,
    sourceViewOnly: p
  } = f, { mode: k, setMode: w, switchSessionMode: v } = Rh(p);
  u.current = () => {
    v("source");
  }, i.current = s, c.current = y, l.current = m;
  const b = Mh({
    sessionJobId: m,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: T,
    jobStatus: E,
    jobTerminal: R,
    jobRefreshRevision: P,
    refreshJobArtifacts: I,
    refreshJobStatus: M
  } = b, x = nm({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: b.publishPayload,
    clearPayload: b.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), C = L(() => {
    var D;
    e.current = !0, (D = t.current) == null || D.abort();
  }, []), B = j(
    () => ({
      fetchProtected: Je().fetchProtected,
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
    jobStatus: E,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: y,
    sessionIdentity: s,
    sourceOnly: g,
    mode: k,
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
    download: B,
    refreshJobArtifacts: I,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: C
  };
}
const om = 160, sm = 8, am = 0;
function im() {
  const e = N(null), [t, n] = A(null), [r, o] = A(am), s = L((a) => {
    e.current = a, n(a);
  }, []);
  return O(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < om || o((u) => Math.abs(u - l) < sm ? u : l);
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
function cm(e) {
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
const no = { source: 0, translated: 0 };
function lm(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = N(l);
  u.current = l;
  const [d, f] = A(() => ({
    identity: l,
    pages: no
  })), [m, y] = A(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : no, p = m.identity === l ? m.tick : 0, k = cm({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = k, v = L((M, x) => {
    u.current === l && f((C) => {
      const B = C.identity === l ? C.pages : no;
      return B[x] === M && C.identity === l ? C : {
        identity: l,
        pages: { ...B, [x]: M }
      };
    });
  }, [l]), b = N(null), S = L(() => {
    b.current && clearTimeout(b.current);
    const M = l;
    b.current = setTimeout(() => {
      b.current = null, u.current === M && y((x) => ({
        identity: M,
        tick: x.identity === M ? x.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (b.current && (clearTimeout(b.current), b.current = null), f((M) => M.identity === l && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: l, pages: { source: 0, translated: 0 } }), y((M) => M.identity === l && M.tick === 0 ? M : { identity: l, tick: 0 }), () => {
    b.current && (clearTimeout(b.current), b.current = null);
  }), [l]);
  const T = j(
    () => Math.max(g.source, g.translated),
    [g]
  ), E = w === "translated" ? g.translated : g.source || g.translated, R = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, I = `${l}-${p}-${R}-${n}-${g.source}-${g.translated}-${P}`;
  return {
    ...k,
    numPagesByPane: g,
    hudNumPages: T,
    primaryNumPages: E,
    metricsTick: p,
    onNumPages: v,
    onMetrics: S,
    rowSyncRevision: I
  };
}
const _e = "data-reader-page", Ce = "data-reader-pane", Fr = "data-natural-height", bl = "reader-react-root", Ss = "reader-react-grid", wl = "reader-react-scroll-shell", Ve = "reader-react-pdf-pane", vl = "reader-react-pdf-page", Mr = "reader-react-pdf-page-placeholder", Ts = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Ce}="${t}"]` : n;
}
function zr() {
  return `.${Ts}[${_e}]`;
}
function Hr(e) {
  return Number(e.getAttribute(_e));
}
const kl = 0.25, xr = 1, Do = 0.05, Bt = 0.5, um = 16, dm = 8, Es = um + dm, fm = 720;
function sn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Sl(e) {
  return Number.isFinite(e) && e < fm;
}
const hm = 900, mm = 260;
function pm(e) {
  if (!Number.isFinite(e)) return Bt;
  const t = Math.min(hm, e - 2 * mm + Es) / e;
  return Math.min(0.6, Math.max(Bt, Math.floor(t / Do + 1e-6) * Do));
}
function rn(e, t = Number.POSITIVE_INFINITY) {
  return Sl(t) && (e === "source" || e === "translated") ? xr : e === "source" || e === "translated" ? pm(t) : Bt;
}
function Tt(e) {
  return Number.isFinite(e) ? Math.min(xr, Math.max(kl, e)) : Bt;
}
function Fn(e, t) {
  const n = Tt(Number(e) + t * Do);
  return Math.round(n * 100) / 100;
}
function gm(e) {
  return Math.round(Tt(e) * 100);
}
function Tl(e) {
  const n = (Number(e) || 0) - Es;
  return Math.max(160, Math.floor(n));
}
function ym(e, t = Bt) {
  const n = Tt(t);
  return Tl((Number(e) || 0) * n);
}
function bm(e, t) {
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
const wm = 8;
function vm(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < wm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const El = 200, Ms = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ja = "wove";
function km(e) {
  var t;
  return (t = Ms.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Sm = 960;
function Tm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Em(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Sm ? "off" : e;
}
function Rn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Mm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Wa(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Mm(Rn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const xm = [
  "markdown",
  "annotations",
  "whiteboard"
], Rm = xm;
function Ml(e) {
  return Rm.includes(e);
}
const Im = "retainpdf:reader:view:v1:", qa = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Pm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function xl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Bo(e) {
  return `${e || ""}`.trim();
}
function Nm({
  documentId: e,
  jobId: t
}) {
  const n = Bo(e);
  if (n) return `document:${n}`;
  const r = Bo(t);
  return r ? `job:${r}` : "";
}
function Rl(e) {
  const t = Bo(e);
  return t ? `${Im}${t}` : "";
}
function Am(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function _m(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!qa.has(t) || !qa.has(n) || t === n))
    return { left: t, right: n };
}
function Lm(e) {
  return e === null ? null : Ml(e) ? e : void 0;
}
function Cm(e) {
  return Pm.has(e) ? e : void 0;
}
function Il(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Am(t.anchor), r = Number(t.zoom), o = Cm(t.mode), s = Tm(t.spread), a = km(t.bookPaper), i = _m(t.splitLayout), c = Lm(t.assistantPanel);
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
function Ke(e, t = xl()) {
  const n = Rl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Il(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ft(e, t, n = xl()) {
  const r = Rl(e);
  if (!r || !n) return null;
  const o = Ke(e, n), s = Il({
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
function $m(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var m;
    return ((m = Ke(n)) == null ? void 0 : m.zoom) ?? rn(e, sn());
  }), s = N(r), a = N(n);
  s.current = r;
  const i = N(1), c = N(((f = Ke(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var g;
    if (a.current === n) return;
    a.current = n;
    const m = (g = Ke(n)) == null ? void 0 : g.zoom;
    c.current = m !== void 0;
    const y = m ?? rn(e, sn());
    i.current = 1, s.current = y, o(y);
  }, [e, n]), O(() => {
    if (c.current) return;
    const m = rn(e, sn()), y = s.current;
    Math.abs(m - y) < 5e-4 || (i.current = 1, s.current = m, o(m));
  }, [e]);
  const l = L((m, y) => {
    const g = Tt(m), p = s.current;
    Math.abs(g - p) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : g / (p || 1), s.current = g, c.current = !0, Ft(a.current, { zoom: g }), o(g));
  }, []), u = L((m) => {
    l(Fn(s.current, m));
  }, [l]), d = L((m) => {
    l(rn(m));
  }, [l]);
  return Ie(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, bm(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Om(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = Ke(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = N(n === "off" ? "cover" : n), s = N(e), a = N(n);
  a.current = n;
  const i = N(t);
  i.current = t, O(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ke(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Ft(s.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Dm = 160, Bm = 3e-3, Ka = 50, Fm = 16, zm = 800;
function Hm(e, t = 0) {
  const n = t === 1 ? Fm : t === 2 ? zm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ka, Math.min(Ka, r));
  return Math.exp(-o * Bm);
}
function Um(e, t, n = 0) {
  return Tt(e * Hm(t, n));
}
function jm(e) {
  return Math.round(Tt(e) * 100) / 100;
}
function Wm(e, t, n) {
  const r = Tt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return Tt(t) / r;
  const s = (o + Es) / r;
  return Tl(s * Tt(t)) / o;
}
function qm(e) {
  return Array.from(e.querySelectorAll(zr()));
}
function Km(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Vm(e, t, n) {
  let r = null;
  for (const a of qm(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Km(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Ce) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Xm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Pl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${zr()}[${_e}="${t.page}"][${Ce}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Xm(n, e).scrollLeft += s);
}
function Ym(e, t, n, r) {
  const o = e.querySelector(`.${Ss}`);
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
const Jm = 600, Gm = 1e3;
function Zm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Pl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Gm);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Qm(e, t, n) {
  const r = N(t);
  r.current = t;
  const o = N(n);
  o.current = n;
  const s = N(null), a = N(null), i = N(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = jm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, Sn(f.grid));
      }, Jm), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, Sn(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Vm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Um(d.target, u.deltaY, u.deltaMode);
      const f = Wm(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = Ym(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Dm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), Sn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ie(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), Sn(c.grid), !(!e || !c.anchor) && (Pl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Zm(e, c.anchor)));
  }, [t, e]);
}
function ep(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = N(t), s = N(n), a = N(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const xs = 16;
function Nl(e, t = xs) {
  return e.getBoundingClientRect().top + t;
}
function Al(e, t) {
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
  const o = Hr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function an(e, t, n = xs) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Nl(e, n), i = Al(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function zt(e, t, n = "auto", r, o = xs) {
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
function tp(e, t, n = "smooth", r) {
  return zt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Fo(e, t, n) {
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
function np(e, t, n) {
  return Fo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function _l(e, t) {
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
function rp(e, t, n = !0, r = "", o) {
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
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const p = Nl(i), k = Al(g, p);
      k && a(k.page);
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
const op = `canvas, .react-pdf__Page, .${vl}, .${Mr}`, Va = /* @__PURE__ */ new WeakMap();
function sp(e) {
  const t = Number(e.getAttribute(Fr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Va.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(op), Va.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function ap(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function ip(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(zr()).forEach((r) => {
    const o = Hr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = sp(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function cp(e, t, n = "", r) {
  const [o, s] = A(() => /* @__PURE__ */ new Map()), a = N(o), i = N(r);
  return i.current = r, Ie(() => {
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
      const b = ip(v);
      ap(a.current, b) || (a.current = b, s(b)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const y = window.setTimeout(m, 100), g = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let w = null;
    return k && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => m()), w.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(y), window.clearTimeout(g), window.clearTimeout(p), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const lp = [0, 48, 140, 320, 560], up = 700, dp = [80, 200, 400], fp = 500, hp = 50, mp = /* @__PURE__ */ new Set([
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
]), pp = 180, Xa = [0, 48, 140, 320, 700, 1200];
function gp(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = N(
    ((x = Ke(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = N(null), l = N(!1), u = N(r), d = N(null), f = N(null), m = N(null), y = N(null), g = N(s), p = N(""), k = N(n);
  k.current = n;
  const w = L(() => {
    var C;
    (C = d.current) == null || C.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = L(() => {
    !l.current && c.current == null || (w(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [w]), b = L((C = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const B = () => {
      y.current = null, Ft(g.current, {
        anchor: ct(i.current)
      });
    };
    C ? B() : y.current = setTimeout(B, pp);
  }, []), S = L((C) => {
    i.current = ct(C), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, hp);
  }, []);
  O(() => {
    if (!o)
      return;
    let C = !1, B = null, D = null, U = null;
    const H = () => {
      if (C) return;
      const q = e.current;
      if (!q) {
        U = setTimeout(H, 50);
        return;
      }
      B = q, D = () => {
        if (l.current)
          return;
        const K = an(B, k.current);
        K && (i.current = K, b());
      }, B.addEventListener("scroll", D, { passive: !0 }), l.current || D();
    };
    return H(), () => {
      C = !0, U != null && clearTimeout(U), B && D && B.removeEventListener("scroll", D);
    };
  }, [o, r, n, e, b]), O(() => {
    if (!o) return;
    const C = e.current;
    if (!C) return;
    const B = (D) => {
      D.metaKey || D.ctrlKey || D.altKey || mp.has(D.key) && v();
    };
    return C.addEventListener("wheel", v, { passive: !0 }), C.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", B), () => {
      C.removeEventListener("wheel", v), C.removeEventListener("touchmove", v), window.removeEventListener("keydown", B);
    };
  }, [o, e, v]), Ie(() => {
    var B;
    if (g.current === s) return;
    b(!0), w(), m.current != null && (clearTimeout(m.current), m.current = null), g.current = s, p.current = "";
    const C = (B = Ke(s)) == null ? void 0 : B.anchor;
    i.current = C ? ct(C) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, b, w]), O(() => {
    var B;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const C = ct(
      ((B = Ke(s)) == null ? void 0 : B.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = C, c.current = C, l.current = !0, w(), d.current = Fo(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Xa,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, Math.max(...Xa) + 160), () => w();
  }, [o, a, s, e, S, w]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const C = c.current ? ct(c.current) : ct(i.current);
    return l.current = !0, c.current = C, i.current = C, w(), d.current = Fo(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: lp,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, up), () => {
      w();
    };
  }, [r, o, n, e, S, w]), O(() => () => {
    w(), m.current != null && (clearTimeout(m.current), m.current = null), b(!0);
  }, [w, b]);
  const T = L(() => {
    const C = an(
      e.current,
      k.current
    );
    return ct(C || i.current);
  }, [e]), E = L(() => {
    l.current = !0;
    const C = an(
      e.current,
      k.current
    ), B = ct(C ?? i.current);
    return i.current = B, c.current = B, b(), B;
  }, [e, b]), R = L((C, B, D) => {
    const U = D || k.current, H = _l(C, B || 1), q = { page: H, fraction: 0 };
    i.current = q, l.current = !0, c.current = q, b(), w(), tp(e.current, H, "smooth", U), d.current = np(
      () => e.current,
      H,
      {
        behavior: "auto",
        pane: U,
        delaysMs: dp,
        onDone: () => S(q)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(q);
    }, fp);
  }, [e, S, w, b]), P = L(() => ct(i.current), []), I = L(() => l.current, []), M = L(() => {
    if (!l.current || !c.current)
      return;
    const C = ct(c.current);
    zt(
      e.current,
      C,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: E,
    goToPage: R,
    getAnchor: P,
    isRestoring: I,
    repinIfRestoring: M
  };
}
function yp(e, t) {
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
function Ll(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const bp = [0, 80, 200, 400, 800], wp = 120, vp = 400;
function kp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = N(s);
  d.current = s;
  const f = N(a);
  f.current = a;
  const m = N(i);
  m.current = i;
  const y = N(n);
  y.current = n, O(() => {
    var b, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = oh(), p = yp(g, f.current);
    if (p == null && (g != null && g.blockId) && !u) return;
    const k = Ll(g, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (b = y.current) == null || b.call(y);
      return;
    }
    t.current = k, g && ((S = m.current) == null || S.call(m, g, p));
    const w = [];
    let v = 0;
    for (const T of bp)
      v = Math.max(v, T), w.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return w.push(
      setTimeout(() => {
        var T;
        (T = y.current) == null || T.call(y);
      }, v + wp)
    ), () => {
      for (const T of w) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function Sp(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Tp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = vp,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = N(s);
  u.current = s;
  const d = N(l);
  d.current = l;
  const f = N(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const y = ((k = globalThis.location) == null ? void 0 : k.search) || "", g = of(y, o, u.current);
      if (f.current = o, g === null) return;
      const p = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = Ll(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Sp)(g);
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
function Ep(e) {
  const t = N(""), [n, r] = A(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  kp(s, t, o), Tp(e, t, n);
}
const Tn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Mp(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ya(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Cl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ya(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ya(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function xp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Cl(r, t, n);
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
function Rp(e) {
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
function Ip(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Pp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Np(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Ap(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ja = [250, 500, 1e3, 2e3, 4e3], ro = [80, 160, 320, 640, 1e3, 1500], Ga = [250, 500, 1e3, 2e3, 4e3, 5e3];
function zo(e, t) {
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
function Rs(e) {
  return ff(e) ? `${e.code || ""}`.trim() : "";
}
function Qn(e, t) {
  const n = Rs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function _p(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Cl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = hf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Rs(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = ro[Math.min(a, ro.length - 1)];
    if (await zo(i, r), a >= ro.length + 2) throw s;
  }
}
function Lp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = A(Tn), a = N(o), i = N("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Bn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = Tn, s(Tn);
      return;
    }
    const d = r === void 0 ? cl() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? a.current : Tn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = v, s(v);
      return;
    }
    const m = new AbortController();
    let y = !1;
    const g = {
      ...f ? a.current : Tn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = g, s(g);
    const p = (v) => {
      m.signal.aborted || s((b) => {
        const S = v(b);
        return a.current = S, S;
      });
    }, k = async () => {
      let v = 0;
      for (; !m.signal.aborted; )
        try {
          const b = await d.fetchLayout(c, { signal: m.signal });
          y = !0, p((S) => ({
            ...S,
            layoutByPage: Mp(b),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (b) {
          if ((b == null ? void 0 : b.name) === "AbortError") return;
          const S = Rs(b);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Qn(b, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((E) => ({
              ...E,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((E) => ({
            ...E,
            connection: "connecting",
            jobStatus: l,
            error: Qn(b, "正在等待 OCR 版面数据")
          })), await zo(Ja[Math.min(v, Ja.length - 1)], m.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await k(), !y || m.signal.aborted) return;
      let v = 0;
      for (; !m.signal.aborted; ) {
        u || p((b) => ({
          ...b,
          connection: b.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: b.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: a.current.lastSeq,
            signal: m.signal,
            onEvent: async (b) => {
              if (b.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await _p(
                  c,
                  b,
                  a.current,
                  m.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || m.signal.aborted) throw T;
                p((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, b.seq),
                  error: Qn(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const E = xp(T, b, S);
                return u ? {
                  ...E,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...E,
                  jobStatus: l
                };
              }), v = 0;
            }
          });
        } catch (b) {
          if ((b == null ? void 0 : b.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Qn(b, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((b) => ({
            ...b,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await zo(Ga[Math.min(v, Ga.length - 1)], m.signal).catch(() => {
        }), v += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Cp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function $p(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Je().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Cp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Op = 4500;
function Dp(e) {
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
const Bp = /* @__PURE__ */ new Set(["book", "translate"]);
function $l(e) {
  return !!(e.jobId && e.sourceUrl && Bp.has(e.workflow));
}
function Fp(e) {
  return !!($l(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function zp() {
  const e = rm(), t = $l({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Fp({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = N({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Bn(o) && (r.current.running = !0);
  const s = Lp({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = im(), u = $p(e.jobId, !e.sourceOnly), d = Nm({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: y } = $m(e.mode, a, d);
  Qm(i, m, y);
  const g = lm(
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
  ), p = N(null), { spread: k, toggleSpread: w } = Om(d, () => {
    var G;
    return (G = p.current) == null ? void 0 : G.call(p);
  }), v = Em(k, g.compareMode, c), b = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: S,
    goToPage: T,
    repinIfRestoring: E
  } = gp(a, {
    primaryPane: g.primaryPane,
    mode: b,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: g.primaryNumPages > 0
  });
  p.current = S, O(() => {
    E();
  }, [c, E]);
  const R = cp(
    a,
    g.compareMode,
    g.rowSyncRevision,
    E
  ), P = rp(
    a,
    g.primaryNumPages,
    !e.boot.loading,
    `${b}-${m}-${g.metricsTick}`,
    g.primaryPane
  ), I = L((G, pe) => {
    var ae, re;
    const le = Math.max(
      Number(g.hudNumPages) || 0,
      Number(g.primaryNumPages) || 0,
      Number((ae = g.numPagesByPane) == null ? void 0 : ae.source) || 0,
      Number((re = g.numPagesByPane) == null ? void 0 : re.translated) || 0
    );
    T(G, le, pe);
  }, [T, g.hudNumPages, g.primaryNumPages, g.numPagesByPane]), [M, x] = A(null), C = N(null), B = L((G) => {
    C.current && clearTimeout(C.current), x(G), G && (C.current = setTimeout(() => x(null), Op));
  }, []);
  O(() => () => {
    C.current && clearTimeout(C.current);
  }, []);
  const D = L((G) => {
    const pe = Zr(e.regions, G);
    return pe ? Na(pe, g.primaryPane).page : null;
  }, [e.regions, g.primaryPane]), U = L((G, pe) => {
    const le = pe || g.primaryPane, ae = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", re = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", be = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, Se = af(e.regions, re, be) || Zr(e.regions, ae) || (typeof G == "object" ? cf(e.regions, G) : null);
    let ye = Se ? Na(Se, le).page : null;
    ye == null && (ye = Dp(G)), !(ye == null || ye < 1) && (B(Se), I(ye, le));
  }, [B, I, g.primaryPane, e.regions]);
  Ep({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: g.hudNumPages || 0,
    currentPage: P,
    goToPage: I,
    resolveBlockPage: D,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (G) => {
      B(Zr(e.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: H } = ep({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  O(() => {
    B(null);
  }, [f, B]);
  const q = !e.boot.loading && !e.boot.failed, K = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), ee = j(() => ({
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
    spread: k,
    layoutSpread: v,
    toggleSpread: w,
    shell: K,
    panes: g,
    sessionFiles: ee,
    rowHeights: R,
    goToPage: I,
    activeRegion: M,
    jumpToAnchor: U,
    setModeKeepingPage: H,
    download: e.download,
    showHud: q,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, K, g, ee, R, I, M, U, H, q, m, y, k, v, w, d, s, n, u]);
  return j(() => ({
    ...se,
    currentPage: P
  }), [se, P]);
}
const Hp = [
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
], Up = [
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
function jp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Hp)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Wp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const qp = ".reader-notes-panel";
function zn(e) {
  return e instanceof Element ? !!e.closest(qp) : !1;
}
function Kp(e) {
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
    const y = (g) => {
      var w, v;
      if (g.defaultPrevented || g.metaKey || g.ctrlKey || g.altKey || Wp(g.target) || zn(g.target))
        return;
      const p = g.key, k = jp(p);
      if (k) {
        if (k.mode) {
          if (n && k.mode !== "source")
            return;
          g.preventDefault(), r(k.mode);
          return;
        }
        if (k.action === "spread") {
          if (!d || t === "compare" || g.repeat) return;
          g.preventDefault(), d();
          return;
        }
        if (k.action === "doc-dark") {
          if (!l || g.repeat) return;
          g.preventDefault(), l();
          return;
        }
        if (!(k.requiresPages && i <= 0)) {
          if (g.preventDefault(), f && k.action.startsWith("zoom-")) {
            k.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (v = f.current) == null || v.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              s(Fn(o, 1));
              return;
            case "zoom-out":
              s(Fn(o, -1));
              return;
            case "zoom-reset":
              s(rn(t, sn()));
              return;
            case "next-page":
              c(Wa(a, 1, u, i));
              return;
            case "prev-page":
              c(Wa(a, -1, u, i));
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
const Vp = "retainpdf:soft-reader-close";
function Xp() {
  return new URL("./index.html", window.location.href).href;
}
function Yp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Vp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Jp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Gp() {
  if (!(typeof window > "u") && !Yp()) {
    if (Jp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Xp());
  }
}
function Zp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Qp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ _(Zp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Gp();
  }, children: [
    /* @__PURE__ */ h(Kc, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "书库" })
  ] });
}
const eg = 3e3, tg = 8;
async function ng(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function rg(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function og(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = eg;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = rg(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, y = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), l.push(y), i < tg && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, m));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await ng(e, i);
  })), s;
}
function Is(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function sg(e, t) {
  let n = null;
  for (const r of Is(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function ag(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Hr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const vt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), ig = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, cg = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, lg = {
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
}, Za = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Qa(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Za(o ?? s ?? "", ig)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Za(o ?? s ?? "", cg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => lg[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function ug(e) {
  return vt(e.translatedBlockText) || vt(e.translated.text) || vt(e.source.text);
}
const dg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function fg(e) {
  const t = [];
  for (const n of e) {
    if (!dg(n)) continue;
    const r = Qa(ug(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = Qa(vt(n.source.text));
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
const hg = 24, mg = 60;
function ei(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - hg), o = Math.min(e.length, n + t.length + mg), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function pg(e, t, n = 200) {
  const r = vt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = vt(s.translatedBlockText) || vt(s.translated.text), c = i ? ei(i, r) : null, l = c ?? ei(vt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function er(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function In(e, t) {
  const n = vt(t).toLowerCase();
  if (!n || !e) return er(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${er(e.slice(s, a))}<mark class="reader-find-mark">${er(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + er(e.slice(s));
}
function gg(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const yg = /^data-[a-z0-9-]+$/;
function ti(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function bg(e, t, n = "") {
  if (!t.length) return In(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += In(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => yg.test(c)).map(([c, l]) => ` ${c}="${ti(l)}"`).join("");
    o += `<mark class="${ti(a.className)}"${i}>${In(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + In(e.slice(s), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function wg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function vg(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function kg(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const Sg = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ol(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Tg(e) {
  const t = Ol(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: Sg[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function Eg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Mg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function xg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ol(e).sort((s, a) => De(s.ts).localeCompare(De(a.ts)));
  for (const s of o) {
    const a = new Date(De(s.ts)).getTime(), i = De(s.reader_item_id) || De(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, De(s.new_text));
  }
  return n;
}
const Rg = {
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
function Ig(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Rg[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Pg = /* @__PURE__ */ new Set(["text", "formula"]);
function Ps(e) {
  return Pg.has(e);
}
function Dl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Ps(Xe(n));
}
function Ng(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Ps(Xe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Ag = 300, _g = 72;
function Lg(e, t) {
  if (e.width >= Ag && e.height >= _g)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Cg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function $g(e, t, n) {
  return e.flatMap((r) => {
    if (!Cg.has(Xe(r.region))) return [];
    const o = et(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ni(e, t, n) {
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
async function Og(e) {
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
const Dg = "reader-text-hover-copy", Bg = "reader-text-hover-edit", Fg = "reader-text-hover-zoom", zg = "reader-text-hover-id";
function Hg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Bl = "reader-text-hover-tools";
function tr({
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
const Ug = 26, jg = 220;
function Wg(e, t = jg) {
  return e.height < Ug * 2 || e.width < t;
}
function qg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Sr : e === "failed" ? gt : ms, { ...Le, "aria-hidden": !0 });
}
function Kg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => Hg()), m = N([]), y = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((T) => window.clearTimeout(T)), m.current = [];
    };
  }, [y]), !e) return null;
  const g = lf(e.highlight.region, t), p = Xe(e.highlight.region), k = (S, T) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const R = await Og(S);
    T(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => T("idle"), 1200));
  }, w = p === "formula" ? "复制 LaTeX" : "复制", v = s || e.rect, b = a || (Wg(v) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: v,
      children: /* @__PURE__ */ _(
        "div",
        {
          className: Bl,
          "data-placement": b,
          style: b === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              tr,
              {
                className: zg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Ps(p) ? /* @__PURE__ */ h(
              tr,
              {
                className: Bg,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Vc, { ...Le, "aria-hidden": !0 })
              }
            ) : null,
            g ? /* @__PURE__ */ h(
              tr,
              {
                className: Dg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: k(g, l),
                children: /* @__PURE__ */ h(qg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              tr,
              {
                className: Fg,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(gf, { ...Le, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Vg(e, t) {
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
function Xg(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = et(
      Vg(e, s),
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
const Yg = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Jg = 256, En = /* @__PURE__ */ new Map();
function Gg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Fl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = sl(t, { bareLatex: !0 }), o = Gg(n), s = Xf(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = En.get(t);
  if (!a && (a = al(o, r), En.set(t, a), En.size > Jg)) {
    const i = En.keys().next().value;
    i !== void 0 && En.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function oo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function wt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Zg(e, t) {
  const n = e.typography, r = wt(t) || 1, o = wt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = oo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = wt(n == null ? void 0 : n.fit_min_font_size_pt), u = wt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, y = wt(n == null ? void 0 : n.leading_em), g = [
    wt(n == null ? void 0 : n.padding_top_pt) || 0,
    wt(n == null ? void 0 : n.padding_right_pt) || 0,
    wt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    wt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Yg,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (oo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : oo(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function Qg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: m, height: y } = e(d), g = m <= t + 0.5 && y <= n + 0.5;
    return a.set(d, g), g;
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
const ey = 512, Mn = /* @__PURE__ */ new Map();
let Ho = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Ho += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Ho += 1;
}));
function ty(e, t, n, r) {
  return [
    Ho,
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
function Ns({ item: e, pageScale: t }) {
  const n = N(null), r = j(
    () => Fl(e.translatedText),
    [e.translatedText]
  ), [o, s] = A(r.fallbackHtml), a = j(
    () => Zg(e, t),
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
    const [f, m, y, g] = a.padding, p = Math.max(1, e.rect.width - g - m), k = Math.max(1, e.rect.height - f - y), w = ty(o, p, k, a);
    let v = Mn.get(w);
    if (v === void 0 && (v = Qg(
      (b) => (d.style.fontSize = `${b}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Mn.set(w, v), Mn.size > ey)) {
      const b = Mn.keys().next().value;
      b !== void 0 && Mn.delete(b);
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
function ny({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => Xg(e, t, n, r),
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
        Ns,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const ry = hn(ny);
function oy({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ _("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ h(
        Ns,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: Xe(s.highlight.region),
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
const sy = hn(oy), zl = 24, Pt = zl * 2 + 4, kt = 24, ay = 4, iy = 6, Ht = (e) => e.left + e.width, Lt = (e) => e.top + e.height;
function Pn(e, t) {
  const n = Math.min(Ht(e), Ht(t)) - Math.max(e.left, t.left), r = Math.min(Lt(e), Lt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const ri = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Ht(t) && r >= t.top && r <= Lt(t);
}, cy = (e) => e.height > 40 && e.height > e.width * 2.5;
function ly(e, t, n) {
  if (!t.length || e.height < kt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Lt)), o = Ht(e) - 4 - n;
  for (const s of [r, Lt(e) - 2]) {
    const a = Math.max(e.top, s - kt), i = { left: o, top: a, width: n, height: kt };
    if (!t.some((c) => Pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function uy(e, t) {
  const n = [], r = (s) => {
    const a = zl + ay, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Ht(e), top: i, width: a, height: Pt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: Pt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - kt - 3, width: Pt, height: kt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Lt(e), width: Pt, height: kt + 3 } }), r(!0);
  const o = ly(e, t, Pt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Ht(e) - 4 - Pt, top: e.top + o, width: Pt, height: kt } }), n;
}
function dy(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((w) => w.width > 0 && w.height > 0 && !cy(w)), i = a.filter((w) => ri(w, t)), c = a.filter((w) => !ri(w, t)), l = n.filter((w) => w !== t && Pn(w, t) < t.width * t.height * 0.5), u = uy(t, i).filter(({ box: w, overhang: v }) => {
    const b = v ? iy : 0;
    return w.left >= -b && Ht(w) <= r + b && w.top >= 0 && Lt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !c.some((v) => Pn(w, v) > 0), m = u.filter((w) => w.placement !== "tail"), y = m.find((w) => f(w) && !l.some((v) => Pn(w.box, v) > 0));
  if (y) return d(y);
  const g = m.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (g) return d(g);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = c.reduce((b, S) => b + Pn(w.box, S), 0);
    v < k && (p = w, k = v);
  }
  return p ? d(p) : { placement: "outside" };
}
function fy(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - kt - 3 : Lt(r);
  return t >= r.left - 4 && t <= r.left + Pt + 4 && n >= s && n <= s + kt + 3;
}
const so = (e) => e.left + e.width, ao = (e) => e.top + e.height;
function hy(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > so(e) || d < e.top || d > ao(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, so(l)), i = Math.max(i, ao(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(so(e) + r, a + n) - c.left, c.height = Math.min(ao(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function my(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function py(e, t, n, r) {
  const [o, s] = A(null);
  return Ie(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? my(a) : [], c = Xe(t.highlight.region) === "figure", l = i.length && !c ? hy(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...dy({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Ur(e) {
  return e.isComposing || e.keyCode === 229;
}
function gy({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, y] = A(""), [g, p] = A(!1), [k, w] = A(null), [v, b] = A([]), S = r.drafts, T = r.generation, E = L(async (M, x) => {
    if (e)
      try {
        u(Tg(await e.fetchRevisions(M, x)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), w(null), b([]), y(""), !e || !t || !n) return;
    let M = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (M) return;
      const C = x == null ? void 0 : x.item;
      if (!C) throw new Error("找不到这一段的译文。");
      const B = `${(x == null ? void 0 : x.item_id) || n}`, { source: D, translated: U } = kg(C);
      a({ readerItemId: n, itemId: B, source: D, current: U }), f(S.get(n) ?? U);
    }).catch((x) => {
      M || w({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || c(!1);
    }), E(t, n), () => {
      M = !0;
    };
  }, [e, t, n, E]);
  const R = L((M) => {
    f(M), n && S.set(n, M);
  }, [n, S]), P = L(async (M, x) => {
    if (!e || !s || g) return !1;
    const C = M ?? d;
    if (!C.trim()) return !1;
    p(!0), w(null), b([]);
    try {
      const B = await e.revise(t, s.itemId, {
        translated_text: C,
        source: "user",
        reason: (x ?? m).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), D = Number(B == null ? void 0 : B.generation);
      return Number.isFinite(D) && (T.current = D), S.delete(s.readerItemId), a({ ...s, current: C }), f(C), y(""), (B == null ? void 0 : B.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, C), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, s.readerItemId), !0;
    } catch (B) {
      const D = B;
      return (D == null ? void 0 : D.reason) === "generation_mismatch" && (T.current = null), w({ tone: "error", message: (D == null ? void 0 : D.message) || "保存失败，请稍后再试。" }), b(Ig(D == null ? void 0 : D.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, g, d, m, t, o, E, S, T]), I = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: m,
    setReason: y,
    saving: g,
    status: k,
    issues: v,
    save: P,
    discardDraft: I
  };
}
const Hl = "reader-inline-edit";
function yy({ text: e }) {
  const [t, n] = A("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Fl(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ _("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function by({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var I;
  const a = e.itemId, i = gy({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = N(null), m = Lg(e.rect, t), y = j(() => Ng(o), [o]), g = y.indexOf(a), { loaded: p } = i, k = i.saving || i.loading, w = n.blockedReason, v = !p || i.draft === p.current, { close: b, select: S } = n, T = L((M) => {
    const x = y[g + M];
    x && (S(x), s == null || s(x));
  }, [y, g, S, s]), E = L(() => {
    i.discardDraft(), b();
  }, [i, b]), R = L(async (M, x) => {
    await i.save(M, x) && b();
  }, [i, b]);
  O(() => {
    const M = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), T(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [T]), Ie(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const x = m.mode === "inline" ? m.minHeight : 0;
    M.style.height = `${Math.max(x, M.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ _(Me, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ _(
      "div",
      {
        className: `${Hl} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((I = n.target) == null ? void 0 : I.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (M) => M.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            X,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((M) => !M),
              children: p.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Vn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (M) => i.setDraft(M.target.value),
              onKeyDown: (M) => {
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), v || R()) : M.key === "Escape" && (M.preventDefault(), E());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(yy, { text: i.draft }) : null,
          /* @__PURE__ */ _("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(yf, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= y.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(bf, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Or,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!w || !p,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  Ur(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), v || R()) : M.key === "Escape" && (M.preventDefault(), E()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ _(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((M) => !M),
                children: [
                  /* @__PURE__ */ h(wf, { ...Le, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(X, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ h("li", { children: M }, M)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, x) => {
            const C = M.text === p.current, B = [Eg(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ _("li", { "data-block-edit-history": M.label, "data-current": C ? "true" : void 0, children: [
              /* @__PURE__ */ _("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ _("span", { children: [
                  B,
                  C ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                C ? null : /* @__PURE__ */ h(
                  X,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!w,
                    onClick: () => {
                      R(M.text, `回到「${B.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${x}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const oi = 6e3;
function Ul(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function jl(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > oi && (a *= oi / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function Yn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = N(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = jl(n, m, r, y), p = a.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = g.canvasWidth, p.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const w = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), v = f.render({ canvasContext: k, viewport: w });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ _(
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
const wy = 1600, jr = { left: 0, top: 0, width: 1, height: 1 };
function Wl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function vy(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function ky(e, t, n = jr, r = wy) {
  const o = await e.getPage(t), s = jl(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, Wl(a);
}
async function Sy(e, t = jr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), Wl(a);
}
function Ty(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ql(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const xn = /* @__PURE__ */ new Map(), Ey = 512;
function si(e) {
  let t = xn.get(e);
  if (!t && (t = Yf(e, !1).then(ql), xn.set(e, t), xn.size > Ey)) {
    const n = xn.keys().next().value;
    n !== void 0 && xn.delete(n);
  }
  return t;
}
function My(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ai = "rgb(40, 110, 215)", xy = 70, Ry = 1400, Iy = 520, Py = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Ny(e) {
  if (Py() || typeof e.animate != "function") return;
  const t = My(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ai }, { color: ai, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Ay(e, t, n) {
  return !t || !n ? si(e) : n(t).then((r) => ql(r) ?? si(e));
}
function _y({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of k) for (const v of w.lines) for (const b of v.items) "tex" in b && p.set(b.tex, b.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, w]) => [k, await Ay(k, w, a)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const m = Date.now() - o < 1500, y = N(null);
  O(() => {
    const p = y.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const b of k) b.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((b) => {
      for (const S of b) {
        if (!S.isIntersecting) continue;
        const T = S.target;
        T.setAttribute("data-risen", "run"), v.unobserve(T);
        const E = T.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), T.setAttribute("data-risen", "done");
        }, Math.min(E * xy, Ry) + Iy + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const b of k) v.observe(b);
    return () => {
      v.disconnect();
      for (const b of w) clearTimeout(b);
    };
  }, [s, e]);
  const g = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || Ny(p.currentTarget);
  };
  return /* @__PURE__ */ _(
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
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: kn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: kn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: kn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, w) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: kn(k.fill) }, `${p.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const w = kn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: w,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: w },
              children: p.lines.map((v, b) => /* @__PURE__ */ _("g", { className: "reader-layout-line", style: { "--l": b }, children: [
                c ? Ly(v, c).map(([S, T], E) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: v.baseline - p.fontSize * 0.9,
                    width: T - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                v.items.map((S, T) => {
                  const E = `${b}:${T}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const P = Bh(S, v.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": v.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      E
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
                    E
                  );
                }),
                l ? Cy(v, l, e.index + 1).map(({ mark: S, x0: T, x1: E }, R) => /* @__PURE__ */ _(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: v.baseline - p.fontSize * 0.9, width: E - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: E, y1: v.baseline + p.fontSize * 0.18, y2: v.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, b))
            },
            `${p.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Ly(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = As(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Kl(e, a, a + n.length));
  return s;
}
function As(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Kl(e, t, n) {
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
function Cy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = As(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Kl(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function _s({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = A(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let b = !0;
    return e.loadPage(t).then((S) => {
      b && f({ source: e, page: t, data: S });
    }), () => {
      b = !1;
    };
  }, [e, t, m]);
  const y = j(() => new Map(e.fonts.flatMap((b) => b.key ? [[b.key, b.family]] : [])), [e]), g = j(() => (b) => e.loadMath(b), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ _(Me, { children: [
    i && w ? /* @__PURE__ */ h(Yn, { pdf: i, page: w, region: jr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      _y,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: g,
        fontByKey: y,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Vl = Kt(null), Xl = Kt(null);
function $y({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Vl.Provider, { value: e, children: /* @__PURE__ */ h(Xl.Provider, { value: t, children: n }) });
}
function He() {
  return Mt(Vl);
}
function yn() {
  return Mt(Xl);
}
const Yl = 1.414;
function Oy({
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
  liveTranslationLayout: g,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, fe;
  const v = He(), b = v == null ? void 0 : v.revisedBlocks, S = v == null ? void 0 : v.blockEdit, T = S == null ? void 0 : S.pendingEdits, E = v == null ? void 0 : v.editBlock, R = (v == null ? void 0 : v.findTerm) || "", P = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", I = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, M = !!(I != null && I.source.pages.has(e)), x = v == null ? void 0 : v.textMarks, C = j(
    () => x ? ({ str: V }) => bg(V, x(V, { page: e, pane: P }), R) : R ? ({ str: V }) => In(V, R) : void 0,
    [R, x, e, P]
  ), B = N(c ?? Yl), [D, U] = A(B.current);
  O(() => {
    c != null && Math.abs(c - B.current) >= 1e-3 && (B.current = c, U(c));
  }, [c]);
  const H = N(u);
  H.current = u;
  const q = N(null), K = N((V) => {
    var ne;
    q.current = V, (ne = H.current) == null || ne.call(H, V);
  }).current, ee = N(null), se = N(`${t}@${n}`);
  Ie(() => {
    const V = `${t}@${n}`;
    se.current !== V && (se.current = V, o && By(q.current, ee.current));
  }, [o, n, t]), O(() => {
    o || io(ee.current);
  }, [o]), O(() => () => io(ee.current), []);
  const G = Math.max(120, Math.floor(t * D)), pe = Math.max(G, Math.ceil(a || 0)), le = et(d, t, G), ae = j(
    () => $g(f, t, G),
    [G, f, t]
  ), [re, be] = A(null), Se = typeof y == "function", ye = Se ? m ?? null : re, Ee = (V) => {
    Se ? V !== (m ?? null) && (y == null || y(V)) : be((ne) => ne === V ? ne : V);
  }, W = j(
    () => ae.find((V) => V.itemId === ye) || null,
    [ye, ae]
  ), z = r === "translated" && ((ve = S == null ? void 0 : S.target) == null ? void 0 : ve.itemId) || "", $ = j(
    () => z && ae.find((V) => V.itemId === z) || null,
    [z, ae]
  ), J = py(q, o ? W : null, ae, t), ue = (V) => {
    var we, Pe, xe, Re;
    if (V.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      Ee(null);
      return;
    }
    if (V.buttons !== 0) {
      Ee(null);
      return;
    }
    if ((Pe = (we = V.target) == null ? void 0 : we.closest) != null && Pe.call(we, `.${Bl}`) || (Re = (xe = V.target) == null ? void 0 : xe.closest) != null && Re.call(xe, `.${Hl}`)) return;
    const ne = V.currentTarget.getBoundingClientRect(), Q = V.clientX - ne.left, ge = V.clientY - ne.top;
    if (fy(J, Q, ge)) return;
    const oe = ni(ae, Q, ge);
    Ee((oe == null ? void 0 : oe.itemId) || null);
  }, de = (V) => {
    if (V.pointerType === "mouse") return;
    const ne = V.currentTarget.getBoundingClientRect(), Q = ni(
      ae,
      V.clientX - ne.left,
      V.clientY - ne.top
    );
    Ee((Q == null ? void 0 : Q.itemId) || null);
  }, ce = (V) => {
    !Number.isFinite(V) || V <= 0 || Math.abs(B.current - V) < 1e-3 || (B.current = V, U(V), l == null || l(e, V));
  };
  return /* @__PURE__ */ _(
    "div",
    {
      ref: K,
      [_e]: e,
      [Ce]: r,
      [Fr]: G,
      className: Ts,
      onPointerMoveCapture: ue,
      onPointerDown: de,
      onDoubleClick: (V) => {
        const ne = v == null ? void 0 : v.zoomBlock;
        !ne || v != null && v.pointerTaken || !W || Xe(W.highlight.region) === "figure" && (V.preventDefault(), ne(W.itemId));
      },
      onPointerLeave: (V) => {
        V.pointerType === "mouse" && Ee(null);
      },
      style: {
        width: t,
        height: pe,
        minHeight: pe
      },
      children: [
        o ? /* @__PURE__ */ h(
          Gd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !M,
            customTextRenderer: C,
            renderAnnotationLayer: !1,
            className: vl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Mr,
                style: { width: t, height: G }
              }
            ),
            onLoadSuccess: (V) => {
              try {
                const ne = V.getViewport({ scale: 1 });
                if (ne.width > 0) {
                  const Q = ne.height / ne.width;
                  ce(Q);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              io(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Mr,
            style: { width: t, height: G },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        le ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: le,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && k ? /* @__PURE__ */ h(
          ry,
          {
            layoutPage: g,
            pageState: p,
            width: t,
            height: G
          }
        ) : null,
        o && k && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(sy, { targets: ae, edits: T, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ h(
          by,
          {
            target: $,
            page: { width: t, height: G },
            edit: S,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (b != null && b.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ae.filter((V) => b.has(V.itemId)).map((V) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": V.itemId,
            style: { left: V.rect.left, top: V.rect.top, height: V.rect.height }
          },
          V.itemId
        )) }) : null,
        o && I && M ? /* @__PURE__ */ h(
          _s,
          {
            source: I.source,
            page: e,
            width: t,
            height: G,
            fontFamily: I.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (fe = v == null ? void 0 : v.pageLayers) == null ? void 0 : fe.map((V) => /* @__PURE__ */ h(Cr, { children: V.render({ page: e, width: t, height: G, pane: P, active: o }) }, V.id)),
        /* @__PURE__ */ h(
          Kg,
          {
            target: o && !(v != null && v.pointerTaken) && (W == null ? void 0 : W.itemId) !== ($ == null ? void 0 : $.itemId) ? W : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: W && (b == null ? void 0 : b.get(W.itemId)) || 0,
            onEdit: E,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: J == null ? void 0 : J.rect,
            placement: J == null ? void 0 : J.placement,
            tailTop: J == null ? void 0 : J.tailTop
          }
        )
      ]
    }
  );
}
const Dy = hn(Oy);
function By(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function io(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const co = 5, Fy = "120% 0px", zy = 120, Hy = "25% 0px";
let ii = 1;
const ci = /* @__PURE__ */ new WeakMap();
function Uy(e) {
  if (!e) return 0;
  const t = ci.get(e);
  if (t) return t;
  const n = ii;
  return ii += 1, ci.set(e, n), n;
}
function jy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Wy = Yd(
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
    onMissingPart: g,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: b = null,
    hoveredRegionId: S = null,
    onHoverRegion: T,
    liveTranslation: E,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: I
  }, M) {
    dl();
    const { file: x, loading: C, error: B } = wh(n, r), D = `${n}\0${Uy(x)}`, U = N(D);
    U.current = D;
    const [H, q] = A(null), K = j(() => {
      const F = hh(x);
      if (!F) return null;
      if ("ranged" in F) {
        const Z = ul(F.ranged, {
          onFailure: () => q({ identity: D, retry: Z.retry })
        });
        return { range: Z };
      }
      return F;
    }, [x, n]), ee = (H == null ? void 0 : H.identity) === D ? H : null, [se, G] = A(0), pe = se > 0;
    O(() => {
      if (!(!ee || !g))
        return g(t, { opened: pe, retry: () => {
          q(null), ee.retry();
        } }), () => g(t, null);
    }, [ee, g, pe, t]);
    const [le, ae] = A(""), [re, be] = A(null), [Se, ye] = A(480), Ee = N(null), W = N(0), z = j(() => jy(), []), $ = j(() => ({
      cMapUrl: dn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: dn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: ll,
      disableAutoFetch: !0
    }), []);
    fs(M, () => re, [re]), O(() => {
      const F = (me) => {
        W.current = me, ye(me);
      }, Z = (me) => {
        const ie = vm(me, W.current);
        if (ie !== "ignore") {
          if (Ee.current && clearTimeout(Ee.current), ie === "immediate") {
            F(me);
            return;
          }
          Ee.current = setTimeout(() => F(me), El);
        }
      }, te = !!(c && c >= 80);
      Z(te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ne = !te && i && typeof ResizeObserver < "u" ? new ResizeObserver((me) => {
        var ie, ze;
        Z(((ze = (ie = me[0]) == null ? void 0 : ie.contentRect) == null ? void 0 : ze.width) ?? i.clientWidth);
      }) : null;
      return Ne && i && Ne.observe(i), () => {
        Ne == null || Ne.disconnect(), Ee.current && clearTimeout(Ee.current);
      };
    }, [c, i, s]);
    const J = j(
      () => ym(Se, o),
      [Se, o]
    ), [ue, de] = A(() => /* @__PURE__ */ new Map()), [ce, ve] = A(() => /* @__PURE__ */ new Set()), [fe, V] = A(() => /* @__PURE__ */ new Set()), ne = N(/* @__PURE__ */ new Map()), Q = N(null), ge = N(null), [oe, we] = A(() => /* @__PURE__ */ new Set()), Pe = N(/* @__PURE__ */ new Map()), xe = L((F, Z) => {
      de((te) => {
        if (te.get(F) === Z) return te;
        const he = new Map(te);
        return he.set(F, Z), he;
      });
    }, []), Re = L((F, Z) => {
      const te = ne.current, he = te.get(F), Ne = [Q.current, ge.current];
      if (he)
        for (const me of Ne)
          try {
            me == null || me.unobserve(he);
          } catch {
          }
      if (Z) {
        te.set(F, Z);
        for (const me of Ne)
          try {
            me == null || me.observe(Z);
          } catch {
          }
      } else
        te.delete(F);
    }, []), Ae = N(/* @__PURE__ */ new Map()), Ue = L((F) => {
      const Z = Ae.current;
      let te = Z.get(F);
      return te || (te = (he) => Re(F, he), Z.set(F, te)), te;
    }, [Re]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = Pe.current, Z = new IntersectionObserver(
        (te) => {
          const { entering: he, leaving: Ne } = ag(te, (me) => ne.current.get(me));
          if ((he.length || Ne.length) && ve((me) => {
            let ie = null;
            for (const ze of he)
              me.has(ze) || (ie = ie || new Set(me), ie.add(ze));
            for (const ze of Ne)
              me.has(ze) && (ie = ie || new Set(me), ie.delete(ze));
            return ie || me;
          }), he.length) {
            for (const me of he) {
              const ie = F.get(me);
              ie && (clearTimeout(ie), F.delete(me));
            }
            V((me) => {
              let ie = null;
              for (const ze of he)
                me.has(ze) || (ie = ie || new Set(me), ie.add(ze));
              return ie || me;
            });
          }
          for (const me of Ne)
            F.has(me) || F.set(me, setTimeout(() => {
              F.delete(me), V((ie) => {
                if (!ie.has(me)) return ie;
                const ze = new Set(ie);
                return ze.delete(me), ze;
              });
            }, zy));
        },
        { root: i, rootMargin: Fy, threshold: 0 }
      );
      Q.current = Z;
      for (const te of ne.current.values())
        try {
          Z.observe(te);
        } catch {
        }
      return () => {
        Z.disconnect(), Q.current === Z && (Q.current = null);
        for (const te of F.values()) clearTimeout(te);
        F.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = new IntersectionObserver(
        (Z) => {
          we((te) => {
            let he = null;
            for (const Ne of Z) {
              const me = Hr(Ne.target);
              !Number.isFinite(me) || Ne.isIntersecting === te.has(me) || (he = he || new Set(te), Ne.isIntersecting ? he.add(me) : he.delete(me));
            }
            return he || te;
          });
        },
        { root: i, rootMargin: Hy, threshold: 0 }
      );
      ge.current = F;
      for (const Z of ne.current.values())
        try {
          F.observe(Z);
        } catch {
        }
      return () => {
        F.disconnect(), ge.current === F && (ge.current = null);
      };
    }, [i]);
    const Ze = !!i && typeof IntersectionObserver < "u";
    Ie(() => {
      G(0), ae(""), ve(/* @__PURE__ */ new Set()), V(/* @__PURE__ */ new Set()), de(/* @__PURE__ */ new Map()), ne.current.clear();
      const F = Pe.current;
      for (const Z of F.values()) clearTimeout(Z);
      F.clear(), k == null || k(0, t);
    }, [D, k, t]);
    const tt = L(
      (F) => {
        if (U.current !== D) return;
        const Z = F.numPages;
        G(Z), ae(""), k == null || k(Z, t), f == null || f({ numPages: Z, pane: t }), y && typeof F.getPage == "function" && y(F, t), m && typeof F.getOutline == "function" && og(F).then((te) => {
          U.current === D && m(te, t);
        }, () => {
        });
      },
      [D, f, m, y, k, t]
    ), je = L(
      (F) => {
        if (U.current !== D) return;
        const Z = (F == null ? void 0 : F.message) || "PDF 解析失败";
        ae(Z), G(0), k == null || k(0, t), p == null || p(F, t);
      },
      [D, p, k, t]
    ), Be = j(
      () => se > 0 ? Array.from({ length: se }, (F, Z) => Z + 1) : [],
      [se]
    );
    O(() => {
      typeof IntersectionObserver < "u" || V(new Set(Be));
    }, [Be]);
    const nt = j(
      () => Qe(w, b, t),
      [w, b, t]
    ), rt = j(() => {
      const F = /* @__PURE__ */ new Map();
      for (const Z of v) {
        const te = Qe(Z, b, t);
        if (!te) continue;
        const he = F.get(te.box.page) || [];
        he.push(te), F.set(te.box.page, he);
      }
      return F;
    }, [t, b, v]), ot = j(() => {
      const F = /* @__PURE__ */ new Set();
      if (!S) return F;
      for (const [Z, te] of rt)
        te.some((he) => he.itemId === S) && F.add(Z);
      return F;
    }, [S, rt]), st = j(() => {
      if (se === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (ce.size === 0) {
        const he = Math.min(se, co * 2 + 1);
        return new Set(Array.from({ length: he }, (Ne, me) => me + 1));
      }
      const Z = /* @__PURE__ */ new Set(), te = l === "off" ? co : co * 2;
      for (const he of ce)
        for (let Ne = -te; Ne <= te; Ne++) {
          const me = he + Ne;
          me >= 1 && me <= se && Z.add(me);
        }
      return Z;
    }, [se, Be, i, s, ce, l]), Jt = !n || !!B || !!le, Y = n && (B || le) || a;
    return /* @__PURE__ */ _(
      "section",
      {
        ref: be,
        className: `reader-panel ${Ve}${s ? "" : " is-hidden"}`,
        [Ce]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          I ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: I }) : null,
          P ? /* @__PURE__ */ _("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Jt && !C ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Y }) : null,
          C ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          K && !B ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${J}px` },
              children: /* @__PURE__ */ h(
                Zd,
                {
                  file: K,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: tt,
                  onLoadError: je,
                  className: "reader-react-pdf-document",
                  children: Be.map((F) => {
                    if (st.has(F))
                      return /* @__PURE__ */ h(
                        Dy,
                        {
                          pane: t,
                          pageNumber: F,
                          width: J,
                          devicePixelRatio: z,
                          active: fe.has(F),
                          textLayer: !Ze || oe.has(F),
                          syncedMinHeight: (u == null ? void 0 : u.get(F)) || 0,
                          onMetrics: d,
                          cachedAspect: ue.get(F),
                          onAspectChange: xe,
                          sentinelRef: Ue(F),
                          regionHighlight: (nt == null ? void 0 : nt.box.page) === F ? nt : null,
                          regionTargets: rt.get(F),
                          hoveredRegionId: S && ot.has(F) ? S : null,
                          onHoverRegion: T,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(F - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(F - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Pp(E, F - 1)
                        },
                        `${t}-${F}`
                      );
                    const te = ue.get(F) ?? Yl, he = Math.max(120, Math.floor(J * te)), Ne = Math.max(he, Math.ceil((u == null ? void 0 : u.get(F)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ue(F),
                        [_e]: F,
                        [Ce]: t,
                        [Fr]: he,
                        className: `${Ts} is-placeholder`,
                        style: {
                          width: J,
                          height: Ne,
                          minHeight: Ne
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Mr,
                            style: { width: J, height: he },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${F}`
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
), li = hn(Wy), qy = 2e3, Ky = 6, Vy = 500, ui = "reader-react-resizing";
function Xy(e, t) {
  const n = N(null), r = N(null);
  Ie(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const b = Yy(e), S = an(e, b);
      if (!S) return;
      a = { pane: b, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, m = f, y = 0, g = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((b) => {
      let S = !1;
      for (const T of b) {
        const E = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== E && (S = !0), p.set(T.target, E);
      }
      S && zt(e, c, "auto", i);
    }), w = () => {
      var b;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(ui);
      for (const S of di) e.removeEventListener(S, w);
      ((b = r.current) == null ? void 0 : b.stop) === w && (r.current = null);
    }, v = () => {
      zt(e, c, "auto", i);
      const b = e.scrollHeight;
      y = b === m ? y + 1 : 0, m = b;
      const S = performance.now() - g;
      y >= Ky && (b !== f || S > Vy) || S > qy ? w() : u = requestAnimationFrame(v);
    };
    for (const b of di) e.addEventListener(b, w, { passive: !0 });
    for (const b of Array.from(e.children)) k == null || k.observe(b);
    e.classList.add(ui), r.current = { ...a, stop: w }, d = setTimeout(() => {
      d = null, g = performance.now(), f = e.scrollHeight, m = f, y = 0, u = requestAnimationFrame(v);
    }, El);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Yy(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ce) || null;
  }
  return null;
}
const di = ["wheel", "touchstart", "keydown", "pointerdown"], Jy = 3;
function Jl(e, t) {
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
      if (Math.hypot(l, u) < Jy) return;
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
function Gy(e) {
  O(() => {
    if (e)
      return Jl(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${Ve}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Zy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Qy(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Ve)) && ((n = e.hasAttribute) != null && n.call(e, Ce)));
}
function eb(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Qy(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${Ve}[${Ce}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Zy(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function tb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function nb(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const fi = 12;
function Ls(e) {
  return Array.from(e.querySelectorAll(`.${Ve}[${Ce}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function rb(e) {
  const t = e.getBoundingClientRect();
  return Ls(e).map((n) => {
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
function ob(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function sb(e, t) {
  return e ? Ls(e).find((n) => n.getAttribute(Ce) === t) ?? null : null;
}
function ab({ shellEl: e }) {
  const [t, n] = A([]), r = N(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = rb(e);
      n((i) => ob(i, a) ? i : a);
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
        for (const d of Ls(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(ib, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function ib({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - fi * 2), r = tb(e, n), o = N(null);
  if (!r) return null;
  const s = (f) => {
    const m = sb(t, e.pane);
    m && (m.scrollLeft = f);
  }, a = (f) => {
    var m, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (m = f.currentTarget).setPointerCapture) == null || y.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || s(m.startScroll + nb(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, y, g;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (g = (y = f.currentTarget).releasePointerCapture) == null || g.call(y, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), y = f.clientX - m.left, g = e.width * 0.8;
    s(e.scrollLeft + (y < r.offset ? -g : g));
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
      style: { left: e.left + fi, width: n },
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
function Gl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function cb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function lb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ _("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Gl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Sr, { ...Le, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(vf, { ...Le, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ _("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ _(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(Sr, { ...Le, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ _(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(gt, { ...Le, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function hi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = cb(t), s = [e === "compare" ? "对比" : "正在读", r, Gl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ _("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function ub({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Ie(() => {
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
  }, [e]), /* @__PURE__ */ _("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(hi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(hi, { role: "reading", ...n }) }) : null
  ] });
}
const db = () => () => {
}, mi = () => null;
function fb({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function hb(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function mb(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function pb(e) {
  const t = He(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, y = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Bt, g = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, b = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, T = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, R = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, I = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, M = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), x = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), C = t == null ? void 0 : t.onPdfOutline, B = t == null ? void 0 : t.onPdfDocument, D = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], H = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [K, ee] = A(null), se = Vt(
    q ? q.subscribe : db,
    q ? () => q.get().itemId : mi,
    q ? () => q.get().itemId : mi
  ), G = q ? se : K, pe = L((W) => {
    q ? q.set(W, "pdf") : ee(W);
  }, [q]), le = fb({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), re = Number.isFinite(p) && p > 0 ? hb(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !le.compareMode && g === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Xy(m, re), eb(m, le.compareMode), Gy(m);
  const [be, Se] = A({}), ye = L((W, z) => {
    Se(($) => ({ ...$, [W]: z }));
  }, []), Ee = [le.showSource && be.source, le.showTranslated && be.translated].filter((W) => !!W);
  return /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ _(
      "div",
      {
        ref: f,
        className: wl,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter($r).length,
        "data-reader-metadata-ready": H ? "true" : "false",
        children: [
          /* @__PURE__ */ _(
            "main",
            {
              className: `${Ss} reader-mode-${le.mode}`,
              "data-reader-mode": le.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ h(
                  li,
                  {
                    pane: "source",
                    url: T,
                    preloadedFile: P,
                    userZoom: y,
                    visible: le.showSource,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: g,
                    rowHeights: le.compareMode ? k : void 0,
                    onMetrics: M,
                    emptyLabel: b ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: x,
                    onOutline: S ? void 0 : C,
                    onDocument: S ? void 0 : B,
                    onMissingPart: ye,
                    activeRegion: D,
                    regions: (S == null ? void 0 : S.regions) ?? U,
                    readerMetadata: H,
                    hoveredRegionId: G,
                    onHoverRegion: pe,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? mb(s) : "",
                    paneAction: d && le.showTranslated ? /* @__PURE__ */ _(Me, { children: [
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
                  li,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: I,
                    userZoom: y,
                    visible: le.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: g,
                    rowHeights: le.compareMode ? k : void 0,
                    onMetrics: M,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: x,
                    onOutline: E ? void 0 : C,
                    onDocument: E ? void 0 : B,
                    onMissingPart: ye,
                    activeRegion: D,
                    regions: U,
                    readerMetadata: H,
                    hoveredRegionId: G,
                    onHoverRegion: pe,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(ab, { shellEl: m }),
          S ? /* @__PURE__ */ h(ub, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    Ee.length ? /* @__PURE__ */ _("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Ee.every((W) => W.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(X, { variant: "ghost", size: "sm", onClick: () => Ee.forEach((W) => W.retry()), children: "重试" })
    ] }) : null
  ] });
}
const gb = 72, nr = 1500, yb = 2e3, bb = 1200;
function wb(e, t) {
  return e - t < gb;
}
function vb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function kb(e, t) {
  const [n, r] = A(!0), o = N(null), s = N(!1), a = N(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var b;
    const u = (b = e.current) == null ? void 0 : b.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (wb(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(nr)));
    }, y = () => {
      s.current && (s.current = !1, c(nr));
    }, g = (S) => {
      a.current = S.target instanceof Element && vb(S.target), a.current && (i(), r(!0));
    }, p = (S) => {
      var R;
      const T = S.relatedTarget;
      if (T instanceof Node && ((R = e.current) != null && R.contains(T))) return;
      const E = a.current;
      a.current = !1, E && !s.current && c(nr);
    }, k = () => {
      s.current || (r(!0), c(nr));
    }, w = () => {
      a.current = !1;
    }, v = e.current;
    return c(yb), v == null || v.addEventListener("focusin", g), v == null || v.addEventListener("focusout", p), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", g), v == null || v.removeEventListener("focusout", p), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = N(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(bb)));
  }, [t, c]), n;
}
const Sb = [
  { id: "source", label: "原文", Icon: Xc },
  { id: "compare", label: "对照", Icon: Yc },
  { id: "translated", label: "译文", Icon: Jc }
];
function Tb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Eb(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Cs({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = Sb.map(({ id: c, label: l, Icon: u }) => {
    const d = Eb({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: kf,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function $s({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Tb(e.state);
    return /* @__PURE__ */ _("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ _(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Sf, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ _(
        X,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Tf, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ _(
    X,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Ef, { ...ke, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Mb(e) {
  const t = He(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = N(null), i = kb(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ _("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ _("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Cs({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: m, pick: y }) => /* @__PURE__ */ _(Cr, { children: [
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
              children: /* @__PURE__ */ h(u, { ...ke, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h($s, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Zl({ children: e }) {
  const [t, n] = A(!1), r = N(null), o = () => n(!1);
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
  }, [t]), /* @__PURE__ */ _("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(Mf, { ...ke, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function pt({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ _(X, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ _("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(X, { className: r, ...o, children: n });
}
const Ql = [];
function xb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Ql;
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
function pi(e, t) {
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
function Rb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Ib(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Pb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Nb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Ab(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function _b(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Lb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Wr = Kt(null), eu = Kt(null);
function Cb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Wr.Provider, { value: r, children: n });
}
function Ge() {
  const e = Mt(Wr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const $b = () => () => {
}, gi = () => Ql;
function Ob(e) {
  return Vt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function bn() {
  var t;
  const e = (t = Mt(Wr)) == null ? void 0 : t.store;
  return Vt((e == null ? void 0 : e.subscribe) ?? $b, (e == null ? void 0 : e.getSnapshot) ?? gi, (e == null ? void 0 : e.getSnapshot) ?? gi);
}
function ut(e) {
  var s;
  const t = (s = Mt(Wr)) == null ? void 0 : s.store, n = Mt(eu);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Db extends Jd {
  constructor() {
    super(...arguments);
    dt(this, "state", { failed: !1 });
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
const Bb = hn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Me, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Db, { id: n, children: /* @__PURE__ */ h(Fb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Fb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(eu.Provider, { value: r, children: n });
}
let rr = null;
function zb() {
  return rr || (rr = import("marked").catch((e) => {
    throw rr = null, e;
  })), rr;
}
function Hb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Ub(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Hb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function tu(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await zb(), { text: a, slots: i } = sl(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await al(c, i) : c;
        o && Ub(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const At = "draft";
function or(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function nu(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function jb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [s, a] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, y] = A(0), g = L(() => y((I) => I + 1), []), p = N(t);
  p.current = t;
  const k = N(r);
  k.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let I = !0;
    return e.list(t).then(
      (M) => {
        I && (o(or(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!I) return;
        const x = M instanceof Error ? M.message : String(M);
        u(x), f({ status: "failed", message: x });
      }
    ), () => {
      I = !1;
    };
  }, [e, t, n, m]);
  const w = (I) => {
    throw u(I instanceof Error ? I.message : String(I)), I;
  }, v = L(async (I, M, x) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: I, body: M, ...x ? { source: x } : {} }).catch(w);
    return p.current === t && o((B) => or([...B.filter((D) => D.id !== C.id), C])), C;
  }, [e, t]), b = L(async (I, M) => {
    if (!e) return null;
    u("");
    const x = await e.update(t, I, { body: M }).catch(w);
    return p.current === t && o((C) => or(C.map((B) => B.id === x.id ? x : B))), x;
  }, [e, t]), S = L(async (I, M) => {
    if (e) {
      if (I === At) {
        if (!i) return;
        const x = await v(i, M);
        c(null), a({ id: x.id, editing: !1 });
        return;
      }
      await b(I, M), a({ id: I, editing: !1 });
    }
  }, [e, i, v, b]), T = L(async (I) => {
    if (I === At) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, I).catch(w), o((M) => M.filter((x) => x.id !== I)), a((M) => (M == null ? void 0 : M.id) === I ? null : M));
  }, [e, t]), E = L(async (I, M) => {
    const x = k.current.find((B) => B.id === I);
    if (!e || !x) return;
    const C = (B) => o((D) => or(D.map((U) => U.id === I ? { ...U, anchor: B } : U)));
    u(""), C(M);
    try {
      await e.update(t, I, { anchor: M });
    } catch (B) {
      if (p.current !== t) return;
      C(x.anchor), u(`便签没挪成：${B instanceof Error ? B.message : String(B)}`);
    }
  }, [e, t]), R = L((I) => {
    c(I), a({ id: At, editing: !0 });
  }, []), P = L(() => {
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
      reload: g,
      create: v,
      save: S,
      updateBody: b,
      move: E,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: R,
      close: P
    }),
    [e, r, s, i, l, d, g, v, S, b, E, T, R, P]
  );
}
const Wb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function qb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Wb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Os({ body: e, onCite: t }) {
  const n = N(null);
  return tu(n, j(() => qb(e), [e])), /* @__PURE__ */ h(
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
function Uo({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? At, [i, c] = A((e == null ? void 0 : e.body) ?? ""), [l, u] = A(!1);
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
  return /* @__PURE__ */ _(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${nu(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ _("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Gc, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(gt, { ...Le, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ _("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Vn,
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
          /* @__PURE__ */ _("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(X, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ _(Me, { children: [
          /* @__PURE__ */ h(Os, { body: e.body, onCite: s }),
          /* @__PURE__ */ _("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ _(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Tr, { ...Le, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Dr, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Vc, { ...Le, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function Kb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const ru = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), lo = /* @__PURE__ */ new Map();
function Vb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = A(() => lo.get(s) ?? null), [c, l] = A("");
  O(() => {
    if (lo.has(s)) return;
    let d = !0;
    return Kb(t, n, e).then(
      (f) => {
        f && lo.set(s, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ _(Me, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: ru(e) }),
    a ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Os, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(X, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function Xb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, y = ru(c), g = () => {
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
      toggle: (k) => s(k ? m : null),
      body: () => /* @__PURE__ */ h(Vb, { mark: c, port: n, documentId: r, onOpen: g, onCite: i }),
      away: g
    };
  });
}
const Yb = 34, Jb = 222, Gb = 372, Zb = 28, Qb = 10, ew = 600, jo = (e) => e === "wide" || e === "split";
function wr(e, t = "right") {
  const n = Math.min(Gb, Math.floor(e) - Zb);
  return n >= Jb ? { room: "wide", side: t, width: n } : Math.floor(e) - Qb >= Yb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function ou(e) {
  const t = e == null ? void 0 : e.closest(`.${Ve}`);
  if (!e || !t) return wr(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= ew && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? wr(r.left - o.left, "left") : wr(o.right - r.right);
}
function yi(e, t = null) {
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
function tw(e, { at: t, gap: n, open: r }) {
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
function nw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function rw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const ow = "retainpdf:reader:favorites:v1:", sw = 500, Ds = 2e3;
function Bs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function su(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ow}${t}` : "";
}
function aw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ds), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ln(e, t = Bs()) {
  const n = su(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = aw(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Wo = /* @__PURE__ */ new Set();
function iw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Wo.add(n), () => {
    Wo.delete(n);
  };
}
function au(e, t, n) {
  const r = su(e), o = t.slice(0, sw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Wo]) s(e);
  return o;
}
function cw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ds);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function lw(e, t, { storage: n = Bs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = dw } = {}) {
  const s = Ln(e, n), a = `${t.text || ""}`.trim().slice(0, Ds), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || cw(s, a, i) ? s : au(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function uw(e, t, n = Bs()) {
  return au(e, Ln(e, n).filter((r) => r.id !== t), n);
}
function dw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function fw(e) {
  const [t, n] = A(() => Ln(e));
  O(() => (n(Ln(e)), iw(e, () => n(Ln(e)))), [e]);
  const r = L(
    (s) => n(lw(e, s)),
    [e]
  ), o = L((s) => n(uw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const sr = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function hw(e, t) {
  const [n, r] = A([]), [o, s] = A(""), [a, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = L(() => l((y) => y + 1), []), d = N(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (g) => {
        y || (r(g), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (g) => {
        if (y) return;
        const p = (g == null ? void 0 : g.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: sr(g) }), p || s(`高亮没读出来：${sr(g)}`);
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
    const g = { ...y, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, g]);
    try {
      const p = await e.create(t, y);
      return r((k) => k.map((w) => w.id === g.id ? p : w)), p;
    } catch (p) {
      return r((k) => k.filter((w) => w.id !== g.id)), s(sr(p)), null;
    }
  }, [e, t]), m = L(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let g;
    r((p) => (g = p.find((k) => k.id === y), p.filter((k) => k.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (g && r((k) => [...k, g]), s(sr(p)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: m, error: o, load: a, reload: u }), [n, f, m, o, a, u]);
}
const Cn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function iu(e, t) {
  const n = Cn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Cn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function cu(e) {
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
function mw({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && iu(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Cn(i.text),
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
      quote: Cn(i.anchor.selectedText),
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
      quote: Cn(i.text),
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
function rI(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function pw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function gw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function oI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of pw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(gw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const sI = "page", yw = "retainpdf:reader:annotation-draft:v1:", bi = /* @__PURE__ */ new Map();
function bw(e) {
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
function ww(e) {
  const t = bi.get(e);
  if (t) return t;
  const n = `${yw}${e}:`, r = e ? bw(n) : /* @__PURE__ */ new Map(), o = {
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
  return bi.set(e, o), o;
}
const uo = (e, t) => e.trim() === t.trim();
function vw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = ww(e), m = N({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const y = N(/* @__PURE__ */ new Map()), g = N(/* @__PURE__ */ new Map()), p = N(/* @__PURE__ */ new Map()), k = N(/* @__PURE__ */ new Set()), w = L((T) => {
    const { key: E } = T, R = () => g.current.has(E) ? g.current.get(E) : (m.current.annotations.find((x) => x.key === E) ?? T).note, P = async () => {
      const x = f.get(E);
      if (!x || k.current.has(E)) return;
      const C = R(), B = (C == null ? void 0 : C.body) ?? "";
      let D = x.text.trim(), U = !1;
      if (!(uo(D, x.base) && !p.current.has(E)) && !uo(D, B)) {
        if (B.trim() && !uo(B, x.base) && B.trim() !== p.current.get(E) && (D = D ? `${B.trim()}

${D}` : B.trim(), U = !0), C)
          D ? g.current.set(E, await a(C.id, D)) : T.highlight && (await i(C), g.current.set(E, null));
        else if (D && T.highlight) {
          const { status: K } = m.current.notesLoad;
          if (m.current.documentId === e && K !== "ready") throw new Error(K === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(E, await s(cu(T.highlight), D));
        }
        p.current.set(E, D);
      }
      const q = f.get(E);
      q && q.text !== x.text ? f.set(E, { text: U ? `${D}

${q.text}` : q.text, base: D }) : f.set(E, null), U && d((K) => ({ ...K, [E]: (K[E] ?? 0) + 1 }));
    }, I = (y.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((x) => {
        if (!(E in x)) return x;
        const { [E]: C, ...B } = x;
        return B;
      }),
      (x) => {
        throw l((C) => ({ ...C, [E]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    y.current.set(E, I);
    const M = () => {
      y.current.get(E) === I && (y.current.delete(E), g.current.delete(E));
    };
    return I.then(M, M), I;
  }, [e, f, s, a, i]), v = L(async (T) => {
    k.current.add(T.key);
    const E = y.current.get(T.key);
    if (!E) return T.note;
    let R = T.note;
    return await E.catch(() => {
    }).then(() => {
      g.current.has(T.key) && (R = g.current.get(T.key));
    }), R;
  }, []), b = L((T, E) => {
    if (!E) {
      k.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: R, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return O(() => {
    if (S)
      for (const T of f.keys()) {
        const E = m.current.annotations.find((R) => R.key === T);
        E && w(E).catch(() => {
        });
      }
  }, [S, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: w, close: v, closed: b }), [f, c, u, w, v, b]);
}
const kw = 6e3;
function Sw(e) {
  const [t, n] = A(null), r = N(0), o = N(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), kw);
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
const St = "annotations", lu = Kt(null);
function Jn() {
  const e = Mt(lu);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Tw() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Ew({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, closePanel: o, activePanel: s, shellEl: a } = Ge(), i = j(Tw, []), c = hw(i.highlights, t), l = jb({ port: i.notes, documentId: t, resetKey: n }), { favorites: u, add: d, remove: f } = fw(n), m = j(
    () => mw({ highlights: c.highlights, notes: l.notes, favorites: u }),
    [c.highlights, l.notes, u]
  ), y = N(0), g = N({}), [p, k] = A(null), [w, v] = A(null), [b, S] = A(null), { removed: T, offerUndo: E, undo: R } = Sw(n), [P, I] = A(""), [M, x] = A(null), [C, B] = A(!1), D = j(() => ({ host: M, setHost: x, taken: C, setTaken: B }), [M, C]);
  O(() => {
    k(null), v(null), S(null), I("");
  }, [n]), O(() => {
    if (!P) return;
    const Q = setTimeout(() => I(""), 4e3);
    return () => clearTimeout(Q);
  }, [P]);
  const U = L((Q, ge) => {
    y.current += 1, k({ key: Q, from: ge, serial: y.current });
  }, []), H = s === St, [q, K] = A("all");
  O(() => {
    H || K("all");
  }, [H]);
  const ee = L((Q) => {
    if (H && q === Q) {
      o();
      return;
    }
    K(Q), H || r(St);
  }, [H, q, o, r]), { close: se, open: G } = l, pe = L((Q) => {
    S(Q), Q && (se(), v(null));
  }, [se]);
  O(() => {
    (G || w) && S(null);
  }, [G, w]);
  const le = j(() => ({ open: b, setOpen: pe }), [b, pe]), ae = L((Q) => {
    var we;
    const ge = `highlight:${Q.id}`;
    se(), v(ge);
    const oe = (we = a == null ? void 0 : a.closest(".reader-stage")) != null && we.querySelector(":scope > .reader-book") ? null : a;
    s !== St && oe && jo(ou(oe.querySelector(Dt(Q.page, Q.pane))).room) || (U(ge, "page"), K((Pe) => Pe === "quiz" ? "all" : Pe), r(St));
  }, [r, U, s, a, se]), re = !!(i.notes && t), { create: be, updateBody: Se, remove: ye } = l, Ee = L(async (Q) => {
    await ye(Q.id);
    const ge = c.highlights.some((oe) => iu(Q, oe)) ? "批注" : "笔记";
    E(ge, async () => {
      await be(Q.anchor, Q.body, Q.source);
    });
  }, [c.highlights, ye, be, E]), W = vw({
    documentId: t,
    canWrite: re,
    annotations: m,
    notesLoad: l.load,
    highlightsReady: c.load.status === "ready",
    create: be,
    updateBody: Se,
    removeNote: Ee
  }), { add: z, remove: $ } = c, { drafts: J, close: ue, closed: de } = W, ce = L(async (Q) => {
    var xe;
    const { key: ge, highlight: oe, favorite: we } = Q;
    if (we) {
      f(we.id), E("收藏", async () => d(we));
      return;
    }
    let Pe = !1;
    try {
      const Re = await ue(Q);
      if (!oe) {
        Re && await Ee(Re), Pe = !0;
        return;
      }
      const Ae = ((xe = J.get(ge)) == null ? void 0 : xe.text.trim()) || (Re == null ? void 0 : Re.body) || "";
      Re && await ye(Re.id);
      const Ue = (Re == null ? void 0 : Re.anchor) ?? cu(oe);
      Pe = await $(oe.id);
      let Ze = !Pe;
      if (!Pe && !Re) return;
      E(Pe ? "高亮" : "批注", async () => {
        const { id: tt, createdAt: je, ...Be } = oe;
        if (!Ze && !await z(Be)) throw new Error("高亮没存成");
        Ze = !0, Ae && await be(Ue, Ae, Re == null ? void 0 : Re.source);
      });
    } catch (Re) {
      throw I(`没删成：${Re instanceof Error ? Re.message : String(Re)}`), Re;
    } finally {
      de(ge, Pe);
    }
  }, [f, d, Ee, $, ye, z, be, E, J, ue, de]), ve = L(async (Q) => {
    const ge = m.find(({ note: oe }) => (oe == null ? void 0 : oe.id) === Q);
    ge != null && ge.note ? ge.highlight ? await Ee(ge.note) : await ce(ge) : await ye(Q);
  }, [m, ye, Ee, ce]), fe = j(() => ({ ...l, remove: ve }), [l, ve]), V = !!(i.highlights && t), ne = j(
    () => ({ canHighlight: V, canWrite: re, highlights: c, notes: fe, annotations: m, focus: p, point: U, editing: w, setEditing: v, annotate: ae, saver: W, remove: ce, removed: T, undo: R, offerUndo: E, top: D, view: q, toggleView: ee, margin: le, problem: P, bridge: g }),
    [V, re, c, fe, m, p, U, w, ae, W, ce, T, R, E, D, q, ee, le, P]
  );
  return /* @__PURE__ */ h(lu.Provider, { value: ne, children: e });
}
const Mw = hn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ew, { children: /* @__PURE__ */ h(Bb, { extensions: t }) });
});
function uu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function xw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function du(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => uu(o, t));
}
function Rw(e, t, n = 0.06) {
  var y, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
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
function Iw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Pw = 4200, Nw = 314, Aw = 1.1;
function _w(e) {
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
function Lw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Rw(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Nw, Math.round(s.width * r.width * Aw));
  return /* @__PURE__ */ _("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(Yn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    du(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Iw(i, s) }, c))
  ] });
}
function Cw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = N(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function $w({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = N(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = N(/* @__PURE__ */ new Map()), f = N(() => null);
  f.current = (w) => {
    var b, S;
    const v = w.itemId ? n.find((T) => T.itemId === w.itemId) : null;
    return ((b = Qe(v, r, "source")) == null ? void 0 : b.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((T) => T.page === w.page)) ?? null;
  };
  const m = N(() => null);
  m.current = (w, v) => {
    const b = w.itemId ? n.find((E) => E.itemId === w.itemId) : null, S = Qe(b, r, "translated"), T = S && S.box.page === v ? et(S, 1, 1) : null;
    return T ? [T] : null;
  };
  const y = L(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !s) return v;
    const b = w.page;
    return d.current.has(b) || d.current.set(b, s.getPage(b).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(b);
  }, [s]);
  O(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), Pw);
    return () => clearTimeout(w);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = L((w) => {
    const v = xw(w, a);
    if (!v) return;
    const { pane: b, page: S } = v;
    o(S, b, "出处");
    const T = Date.now();
    if (b === "translated") {
      const E = m.current(w, S);
      E ? l({ pane: b, page: S, boxes: E, serial: T }) : y(w).then((R) => l({ pane: b, page: S, boxes: R && w.blockBox ? [uu(w.blockBox, R)] : [], serial: T }));
      return;
    }
    y(w).then((E) => l({ pane: b, page: S, boxes: du(w, E), serial: T }));
  }, [o, y, a]), p = L(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && g(v);
  }, [u, t, g]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const b of v) i.current.set(b.ref, b);
      return v.map(_w);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && g(v);
    },
    preview: s ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ h(Lw, { pdf: s, citation: v, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, g, s, y]), flash: c, openRef: u && t ? p : null };
}
async function Fs(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return ky(s, t, r);
  const a = o ?? document.querySelector(`[${Ce}="${n}"] [${_e}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Sy(a, r);
}
const Ow = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, wi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Dw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Ow, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Bw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Bw(e) {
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
    t += wi.test(o) || wi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Fw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function vi(e) {
  return Fw.test(e);
}
function zw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Hw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (vi(c.text) || zw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) vi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Uw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? ki(a) : null;
    i && jw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = ki(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function ki(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function jw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const qo = ".textLayer, .reader-layout-page, .reader-html-page", ar = ".reader-layout-page", Si = "svg.reader-layout-math";
function Ko(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ww(e) {
  var t, n;
  return ((t = Ko(e.startContainer)) == null ? void 0 : t.closest(qo)) ?? ((n = Ko(e.endContainer)) == null ? void 0 : n.closest(qo)) ?? null;
}
const qw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Kw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Vw(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Si}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Si))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", p = l.firstChild;
      let k = 0, w = g.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (w = e.endOffset), u = g.slice(k, w), m = l.getAttribute("y");
      let v = 0;
      try {
        v = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && qw.test(n) && Kw.test(u) && (n += " ");
    }
    n += u, r = m, o = y, s = f;
  }
  return n;
}
function Xw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Ko(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(ar)) ?? (n != null && n.querySelector(ar) ? n : null);
  if (r) {
    const o = r.matches(ar) ? [r] : [...r.querySelectorAll(ar)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Vw(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function fu(e) {
  return Dw(Xw(e));
}
const Yw = 4e3;
function Jw(e, t, n) {
  if (e.length) {
    const o = sg(e, n), s = o ? Is(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ti(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${_e}]`)) ?? null;
  return r ? { text: fu(e).slice(0, Yw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function qr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = Qe(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = et(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Gw({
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
  const l = e.getAttribute(Ce) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? s.find((y) => y.itemId === r) ?? null : null) ?? (d ? qr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Jw(a, s, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const Zw = 50, Vo = 1, Qw = 200;
function ev(e, t) {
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
function Ei(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Mi(e, t, n) {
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
const tv = 8;
function xi(e, t) {
  const n = Ei(e), r = Ei(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Mi(n.chars, r, !1), a = Mi(n.chars, r, !0), i = Math.min(tv, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function Ri(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function nv(e, t, n, r, o, s = 0) {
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
      const g = i < f ? f - i : i > y ? i - y : 0, p = a < d ? d - a : a > m ? a - m : 0, k = g * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function rv(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Vo), s = Math.min(r, n[1] + Vo);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function ov(e, t, n) {
  if (e.selection) {
    const a = xi(e.sourceText, e.selection);
    if (a) return Ri(t, a, "source");
    const i = t.every((c) => c.translated) ? xi(e.translatedText, e.selection) : null;
    return i ? Ri(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = nv(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const sv = 1200;
function av(e, t, n = sv) {
  return Promise.race([iv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function iv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Qw) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || $r(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Vo || i > Zw || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (y, g) => `${e.itemId}#${g + 1}`), l = ev(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((y) => ({ ...y, translated: null })), d = Qe(s, o, e.pane), f = d ? et(d, 1, 1) : null, m = ov(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return m ? rv(e, u, m) : e;
  } catch {
    return e;
  }
}
function cv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Ce}]`) ?? o).getAttribute(Ce) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function hu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), s = N(null), a = N(null);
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
      return cv(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ _(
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
        const f = vy(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ _("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Ii = 5e4, lv = 2e4;
function fo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function aI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function uv(e, t = null) {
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
function dv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function mu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function iI(e, t) {
  var r;
  const n = mu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function cI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function fv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? hv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function hv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function mv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = fv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: dv(o.selection, n),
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
function pv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: fo(e.question.text, Ii), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: fo(e.answer.text, Ii),
      thought: e.answer.thought ? fo(e.answer.thought, lv) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function gv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function yv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function bv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function wv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const vv = 50, pu = 2, ho = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function kv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Pi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Sv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = A(!1), [i, c] = A(ho), [l, u] = A(!1), [d, f] = A(""), [m, y] = A("idle"), [g, p] = A(null), [k, w] = A(0), [v, b] = A([]), S = L((W) => {
    p(W), b([]);
  }, []), T = L((W) => b((z) => [...z, W].slice(-pu)), []), [E, R] = A(() => /* @__PURE__ */ new Map()), P = N(/* @__PURE__ */ new Set()), I = N(/* @__PURE__ */ new Map()), M = (W) => {
    if (!W) return null;
    const z = I.current.get(W);
    return z || (x.current.records.some(($) => $.message_id === W) ? W : null);
  }, x = N(i);
  x.current = i;
  const C = N(t);
  C.current = t;
  const B = N(0), D = L(async (W, z, $, J = []) => {
    if (!r) return;
    const ue = await r.messages(W.conversation_id, { limit: vv, ...$ ? { beforeSeq: $ } : {} }), de = [...ue.messages, ...J];
    B.current += 1;
    const ce = {
      conversation: W,
      main: z ?? W,
      records: de,
      compactions: ue.compactions || [],
      hasMore: ue.has_more,
      key: `${W.conversation_id}:${B.current}`,
      initial: mv(de, ue.compactions || [], C.current.documentId)
    };
    x.current = ce, c(ce);
  }, [r]), U = L(async () => {
    a(!0);
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) === "main" && W.status !== "archived")) {
      u(!0), f("");
      try {
        const z = await r.main(C.current.documentId || void 0);
        await D(z, z);
      } catch (z) {
        f(z instanceof Error ? z.message : String(z));
      } finally {
        u(!1);
      }
    }
  }, [r, D]), H = L((W) => {
    S(W), U();
  }, [U]), q = N(t.documentId);
  O(() => {
    q.current !== t.documentId && (q.current = t.documentId, x.current = ho, c(ho), S(null), R(/* @__PURE__ */ new Map()), I.current.clear(), s && U());
  }, [t.documentId, s, U]);
  const K = L(async () => {
    const W = x.current, z = W.records[0];
    if (!(!W.conversation || !z || !W.hasMore)) {
      u(!0);
      try {
        await D(W.conversation, W.main, z.seq, W.records);
      } finally {
        u(!1);
      }
    }
  }, [D]), ee = L(async (W) => {
    const z = () => x.current.records.some(($) => $.message_id === W);
    for (let $ = 0; $ < 20 && !z() && x.current.hasMore; $ += 1) await K();
    for (const [$, J] of I.current) if (J === W) return $;
    return z() ? W : null;
  }, [K]), se = L(async (W) => {
    const $ = x.current.conversation;
    if (!r || !$) return;
    for (const fe of W.memoryIds) P.current.add(fe);
    let J = W.memoryIds;
    if (!J.length && o && W.startedAt) {
      const fe = yv(
        await o.list({ source_conversation_id: $.conversation_id, created_after: gv(W.startedAt) }).catch(() => []),
        P.current
      );
      for (const ne of fe) P.current.add(ne.id);
      J = fe.map((ne) => ne.id);
      const V = W.answerId;
      fe.length && V && R((ne) => new Map(ne).set(V, fe));
    }
    const ue = pv({ ...W, memoryIds: J }, C.current.documentId, kv(), M(W.editedFrom));
    let de;
    try {
      de = await r.append($.conversation_id, ue);
    } catch (fe) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(Pi(fe))) throw fe;
      await r.reopen($.conversation_id), de = await r.append($.conversation_id, ue);
    }
    const [ce, ve] = de.messages;
    W.questionId && ce && I.current.set(W.questionId, ce.message_id), W.answerId && ve && I.current.set(W.answerId, ve.message_id), c((fe) => {
      var V;
      return ((V = fe.conversation) == null ? void 0 : V.conversation_id) === $.conversation_id ? { ...fe, conversation: de.conversation, records: [...fe.records, ...de.messages] } : fe;
    }), n == null || n(de.messages), de.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => w((fe) => fe + 1), () => {
    });
  }, [r, o, n]), G = L(async (W) => {
    const z = x.current.conversation, $ = M(W);
    if (!r || !z || !$) return null;
    try {
      await r.supersede(z.conversation_id, $);
    } catch (de) {
      if (!/ask_message_superseded/.test(Pi(de))) throw de;
    }
    const J = x.current.records.find((de) => de.message_id === $), ue = x.current.records.findIndex((de) => de.message_id === $);
    return c((de) => ({ ...de, records: de.records.map((ce, ve) => ve >= ue && ue >= 0 && !ce.superseded_at ? { ...ce, superseded_at: "now" } : ce) })), (J == null ? void 0 : J.selection) ?? null;
  }, [r]), pe = L((W) => {
    se(W).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [se]), le = L(async (W) => {
    var J;
    const z = x.current, $ = z.main;
    if (!(!r || !$ || ((J = z.conversation) == null ? void 0 : J.kind) !== "main")) {
      f("");
      try {
        const ue = bv(z.records, W), de = await r.fork({
          parent_id: $.conversation_id,
          ...ue ? { forked_from_message_id: ue } : {},
          title: wv(W.text),
          ...C.current.documentId ? { document_id: C.current.documentId } : {}
        });
        await D(de, $);
      } catch (ue) {
        f(`开不了副对话：${ue instanceof Error ? ue.message : String(ue)}`);
      }
    }
  }, [r, D]), ae = L(async (W) => {
    const z = x.current.main;
    if (r)
      try {
        await D(await r.get(W), z);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, D]), re = L(async () => {
    const W = x.current.main;
    W && await D(W, W).catch(() => {
    });
  }, [D]), be = L(async () => {
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) !== "side")) {
      y("busy");
      try {
        await r.close(W.conversation_id), y("idle"), await re();
      } catch {
        y("failed");
      }
    }
  }, [r, re]), Se = L(async () => r != null && r.archived ? r.archived(C.current.documentId) : [], [r]), ye = L(async (W) => {
    f(""), S(null);
    try {
      await D(W, x.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [D, S]), Ee = L(async () => {
    const W = x.current.main;
    if (!r || !W) return;
    await r.archive(W.conversation_id);
    const z = await r.main(C.current.documentId || void 0);
    await D(z, z);
  }, [r, D]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: g,
    compacted: k,
    setPending: S,
    extras: v,
    addExtra: T,
    closingSide: m,
    notices: E,
    persistent: !!r,
    openMain: U,
    ask: H,
    close: L(() => a(!1), []),
    loadEarlier: K,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: pe,
    rewrite: G,
    fork: le,
    openSide: ae,
    backToMain: re,
    closeSide: be,
    archiveMain: Ee,
    listArchived: Se,
    viewArchived: ye,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ni(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = uv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Tv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = A([]), a = N(0), i = N(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var m, y;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && s((p) => [...p, ...g]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (g) => f(g.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (g) => f(g.map((p) => Ni(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Ni(m, c(), i.current)).filter((m) => !!m);
    f.length && s((m) => [...m.filter((y) => !f.some((g) => g.messageId === y.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Ev(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Mv(e, t, n) {
  var o;
  const r = mu(e);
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
function xv({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(gn, { ...Le, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Rv({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h(gn, { ...Le, "aria-hidden": !0 }),
    /* @__PURE__ */ _("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ _("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Iv = mn(() => import("./ReaderAskPanel-30TB8q_Z.js"));
function Pv({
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
  loadTranslatedPdf: g,
  currentPage: p,
  visibleMode: k,
  activePanel: w = null,
  panelHost: v = null
}) {
  const b = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((Y, F, Z) => {
    const te = Y ? s.find((me) => me.itemId === Y) : null, he = te ? Qe(te, a, F) : null, Ne = he && he.box.page === Z ? et(he, 1, 1) : null;
    return Ne ? { x: Ne.left, y: Ne.top } : null;
  }, [s, a]), T = Tv({ port: e, documentId: n, resetKey: l, pointOf: S }), E = Sv({ port: e, book: b, onAppended: T.addRecords }), R = $w({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: y.source, visibleMode: k }), [P, I] = A(null), [M, x] = A(null), C = L(
    (Y, F, Z, te) => Gw({
      pageElement: (Y == null ? void 0 : Y.closest(`[${_e}]`)) ?? null,
      clientX: F,
      clientY: Z,
      itemId: c(),
      selection: te,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), B = L(() => {
    var F;
    const Y = Ti(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !Y.text || !Y.element || !Y.rect ? null : C(Y.element, Y.rect.left + Y.rect.width / 2, Y.rect.top + Y.rect.height / 2, Y.text);
  }, [C]), [D, U] = A(null), [H, q] = A(null), K = N({ visible: E.visible, pending: E.pending, legacy: M });
  K.current = { visible: E.visible, pending: E.pending, legacy: M };
  const ee = N(0), se = L((Y) => {
    const F = ++ee.current;
    av(Y, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((Z) => {
      F === ee.current && G(Z);
    });
  }, [e, r, s, a, E.ask]), G = (Y) => {
    const { visible: F, pending: Z, legacy: te } = K.current;
    if (F && !te && Z && !Nv(Z, Y)) {
      U(Y);
      return;
    }
    U(null), x(null), E.ask(Y);
  };
  O(() => {
    (!E.pending || !E.visible) && U(null);
  }, [E.pending, E.visible]);
  const pe = j(() => D ? {
    label: Av(D),
    replace: () => {
      U(null), E.setPending(D);
    },
    ...E.extras.length < pu ? {
      add: () => {
        U(null), E.addExtra(D);
      }
    } : {},
    dismiss: () => U(null)
  } : null, [D, E.extras.length, E.setPending, E.addExtra]);
  O(() => {
    if (!e) return;
    const Y = (F) => {
      var he;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const Z = F.target;
      if ((he = Z == null ? void 0 : Z.closest) != null && he.call(Z, "input, textarea, select, [contenteditable='true']")) return;
      const te = B();
      te && (F.preventDefault(), F.stopImmediatePropagation(), se(te));
    };
    return window.addEventListener("keydown", Y, !0), () => window.removeEventListener("keydown", Y, !0);
  }, [e, B, se]);
  const le = N(y);
  le.current = y;
  const ae = N(g);
  ae.current = g;
  const re = L(async ({ page: Y, pane: F, region: Z, canvas: te }) => {
    const he = await Fs({ ...le.current, loadTranslated: () => {
      var Ne;
      return ((Ne = ae.current) == null ? void 0 : Ne.call(ae)) ?? Promise.resolve(null);
    } }, { page: Y, pane: F, region: Z, canvas: te });
    return new File([he], Ty(Y, Z), { type: "image/png" });
  }, []), [be, Se] = A(null), ye = N(E.pending);
  ye.current = E.pending;
  const Ee = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(xf, { ...Le, "aria-hidden": !0 }),
    run: () => {
      const Y = ye.current, F = (Y == null ? void 0 : Y.pane) || (k === "translated" ? "translated" : "source");
      return re({ page: (Y == null ? void 0 : Y.page) || p() || 1, pane: F, region: jr });
    }
  }], [re, p, k]), [W, z] = A(!1), [$, J] = A(""), ue = L(async (Y) => {
    z(!1), J("");
    try {
      const F = await re(Y), Z = C(Y.point.target, Y.point.x, Y.point.y, "");
      Se((te) => ({ id: ((te == null ? void 0 : te.id) || 0) + 1, files: [F] })), Z ? se({ ...Z, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (F) {
      J(F instanceof Error ? F.message : String(F));
    }
  }, [re, C, se]), de = L(() => z(!1), []), ce = L(() => {
    J(""), z((Y) => !Y);
  }, []), ve = L(async (Y) => {
    if (Y.threadId && (e != null && e.threads) && n) {
      try {
        const F = await e.threads.get(n, Y.threadId);
        x({ anchor: F.anchor || Y.anchor, messages: F.messages || [], mark: Y });
      } catch {
        x({ anchor: Y.anchor, messages: [], mark: Y });
      }
      return;
    }
    await fe(Y.messageId);
  }, [e, n]), fe = async (Y) => {
    x(null), await E.openMain();
    const F = Y ? await E.locate(Y) : null;
    F && q((Z) => ({ id: F, serial: ((Z == null ? void 0 : Z.serial) || 0) + 1 }));
  }, V = N(fe);
  V.current = fe;
  const ne = L((Y) => {
    var F;
    return void V.current((F = Y.source) == null ? void 0 : F.messageId);
  }, []), Q = j(() => t.enabled ? xv({
    anchorOf: (Y) => Mv(Y, S, k === "translated" ? "translated" : "source"),
    sourceOf: (Y) => {
      var te;
      const F = (te = E.view.conversation) == null ? void 0 : te.conversation_id, Z = Y ? E.storedIdOf(Y) : null;
      return F && Z ? { conversationId: F, messageId: Z } : null;
    },
    save: (Y, F, Z) => {
      t.create(Y, F, Z).then(
        (te) => I((he) => ({ note: te, error: "", serial: ((he == null ? void 0 : he.serial) || 0) + 1 })),
        (te) => I((he) => ({ note: null, error: te instanceof Error ? te.message : String(te), serial: ((he == null ? void 0 : he.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, E.view.conversation, E.storedIdOf]), ge = L((Y) => {
    u(Y.anchor.page, Y.anchor.pane, "笔记"), t.setOpen({ id: Y.id, editing: !1 }), I(null);
  }, [u, t.setOpen]), oe = L((Y) => {
    var te;
    if (!e) return [];
    const F = Ti(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null), Z = C(Y.target, Y.clientX, Y.clientY, F.element ? F.text : "");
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
        J(""), z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Z.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Ev(Z, o))
    }] : []] : [];
  }, [e, C, se, t.enabled, t.startDraft, o]), we = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => x(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(n, M.mark.threadId).catch(() => {
      }), T.removeMark(M.mark.key), x(null);
    } : void 0
  } : null, Pe = j(() => f ? (Y, F) => {
    f(Y, F ?? void 0), requestAnimationFrame(() => m(Y, "translated"));
  } : null, [f, m]), xe = L((Y) => Dl(s, Y), [s]), [Re, Ae] = A(0), Ue = L(({ mode: Y, width: F }) => {
    Ae(Y === "dock" ? Math.round(F) : 0);
  }, []), Ze = !E.persistent || !!E.view.conversation || !!E.error, [tt, je] = A(0);
  O(() => {
    if (!E.visible) return;
    je(p());
    let Y = 0;
    const F = () => {
      window.clearTimeout(Y), Y = window.setTimeout(() => je(p()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(Y);
    };
  }, [E.visible, p]);
  const Be = e && (E.visible && Ze || M) ? /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(
    Iv,
    {
      port: e,
      jobId: r,
      book: b,
      ask: E,
      legacy: we,
      onShowSelection: ({ page: Y, pane: F }) => u(Y, F, "提问"),
      onJumpToPage: (Y) => u(Y, void 0, "提问"),
      pageCount: d,
      onLayout: Ue,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Pe,
      canEditBlock: xe,
      attachTools: Ee,
      attachRequest: be,
      reading: tt > 0 ? { page: tt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: pe,
      focusMessage: H,
      extraAnswerActions: Q ? [Q] : void 0,
      citations: R.citations
    }
  ) }) : null, nt = L(() => I(null), []), rt = W || $ || P ? /* @__PURE__ */ _(Me, { children: [
    W ? /* @__PURE__ */ h(hu, { onDone: (Y) => void ue(Y), onCancel: de }) : null,
    $ ? /* @__PURE__ */ _("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => J(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ h(Rv, { saved: P, onShow: ge, onDone: nt })
  ] }) : null, ot = E.visible && Ze || !!M, st = E.close, Jt = L(() => {
    if (ot) {
      x(null), st();
      return;
    }
    E.openMain();
  }, [ot, st, E.openMain]);
  return { marks: T.marks, pointOf: S, onMark: ve, menuItems: oe, panel: Be, overlay: rt, cropping: W, toggleCrop: ce, open: E.openMain, toggle: Jt, showing: ot, reserveRight: ot ? Re : 0, enabled: !!e, backToConversation: ne, citationFlash: R.flash, openCitation: R.openRef };
}
function Nv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Av(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const _v = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Lv() {
  const e = Ge(), t = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Jn(), s = Pv({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: y, toggle: g, showing: p, reserveRight: k, backToConversation: w, citationFlash: v, openCitation: b } = s;
  O(() => (r.current = y ? { backToConversation: w, openCitation: b } : {}, () => {
    r.current = {};
  }), [r, y, w, b]);
  const { documentId: S } = e, T = j(
    () => t ? Xb({ marks: a, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: b }) : [],
    [a, i, t, S, o, c, b]
  ), E = j(() => y ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Tr,
      pressed: p,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Rf,
      place: "bottom",
      pressed: f,
      onClick: m
    }, {
      key: "asked",
      label: "问答",
      title: "问答：问整本书、翻这本书以前的对话",
      Icon: Tr,
      place: "corner",
      count: a.length,
      pressed: p,
      onClick: g
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: v ? ({ page: R, width: P, height: I, pane: M }) => /* @__PURE__ */ h(Cw, { flash: v, page: R, pane: M, width: P, height: I }) : void 0,
    shortcuts: _v,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [y, l, T, g, p, k, f, m, v, a.length]);
  return ut(E), /* @__PURE__ */ _(Me, { children: [
    u,
    d
  ] });
}
const Cv = { id: "ask", title: "提问", Component: Lv };
function $v({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = A(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = N({ entry: e, flush: s });
  l.current = { entry: e, flush: s };
  const u = N(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return O(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ _("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Vn,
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
          Ur(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ _("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function Ov({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: s, setEditing: a, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ _(Me, { children: [
    d,
    /* @__PURE__ */ h($v, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ _(Me, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var y, g;
          !l || m.target.closest("a, sup.reader-note-cite") || ((g = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : g.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(Os, { body: e.body, onCite: (m) => {
          var y, g;
          return (g = (y = c.current).openCitation) == null ? void 0 : g.call(y, m);
        } })
      }
    ),
    /* @__PURE__ */ _("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ h(X, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      /* @__PURE__ */ h(X, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ h(X, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var m, y;
        return (y = (m = c.current).backToConversation) == null ? void 0 : y.call(m, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Dv({ notes: e }) {
  const [t, n] = A(""), r = N(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(At, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ _("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Vn,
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
          Ur(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ _("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function Bv() {
  const { activePanel: e } = Ge(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, remove: a, bridge: i, canWrite: c } = Jn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === St;
  return j(() => {
    var w;
    if (!c) return [];
    const y = { saver: s, setEditing: o, remove: a, bridge: i, canWrite: c }, g = (v) => {
      var b, S;
      return (S = (b = i.current).backToConversation) == null ? void 0 : S.call(b, v);
    }, p = (v) => {
      var b, S;
      return (S = (b = i.current).openCitation) == null ? void 0 : S.call(b, v);
    }, k = t.flatMap((v) => {
      var U;
      const { key: b, note: S, page: T, pane: E, y: R } = v, P = !m && r === b, I = !m && !!s.failures[b], M = P || I;
      if (!S && !M) return [];
      const x = M || !!(S && (l == null ? void 0 : l.id) === S.id), C = () => {
        o((H) => H === b ? null : H), f();
      }, B = S ? nu(S.body, 80) : "正在写", D = (U = v.highlight) == null ? void 0 : U.rects.at(-1);
      return [{
        key: b,
        kind: "note",
        page: T,
        pane: E,
        y: R,
        title: B,
        ...D ? { foot: { x: D.x, y: D.y + D.h } } : null,
        label: `${S ? "笔记" : "批注"}：${B}`,
        open: x,
        toggle: (H) => {
          H ? S && (o(null), d({ id: S.id, editing: !1 })) : C();
        },
        body: (H) => {
          const q = /* @__PURE__ */ h(
            Ov,
            {
              entry: v,
              writing: M,
              focused: P,
              state: y,
              onDone: () => o((K) => K === b ? null : K)
            }
          );
          return H ? S && !M ? /* @__PURE__ */ h(Uo, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? g : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: q }) : q;
        }
      }];
    });
    return u && k.push({
      key: `note:${At}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((w = u.point) == null ? void 0 : w.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === At,
      toggle: (v) => {
        v || f();
      },
      body: (v) => v ? /* @__PURE__ */ h(Uo, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ h(Dv, { notes: n })
    }), k;
  }, [t, n, l, u, d, f, r, o, s, a, i, c, m]);
}
function Fv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ _("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function zs(e) {
  const t = N(!1);
  return e && (t.current = !0), t.current;
}
const zv = mn(() => import("./AnnotationsPanel-C3sqwy-u.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), gu = { id: St, label: "批注", short: "批注", Icon: gn, needsJob: !1, width: 340 };
function Hv() {
  const e = Ge(), t = e.activePanel === gu.id;
  if (!zs(t)) return null;
  const r = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(zv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Xn(r, e.panelHost) : r;
}
function Uv() {
  const { activePanel: e, versionId: t } = Ge(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c, annotations: l, view: u, toggleView: d } = Jn(), f = Bv(), { length: m } = l, y = e === St, g = j(() => s ? {
    margin: f,
    toolbarItems: [{
      key: "notes",
      label: "笔记",
      title: "笔记：这本书上划过的、写过的",
      Icon: gn,
      place: "corner",
      count: m,
      pressed: y && u !== "quiz",
      onClick: () => d("notes")
    }],
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (p) => {
          var k, w;
          return (w = (k = c.current).backToConversation) == null ? void 0 : w.call(k, p);
        },
        onCite: (p) => {
          var k, w;
          return (w = (k = c.current).openCitation) == null ? void 0 : w.call(k, p);
        }
      }
    }
  } : {}, [s, f, a, t, i, c, m, y, u, d]);
  return ut(g), /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h(Hv, {}),
    /* @__PURE__ */ h(Fv, { removed: n, onUndo: r }),
    o && e !== St ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const jv = {
  id: "annotations",
  title: "批注",
  Component: Uv,
  panels: [gu]
};
function Rr() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Wv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function qv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function yu(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Kv({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, s] = A(null), [a, i] = A(null);
  O(() => {
    r([]), i(null);
    const l = Rr();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : qv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function Vv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = A(null), [a, i] = A(""), [c, l] = A(""), u = N(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = L((y) => {
    const g = Rr(), p = n.find((w) => w.versionId === y);
    if (!g || !p || !e) return;
    const k = ++u.current;
    i(y), l(""), (async () => {
      const w = Je(), v = await g.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const b = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(b.jobPayload, b.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: p.name, jobId: v, url: S, regions: Wv(Wc(b.regionsPayload)) };
    })().then((w) => {
      k === u.current && s(w);
    }).catch((w) => {
      k === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), m = L(async () => {
    var p, k;
    const y = Rr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (p = globalThis.location) == null ? void 0 : p.href;
    g && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", yu(g, o.jobId))), s(null);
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
function Xv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: If,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(lb, { compare: e, onDone: t })
  } : null;
}
function Yv(e) {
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
function Jv() {
  var i;
  const e = Ge(), t = Vv({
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
    const c = Xv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Yv(t) };
  }, [t]);
  return ut(a), null;
}
const Gv = { id: "compare", title: "对比版本", Component: Jv }, Xo = "data-page-surface", Yo = /* @__PURE__ */ new WeakMap();
function Zv(e, t) {
  return Yo.set(e, t), e.setAttribute(Xo, ""), () => {
    Yo.delete(e), e.removeAttribute(Xo);
  };
}
function Ut(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Xo}]`);
  return t ? Yo.get(t) ?? null : null;
}
function Kr(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ut(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function bu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : wu(e.getRangeAt(0));
}
function wu(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(qo);
    if (!c) continue;
    const l = c.closest(`.${Ve}`) ?? c;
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
  return Uw(r);
}
const ir = (e) => Math.min(1, Math.max(0, e));
function vu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = ir((r.left - a.left) / a.width), c = ir((r.top - a.top) / a.height), l = { x: i, y: c, w: ir((r.right - a.left) / a.width) - i, h: ir((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function wn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Fr)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Ce) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Vr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = bu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Ce}]`)) {
    const s = wn(o);
    s && r.push(s);
  }
  return vu(n, r);
}
const Ai = 4, Qv = 0.25;
function e0(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Ai ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * Qv) && s.push(i);
  const a = s.filter((i) => i <= t + Ai).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const t0 = ".textLayer", _i = 8, n0 = 34, Li = 16, r0 = 56, o0 = 56, s0 = 28, a0 = 18, i0 = 54;
function ku(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Ww(n);
  if (!r) return null;
  const o = fu(e);
  if (!o) return null;
  const s = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(_e)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Ce)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Hs(e) {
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
const Su = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function c0() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: Su ? "⌘C" : "Ctrl+C", onSelect: () => {
    Hs(e.text);
  } }] : [];
}
function l0(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function u0(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function d0(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ci(e, t) {
  const n = ku(e), r = n == null ? void 0 : n.closest(t0), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = l0(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = Hw(u0(c), a - i);
  if (!l) return null;
  const u = d0(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function f0(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ci(t.startContainer, "start"), r = Ci(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function h0(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${Ve}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = e0(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - a0;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= i0 ? i : null;
}
function m0({ menuItemsAt: e }) {
  const t = N(null), n = N(!1), r = N(!1), o = N(0), s = N(e);
  s.current = e;
  const [a, i] = A(null), c = N(null), l = N(null), u = L(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, y = bu(m), g = y.length && m ? Ut(ku(m.getRangeAt(0).startContainer)) : null, p = g ? y.flatMap((I) => g.project(I) ?? []) : y, k = g ? [] : p, w = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((I, M) => {
      const x = f.children[M] ?? f.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${I.left - w.left}px`, x.style.top = `${I.top - w.top}px`, x.style.width = `${I.right - I.left}px`, x.style.height = `${I.bottom - I.top}px`;
    }), !n.current) return;
    const v = Ot(m);
    if (!v || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const b = p[0], S = p[p.length - 1], T = (Math.min(...p.map((I) => I.left)) + Math.max(...p.map((I) => I.right))) / 2 - w.left, E = b.top - w.top - _i - n0, R = g ? null : h0(v.layer, b.left, l);
    i((I) => {
      var B;
      const M = I && I.text === v.text ? I.actions : s.current({
        target: v.layer,
        clientX: (y[0].left + y[0].right) / 2,
        clientY: (y[0].top + y[0].bottom) / 2,
        page: v.page
      }).filter((D) => D.inSelectionBar), x = R !== null;
      let C = { left: 0, top: 0 };
      if (x) {
        const D = (M.length + 1) * s0, U = (b.top + b.bottom) / 2 - w.top;
        C = { left: R - w.left, top: Math.min(Math.max(U - D / 2, Li), w.height - D - o0) };
      } else {
        const D = ((B = c.current) == null ? void 0 : B.offsetWidth) || 220;
        C = { left: Math.min(Math.max(T, D / 2 + 8), w.width - D / 2 - 8), top: E >= (g ? r0 : Li) ? E : S.bottom - w.top + _i };
      }
      return I && I.text === v.text && I.aside === x && Math.abs(I.left - C.left) < 0.5 && Math.abs(I.top - C.top) < 0.5 ? I : { aside: x, ...C, text: v.text, page: v.page, pane: v.pane, actions: M };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${bl}`);
    if (!f || !m) return;
    const g = () => {
      y && delete y.dataset.selectPane;
    }, p = (b) => {
      var E, R, P;
      const S = b.target;
      if (S && ((E = c.current) != null && E.contains(S))) return;
      n.current = !1, i(null);
      const T = (P = (R = S == null ? void 0 : S.closest) == null ? void 0 : R.call(S, `[${_e}][${Ce}]`)) == null ? void 0 : P.getAttribute(Ce);
      r.current = !!(T || Ut(S)) && b.button === 0, y && T && b.button === 0 && (y.dataset.selectPane = T);
    }, k = (b) => {
      var E;
      g();
      const S = r.current;
      if (r.current = !1, b.button !== 0 || !S) return;
      const T = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      Ot(T) && (f0(T), n.current = !0, d());
    }, w = (b) => {
      const S = Ot();
      !S || !b.clipboardData || (b.clipboardData.setData("text/plain", S.text), b.preventDefault());
    }, v = (b) => {
      b.key === "Escape" && n.current && (b.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", g), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", v), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      g(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", g), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", v), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      p0,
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
function p0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return O(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ _(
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
        /* @__PURE__ */ _(
          X,
          {
            className: "reader-selection-action",
            title: Su ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Hs(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Sr, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(ms, { ...Le, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Tr;
          return /* @__PURE__ */ _(
            X,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { ...Le, "aria-hidden": !0 }),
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
function cr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function $i(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function g0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const y0 = 4e3, b0 = 104;
function Tu(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = Vr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, y0), s = r.map((i) => g0(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const m = u.rects[0], y = qr(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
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
function w0(e, t, n = null) {
  const r = Tu(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Zc,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: gn,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function v0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = N(null), a = N(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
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
function k0({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = A(!1);
  return /* @__PURE__ */ _(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ _(X, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(gn, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ _(X, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Hs(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(ms, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ _(X, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Dr, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function S0() {
  const e = Ge(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = Jn(), [l, u] = A(null), d = N(0), f = N(!1);
  f.current = !!l;
  const { shellEl: m, versionId: y } = e;
  O(() => {
    if (!m || !r) return;
    const E = m.closest(".reader-stage") ?? m, R = (M) => {
      var H, q, K, ee;
      if (M.button !== 0 || ((q = (H = globalThis.getSelection) == null ? void 0 : H.call(globalThis)) == null ? void 0 : q.isCollapsed) === !1) return;
      const x = Kr(M), C = (ee = (K = x.target) == null ? void 0 : K.closest) == null ? void 0 : ee.call(K, `[${_e}][${Ce}]`), B = C ? wn(C) : null;
      if (!B) {
        Ut(x.target) && u(null);
        return;
      }
      const D = cr(t.highlights, B.page, B.pane, y), U = $i(D, (x.clientX - B.left) / B.width, (x.clientY - B.top) / B.height);
      u(U ? { highlight: U, left: Math.max(b0, M.clientX), top: Math.max(8, M.clientY - 42) } : null), U && a(`highlight:${U.id}`, "page");
    }, P = () => u(null), I = (M) => {
      M.key !== "Escape" || !f.current || (M.stopPropagation(), P());
    };
    return E.addEventListener("click", R), E.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", I), () => {
      E.removeEventListener("click", R), E.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", I);
    };
  }, [m, r, t.highlights, y, a]);
  const { highlights: g, add: p, remove: k } = t, { regions: w, metadata: v } = e, b = L(() => w0({ regions: w, metadata: v, versionId: y }, { highlights: g, add: p }, o ? i : null), [w, v, y, g, p, o, i]), S = j(() => ({
    mark: async () => {
      const E = Tu({ regions: w, metadata: v, versionId: y }, { highlights: g, add: p });
      return E ? (await Promise.all(E.mark())).filter((P, I) => !!P && !E.sames[I]) : [];
    },
    at: (E, R, P, I) => $i(cr(g, E, R, y), P, I),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: R, note: P }) => (R == null ? void 0 : R.id) === E && P),
    remove: ({ id: E }) => k(E),
    restore: ({ id: E, createdAt: R, ...P }) => p(P)
  }), [w, v, y, g, p, k, n]), T = j(() => r ? {
    menuItems: b,
    pageLayer: ({ page: E, pane: R, width: P, height: I, active: M }) => M && R !== "compare" ? /* @__PURE__ */ h(v0, { highlights: cr(g, E, R, y), width: P, height: I, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (E, R) => cr(g, E, R, y).map(({ id: P, rects: I }) => ({
        kind: "highlight",
        id: P,
        rects: I,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${P}` ? s.serial : void 0
      }))
    }
  } : {}, [r, b, g, y, s, S]);
  return ut(T), /* @__PURE__ */ _(Me, { children: [
    l ? /* @__PURE__ */ h(
      k0,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const E = n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === l.highlight.id);
          E && c(E).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const T0 = { id: "highlights", title: "高亮", Component: S0 }, E0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', lr = 1.5;
function M0(e, t) {
  const n = Xe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function x0(e) {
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
function R0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, y) => (m.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const m of d) {
      const y = M0(m, s);
      if (!y) continue;
      const g = Qe(m, o, "source");
      if (!g || g.box.page !== e) continue;
      const p = et(g, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: m.source.text || "",
          typography: s === "source" && y.kind !== "display_formula" ? { font_family: E0 } : void 0,
          rect: {
            left: p.left - lr,
            top: p.top - lr,
            width: p.width + lr * 2,
            height: p.height + lr * 2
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
      children: /* @__PURE__ */ h(Ns, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const I0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Oi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function P0() {
  var T;
  const e = Ge(), [t, n] = A(null), [r, o] = A(0), [s, a] = A(!1), i = j(() => x0(e.regions), [e.regions]), c = Jh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [y, g] = A(null);
  O(() => {
    if (g(null), !m) return;
    const E = new AbortController();
    return fl(m, E.signal).then((R) => {
      !E.signal.aborted && R && g(R);
    }).catch((R) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => E.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: w, setWorkspace: v, translatedPane: b } = e, S = j(() => {
    const E = (R) => {
      n(R), o(Date.now()), R && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Pf,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ _("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          I0.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            X,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                E(P.value), R();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ _(Me, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ _("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Oi[d.reason] || Oi.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ _(Me, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          b.canHtml ? /* @__PURE__ */ _(Me, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": b.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  b.setUsePdf(!b.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ _(Me, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || E("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: P, height: I, pane: M, active: x }) => !x || M !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        _s,
        {
          source: l.source,
          page: R,
          width: P,
          height: I,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ h(
        R0,
        {
          page: R,
          width: P,
          height: I,
          regions: i.get(R) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, w, v, l, s, d, f, u, y, b]);
  return ut(S), null;
}
const N0 = { id: "html-page", title: "HTML 页", Component: P0 };
function Eu(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Jo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Eu(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Xr = ["danger", "accent", "ok"], Mu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Yr(e) {
  return e != null && e.tool ? e.tool === "pen" ? Xr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Ir(e, t) {
  !t || t === Yr(e) ? e.setTool(null) : Xr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const xu = (e, t) => Xr.includes(e) ? Jo(`var(--${e})`, t) : [0, 0, 0];
function A0({ tool: e, picture: t }) {
  const n = N(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", xu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Jr({ ink: e, titles: t, onPick: n }) {
  const r = Yr(e);
  return /* @__PURE__ */ h(Me, { children: Mu.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    X,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Ir(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(A0, { tool: o, picture: s })
    },
    o
  )) });
}
function _0(e) {
  const t = Yr(e), [n, r] = A(null);
  return O(() => {
    var a;
    const o = (a = Mu.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, xu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function L0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function C0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h(Jr, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Br, { ...ke, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Dr, { ...ke, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(gt, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function $0({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(C0, { ink: e, page: t, onPick: n }) });
}
function O0(e) {
  const t = N(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (L0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const D0 = "danger", Go = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Ru(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Di = 0.015, Zo = "retainpdf.reader.ink.v1:";
function Bi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Zo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function B0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Zo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Zo + e);
    } catch {
    }
}
function Iu(e, t, n, r, o, s) {
  const a = Di * Di;
  return e.filter((i) => Us(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Us(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Pu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function F0(e) {
  const [t, n] = A(null), [r, o] = A(D0), [s, a] = A(() => Bi(e)), i = N(s), c = N([]);
  O(() => {
    const p = Bi(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, a(p), B0(e, p);
  }, [e]), u = L((p) => {
    const k = i.current, w = p(k);
    w !== k && (c.current = [...c.current.slice(-49), k], l(w));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...p, id: k }]), k;
  }, [u]), f = L((p) => {
    u((k) => [...k, ...p.filter((w) => !k.some(({ id: v }) => v === w.id))]);
  }, [u]), m = L((p) => {
    p.length && u((k) => k.filter((w) => !p.includes(w.id)));
  }, [u]), y = L((p) => {
    u((k) => k.some((w) => w.page === p) ? k.filter((w) => w.page !== p) : k);
  }, [u]), g = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: g, clearPage: y }),
    [t, r, s, d, f, m, g, y]
  );
}
const z0 = "reader-ink-layer";
function H0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Fi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: H0(e.points, t, n),
      style: { stroke: Ru(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function U0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = A(null), c = N(!1), l = o.strokes.filter((k) => Us(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const w = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (k.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, m = (k, w) => o.erase(Iu(o.strokes, e, t, k, w, r / Math.max(1, n))), y = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [w, v] = f(k);
    o.tool === "eraser" ? m(w, v) : i([[w, v]]);
  }, g = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [w, v] = f(k);
    o.tool === "eraser" ? m(w, v) : i((b) => b ? Pu(b, w, v) : [[w, v]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Go[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ _(
    "svg",
    {
      className: z0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: y,
      onPointerMove: g,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(Fi, { stroke: k, width: n, height: r }, k.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Fi, { stroke: { tool: o.tool, color: d, width: Go[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const j0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function W0(e, t) {
  return {
    toolbarItems: [
      {
        key: "ink",
        label: "画笔",
        title: "画笔（P；书页上右键也能选笔和颜色）",
        Icon: Aa,
        // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
        mark: /* @__PURE__ */ _("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
          /* @__PURE__ */ h(Aa, { ...ke }),
          /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Ru(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
        ] }),
        place: "bottom",
        pressed: !!e.tool,
        onClick: () => e.setTool(e.tool ? null : "pen")
      },
      { key: "highlighter", label: "荧光笔", Icon: Zc, place: "bottom", corner: !0, onClick: () => Ir(e, "highlighter") },
      { key: "eraser", label: "橡皮", Icon: Nf, place: "bottom", corner: !0, onClick: () => Ir(e, "eraser") }
    ],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h($0, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(U0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Us(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: j0
  };
}
function q0() {
  const e = Ge(), t = F0(e.resetKey);
  O0(t);
  const n = _0(t), r = j(() => W0(t, n), [t, n]);
  return ut(r), null;
}
const K0 = { id: "ink", title: "画笔", Component: q0 }, V0 = mn(() => import("./ReaderMarkdownPanel-CtqCNX4l.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Nu = { id: "markdown", label: "Markdown", short: "MD", Icon: Af, needsJob: !0 };
function X0() {
  const e = Ge(), t = e.activePanel === Nu.id;
  if (!zs(t)) return null;
  const r = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(V0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Xn(r, e.panelHost) : r;
}
const Y0 = {
  id: "markdown",
  title: "Markdown",
  Component: X0,
  panels: [Nu]
}, J0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), G0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Au = (e) => `${e.subType || ""}`.toLowerCase();
function _u(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Xe(e) === "formula" && r ? `$$${qc(r)}$$` : r;
}
function Z0(e, t) {
  return e.flatMap((n) => {
    const r = Au(n);
    if (J0.has(r) || Xe(n) === "figure" && !n.source.text.trim()) return [];
    const o = _u(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...G0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function lI(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Au(t) || (t.headingLevel ? "heading" : t.regionType), text: _u(t, "source") }));
}
function Lu(e, t, n) {
  const r = Qe(e, t, n), o = r ? et(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function Q0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Lu(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function js(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Lu(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function ek(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = js(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function uI(e, t, n) {
  const r = e.length ? Is(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function tk({ body: e, inline: t = !1, className: n = "" }) {
  const r = N(null);
  return tu(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const nk = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function rk({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ _(Me, { children: [
    e.map((r, o) => /* @__PURE__ */ _("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(tk, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(X, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function ok({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: nk(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(rk, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function sk({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const ur = { questions: [], attempts: [] }, mo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Gt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function ak(e, t, n) {
  const [r, o] = A(ur), [s, a] = A("loading"), [i, c] = A(""), l = N(ur), u = N(null), d = N(t);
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
        a("failed"), c(`以前的题没读出来：${mo(S)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(ur), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = ur, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (T) => {
      u.current = null, l.current = Gt(S, l.current), c(`没存下来：${mo(T)}`);
    }));
  }, [e]), y = L((S) => {
    o((T) => Gt(T, S)), l.current = Gt(l.current, S), m();
  }, [m]), g = N(r);
  g.current = r;
  const p = L((S) => {
    const T = new Set(S), E = (I) => ({ questions: I.questions.filter(({ id: M }) => !T.has(M)), attempts: I.attempts.filter(({ questionId: M }) => !T.has(M)) }), R = { questions: g.current.questions.filter(({ id: I }) => T.has(I)), attempts: g.current.attempts.filter(({ questionId: I }) => T.has(I)) };
    if (!e || !R.questions.length) return;
    const P = t;
    l.current = E(l.current), o(E), (async () => {
      try {
        await u.current;
        for (const I of S) await e.remove(I);
      } catch (I) {
        if (d.current !== P) return;
        o((M) => Gt(M, R)), c(`没删成：${mo(I)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === P && o((I) => Gt(R, I));
      });
    })();
  }, [e, t, n]), k = L(() => {
    s === "failed" && f(), m();
  }, [s, f, m]), w = L((S) => y({ questions: [...S] }), [y]), v = L((S) => y({ attempts: [S] }), [y]), b = j(() => Gf(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: s, records: b, problem: i, retry: k, add: w, record: v, remove: p }), [r, s, b, i, k, w, v, p]);
}
const zi = [], ik = 10 * 6e4;
function ck(e, t) {
  const [n, r] = A(zi);
  return O(() => {
    if (!e.length) {
      r(zi);
      return;
    }
    let o = !1;
    const s = () => void import("@retainpdf/quiz/schedule").then(({ reviewPlan: i }) => {
      if (o) return;
      const c = i(e, t, /* @__PURE__ */ new Date()).today.map(({ question: l }) => l.id);
      r((l) => l.length === c.length && l.every((u, d) => u === c[d]) ? l : c);
    }).catch(() => {
    });
    s();
    const a = setInterval(s, ik);
    return () => {
      o = !0, clearInterval(a);
    };
  }, [e, t]), n;
}
const Hi = 12, lk = (e, t, n) => Math.max(t, Math.min(e, n));
function dI({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = lk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + Hi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - Hi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function uk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const dk = /[\p{L}\p{N}]/u;
function Cu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) dk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function fk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Cu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function hk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Cu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const dr = 12;
function po(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < dr * 2) return null;
  const o = e.indexOf(t.slice(0, dr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-dr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + dr] : null;
}
function mk(e, t, n = () => !0) {
  const r = hk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = fk(e), [a, ...i] = r;
  for (let c = 0, l = po(o, a, c); l; c = l[0] + 1, l = po(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const m = po(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Ui = 30, pk = 120, $u = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function gk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Ou(e, t) {
  var r;
  const n = $u(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const ji = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ut(e);
  return o ? o.project(r) : r;
};
function Wi(e, t, n = []) {
  const r = t && Ou(e, t), o = r && wn(r), s = o && ji(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => ji(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function yk(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && wn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = vu(wu(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = mk(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function bk(e) {
  const t = N(e);
  t.current = e;
  const [n, r] = A([]), o = N(0), s = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((y) => js(y, t.current)), [d] = u;
    if (!d) return;
    Wi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (y) => {
      var v, b, S;
      const { shellEl: g } = t.current, p = $u(t.current), k = (v = Wi(t.current, d, y)) == null ? void 0 : v.source;
      if (!g || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const w = uk({ room: gk(p), source: k, card: ((b = c()) == null ? void 0 : b.getBoundingClientRect()) ?? null });
      w && ((S = g.scrollTo) == null || S.call(g, { top: g.scrollTop + w, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let y = 0; y <= Ui; y += 1) {
      const g = y === Ui;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const w = Ou(t.current, p), v = p.quote && w ? yk(w, p) : p.quote ? null : [];
        if (v === null && !g) return;
        const b = v != null && v.length ? v : p.box ? [p.box] : [], S = w != null && w.closest(".reader-book") ? w.getAttribute(Ce) : p.pane;
        m[k] = { page: p.page, pane: S, rects: b }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(b);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (y === 0 && f([]), await new Promise((p) => setTimeout(p, pk)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const wk = mn(() => import("./QuizCard-qLx4mH88.js")), vk = mn(() => import("./QuizReview-cYKXtnsI.js")), kk = "(max-width: 899px)";
function Sk() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Qf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function Tk() {
  const e = Ge(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l, view: u, toggleView: d } = Jn(), f = j(Sk, []), m = ak(f.learning, t, i), y = bk(e), [g, p] = A(null), k = N(0);
  O(() => p(null), [n]);
  const w = L((q) => {
    k.current += 1, p({ ...q, serial: k.current });
  }, []), v = L(() => p(null), []), b = L((q) => {
    const K = Ot(), ee = K ? Vr() : [], se = q.target.closest(`[${_e}]`), G = se && wn(se), pe = (K == null ? void 0 : K.pane) ?? ((G == null ? void 0 : G.pane) === "translated" ? "translated" : "source");
    let le = K ? Q0(r, o, ee) : [];
    if (!le.length && G) {
      const ae = qr(r, o, pe, G.page, { x: (q.clientX - G.left) / G.width, y: (q.clientY - G.top) / G.height });
      le = ae ? [ae.itemId] : [];
    }
    return Zf(Z0(r, pe), le, { pane: pe, selection: K == null ? void 0 : K.text });
  }, [r, o]), { questions: S, records: T, status: E } = m, R = !!f.learning, P = L((q) => {
    if (!R || !q.target.closest(`[${_e}]`)) return [];
    const K = r.length ? b(q) : null, ee = new Set(K == null ? void 0 : K.focus), se = S.filter((le) => le.focus.some((ae) => ee.has(ae))), G = [...se.filter(({ id: le }) => {
      var ae;
      return ((ae = T.get(le)) == null ? void 0 : ae.last) !== "right";
    }), ...se.filter(({ id: le }) => {
      var ae;
      return ((ae = T.get(le)) == null ? void 0 : ae.last) === "right";
    })].map(({ id: le }) => le), pe = t ? r.length ? K ? E === "loading" ? "题库还没读好，等一下" : !G.length && !f.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: eo,
      disabled: pe || void 0,
      onSelect: () => {
        var ae, re;
        if (!K) return;
        const le = K.blocks.find((be) => be.ref === K.focus[0]);
        (re = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null || re.removeAllRanges(), w({ kind: "ask", ids: G, material: K, spot: le ? js({ ref: le.ref, page: le.page, quote: "", pane: K.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [R, t, r, o, s, b, S, T, E, f, w]), I = j(() => ek(S, (q) => {
    const K = T.get(q);
    return K ? K.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [S, T, r, o, s]), M = L((q) => w({ kind: "review", ids: q.ids, material: null, spot: null }), [w]), x = j(() => ok({ dots: I, questions: S, open: l.open, setOpen: l.setOpen, onOpen: M }), [I, S, l, M]), { marks: C } = y, B = L((q) => {
    var K;
    (K = globalThis.matchMedia) != null && K.call(globalThis, kk).matches && a(), w({ kind: "review", ids: q, material: null, spot: null });
  }, [w, a]), D = ck(S, m.attempts), U = e.activePanel === St && u === "quiz", H = j(() => ({
    menuItems: P,
    margin: x,
    ...R && t ? {
      toolbarItems: [
        { key: "quiz", label: "考题", title: "考题：这本书上出过的题、书里的习题", Icon: eo, place: "corner", count: S.length, pressed: U, onClick: () => d("quiz") },
        ...D.length ? [{ key: "review", label: "今天复习", title: `今天该复习的 ${D.length} 题，现在就做`, Icon: eo, place: "corner", count: D.length, onClick: () => B(D) }] : []
      ]
    } : {},
    ...C.length ? {
      pageLayer: ({ page: q, pane: K, width: ee, height: se, active: G }) => G ? /* @__PURE__ */ h(sk, { marks: C.filter((pe) => pe.page === q && pe.pane === K), width: ee, height: se }) : null
    } : {},
    ...C.length ? {
      book: { paint: (q, K) => C.filter((ee) => ee.page === q && ee.pane === K).map(({ rects: ee }, se) => ({ kind: "highlight", id: `quiz-${se}`, rects: ee })) }
    } : {}
  }), [P, C, x, R, t, S.length, U, d, D, B]);
  return ut(H), /* @__PURE__ */ _(Kn, { fallback: null, children: [
    g ? /* @__PURE__ */ h(wk, { session: g, book: m, port: f.ask, source: y, onClose: v }, g.serial) : null,
    c.host && R && t ? Xn(/* @__PURE__ */ h(vk, { book: m, onStart: B, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Ek = { id: "quiz", title: "考考我", Component: Tk };
function Du(e, t, n, r) {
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
const Qo = "retainpdf:reader:study-words:v1", Mk = 200, xk = 1e3, Pr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Nr() {
  try {
    const e = JSON.parse(localStorage.getItem(Qo) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function Bu(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(Qo, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(Qo);
  } catch {
  }
}
function Fu(e, { clicks: t = [], seen: n = [] }) {
  const r = Nr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Pr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Pr(a)))].slice(-3e3)
  }, Bu(r);
}
function Rk(e, t) {
  const n = Nr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Pr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Pr(a))) }, Bu(n);
}
let go = null;
function Ik(e) {
  return go ?? (go = (async () => {
    for (const t of Object.keys(Nr()))
      for (; ; ) {
        const n = Nr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, Mk)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, xk)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        Rk(t, r);
      }
  })().finally(() => {
    go = null;
  })), go;
}
const zu = "reader-study-word", Hu = "data-study-word", Pk = 0.06, Nk = 1e3, Ar = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), Ak = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function _k(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function Lk(e) {
  const t = [...new Set(e.map(({ word: n }) => Ar(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => Ak(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function Ck(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: zu,
    attrs: { [Hu]: Ar(n[0]) }
  }));
}
function $k(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Ar(s.word.word) !== Ar(n)) continue;
    const a = Qe(s.region, t, "translated"), i = a ? et(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > Pk) continue;
    const l = Math.max(1, Uu(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function Uu(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function Ok({ region: e, word: t }) {
  const n = Uu(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, Nk);
}
const Dk = 6e3, qi = 1e3, Bk = 5e3;
function es() {
  try {
    return Je().studyWords ?? null;
  } catch {
    return null;
  }
}
function Fk(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function zk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function Hk({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = N(null), s = L(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = es();
    i && Ik(i);
  }, []), a = L(() => {
    o.current ?? (o.current = window.setTimeout(s, Bk));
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
    if (!e || !t.size || !n || !es()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + qi : 0, c = d;
      const f = Fk(), m = `${c}|${f}`;
      if (l < Dk || i.has(m)) return;
      i.add(m);
      const y = zk(t, c, f);
      y.length && (Fu(e, { seen: y }), a());
    }, qi);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const ts = 6, yo = 8;
function Uk(e, t, n) {
  const r = e.top - ts - t.height;
  return {
    left: Math.max(yo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - yo)),
    top: r >= yo ? r : e.bottom + ts
  };
}
function jk({ place: { word: e }, anchor: t }) {
  const n = N(null), [r, o] = A({ left: t.left, top: t.bottom + ts });
  return Ie(() => {
    const s = n.current;
    s && o(Uk(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ _("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function Wk() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = Ge(), c = j(() => _k(e), [e]), l = j(() => new Map([...c].map(([y, g]) => [y, Lk(g)])), [c]), u = Hk({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = A(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const y = (k) => {
      var H, q, K;
      const w = k.target, v = Ut(w), b = Kr(k), S = (H = b.target) == null ? void 0 : H.closest(`[${_e}]`), T = Number(S == null ? void 0 : S.getAttribute(_e)), E = l.get(T), R = v ? null : w == null ? void 0 : w.closest(`.${zu}`), P = R ? { text: R.getAttribute(Hu) || "", rect: R.getBoundingClientRect() } : v && (S == null ? void 0 : S.getAttribute(Ce)) === "translated" && E ? Du(S, E, b.clientX, b.clientY) : null, I = S == null ? void 0 : S.getBoundingClientRect();
      if (!P || !(I != null && I.width) || !I.height || k.button !== 0 || k.metaKey || k.ctrlKey || k.shiftKey || `${((q = window.getSelection) == null ? void 0 : q.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const M = $k(c.get(T) ?? [], t, P.text, { x: (b.clientX - I.left) / I.width, y: (b.clientY - I.top) / I.height });
      if (!M || (f({ place: M, anchor: (v == null ? void 0 : v.project(P.rect)) ?? P.rect }), !r || !es())) return;
      const { word: { lemma: x, word: C, zh: B, kind: D }, region: U } = M;
      Fu(r, {
        clicks: [{
          click_id: `c_${((K = crypto.randomUUID) == null ? void 0 : K.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: C,
          zh: B,
          kind: D,
          page: T,
          block_id: U.itemId,
          sentence: Ok(M),
          clicked_at: Date.now()
        }]
      }), u();
    }, g = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", y), n.addEventListener("scroll", g, { passive: !0 }), p.addEventListener("wheel", g, { passive: !0 }), document.addEventListener("keydown", g), () => {
      p.removeEventListener("click", y), n.removeEventListener("scroll", g), p.removeEventListener("wheel", g), document.removeEventListener("keydown", g);
    };
  }, [n, c, l, t, r, o, u]);
  const m = j(() => ({
    textMarks: c.size ? (y, { page: g, pane: p }) => {
      const k = p === "translated" ? l.get(g) : null;
      return k ? Ck(y, k) : [];
    } : void 0,
    book: c.size ? { words: (y, g) => g === "translated" ? l.get(y) ?? null : null } : void 0
  }), [c, l]);
  return ut(m), d ? /* @__PURE__ */ h(jk, { ...d }) : null;
}
const qk = { id: "study", title: "学习版（点词看意思）", Component: Wk };
function Kk() {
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
const Ki = { figure: "图", table: "表", formula: "公式", text: "文字" }, It = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ws(e, t, n) {
  const r = Qe(e, t, n), o = r ? et(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Ul({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function Vk(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = Qe(u, t, n), f = d ? et(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Ul({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Xk(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Yk(e, t) {
  const n = (o) => {
    const s = Xe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Jk({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var I;
  const c = t.find((M) => M.itemId === e) ?? null, l = j(() => c ? Yk(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(It.indexOf(1)), m = It[d], y = N(null), [g, p] = A(0);
  Ie(() => {
    const M = y.current;
    if (!M) return;
    const x = () => p(M.clientWidth);
    x();
    const C = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return C == null || C.observe(M), () => C == null ? void 0 : C.disconnect();
  }, []);
  const k = L((M) => {
    const x = l[u + M];
    x && a(x.itemId);
  }, [l, u, a]);
  O(() => {
    const M = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), k(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), k(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((C) => Math.min(It.length - 1, C + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((C) => Math.max(0, C - 1));
      else if (x.key === "0")
        x.preventDefault(), f(It.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, k]), O(() => {
    const M = y.current;
    if (!M) return;
    const x = (C) => {
      !C.ctrlKey && !C.metaKey || (C.preventDefault(), f((B) => Math.max(0, Math.min(It.length - 1, B + (C.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", x, { passive: !1 }), () => M.removeEventListener("wheel", x);
  }, []);
  const w = N(null);
  if (!c) return null;
  const v = Xe(c), b = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && s ? r.source : r[M]) ?? null,
    where: Ws(c, n, M)
  })).filter((M) => !!(M.pdf && M.where)), S = 16, T = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, T * 0.9) - 56 - 32 - (b.length > 1 ? 26 : 0), R = b.length ? Xk(Math.max(120, (g - S * (b.length - 1) - 32) / b.length), E, b.map((M) => M.where.aspect)) : 0, P = ((I = b[0]) == null ? void 0 : I.where.page) ?? c.source.page;
  return /* @__PURE__ */ _("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ki[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ _("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ _("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ _("span", { className: "reader-zoom-title", children: [
          Ki[v] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ _("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(ps, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(Qc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ h(el, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ _(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(It.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === It.length - 1, onClick: () => f((M) => Math.min(It.length - 1, M + 1)), children: /* @__PURE__ */ h(tl, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(gt, { ...ke, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const x = y.current;
            !x || M.button !== 0 || (w.current = { x: M.clientX, y: M.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const x = y.current, C = w.current;
            !x || !C || (x.scrollLeft = C.left - (M.clientX - C.x), x.scrollTop = C.top - (M.clientY - C.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: b.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: b.map(({ pane: M, pdf: x, where: C }) => /* @__PURE__ */ _("figure", { className: "reader-zoom-column", children: [
            b.length > 1 ? /* @__PURE__ */ h("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && s ? /* @__PURE__ */ h(ju, { layout: s, pdf: x, where: C, cssWidth: R * m }) : /* @__PURE__ */ h(
              Yn,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: C.page,
                region: C.fraction,
                cssWidth: R * m,
                label: `${M === "source" ? "原文" : "译文"}第 ${C.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function ju({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ _("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Yn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          _s,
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
const Gk = 4e3;
function Zk(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!$r(i)) continue;
    const c = Qe(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? et(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function Qk(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${_e}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Ce) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && $r(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = Zk(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function eS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = Ws(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Fs({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function tS(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: nl }, s = Ot();
  if (s) {
    const y = s.text.slice(0, Gk), g = (f = Vr()[0]) == null ? void 0 : f.rects[0], p = g ? qr(e.regions, e.metadata, s.pane, s.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, k = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, w = (v) => {
      var b, S;
      (S = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null || S.removeAllRanges(), n(v);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => w({ kind: "quote", text: y, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => w({ kind: "teach", text: y, source: k }) }
    ];
  }
  const a = Qk(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((m = Ws(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => eS(e, i, c), d = Xe(i) === "formula" ? qc(uf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const nS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, rS = mn(() => import("./ReaderWhiteboardPanel-kW12tlUu.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), ns = { id: "whiteboard", label: "白板", short: "白板", Icon: nl, needsJob: !1 };
function oS() {
  const e = Ge(), t = e.activePanel === ns.id, n = zs(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = j(() => Kk(), [r]), d = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((E) => {
    u.put(E), l(ns.id);
  }, [u, l]), [m, y] = A(!1), g = L(() => y(!1), []);
  O(() => {
    t || y(!1);
  }, [t]);
  const p = ({ page: E, pane: R, region: P, canvas: I }) => {
    y(!1), f({ kind: "picture", source: { page: E, pane: R }, picture: () => Fs({ ...i, loadTranslated: c.loadPdf }, { page: E, pane: R, region: P, canvas: I }) });
  }, k = j(() => ({
    onCrop: () => y(!0),
    ...t && nS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [w, v] = A(""), b = L((E) => tS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, E, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), S = j(() => ({ menuItems: b, takesPointer: m }), [b, m]);
  if (ut(S), !n) return null;
  const T = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(rS, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: v }) });
  return /* @__PURE__ */ _(Me, { children: [
    e.panelHost ? Xn(T, e.panelHost) : T,
    m ? /* @__PURE__ */ h(hu, { then: "放上白板", onDone: p, onCancel: g }) : null,
    w && !t ? /* @__PURE__ */ _("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      w,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const sS = {
  id: "whiteboard",
  title: "白板",
  Component: oS,
  panels: [ns]
}, Wu = "reader-xref", rs = "data-xref", Nn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, aS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Nn})`), iS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function os(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function cS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function lS(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function uS(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Xe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function dS(e, t, n) {
  return (e.find((o) => Xe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function fS(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = Xe(r), a = lS(r);
    if (s === "formula") {
      for (const y of a.matchAll(iS)) {
        const g = os(y[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = aS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = cS(i[1]), u = os(i[2]), d = uS(e, o, l), f = [...d.map((y) => y.itemId), r.itemId], m = new Map(e.map((y, g) => [y.itemId, g]));
    f.sort((y, g) => (m.get(y) ?? 0) - (m.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: dS(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const hS = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Nn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Nn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Nn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Nn})\s*[）)]`, "g"), kind: () => "equation" }
];
function mS(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of hS) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = os(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function pS(e, t) {
  return mS(e, t).map((n) => ({ start: n.start, end: n.end, className: Wu, attrs: { [rs]: n.key } }));
}
const gS = { figure: "图", table: "表", equation: "式" };
function Vi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${gS[e.kind]} ${e.label}`;
}
const yS = 380, bS = 320, Zt = 8;
function wS(e, t, n) {
  const r = Math.max(Zt, Math.min(e.left, n.width - t.width - Zt)), o = e.bottom + Zt, s = o + t.height <= n.height - Zt ? o : Math.max(Zt, e.top - Zt - t.height);
  return { left: r, top: s };
}
function vS({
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
    const y = m === "translated" && !r.translated ? o : null, g = y ? r.source : r[m], p = g ? Vk(s, n, m) : null;
    if (g && p) {
      i = { pdf: g, where: p, layout: y };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(yS, bS / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = wS(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ _("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ _("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Vi(e.target) }),
      /* @__PURE__ */ _("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(ju, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Yn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Vi(e.target) })
  ] });
}
const kS = 250;
function SS(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function TS(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function ES({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = A(null), [a, i] = A({ back: [], forward: [] }), c = N(a);
  c.current = a;
  const l = N(null), u = N({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: y } = u.current;
    return an(m, y);
  }, []);
  O(() => {
    if (!e) return;
    const m = (v) => {
      var b, S;
      return (S = (b = v.target) == null ? void 0 : b.closest) == null ? void 0 : S.call(b, `.${Wu}`);
    }, y = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, g = (v) => {
      var E;
      const b = m(v);
      if (!b) return;
      const S = u.current.index.get(b.getAttribute(rs) || "");
      if (!S) return;
      const T = ((E = b.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), l.current = window.setTimeout(() => {
        const R = b.getBoundingClientRect();
        s({ target: S, pane: T, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, kS);
    }, p = (v) => {
      const b = m(v);
      !b || b.contains(v.relatedTarget) || (y(), s(null));
    }, k = (v) => {
      var R, P;
      const b = m(v);
      if (!b || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(b.getAttribute(rs) || "");
      if (!S) return;
      v.preventDefault(), v.stopPropagation(), y(), s(null);
      const T = ((P = b.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((I) => SS(I, E)), u.current.follow(S, T);
    }, w = () => {
      y(), s(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = L((m) => {
    const y = d();
    if (!y) return !1;
    const g = TS(c.current, y, m);
    if (!g) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return zt(p, g.to, "auto", k) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const MS = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function xS() {
  const e = Ge(), t = j(() => fS(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = ES({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => pS(a, t) : void 0,
    shortcuts: MS
  }), [t]);
  return ut(s), /* @__PURE__ */ _(Me, { children: [
    o.preview ? /* @__PURE__ */ h(vS, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ _(X, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Kc, { ...Le, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const RS = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: xS }, Xi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), qu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, IS = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function PS(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function bo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function lt(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? PS(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ft(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Yi(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function NS(e) {
  return e.role === "reviewer" ? `审校${bo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${bo(e.range)}` : `翻译${bo(e.range)}`;
}
function AS(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${qu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = lt(l, r, u.map((d) => d.id), (d) => ft(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = lt(c, r, [l], (d) => ft(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return lt({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: NS(l) }, r, o, (m) => ft(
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
      return lt(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => ft(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = lt(s, r, t.ok_ids, (f) => ft(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = lt(u, r, d, (f) => ft(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = lt(s, r, o, (u) => ft(u, n, `${IS[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = lt(s, r, o.slice(0, 1), (l) => ft(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Yi(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = lt(s, r, o.slice(0, 1), (l) => ft(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Yi(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = lt(s, r, o.slice(0, 1), (l) => ft(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function _S(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function LS(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const CS = qu, $S = 1800;
function OS() {
  let e = Xi, t = [];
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
      a && t.push(s), e = AS(e, s), o();
    },
    finish() {
      e = _S(e), o();
    },
    reset(s = !0) {
      e = Xi, s || (t = []), o();
    },
    recorded: () => t
  };
}
function DS(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), $S) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Ku(e, t) {
  return Vt(e.subscribe, () => e.get().pages[t]);
}
function BS(e) {
  return Vt(e.subscribe, e.get);
}
function FS({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => OS(), [r]), s = Vt(o.subscribe, () => o.get().started), [a, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = N(null), [m, y] = A("");
  O(() => {
    n && y(r);
  }, [n, r]);
  const g = m === r;
  O(() => {
    if (!e || !t || !g) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (w) => o.push(w) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, g, o]), O(() => {
    if (!s || !t) return;
    const k = cl();
    if (!k) return;
    const w = new AbortController();
    return k.fetchLayout(t, { signal: w.signal }).then(
      (v) => l(new Map(v.pages.map((b) => [b.page_idx, b]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), O(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = L((k) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = DS(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const zS = 58;
function HS(e) {
  const [t, n] = A(null);
  return Ie(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + zS, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function US({ trace: e, shellEl: t, total: n }) {
  const r = BS(e.store), o = HS(t), [s, a] = A(0);
  if (O(() => {
    r.counts.terms && a((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const y of Object.values(m.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Xn(
    /* @__PURE__ */ _(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ _("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${s}`),
            /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ _(Me, { children: [
              /* @__PURE__ */ _(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(_f, { ...gs, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(gt, { ...Le, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const jS = 45, WS = 0.9;
function qS() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function KS(e, t = !0) {
  const n = [...e], r = !t || qS() || typeof requestAnimationFrame != "function", [o, s] = A(r ? n.length : 0), a = N(e), i = N(o);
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
      const y = c - i.current, g = Math.max(jS, y / WS);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * m))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ji = {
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
function VS(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function XS({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = KS(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ _("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ _("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function YS({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ _("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ _("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(gt, { ...Le, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ _("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function JS({ store: e, pageIdx: t }) {
  const n = Ku(e, t);
  if (!n) return null;
  const { done: r, active: o } = LS(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${CS[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ _("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function GS({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ _("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && VS(t) ? /* @__PURE__ */ h(XS, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(X, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Ji.skipped} · ${t.note}` : Ji[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(YS, { item: t, onClose: () => o(null) }) : null
  ] });
}
function ZS({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Ku(e, o), [a, i] = A(null), c = N(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ _("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(GS, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(JS, { store: e, pageIdx: o })
  ] });
}
function QS() {
  const e = Ge(), t = j(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = FS({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Lf,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(ZS, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ut(l), o && s ? /* @__PURE__ */ h(US, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const eT = { id: "translation-trace", title: "翻译过程", Component: QS }, Gr = [K0, Y0, jv, Gv, RS, qk, T0, Cv, Ek, sS, eT, N0];
function qs(e = Gr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function tT(e, t = Gr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function nT(e) {
  const t = He(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Me, { children: (e.tabs ?? qs()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      pt,
      {
        name: e.close ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => {
          var m;
          u ? s() : o(a), (m = e.close) == null || m.call(e);
        },
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function rT(e) {
  const t = He(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = qs().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ _("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: y }) => /* @__PURE__ */ _(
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
          /* @__PURE__ */ h(u, { ...Le, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ h(gt, { ...ke, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function oT(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function sT(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function aT(e) {
  return e / 100 * window.innerHeight;
}
function iT(e) {
  return e / 100 * window.innerWidth;
}
function cT(e) {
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
  const [o, s] = cT(n);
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
      r = sT(t, o);
      break;
    }
    case "em": {
      r = oT(t, o);
      break;
    }
    case "vh": {
      r = aT(o);
      break;
    }
    case "vw": {
      r = iT(o);
      break;
    }
  }
  return r;
}
function Ye(e) {
  return parseFloat(e.toFixed(3));
}
function fn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function ss(e) {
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
function as(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? lT : uT
  );
}
function lT(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function uT(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Vu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Xu(e, t) {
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
function dT({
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
    const { x: i, y: c } = Xu(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return $e(o, "No rect found"), o;
}
let fr;
function fT() {
  return fr === void 0 && (typeof matchMedia == "function" ? fr = !!matchMedia("(pointer:coarse)").matches : fr = !1), fr;
}
function Yu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = as(
    n,
    Array.from(t.children).filter(Vu).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let y = -1;
    for (const g of s)
      g.hasAttribute("data-panel") && (y++, g.hasAttribute("data-disabled") || (d++, l === -1 && (l = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const g of s)
      if (g.hasAttribute("data-panel")) {
        y++;
        const p = r.find(
          (k) => k.element === g
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), w = g.getBoundingClientRect();
            let v;
            if (c) {
              const b = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
                0
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (m.length) {
                case 0: {
                  v = [
                    b,
                    S
                  ];
                  break;
                }
                case 1: {
                  const T = m[0], E = dT({
                    orientation: n,
                    rects: [k, w],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  v = [
                    T,
                    E === k ? S : b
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
                  w.top,
                  w.left - k.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  k.bottom,
                  w.width,
                  w.top - k.bottom
                )
              ];
            for (const b of v) {
              let S = "width" in b ? b : b.element.getBoundingClientRect();
              const T = fT() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < T) {
                const R = T - S.width;
                S = new DOMRect(
                  S.x - R / 2,
                  S.y,
                  S.width + R,
                  S.height
                );
              }
              if (S.height < T) {
                const R = T - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - R / 2,
                  S.width,
                  S.height + R
                );
              }
              const E = y <= l || y > u;
              !i && !E && a.push({
                group: e,
                groupSize: fn({ group: e }),
                panels: [f, p],
                separator: "width" in b ? void 0 : b,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === g
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return a;
}
var Nt;
class Ju {
  constructor() {
    Ia(this, Nt, {});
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
    Pa(this, Nt, {});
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
let cn = {
  cursorFlags: 0,
  state: "inactive"
};
const Ks = new Ju();
function jt() {
  return cn;
}
function hT(e) {
  return Ks.addListener("change", e);
}
function mT(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, Ks.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, Ks.emit("change", {
    prev: t,
    next: e
  });
}
const pT = (e) => e, wo = () => {
}, Gu = 1, Zu = 2, Qu = 4, ed = 8, Gi = 3, Zi = 12;
let hr;
function Qi() {
  return hr === void 0 && (hr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (hr = !0)), hr;
}
function gT({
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
        if (e && Qi()) {
          const s = (e & Gu) !== 0, a = (e & Zu) !== 0, i = (e & Qu) !== 0, c = (e & ed) !== 0;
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
    return Qi() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ec = /* @__PURE__ */ new WeakMap();
function Vs(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ec.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = gT({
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
  ec.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let mt = /* @__PURE__ */ new Map();
const td = new Ju();
function yT(e) {
  mt = new Map(mt), mt.delete(e);
}
function tc(e, t) {
  for (const [n] of mt)
    if (n.id === e)
      return n;
}
function _t(e, t) {
  for (const [n, r] of mt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Xt() {
  return mt;
}
function Xs(e, t) {
  return td.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function xt(e, t, n) {
  const r = mt.get(e);
  mt = new Map(mt), mt.set(e, t), td.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function nd(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Vs(e), n = !0, t.hitRegions.forEach((r) => {
        const o = _t(r.group.id, !0);
        xt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function nc(e) {
  e.defaultPrevented || nd(e.currentTarget);
}
function bT(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Xu(n, s.rect);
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
function wT(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function vT(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: sc(e),
    b: sc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  $e(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: oc(rc(n.a)),
    b: oc(rc(n.b))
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
const kT = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function ST(e) {
  const t = getComputedStyle(rd(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function TT(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || ST(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || kT.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function rc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if ($e(n, "Missing node"), TT(n)) return n;
  }
  return null;
}
function oc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function sc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = rd(e);
  return t;
}
function rd(e) {
  const { parentNode: t } = e;
  return wT(t) ? t.host : t;
}
function ET(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function MT({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Vu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (vT(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (ET(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Ys(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Yu(o), a = bT(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && MT({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function xT(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function We(e, t, n = 0) {
  return Math.abs(Ye(e) - Ye(t)) <= n;
}
function ht(e, t) {
  return We(e, t) ? 0 : e > t ? 1 : -1;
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
  if (ht(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      ht(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ye(r), r;
}
function Hn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (We(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  $e(u != null, "Invalid first pivot index"), $e(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, p = n[g];
        $e(
          p,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const b = i[g];
          if ($e(
            b != null,
            `Previous layout not found for panel index ${g}`
          ), We(b, k)) {
            const S = v - b;
            ht(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, p = n[g];
        $e(
          p,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const b = i[g];
          if ($e(
            b != null,
            `Previous layout not found for panel index ${g}`
          ), We(b, v)) {
            const S = b - k;
            ht(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, p = n[g];
      $e(
        p,
        `Panel constraints not found for index ${g}`
      );
      const k = i[g], { collapsible: w, collapsedSize: v, minSize: b } = p;
      if (w && ht(k, b) < 0)
        if (e > 0) {
          const S = b - v, T = S / 2, E = k + e;
          ht(E, b) < 0 && (e = ht(e, T) <= 0 ? 0 : S);
        } else {
          const S = b - v, T = 100 - S / 2, E = k - e;
          ht(E, b) < 0 && (e = ht(100 + e, T) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const v = i[p];
      $e(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const b = on({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: v,
        size: 100
      }) - v;
      if (k += b, p += g, p < 0 || p >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - w : w;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[g];
      $e(
        k != null,
        `Previous layout not found for panel index ${g}`
      );
      const w = k - p, v = on({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: k,
        size: w
      });
      if (!We(k, v) && (f += k - v, l[g] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (xT(c, l))
    return o;
  {
    const g = e < 0 ? d : u, p = i[g];
    $e(
      p != null,
      `Previous layout not found for panel index ${g}`
    );
    const k = p + f, w = on({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: p,
      size: k
    });
    if (l[g] = w, !We(w, k)) {
      let v = k - w, b = e < 0 ? d : u;
      for (; b >= 0 && b < n.length; ) {
        const S = l[b];
        $e(
          S != null,
          `Previous layout not found for panel index ${b}`
        );
        const T = S + v, E = on({
          overrideDisabledPanels: a,
          panelConstraints: n[b],
          prevSize: S,
          size: T
        });
        if (We(S, E) || (v -= E - S, l[b] = E), We(v, 0))
          break;
        e > 0 ? b-- : b++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (g, p) => p + g,
    0
  );
  if (!We(m, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return l.reduce((g, p, k) => (g[y[k]] = p, g), {});
}
function Wt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ht(e[n], t[n]) !== 0)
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
  if (!We(o, 100) && r.length > 0)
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
    const u = on({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!We(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      $e(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = on({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, We(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function od({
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
    const f = s(), m = l.findIndex((p) => p.id === t), y = m === 0, g = m === l.length - 1;
    if (g && c < f && (y || l.slice(0, m).every((p, k) => {
      const w = d[k];
      return (w == null ? void 0 : w.collapsible) && We(w.collapsedSize, u[w.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, w) => k + u[w.id], 0);
      return {
        ...u,
        [t]: Ye(100 - p)
      };
    }
    return Hn({
      delta: g ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [m - 1, m] : [m, m + 1],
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
      separatorToPanels: g
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), k = qt({
      layout: p,
      panelConstraints: d
    });
    Wt(y, k) || xt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: k,
      separatorToPanels: g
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
      return c && We(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = fn({ group: l }), f = An({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ye(f / d * 100);
      i(m);
    }
  };
}
function ac(e) {
  if (e.defaultPrevented)
    return;
  const t = Xt();
  Ys(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = od({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function vr(e) {
  const t = Xt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function sd({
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
      } = t(), l = qt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Wt(i, l) || xt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Ct(e, t) {
  const n = vr(e), r = _t(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  $e(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  $e(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = sd({ groupId: n.id }).getLayout(), c = Hn({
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
  Wt(i, l) || xt(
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
function ic(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = vr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Ct(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Ct(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Ct(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Ct(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Ct(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = vr(t), o = _t(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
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
          Ct(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = vr(t).separators.map(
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
        e.preventDefault(), Ct(t, -100);
        break;
      }
    }
}
function cc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Xt(), n = Ys(e, t), r = /* @__PURE__ */ new Map();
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
function ad({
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
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: b,
      layout: S,
      separatorToPanels: T
    } = k;
    if (v && S && T) {
      const E = Hn({
        delta: g,
        initialLayout: p,
        panelConstraints: v,
        pivotIndices: l.panels.map((R) => m.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Wt(E, S)) {
        if (g !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Gu : Zu;
              break;
            }
            case "vertical": {
              i |= g < 0 ? Qu : ed;
              break;
            }
          }
      } else
        xt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: b,
          layout: E,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Gi : c |= i & Gi, t.movementY === 0 ? c |= a & Zi : c |= i & Zi, mT(c), Vs(e);
}
function lc(e) {
  const t = Xt(), n = jt();
  switch (n.state) {
    case "active":
      ad({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function uc(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = jt(), n = Xt();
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
          const a = _t(s.group.id, !0);
          xt(s.group, a, {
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
      ad({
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
      const s = Ys(e, n);
      s.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Vs(e.currentTarget);
      break;
    }
  }
}
function dc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function fc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || nd(e.currentTarget) && e.preventDefault();
}
function hc(e) {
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
function RT(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = fn({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Ye(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function IT(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function PT({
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
function NT(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Qt = /* @__PURE__ */ new Map();
function AT(e) {
  let t = !0;
  $e(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((y) => {
    for (const g of y) {
      const { borderBoxSize: p, target: k } = g;
      if (k === e.element) {
        if (t) {
          const w = fn({ group: e });
          if (w === 0)
            return;
          const v = _t(e.id);
          if (!v)
            return;
          const b = ss(e), S = v.defaultLayoutDeferred ? hc(b) : v.layout, T = PT({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: S
          }), E = qt({
            layout: T,
            panelConstraints: b
          });
          if (!v.defaultLayoutDeferred && Wt(v.layout, E) && IT(
            v.derivedPanelConstraints,
            b
          ) && v.groupSize === w)
            return;
          xt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: b,
            groupSize: w,
            layout: E,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        RT(e, k, p);
    }
  });
  s.observe(e.element), e.panels.forEach((y) => {
    $e(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && s.observe(y.element);
  });
  const a = fn({ group: e }), i = ss(e), c = e.panels.map(({ id: y }) => y).join(",");
  let l = e.mutableState.defaultLayout;
  l && (NT(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? hc(i), d = qt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Qt.set(
    f,
    (Qt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Yu(e).forEach((y) => {
    y.separator && m.set(y.separator, y.panels);
  }), xt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((y) => {
    $e(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", ic);
  }), Qt.get(f) === 1 && (f.addEventListener("contextmenu", nc, !0), f.addEventListener("dblclick", ac, !0), f.addEventListener("pointerdown", cc, !0), f.addEventListener("pointerleave", lc), f.addEventListener("pointermove", uc), f.addEventListener("pointerout", dc), f.addEventListener("pointerup", fc, !0)), function() {
    t = !1, Qt.set(
      f,
      Math.max(0, (Qt.get(f) ?? 0) - 1)
    ), yT(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", ic);
    }), Qt.get(f) || (f.removeEventListener(
      "contextmenu",
      nc,
      !0
    ), f.removeEventListener(
      "dblclick",
      ac,
      !0
    ), f.removeEventListener(
      "pointerdown",
      cc,
      !0
    ), f.removeEventListener("pointerleave", lc), f.removeEventListener("pointermove", uc), f.removeEventListener("pointerout", dc), f.removeEventListener("pointerup", fc, !0)), s.disconnect();
  };
}
function _T() {
  const [e, t] = A({}), n = L(() => t({}), []);
  return [e, n];
}
function Js(e) {
  const t = hs();
  return `${e ?? t}`;
}
const Yt = typeof window < "u" ? Ie : O;
function $n(e) {
  const t = N(e);
  return Yt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Gs(...e) {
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
function Zs(e) {
  const t = N({ ...e });
  return Yt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const id = Kt(null);
function LT(e, t) {
  const n = N({
    getLayout: () => ({}),
    setLayout: pT
  });
  fs(t, () => n.current, []), Yt(() => {
    Object.assign(
      n.current,
      sd({ groupId: e })
    );
  });
}
function cd({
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
  const y = N({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = $n((M) => {
    Wt(y.current.onLayoutChange, M) || (y.current.onLayoutChange = M, c == null || c(M));
  }), p = $n(
    (M, x) => {
      Wt(y.current.onLayoutChanged, M) || (y.current.onLayoutChanged = M, l == null || l(M, { isUserInteraction: x }));
    }
  ), k = Js(i), w = N(null), [v, b] = _T(), S = N({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = Gs(w, s);
  LT(k, a);
  const E = $n(
    (M, x) => {
      const C = jt(), B = tc(M), D = _t(M);
      if (D) {
        let U = !1;
        switch (C.state) {
          case "active": {
            U = C.hitRegions.some(
              (H) => H.group === B
            );
            break;
          }
        }
        return {
          flexGrow: D.layout[x] ?? 1,
          pointerEvents: U ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), R = Zs({
    defaultLayout: n,
    disableCursor: r
  }), P = j(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: E,
      id: k,
      orientation: u,
      registerPanel: (M) => {
        const x = S.current;
        return x.panels = as(u, [
          ...x.panels,
          M
        ]), b(), () => {
          x.panels = x.panels.filter(
            (C) => C !== M
          ), b();
        };
      },
      registerSeparator: (M) => {
        const x = S.current;
        return x.separators = as(u, [
          ...x.separators,
          M
        ]), b(), () => {
          x.separators = x.separators.filter(
            (C) => C !== M
          ), b();
        };
      },
      updatePanelProps: (M, { disabled: x }) => {
        const C = S.current.panels.find(
          (U) => U.id === M
        );
        C && (C.panelConstraints.disabled = x);
        const B = tc(k), D = _t(k);
        B && D && xt(B, {
          ...D,
          derivedPanelConstraints: ss(B)
        });
      },
      updateSeparatorProps: (M, {
        disabled: x,
        disableDoubleClick: C
      }) => {
        const B = S.current.separators.find(
          (D) => D.id === M
        );
        B && (B.disabled = x, B.disableDoubleClick = C);
      }
    }),
    [E, k, b, u, R]
  ), I = N(null);
  return Yt(() => {
    const M = w.current;
    if (M === null)
      return;
    const x = S.current;
    let C;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === x.panels.length) {
      C = {};
      for (const ee of x.panels) {
        const se = R.defaultLayout[ee.id];
        se !== void 0 && (C[ee.id] = se);
      }
    }
    const B = {
      disabled: !!o,
      element: M,
      id: k,
      mutableState: {
        defaultLayout: C,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    I.current = B;
    const D = AT(B), { defaultLayoutDeferred: U, derivedPanelConstraints: H, layout: q } = _t(B.id, !0);
    !U && H.length > 0 && (g(q), p(q, !1));
    const K = Xs(k, (ee) => {
      const { defaultLayoutDeferred: se, derivedPanelConstraints: G, layout: pe } = ee.next;
      if (se || G.length === 0)
        return;
      const le = B.panels.map(({ id: re }) => re).join(",");
      B.mutableState.layouts[le] = pe, G.forEach((re) => {
        if (re.collapsible) {
          const { layout: be } = ee.prev ?? {};
          if (be) {
            const Se = We(
              re.collapsedSize,
              pe[re.panelId]
            ), ye = We(
              re.collapsedSize,
              be[re.panelId]
            );
            Se && !ye && (B.mutableState.expandedPanelSizes[re.panelId] = be[re.panelId]);
          }
        }
      });
      const ae = jt().state !== "active";
      g(pe), ae && p(pe, ee.isUserInteraction);
    });
    return () => {
      I.current = null, D(), K();
    };
  }, [
    o,
    k,
    p,
    g,
    u,
    v,
    R
  ]), O(() => {
    const M = I.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(id.Provider, { value: P, children: /* @__PURE__ */ h(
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
cd.displayName = "Group";
function Qs() {
  const e = Mt(id);
  return $e(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function CT(e, t) {
  const { id: n } = Qs(), r = N({
    collapse: wo,
    expand: wo,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: wo
  });
  fs(t, () => r.current, []), Yt(() => {
    Object.assign(
      r.current,
      od({ groupId: n, panelId: e })
    );
  });
}
function is({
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
  const g = !!c, p = Js(c), k = Zs({
    disabled: s
  }), w = N(null), v = Gs(w, a), {
    getPanelStyles: b,
    id: S,
    orientation: T,
    registerPanel: E,
    updatePanelProps: R
  } = Qs(), P = d !== null, I = $n(
    (B, D, U) => {
      d == null || d(B, c, U);
    }
  );
  Yt(() => {
    const B = w.current;
    if (B !== null) {
      const D = {
        element: B,
        id: p,
        idIsStable: g,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? I : void 0,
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
      return E(D);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    g,
    l,
    u,
    I,
    E,
    k
  ]), O(() => {
    R(p, { disabled: s });
  }, [s, p, R]), CT(p, f);
  const M = () => {
    const B = b(S, p);
    if (B)
      return JSON.stringify(B);
  }, x = Vt(
    (B) => Xs(S, B),
    M,
    M
  );
  let C;
  return x ? C = JSON.parse(x) : o !== void 0 ? C = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : C = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...y,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: v,
      style: {
        ...$T,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...C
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
is.displayName = "Panel";
const $T = {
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
function OT({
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
      layout: Hn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = qt({
      layout: Hn({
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
function ld({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Js(s), l = Zs({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [y, g] = A(!1), p = N(null), k = Gs(p, o), {
    disableCursor: w,
    id: v,
    orientation: b,
    registerSeparator: S,
    updateSeparatorProps: T
  } = Qs(), E = b === "horizontal" ? "vertical" : "horizontal";
  Yt(() => {
    const I = p.current;
    if (I !== null) {
      const M = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: I,
        id: c
      }, x = S(M), C = hT(
        (D) => {
          m(
            D.next.state !== "inactive" && D.next.hitRegions.some(
              (U) => U.separator === M
            ) ? D.next.state : "inactive"
          );
        }
      ), B = Xs(
        v,
        (D) => {
          const { derivedPanelConstraints: U, layout: H, separatorToPanels: q } = D.next, K = q.get(M);
          if (K) {
            const ee = K[0], se = K.indexOf(ee);
            d(
              OT({
                layout: H,
                panelConstraints: U,
                panelId: ee.id,
                panelIndex: se
              })
            );
          }
        }
      );
      return () => {
        C(), B(), x();
      };
    }
  }, [v, c, S, l]), O(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let R;
  n && !w && (R = "not-allowed");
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
      "aria-orientation": E,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": P,
      "data-testid": c,
      id: c,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: k,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: R,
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
ld.displayName = "Separator";
const ea = 30, ta = 65, Un = 50, DT = 100 - ta, BT = 100 - ea;
function FT(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ta, Math.max(ea, t)) : Un;
}
function na(e) {
  return 100 - e;
}
function en(e) {
  return `${e}%`;
}
const ra = "reader-document", jn = "reader-assistant", ud = "retainpdf.reader.ai-split-layout.v1", zT = {
  [ra]: na(Un),
  [jn]: Un
};
function oa(e) {
  const t = FT(e == null ? void 0 : e[jn]);
  return {
    [ra]: na(t),
    [jn]: t
  };
}
function HT() {
  try {
    const e = JSON.parse(localStorage.getItem(ud) || "null");
    return oa(e);
  } catch {
    return zT;
  }
}
function UT(e) {
  try {
    localStorage.setItem(ud, JSON.stringify(oa(e)));
  } catch {
  }
}
function vo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = oa(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[jn]}vw`
  );
}
function jT() {
  const e = N(null), [t] = A(HT);
  Ie(() => {
    const o = e.current;
    return vo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    vo(e.current, o);
  }, []), r = L((o, s) => {
    vo(e.current, o), s.isUserInteraction && UT(o);
  }, []);
  return /* @__PURE__ */ _(
    cd,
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
          is,
          {
            id: ra,
            defaultSize: en(na(Un)),
            minSize: en(DT),
            maxSize: en(BT)
          }
        ),
        /* @__PURE__ */ h(
          ld,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          is,
          {
            id: jn,
            defaultSize: en(Un),
            minSize: en(ea),
            maxSize: en(ta)
          }
        )
      ]
    }
  );
}
function WT({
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
  return /* @__PURE__ */ _("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ _("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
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
function qT({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(WT, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ _(Me, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ _("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ _("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ h(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function KT(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function VT(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function sa() {
  const [e, t] = A(!1), n = hs(), r = N(null), o = bn(), s = j(() => [...Up, ...Lb(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || KT(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ _("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(ys, { ...ke, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ _(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ _("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ _("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: a.title }),
            /* @__PURE__ */ h("ul", { children: a.items.map((i) => /* @__PURE__ */ _("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: VT(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const XT = ["source", "sideBySide", "translated"], YT = { source: "", translated: "", sideBySide: "" };
function JT(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = kr(e.sourceUrl), n = kr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return ch({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function GT(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? JT(e) : YT,
    [e]
  ), o = j(
    () => XT.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = kr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? ih(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await lh(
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
        uh(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const ZT = {
  source: Xc,
  sideBySide: Yc,
  translated: Jc
}, QT = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function aa(e) {
  const t = He(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = GT(n), i = N(null);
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
  }, []), /* @__PURE__ */ _("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ _("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(Cf, { ...ke, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = tf[c], u = kr(r[c]), d = s.has(c), f = !!u && !d, m = f ? "" : nf(c, r), y = ZT[c];
      return /* @__PURE__ */ _(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : m,
          onClick: () => {
            i.current && (i.current.open = !1), a(c);
          },
          children: [
            /* @__PURE__ */ h(y, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ _("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ _("span", { className: "reader-download-action-label", children: [
                QT[c],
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
const eE = "retainpdf:reader:bookmarks:v1:", tE = 200;
function ia() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function dd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${eE}${t}` : "";
}
function nE(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function On(e, t = ia()) {
  const n = dd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = nE(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const cs = /* @__PURE__ */ new Set();
function rE(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return cs.add(n), () => {
    cs.delete(n);
  };
}
function ls(e, t, n) {
  const r = dd(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, tE);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...cs]) s(e);
  return o;
}
function oE(e, t, n = "", { storage: r = ia(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = On(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? ls(e, s.filter((i) => i.page !== a), r) : ls(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function sE(e, t, n = ia()) {
  return ls(e, On(e, n).filter((r) => r.page !== t), n);
}
function fd(e, t) {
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
function Gn(e, t) {
  const [n, r] = A(() => On(e));
  O(() => (r(On(e)), rE(e, () => r(On(e)))), [e]);
  const o = L((a) => {
    r(oE(e, a, fd(t, a)));
  }, [e, t]), s = L((a) => r(sE(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function aE({ filled: e }) {
  return e ? /* @__PURE__ */ h($f, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ h(Of, { ...ke, "aria-hidden": !0 });
}
function ca({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: s }) {
  const { bookmarks: a, toggle: i } = Gn(e, o);
  if (!e || r <= 0) return null;
  const c = Math.min(Math.max(t, 1), r), l = a.find((f) => f.page >= c && f.page <= Math.max(c, n)), u = !!l, d = (l == null ? void 0 : l.page) ?? c;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    pt,
    {
      name: s ? u ? "取消书签" : "加书签" : void 0,
      className: `reader-react-hud-btn reader-bookmark-mark${u ? " is-marked" : ""}`,
      "aria-pressed": u,
      "aria-label": u ? `取消第 ${d} 页的书签` : `给第 ${d} 页加书签`,
      title: u ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => {
        i(d), s == null || s();
      },
      children: /* @__PURE__ */ h(aE, { filled: u })
    }
  ) });
}
const mc = ["ask"];
function iE(e) {
  const t = (n) => {
    const r = mc.indexOf(n.id);
    return r < 0 ? mc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Wn = Kt(null), cE = ["ink"];
function Et({
  place: e,
  active: t = null,
  extensions: n = Gr,
  without: r,
  only: o,
  off: s,
  corner: a = !1
}) {
  const i = e === "side" ? iE(n) : n, [c, l] = A(null), u = bn(), d = Mt(Wn), f = e === "compare" || d == null ? void 0 : d.part, m = (v) => e !== "bottom" || !f || cE.includes(v) === (f === "bar"), y = (v) => {
    var b;
    return (((b = u.find((S) => S.id === v)) == null ? void 0 : b.contribution.toolbarItems) ?? []).filter((S) => (S.place ?? "side") === e && (a || !S.corner) && !(r != null && r.includes(S.key)) && (!o || o.includes(S.key)) && m(S.key));
  }, g = () => l(null), p = (() => {
    if (!c) return null;
    for (const { id: v } of i)
      for (const b of y(v))
        if (`${v}:${b.key}` === c && b.popup) return b.popup(g);
    return null;
  })(), k = N(null);
  O(() => {
    if (!c) return;
    const v = (S) => {
      var T;
      (T = k.current) != null && T.contains(S.target) || g();
    }, b = (S) => {
      S.key === "Escape" && g();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", b), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", b);
    };
  }, [c]);
  const w = i.map((v) => {
    const b = y(v.id), S = e === "side" && !o ? qs([v]).filter(({ id: T }) => !(r != null && r.includes(T))) : [];
    return !b.length && !S.length ? null : /* @__PURE__ */ _(Cr, { children: [
      b.map((T) => {
        var P;
        const E = `${v.id}:${T.key}`, R = T.Icon;
        return /* @__PURE__ */ h("span", { className: "reader-bar-tool-group", children: /* @__PURE__ */ h(
          pt,
          {
            name: f === "more" ? T.label : void 0,
            note: (P = s == null ? void 0 : s[T.key]) == null ? void 0 : P.split("：").pop(),
            className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
            "aria-label": T.label,
            title: (s == null ? void 0 : s[T.key]) ?? (T.title || T.label),
            disabled: !!(s != null && s[T.key]),
            "aria-pressed": !!T.pressed || c === E,
            "aria-expanded": T.popup ? c === E : void 0,
            "data-bar-tool": T.key,
            onClick: () => {
              var I, M;
              if (T.popup) {
                l((x) => x === E ? null : E);
                return;
              }
              (I = T.onClick) == null || I.call(T), g(), (M = d == null ? void 0 : d.close) == null || M.call(d);
            },
            children: e === "compare" ? /* @__PURE__ */ h(rl, { ...No, "aria-hidden": !0 }) : T.mark ?? /* @__PURE__ */ h(R, { ...ke, "aria-hidden": !0 })
          }
        ) }, E);
      }),
      S.length ? /* @__PURE__ */ h(nT, { active: t, tabs: S, close: f === "more" ? (d == null ? void 0 : d.close) ?? (() => {
      }) : void 0 }) : null
    ] }, v.id);
  }).filter(Boolean);
  return w.length ? /* @__PURE__ */ _("div", { className: `reader-bar-tools is-${e}`, ref: k, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    w,
    p ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: p }) : null
  ] }) : null;
}
function lE(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function _r({ close: e, ...t }) {
  var a, i;
  const n = He(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      pt,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : lE(t.spread),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Df, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      pt,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Bf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      pt,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: n.docDark ? /* @__PURE__ */ h(Ff, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ h(zf, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function la({ mode: e = "compare", ...t }) {
  var d;
  const n = He(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Bt, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : gm(r), i = s ? !s.shut && s.zoom > 0.86 : r > kl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < xr - 1e-3, l = rn(e, sn()), u = s ? "恢复整本刚好放下" : l >= xr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      X,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Fn(r, -1)),
        children: /* @__PURE__ */ h(el, { ...ke, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ _(
      X,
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
      X,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Fn(r, 1)),
        children: /* @__PURE__ */ h(tl, { ...ke, "aria-hidden": !0 })
      }
    )
  ] });
}
function hd({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: s = "点击输入页码跳转", ...a }) {
  const [i, c] = A(!1), [l, u] = A(`${e}`);
  O(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(_l(f, n));
  };
  return i ? /* @__PURE__ */ _(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (f) => {
        f.preventDefault(), d();
      },
      children: [
        /* @__PURE__ */ h(
          Or,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: l,
            autoFocus: !0,
            onChange: (f) => u(f.target.value.replace(/[^\d]/g, "")),
            onBlur: d,
            onKeyDown: (f) => {
              f.key === "Escape" && (f.preventDefault(), c(!1), u(`${e}`));
            }
          }
        ),
        /* @__PURE__ */ _("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    X,
    {
      className: "reader-react-hud-page reader-react-hud-page-btn",
      "aria-label": n > 0 ? `跳转页码，当前第 ${e} 页，共 ${n} 页` : "页码",
      title: n > 0 ? s : void 0,
      disabled: !r || n <= 0,
      ...a,
      onClick: () => {
        !r || n <= 0 || o != null && o() || (u(`${e}`), c(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const uE = 14;
function dE(e, t, n) {
  return t + 2 * (Math.max(e, n) + uE);
}
function fE(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function hE(e, t) {
  const [n, r] = A(0), o = N([]);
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
    o.current[n] = dE(c("start"), c("center"), c("end")), r(fE(n, o.current, i.clientWidth));
  }, a = N(s);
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
function mE(e) {
  var m;
  const t = He(), n = yn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = N(null), u = N(null), d = hE(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(la, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ _("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ _("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        ca,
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
    /* @__PURE__ */ _("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ps, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(hd, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Qc, { ...ke, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(_r, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ _("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(Wn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Zl, { children: (y) => /* @__PURE__ */ _(Me, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(_r, { spread: e.spread, book: e.book, close: y }),
        /* @__PURE__ */ h(Wn.Provider, { value: { part: "more", close: y }, children: e.toolsSlot }),
        /* @__PURE__ */ h(pt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var g, p;
          y(), (p = (g = u.current) == null ? void 0 : g.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(ys, { ...ke, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(sa, {}) })
    ] })
  ] });
}
const ko = "零一二三四五六七八九";
function pE(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? ko.indexOf(n) : 1) * 10 + (o ? ko.indexOf(o) : 0)) : n && !o ? String(ko.indexOf(n)) : "";
}
const gE = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function md(e) {
  const t = e.trim();
  for (const n of gE) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? pE(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function pd(e) {
  const t = e.map(md), n = t.some(({ number: r }) => r);
  return t.map(({ number: r, name: o }, s) => {
    var a;
    return {
      mark: r || (n ? ((a = [...o][0]) == null ? void 0 : a.toUpperCase()) ?? "" : String(s + 1)),
      name: o || e[s].trim()
    };
  });
}
function gd(e, t = []) {
  for (const n of e)
    t.push(n), gd(n.children, t);
  return t;
}
const pc = 15;
function yE(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const gc = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function yc(e, t) {
  const n = gc(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = gc(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function bE(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!md(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function wE(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: yc(a, t),
      page: a.page,
      depth: 1,
      children: gd(a.children).map((i) => ({ id: i.id, title: yc(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = bE(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function ua(e, t) {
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
function vE(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function kE(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})+)[.．]?\s*(?=\S)/u.exec(e.trim());
  return t ? { mark: t[1], name: e.trim().slice(t[0].length) } : { mark: "", name: e.trim() };
}
function SE({ title: e, chapters: t, page: n, onJump: r }) {
  const o = j(() => ua(t, n), [t, n]), s = j(() => pd(t.map((c) => c.title)), [t]), a = N(null);
  if (O(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [o.nodeId, t]), !e && !t.length) return null;
  const i = (c, l, u, d) => /* @__PURE__ */ _(
    X,
    {
      className: d,
      "data-reader-peek": "",
      "data-depth": Math.min(c.depth, 3),
      "aria-current": c.id === o.nodeId ? "location" : void 0,
      disabled: !c.itemId && c.page === null,
      onClick: () => r(c),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-contents-mark", children: l }),
        /* @__PURE__ */ h("span", { className: "reader-contents-name", children: u }),
        /* @__PURE__ */ h("span", { className: "reader-contents-page", children: c.page })
      ]
    },
    c.id
  );
  return /* @__PURE__ */ _("nav", { className: "reader-contents", "aria-label": "目录", ref: a, children: [
    e ? /* @__PURE__ */ h("h2", { className: "reader-contents-title", children: e }) : null,
    t.map((c, l) => /* @__PURE__ */ _("div", { className: "reader-contents-chapter", "data-current": c.id === o.chapterId ? "true" : void 0, children: [
      i(c, s[l].mark, s[l].name, "reader-contents-row"),
      c.id === o.chapterId ? c.children.map((u) => {
        const { mark: d, name: f } = kE(u.title);
        return i(u, d, f, "reader-contents-row is-section");
      }) : null
    ] }, c.id))
  ] });
}
const bc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, TE = [];
function yd({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ _("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ _(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(bs, { ...ke, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function EE({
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
  var R;
  const m = ((R = He()) == null ? void 0 : R.regions) ?? TE, y = j(() => pg(m, a), [m, a]), [g, p] = A(-1);
  O(() => p(-1), [a]);
  const k = N(null), w = N(null), v = N(n);
  v.current = n, O(() => {
    if (c) return;
    const P = (M) => {
      var C, B;
      const x = M.target;
      !x || (C = w.current) != null && C.contains(x) || (B = x.closest) != null && B.call(x, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, I = (M) => {
      M.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", I), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", I);
    };
  }, [c]);
  const b = N(null);
  O(() => {
    var P;
    e === "search" && ((P = k.current) == null || P.focus());
  }, [e, i]), O(() => {
    var P, I, M;
    e === "search" && g >= 0 && ((M = (I = (P = b.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : I.scrollIntoView) == null || M.call(I, { block: "nearest" }));
  }, [e, g]);
  const S = (P) => {
    const I = y[P];
    I && (p(P), r(I.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = T.includes(e) ? e : "search";
  return /* @__PURE__ */ _("aside", { ref: w, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${bc[E]}`, children: [
    /* @__PURE__ */ _("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((P) => /* @__PURE__ */ _(X, { className: "reader-finder-tab", role: "tab", "aria-selected": E === P, onClick: () => t(P), children: [
        bc[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(gt, { ...ke, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ _(Me, { children: [
      /* @__PURE__ */ _("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Or,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              Ur(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(gg(g, y.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: b, className: "reader-finder-list", children: y.map((P, I) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(X, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": I === g ? "true" : void 0, onClick: () => S(I), children: [
        /* @__PURE__ */ _("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
const ME = 16, xE = 40, RE = 2, IE = 32, wc = 12;
function PE(e, t) {
  const n = pd(e.map(({ title: a }) => a)), r = e.findIndex(({ id: a }) => a === t), o = e.length > ME, s = Math.ceil(e.length / xE);
  return e.flatMap((a, i) => {
    const c = !o || Math.abs(i - Math.max(r, 0)) <= RE;
    return c || i % s === 0 ? [{ chapter: a, ...n[i], thin: !c, current: i === r }] : [];
  });
}
function NE(e, t) {
  const n = He(), [r, o] = A(!0);
  return Ie(() => {
    var c;
    const s = (c = e.current) == null ? void 0 : c.closest(".reader-stage");
    if (!s) return;
    const a = () => {
      const l = [t - 1, t].flatMap((u) => [...s.querySelectorAll(`.${Ve}[data-reader-visible="true"] [${_e}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0).map(({ left: u }) => u);
      o(!l.length || Math.min(...l) - s.getBoundingClientRect().left < IE);
    };
    if (a(), typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(a);
    for (const l of [s, ...s.querySelectorAll(`.${Ve}, .${Ve} > *`)]) i.observe(l);
    return () => i.disconnect();
  }, [e, t, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.spread, n == null ? void 0 : n.userZoom]), r;
}
function AE({ chapters: e, current: t, page: n, tucked: r = !1, onJump: o }) {
  const s = N(null), a = N(null), i = hs(), c = NE(s, n) || r, l = j(() => PE(e, t.chapterId), [e, t.chapterId]), [u, d] = A(null), f = l.find(({ chapter: g }) => g.id === u) ?? null;
  Ie(() => {
    var b, S, T;
    const g = a.current, p = (b = s.current) == null ? void 0 : b.querySelector(`[aria-describedby="${i}"]`), k = (T = (S = s.current) == null ? void 0 : S.closest(".reader-stage")) == null ? void 0 : T.getBoundingClientRect();
    if (!g || !p || !k || !s.current) return;
    const w = p.getBoundingClientRect().top, v = k.bottom - wc - g.offsetHeight;
    g.style.top = `${Math.round(Math.max(k.top + wc, Math.min(w, v)) - s.current.getBoundingClientRect().top)}px`;
  }, [u, i, l]);
  const m = (g) => {
    g.currentTarget.contains(g.relatedTarget) || d(null);
  }, y = (g, p) => /* @__PURE__ */ _(
    X,
    {
      className: "reader-chapter-slip-row",
      "data-reader-peek": "",
      "data-depth": Math.min(g.depth, 3),
      "aria-current": g.id === t.nodeId ? "location" : void 0,
      disabled: !g.itemId && g.page === null,
      onClick: () => o(g),
      children: [
        /* @__PURE__ */ h("span", { children: p }),
        g.page !== null ? /* @__PURE__ */ h("span", { className: "reader-chapter-slip-page", children: g.page }) : null
      ]
    },
    g.id
  );
  return /* @__PURE__ */ _(
    "div",
    {
      ref: s,
      className: "reader-chapter-tabs",
      "data-tight": c ? "true" : void 0,
      onPointerLeave: () => d(null),
      onBlur: m,
      onKeyDown: (g) => {
        g.key !== "Escape" || !u || (g.stopPropagation(), d(null));
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-chapter-column", "data-dense": l.some(({ thin: g }) => g) ? "true" : void 0, children: l.map(({ chapter: g, mark: p, name: k, thin: w, current: v }) => /* @__PURE__ */ _(
          X,
          {
            className: "reader-chapter-tab",
            "data-reader-peek": "",
            "data-thin": w ? "true" : void 0,
            "aria-current": v ? "true" : void 0,
            "aria-label": g.title,
            "aria-describedby": g.id === u ? i : void 0,
            disabled: !g.itemId && g.page === null,
            onPointerEnter: (b) => {
              b.pointerType !== "touch" && d(g.id);
            },
            onFocus: (b) => {
              b.currentTarget.matches(":focus-visible") && d(g.id);
            },
            onClick: () => o(g),
            children: [
              w ? null : /* @__PURE__ */ h("span", { className: "reader-chapter-mark", children: p }),
              v ? /* @__PURE__ */ h("span", { className: "reader-chapter-name", children: k }) : null
            ]
          },
          g.id
        )) }),
        f ? /* @__PURE__ */ h("div", { ref: a, id: i, className: "reader-chapter-slip", children: /* @__PURE__ */ _("div", { className: "reader-chapter-slip-paper", children: [
          y(f.chapter, f.chapter.title),
          f.chapter.children.map((g) => y(g, g.title))
        ] }) }) : null
      ]
    }
  );
}
const _E = [];
function da(e) {
  var n;
  const t = ((n = He()) == null ? void 0 : n.regions) ?? _E;
  return j(() => wE(e, fg(t)), [e, t]);
}
function vc({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s, called: a = !1, onCalledChange: i, tucked: c = !1, tabs: l = !0 }) {
  var U;
  const u = ((U = yn()) == null ? void 0 : U.currentPage) ?? 1, d = da(e), f = j(() => ua(d, u), [d, u]), m = yE(d), [y, g] = A(""), p = j(() => vE(d, y), [d, y]), [k, w] = A(() => /* @__PURE__ */ new Set()), v = N(null), b = N(!1), S = () => {
    f.chapterId && !k.has(f.chapterId) && w((H) => new Set(H).add(f.chapterId)), b.current = !0;
  };
  O(() => {
    (r || o || a) && S();
  }, [r, o, a]);
  const T = N(null), E = N(i);
  if (E.current = i, O(() => {
    if (!a) return;
    const H = (K) => {
      var se, G, pe;
      const ee = K.target;
      !((se = T.current) != null && se.contains(ee)) && !((G = ee.closest) != null && G.call(ee, "[data-toc-key]")) && ((pe = E.current) == null || pe.call(E, !1));
    }, q = (K) => {
      var ee;
      K.key === "Escape" && ((ee = E.current) == null || ee.call(E, !1));
    };
    return document.addEventListener("pointerdown", H, !0), document.addEventListener("keydown", q), () => {
      document.removeEventListener("pointerdown", H, !0), document.removeEventListener("keydown", q);
    };
  }, [a]), Ie(() => {
    var H, q, K;
    b.current && (b.current = !1, (K = (q = (H = v.current) == null ? void 0 : H.querySelector('[aria-current="location"]')) == null ? void 0 : q.scrollIntoView) == null || K.call(q, { block: "center" }));
  }), !d.length || !l && !r && !a) return null;
  const R = (H) => w((q) => {
    const K = new Set(q);
    return K.has(H) ? K.delete(H) : K.add(H), K;
  }), P = (H) => {
    H.itemId ? n(H.itemId) : H.page !== null && t(H.page);
  }, I = (H, q) => {
    w((K) => K.has(q) ? K : new Set(K).add(q)), P(H), a && (i == null || i(!1));
  }, M = !!y.trim(), x = (H, q) => /* @__PURE__ */ _(
    X,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(H.depth, 3),
      "aria-current": H.id === f.nodeId ? "location" : void 0,
      disabled: !H.itemId && H.page === null,
      title: H.page === null ? "这条书签没有指到页" : `${H.title}（第 ${H.page} 页）`,
      onClick: () => I(H, q),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: H.title }),
        H.page !== null ? /* @__PURE__ */ _("span", { className: "reader-toc-page", children: [
          "p.",
          H.page
        ] }) : null
      ]
    }
  ), C = r ? "取消固定" : "固定在左边", B = /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ _("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(X, { className: "reader-toc-pin", "aria-label": C, title: C, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Hf, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(Uf, { ...Le, "aria-hidden": !0 }) })
    ] }),
    m > pc ? /* @__PURE__ */ _("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(bs, { ...Le, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Or,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: y,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (H) => g(H.target.value),
          onKeyDown: (H) => {
            H.stopPropagation(), H.key === "Escape" && (y ? g("") : (H.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      y ? /* @__PURE__ */ h(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ h(gt, { ...gs, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: v, children: p.length ? p.map((H) => {
      const q = M || k.has(H.id);
      return /* @__PURE__ */ _("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ _("div", { className: "reader-toc-chapter-row", children: [
          H.children.length ? /* @__PURE__ */ h(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": q,
              "aria-label": `${q ? "收起" : "展开"}「${H.title}」`,
              onClick: () => R(H.id),
              children: q ? /* @__PURE__ */ h(rl, { ...No, "aria-hidden": !0 }) : /* @__PURE__ */ h(jf, { ...No, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          x(H, H.id)
        ] }),
        q ? H.children.map((K) => /* @__PURE__ */ h("div", { children: x(K, H.id) }, K.id)) : null
      ] }, H.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: B }) : /* @__PURE__ */ h(
    "nav",
    {
      ref: T,
      className: "reader-toc",
      "aria-label": "目录",
      onKeyDown: (H) => {
        r && H.key === "Escape" && (s == null || s(!1));
      },
      children: r || a ? /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": m <= pc ? "true" : void 0, children: B }) : /* @__PURE__ */ h(AE, { chapters: d, current: f, page: u, tucked: c, onJump: P })
    }
  );
}
const LE = 72, kc = 900, CE = 1200, $E = 600, Sc = { open: !0, near: !1, keyboard: !1, flash: "" };
function OE(e, t) {
  return t - e < LE;
}
function DE(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : kc } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : kc } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: CE };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function BE(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function FE(e, t) {
  const [n, r] = A(Sc.open), o = N(Sc), s = N(null), a = L((c) => {
    const l = DE(o.current, c);
    o.current = l.state, r(l.state.open), l.wait !== void 0 && (s.current !== null && window.clearTimeout(s.current), s.current = l.wait === null ? null : window.setTimeout(() => {
      s.current = null, a("timeout");
    }, l.wait));
  }, []);
  O(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    let u = l.getBoundingClientRect().bottom;
    const d = () => {
      u = l.getBoundingClientRect().bottom;
    };
    let f = 0;
    const m = () => {
      f = performance.now();
    }, y = (T) => {
      if (T.buttons && m(), T.pointerType === "touch") return;
      const E = OE(T.clientY, u);
      E !== o.current.near && a(E ? "near" : "away");
    }, g = (T) => {
      T.pointerType !== "touch" && a("away");
    }, p = (T) => {
      T.target instanceof Element && T.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < $E && a("read");
    }, k = (T) => {
      T.pointerType !== "mouse" && !c.contains(T.target) && a("outside");
    }, w = (T) => {
      T.target instanceof Element && BE(T.target) && a("focus");
    }, v = (T) => {
      T.relatedTarget instanceof Node && c.contains(T.relatedTarget) || a("blur");
    }, b = () => a("blur"), S = { capture: !0, passive: !0 };
    for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(T, m, S);
    return l.addEventListener("scroll", p, S), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", y, { passive: !0 }), l.addEventListener("pointerleave", g), l.addEventListener("pointerdown", k), c.addEventListener("focusin", w), c.addEventListener("focusout", v), c.addEventListener("pointerdown", b), window.addEventListener("resize", d), () => {
      s.current !== null && window.clearTimeout(s.current), s.current = null;
      for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(T, m, S);
      l.removeEventListener("scroll", p, S), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", y), l.removeEventListener("pointerleave", g), l.removeEventListener("pointerdown", k), c.removeEventListener("focusin", w), c.removeEventListener("focusout", v), c.removeEventListener("pointerdown", b), window.removeEventListener("resize", d);
    };
  }, [e, a]);
  const i = N(t);
  return O(() => {
    i.current !== t && (i.current = t, a("mode"));
  }, [t, a]), { open: n, tap: L(() => a("tap"), [a]) };
}
function zE({ start: e, from: t, x: n, left: r, right: o, pages: s }) {
  const a = n < t ? t - r : o - t, i = a > 0 ? Math.min(1, Math.abs(n - t) / a) : 1, c = n < t ? e - i * (e - 1) : e + i * (s - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(s, 1));
}
function _n(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function HE(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function UE(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: _n(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, y = Math.min(180, m - u.x - 12), g = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return y < 44 || g ? [] : [{ ...u, width: y, current: !1 }];
  });
}
const jE = 7, Tc = 14;
function WE({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: s }) {
  const a = N(null), [i, c] = A(0), [l, u] = A(t), { bookmarks: d } = Gn(o);
  Ie(() => {
    var w;
    c(((w = a.current) == null ? void 0 : w.clientWidth) ?? 0);
  }, []);
  const f = N(s);
  f.current = s;
  const m = N(t);
  O(() => {
    var E;
    const w = (E = a.current) == null ? void 0 : E.getBoundingClientRect(), v = (R) => {
      w && (m.current = zE({ start: t, from: e, x: R.clientX, left: w.left, right: w.right, pages: n }), u(m.current));
    }, b = () => f.current(m.current), S = () => f.current(null), T = (R) => {
      R.key === "Escape" && (R.preventDefault(), R.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", v), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", S), window.addEventListener("keydown", T, !0), () => {
      window.removeEventListener("pointermove", v), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", S), window.removeEventListener("keydown", T, !0);
    };
  }, [e, t, n]);
  const y = j(() => {
    const w = HE(n, i);
    let v = "";
    for (let b = 1; b <= n; b += w) v += `M${_n(b, n, i).toFixed(1)} 0v${jE}`;
    return v;
  }, [n, i]), g = j(
    () => r.map((w) => w.page === null ? "" : `M${_n(w.page, n, i).toFixed(1)} 0v${Tc}`).join(""),
    [r, n, i]
  ), { chapterId: p } = j(() => ua(r, l), [r, l]), k = j(() => UE(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ _("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ _("div", { className: "reader-ruler-scale", ref: a, children: [
      /* @__PURE__ */ _("svg", { className: "reader-ruler-ticks", width: i, height: Tc, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: y }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: g })
      ] }),
      d.filter((w) => w.page <= n).map((w) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: _n(w.page, n, i) }, "aria-hidden": !0 }, w.page)),
      k.map((w) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": w.current ? "true" : void 0, style: { left: w.x, maxWidth: w.width }, children: w.title }, w.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: _n(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const qE = 5, KE = 350;
function bd({ currentPage: e, numPages: t, chapters: n, bookmarkScope: r, onGoToPage: o, onTouch: s }) {
  const [a, i] = A(null), c = N(null), l = N(!1), u = N(void 0), d = N(!1), f = () => {
    c.current = null, clearTimeout(u.current), u.current = setTimeout(() => {
      l.current = !1;
    }, KE);
  };
  return {
    number: /* @__PURE__ */ h(
      hd,
      {
        currentPage: e,
        numPages: t,
        onGoToPage: o,
        onPress: () => l.current || d.current && !!(s != null && s()),
        title: "点一下输页码，按住左右拖着找",
        ...{
          onPointerDown: (y) => {
            var g, p;
            d.current = y.pointerType !== "mouse", l.current = !1, !(y.button || t < 2) && (c.current = { x: y.clientX }, (p = (g = y.currentTarget).setPointerCapture) == null || p.call(g, y.pointerId));
          },
          onPointerMove: (y) => {
            !c.current || l.current || Math.abs(y.clientX - c.current.x) < qE || (l.current = !0, i({ from: c.current.x, start: Math.min(Math.max(e, 1), t) }));
          },
          onPointerUp: f,
          onPointerCancel: f
        }
      }
    ),
    ruler: a ? /* @__PURE__ */ h(
      WE,
      {
        from: a.from,
        start: a.start,
        pages: t,
        chapters: n,
        bookmarkScope: r,
        onDone: (y) => {
          i(null), c.current = null, y !== null && y !== a.start && (o == null || o(y));
        }
      }
    ) : null
  };
}
const VE = ["ask", "annotations"];
function XE() {
  const e = bn().flatMap(({ contribution: t }) => t.toolbarItems ?? []).filter(({ place: t }) => t === "corner");
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-corner reader-corner-words", role: "group", "aria-label": "这本书上写过的", children: e.map(({ key: t, label: n, title: r, count: o, pressed: s, onClick: a }) => /* @__PURE__ */ _(X, { className: "reader-corner-word", "data-word": t, "aria-pressed": !!s, title: r, onClick: a, children: [
    n,
    o ? /* @__PURE__ */ h("span", { className: "reader-corner-count", children: o }) : null
  ] }, t)) }) : null;
}
function YE({ wide: e, title: t, contents: n, ...r }) {
  const { mode: o, liveTranslation: s = null, bookmarkScope: a, spread: i, book: c, finder: l, toc: u } = r, d = He(), f = yn(), m = (f == null ? void 0 : f.currentPage) ?? 1, y = (f == null ? void 0 : f.numPages) ?? 0, g = r.sourceViewOnly ?? (d == null ? void 0 : d.sourceViewOnly) ?? !1, p = da(u.bookmarks), k = bn().map((M) => {
    var x;
    return (x = M.contribution.book) == null ? void 0 : x.ink;
  }).find(Boolean) ?? null, w = k != null && k.tool ? k : null, v = N(null), { open: b, tap: S } = FE(v, o), T = e || b || !!w, { number: E, ruler: R } = bd({
    currentPage: m,
    numPages: y,
    chapters: p,
    bookmarkScope: a,
    onGoToPage: d == null ? void 0 : d.goToPage,
    onTouch: () => T ? !1 : (S(), !0)
  }), P = p.length ? void 0 : "这本书没有目录", I = (M) => {
    M.itemId ? u.onJumpBlock(M.itemId) : M.page !== null && u.onJumpPage(M.page);
  };
  return /* @__PURE__ */ _("div", { className: "reader-corners", ref: v, "data-reader-hud": "true", "data-form": e ? "wide" : "tight", "data-open": T ? "true" : "false", "data-pens": w ? "true" : void 0, "data-ruler": R ? "true" : void 0, children: [
    /* @__PURE__ */ _("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h($s, { liveTranslation: s, completion: r.completion }),
      r.notice
    ] }),
    /* @__PURE__ */ _("header", { className: "reader-corners-top", children: [
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        r.start,
        e ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "目录", "aria-pressed": u.open, title: P ?? "目录", disabled: !!P, "data-toc-key": "", onClick: u.onToggle, children: /* @__PURE__ */ h(ol, { ...ke, "aria-hidden": !0 }) }),
        /* @__PURE__ */ h(yd, { open: l.open, onToggle: l.onToggle, issueCount: l.issueCount }),
        /* @__PURE__ */ h(ca, { scope: a, currentPage: m, numPages: y, regions: d == null ? void 0 : d.regions })
      ] }),
      /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: Cs({ ...r, sourceViewOnly: g }).map(({ key: M, label: x, active: C, disabled: B, title: D, pick: U }) => /* @__PURE__ */ _("span", { className: "reader-line-view-group", children: [
        /* @__PURE__ */ h(X, { className: "reader-line-view", role: "tab", "aria-selected": C, title: D === x ? void 0 : D, disabled: B, onClick: U, children: x }),
        M === "compare" ? r.compareExtra : null
      ] }, M)) }),
      /* @__PURE__ */ h(XE, {})
    ] }),
    e && n ? /* @__PURE__ */ h(SE, { title: t, chapters: p, page: m, onJump: I }) : null,
    /* @__PURE__ */ _("footer", { className: "reader-corners-bottom", children: [
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        /* @__PURE__ */ h("div", { className: "reader-corner-page", children: E }),
        /* @__PURE__ */ _("div", { className: "reader-corner-rest", children: [
          /* @__PURE__ */ h(_r, { spread: i, book: c }),
          /* @__PURE__ */ h(la, { mode: o })
        ] })
      ] }),
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        w ? /* @__PURE__ */ _(Me, { children: [
          /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: w.undo, children: /* @__PURE__ */ h(Br, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h("div", { className: "reader-corner-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Jr, { ink: w }) }),
          /* @__PURE__ */ h(X, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => w.setTool(null), children: "放下" })
        ] }) : /* @__PURE__ */ _(Me, { children: [
          /* @__PURE__ */ h(Et, { place: "bottom", corner: !0 }),
          /* @__PURE__ */ h(Et, { place: "side", active: r.panel, without: VE }),
          /* @__PURE__ */ h(aa, {})
        ] }),
        /* @__PURE__ */ h("div", { className: "reader-react-hud-help", children: /* @__PURE__ */ h(sa, {}) })
      ] }),
      R
    ] })
  ] });
}
function JE(e) {
  const t = e.findIndex(({ active: n }) => n);
  return [...e.slice(t + 1), ...e.slice(0, Math.max(0, t))].find(({ disabled: n }) => !n) ?? null;
}
function GE(e) {
  var E;
  const { mode: t, liveTranslation: n = null, bookmarkScope: r, spread: o, book: s, finder: a, toc: i } = e, c = He(), l = yn(), u = (l == null ? void 0 : l.currentPage) ?? 1, d = (l == null ? void 0 : l.numPages) ?? 0, f = e.sourceViewOnly ?? (c == null ? void 0 : c.sourceViewOnly) ?? !1, m = da(i.bookmarks), y = bn().map((R) => {
    var P;
    return (P = R.contribution.book) == null ? void 0 : P.ink;
  }).find(Boolean) ?? null, g = y != null && y.tool ? y : null, p = N(null), { number: k, ruler: w } = bd({ currentPage: u, numPages: d, chapters: m, bookmarkScope: r, onGoToPage: c == null ? void 0 : c.goToPage }), v = Cs({ ...e, sourceViewOnly: f }), b = (E = v.find(({ active: R }) => R)) == null ? void 0 : E.label, S = JE(v), T = m.length ? void 0 : "这本书没有目录";
  return /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ _("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h($s, { liveTranslation: n, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ _("footer", { className: "reader-line", "data-reader-hud": "true", "data-pens": g ? "true" : void 0, "data-ruler": w ? "true" : void 0, children: [
      g ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Jr, { ink: g }) }) : null,
      /* @__PURE__ */ _("div", { className: "reader-line-row reader-keys", children: [
        /* @__PURE__ */ h("div", { className: "reader-line-start", children: g ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: g.undo, children: /* @__PURE__ */ h(Br, { ...ke, "aria-hidden": !0 }) }) : /* @__PURE__ */ _(Me, { children: [
          e.start,
          /* @__PURE__ */ _("div", { className: "reader-line-views", "aria-label": "阅读工作区", children: [
            /* @__PURE__ */ h(X, { className: "reader-line-view", "aria-selected": !0, "aria-label": S ? `现在看${b}，点一下换成${S.label}` : `现在看${b}`, disabled: !S, onClick: S == null ? void 0 : S.pick, children: b }),
            t === "compare" ? e.compareExtra : null
          ] })
        ] }) }),
        /* @__PURE__ */ h("div", { className: "reader-line-center", children: k }),
        /* @__PURE__ */ _("div", { className: "reader-line-end", children: [
          g ? /* @__PURE__ */ h(X, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => g.setTool(null), children: "放下" }) : /* @__PURE__ */ _(Me, { children: [
            /* @__PURE__ */ h(Wn.Provider, { value: { part: "bar" }, children: /* @__PURE__ */ h(Et, { place: "bottom" }) }),
            /* @__PURE__ */ h(Zl, { children: (R) => /* @__PURE__ */ _(Wn.Provider, { value: { part: "more", close: R }, children: [
              /* @__PURE__ */ h(la, { mode: t }),
              /* @__PURE__ */ h(pt, { name: "目录", note: T, className: "reader-react-hud-btn", "aria-label": "目录", "aria-pressed": i.open, disabled: !!T, "data-toc-key": "", onClick: () => {
                i.onToggle(), R();
              }, children: /* @__PURE__ */ h(ol, { ...ke, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(
                pt,
                {
                  name: "搜索",
                  note: a.issueCount ? `待改 ${a.issueCount} 处` : void 0,
                  className: "reader-react-hud-btn",
                  "aria-pressed": !!a.open,
                  onClick: () => {
                    a.onToggle(), R();
                  },
                  children: /* @__PURE__ */ h(bs, { ...ke, "aria-hidden": !0 })
                }
              ),
              /* @__PURE__ */ h(ca, { scope: r, currentPage: u, numPages: d, regions: c == null ? void 0 : c.regions, close: R }),
              /* @__PURE__ */ h(_r, { spread: o, book: s, close: R }),
              /* @__PURE__ */ h(Et, { place: "bottom" }),
              /* @__PURE__ */ h(Et, { place: "side", active: e.panel }),
              /* @__PURE__ */ h(aa, {}),
              /* @__PURE__ */ h(pt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                var P, I;
                R(), (I = (P = p.current) == null ? void 0 : P.querySelector("button")) == null || I.click();
              }, children: /* @__PURE__ */ h(ys, { ...ke, "aria-hidden": !0 }) })
            ] }) })
          ] }),
          /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: p, children: /* @__PURE__ */ h(sa, {}) })
        ] })
      ] }),
      w
    ] })
  ] });
}
const ZE = 800, QE = 250, eM = 380;
function tM(e, t, n = !1) {
  return e < ZE ? "phone" : t >= (n ? eM : QE) ? "wide" : "tight";
}
function nM(e, t) {
  const [n, r] = A({ shape: "tight", side: 0 });
  return Ie(() => {
    var i;
    if (!e) return;
    const o = ((i = globalThis.matchMedia) == null ? void 0 : i.call(globalThis, "(pointer: coarse)").matches) ?? !1, s = () => {
      const c = e.getBoundingClientRect();
      if (!c.width) return;
      const l = [t - 1, t, t + 1].flatMap((u) => [...e.querySelectorAll(`.${Ve}[data-reader-visible="true"] [${_e}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0);
      r((u) => {
        const d = l.length ? Math.max(0, Math.floor(Math.min(Math.min(...l.map(({ left: m }) => m)) - c.left, c.right - Math.max(...l.map(({ right: m }) => m))))) : u.side, f = tM(c.width, d, o);
        return f === u.shape && d === u.side ? u : { shape: f, side: d };
      });
    };
    if (s(), typeof ResizeObserver > "u") return;
    const a = new ResizeObserver(s);
    for (const c of [e, ...e.querySelectorAll(`.${Ve}, .${Ve} > *`)]) a.observe(c);
    return () => a.disconnect();
  }, [e, t]), n;
}
function Ec(e) {
  var t, n;
  return Ml(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function rM(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Ec(Ke(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ec(Ke(e))
    });
  }, [e]), O(() => {
    t.scope === e && Ft(t.scope, {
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
const us = "download-toast";
function oM({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ _("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ _("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function sM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Ao.dismiss(us);
    return;
  }
  Ao.custom(
    () => /* @__PURE__ */ h(oM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: us, duration: 1 / 0 }
  );
}
function aM() {
  const e = L((t) => {
    t && (t.setState = sM, t.hide = () => Ao.dismiss(us));
  }, []);
  return /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h(eh, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Mc = { itemId: null, origin: null };
function iM() {
  let e = Mc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Mc : { itemId: n, origin: r };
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
const cM = 0.06, lM = 600;
function uM(e, t, n) {
  return t > 0 && e + t * cM < n;
}
function dM(e, t) {
  const [n, r] = A(!1), o = N(0);
  return Ie(() => {
    const s = e.current, a = s == null ? void 0 : s.parentElement;
    if (!s || !a) return;
    const i = () => {
      const l = a.getBoundingClientRect();
      if (s.hasAttribute("data-tight") || (o.current = l.right - s.getBoundingClientRect().left), a.querySelector(":scope > .reader-book")) {
        r(l.width <= lM);
        return;
      }
      const u = [...a.querySelectorAll(zr())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(uM(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(a);
    for (const l of a.querySelectorAll(`.${Ss}, .${Ve}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const fM = 300;
function hM({ active: e }) {
  const t = He(), n = N(null), r = dM(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, s] = A(!1), a = N(void 0), i = N(!1), c = r && !o;
  return O(() => {
    if (!r || !o) return;
    const d = () => s(!1), f = (y) => {
      var g;
      (g = n.current) != null && g.contains(y.target) || d();
    }, m = (y) => {
      y.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(a.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ _(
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
        d.pointerType === "mouse" && (clearTimeout(a.current), s(!0));
      } : void 0,
      onPointerLeave: r ? (d) => {
        d.pointerType === "mouse" && (clearTimeout(a.current), a.current = setTimeout(() => {
          var f;
          (f = n.current) != null && f.querySelector("details[open], .reader-bar-tools-popup") || s(!1);
        }, fM));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && s(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(X, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => s(!0), children: /* @__PURE__ */ h(ps, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ _("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(Et, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(aa, {})
        ] })
      ]
    }
  );
}
function mM(e) {
  const [t, n] = A([]);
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
function pM(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const gM = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, yM = ["failed", "content", "layout"];
function bM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function wM(e, t, n) {
  const r = mM(e), [o, s] = A(-1);
  O(() => s(-1), [r]);
  const a = L((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = N({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || bM(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, y = pM(u, d, f, l.shiftKey);
      y < 0 || (l.preventDefault(), m(y));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function vM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function kM(e) {
  var r, o;
  if (e.shiftKey || vM(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${wl}`)) && !Ut(t)) return null;
  const n = Number((o = (r = Kr(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function SM({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = N(null);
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
  }, [e, t]), Ie(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ _("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ _(
      X,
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
function xc({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ _("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const wd = "retainpdf:reader:doc-theme:v1", Rc = "data-reader-doc";
function vd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function TM(e = vd()) {
  try {
    return (e == null ? void 0 : e.getItem(wd)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function EM(e, t = vd()) {
  try {
    t == null || t.setItem(wd, e);
  } catch {
  }
}
function Ic(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Rc, "dark") : t.removeAttribute(Rc));
}
function MM() {
  const [e, t] = A(() => TM());
  O(() => {
    Ic(e);
  }, [e]), O(() => () => Ic("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return EM(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function xM({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = Gn(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ _("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ _(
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
    /* @__PURE__ */ h(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function RM({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ _("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    yM.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ _("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ _("h4", { children: [
          gM[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(X, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ _("span", { className: "reader-issues-page", children: [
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
function IM(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function PM(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function NM({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ _("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = IM(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ _(
        X,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ _("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ _("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                PM(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function AM({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, y = He(), g = yn(), p = (g == null ? void 0 : g.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Me, { children: s ? /* @__PURE__ */ h(
    EE,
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
        xM,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: p,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        NM,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(RM, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function _M({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Me, { children: n ? /* @__PURE__ */ h(
    Jk,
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
function LM(e) {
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
const CM = 720;
function $M(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= CM;
}
function OM(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function DM(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = A(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = LM({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Rp({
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
  const d = N(null);
  return O(() => {
    d.current !== e.viewStateKey && Np({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function BM(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Ip(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = A(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && Ap({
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
const kd = 36, Pc = 0.2;
function FM(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * Pc, bottom: c - (c - i) * Pc, width: l })), o = Math.min(n, t + kd);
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
const zM = ".reader-layout-line, .textLayer span:not(.markedContent)";
function HM(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(zM)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + kd ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Sd = 240, UM = 9, jM = 96, WM = 84, Td = ".reader-margin, .reader-split, .reader-text-hover-layer";
function ds(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Nc(e, t) {
  ds(t);
  for (const n of e.children) {
    if (n.matches(Td)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function qM({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = N(null), l = N(null), u = N(null), [d, f] = A(null), [m, y] = A(0), [g, p] = A({ left: 0, width: 0 }), k = o ? 0 : m;
  Ie(() => {
    var P;
    const b = (P = c.current) == null ? void 0 : P.parentElement, S = b == null ? void 0 : b.closest(".reader-stage");
    if (!b || !S) return;
    const T = t ? t.y * n : e * n + UM;
    f(FM(HM(b, T), T, n));
    const E = b.getBoundingClientRect(), R = S.getBoundingClientRect();
    p({ left: R.left - E.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), Ie(() => {
    const b = l.current;
    if (!b || d === null) return;
    const S = () => y(b.offsetHeight), T = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const E = new ResizeObserver(S);
    return E.observe(b), () => {
      cancelAnimationFrame(T), E.disconnect();
    };
  }, [d]), Ie(() => {
    var R;
    const b = (R = c.current) == null ? void 0 : R.parentElement, S = u.current;
    if (!b || !S || d === null) return;
    if (Nc(b, S), typeof MutationObserver > "u") return () => ds(S);
    let T = 0;
    const E = new MutationObserver((P) => {
      T || P.every(({ target: I }) => {
        var M;
        return I === b || ((M = I instanceof Element ? I : I.parentElement) == null ? void 0 : M.closest(Td));
      }) || (T = requestAnimationFrame(() => {
        T = 0, Nc(b, S);
      }));
    });
    return E.observe(b, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), E.disconnect(), ds(S);
    };
  }, [d]);
  const w = N(i);
  w.current = i, Ie(() => {
    var S;
    const b = (S = c.current) == null ? void 0 : S.parentElement;
    !b || d === null || (b.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${k}px)`, w.current({ at: d, height: k }));
  }, [d, k]), Ie(() => {
    var S;
    const b = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      b == null || b.style.removeProperty("margin-bottom"), w.current(null);
    };
  }, []);
  const v = d !== null && m > 0 && !o;
  return O(() => {
    if (!v) return;
    const b = setTimeout(() => {
      var M, x;
      const S = (M = c.current) == null ? void 0 : M.closest(".reader-react-scroll-shell"), T = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!S || !T) return;
      const E = S.getBoundingClientRect(), R = T.bottom - (E.bottom - WM), P = T.top - E.top - jM, I = P < 0 ? P : Math.min(R, P);
      (I > 0 || P < 0) && S.scrollBy({ top: I, behavior: "smooth" });
    }, Sd);
    return () => clearTimeout(b);
  }, [v]), /* @__PURE__ */ _(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: k }, children: /* @__PURE__ */ _(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (b) => b.stopPropagation(),
            onKeyDown: (b) => {
              b.key === "Escape" && (b.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ h(X, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": k ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (b) => {
          b.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const tn = 22, Ac = 3, KM = 14, VM = 8, _c = { start: -12, lane: 4, end: 21 }, XM = wr(0);
function YM(e, t) {
  const [n, r] = A(XM);
  return Ie(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, s = () => r((l) => {
      const u = ou(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    s();
    const a = o == null ? void 0 : o.closest(`.${Ve}`);
    if (!a || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => Jf(s));
    return i.observe(a), () => i.disconnect();
  }, [e, t]), n;
}
function JM(e) {
  const t = N(null), [n, r] = A(0);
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
function GM(e, t) {
  const [n, r] = A(() => /* @__PURE__ */ new Map()), o = N(() => {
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
function ZM(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function QM(e) {
  const t = N(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Sd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const ex = 18;
function tx(e, t, n, r) {
  const o = N({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var m, y;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((y = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : y.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: p }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + ex, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function nx({ entries: e, height: t, width: n }) {
  const r = N(null), { room: o, side: s, width: a } = YM(r, n), i = e.find((k) => k.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = JM(c), d = GM(r, o === "wide"), f = o === "split", m = QM(f ? i : null), [y, g] = A(null);
  tx(r, f, e, t);
  const p = j(() => {
    const k = e.map(({ key: v, y: b }) => ({
      key: v,
      at: Math.max(0, Math.round(b * t) - Ac),
      height: v === c ? Math.max(tn, u) + KM : o === "wide" ? Math.max(tn, d.get(v) ?? tn) + VM : tn
    })), w = f && y ? k.findIndex(({ key: v }) => v === (m == null ? void 0 : m.key)) : -1;
    return y && w >= 0 ? tw(k, { at: y.at, gap: y.height, open: w }) : c ? yi(k, c) : nw(yi(k), k, t);
  }, [e, t, c, u, f, y, m == null ? void 0 : m.key, o, d]);
  return /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ _(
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
          o === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: k, y: w }, v) => /* @__PURE__ */ h("path", { "data-open": k === c ? "true" : void 0, d: rw(w * t + tn / 2 - Ac, (p.get(k) ?? 0) + tn / 2, { ..._c, end: _c.end - (v > 8 ? 7 : 0) }) }, k)) }) : null,
          e.map((k, w) => {
            const { key: v, kind: b, title: S, meta: T, label: E, away: R, toggle: P } = k, I = k.open && (jo(o) || !R);
            return /* @__PURE__ */ _("div", { className: "reader-margin-item", "data-margin-key": v, "data-kind": b, "data-open": I ? "true" : void 0, style: { top: p.get(v) }, children: [
              /* @__PURE__ */ _(
                X,
                {
                  className: "reader-margin-head",
                  "aria-expanded": I,
                  "aria-label": E,
                  title: o === "wide" ? void 0 : E,
                  onPointerDown: (M) => M.stopPropagation(),
                  onClick: () => !jo(o) && R ? R() : P(!I),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: w + 1 }),
                    o === "wide" && !I ? /* @__PURE__ */ _("span", { className: "reader-margin-line", children: [
                      S,
                      T ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: T }) : null
                    ] }) : null
                  ]
                }
              ),
              I && !f ? /* @__PURE__ */ h(
                "div",
                {
                  ref: o === "wide" ? l : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (M) => M.stopPropagation(),
                  onKeyDown: (M) => {
                    M.key === "Escape" && (M.stopPropagation(), P(!1));
                  },
                  children: k.body(o !== "wide")
                }
              ) : null
            ] }, v);
          })
        ]
      }
    ),
    f && m ? /* @__PURE__ */ h(
      qM,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !i,
        onClose: () => m.toggle(!1),
        onGap: g,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function rx(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: s, height: a }) => {
      const i = ZM(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(nx, { entries: i, width: s, height: a }) : null;
    }
  }] : [];
}
function ox({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    X,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function sx(e, t) {
  const { bookmarks: n, remove: r } = Gn(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(ox, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function ax() {
  const [e] = A(xb), t = Ob(e), n = Ab(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ix(e, t, n) {
  const r = N(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function cx(e, t, {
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
  goToPage: g
}) {
  const { session: p, panes: k } = e, w = N(e.currentPage);
  w.current = e.currentPage;
  const v = L(() => w.current, []), b = j(() => ({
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
    goToPage: g ?? e.goToPage,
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
    g,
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
  ]), { contributionStore: S, contributions: T, reserveRight: E } = t, R = c !== "compare", P = sx(e.viewStateKey, R), I = j(
    () => [...Rb(T), ...rx(T, R), ...P ? [P] : []],
    [T, R, P]
  ), M = j(() => _b(T), [T]), x = j(() => Nb(T), [T]), C = j(() => Ib(T), [T]), B = Pb(T);
  return { readerApi: b, contributionStore: S, contributions: T, pageLayers: I, compareVersion: M, textMarks: x, menuSections: C, pointerTakenId: B, reserveRight: E };
}
function lx() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const ux = "这本书正在处理（翻译或排版），处理完才能改。", dx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function fx({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = lx(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = wg(a), l = !t || Bn(t), u = Mg(n), [d, f] = A(""), [m, y] = A(null), [g, p] = A(() => /* @__PURE__ */ new Map()), [k, w] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, b] = A(() => /* @__PURE__ */ new Map()), [S, T] = A({ phase: "idle" }), E = N({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    y(null), E.drafts.clear(), E.generation.current = null, b(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let D = !1;
    return s.resolveOwnerJobId(a).then((U) => {
      D || f(`${U || a}`.trim() || a);
    }).catch(() => {
      D || f(a);
    }), () => {
      D = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let D = !1;
    return s.fetchRevisions(d).then((U) => {
      D || p(xg(U, u));
    }).catch(() => {
    }), () => {
      D = !0;
    };
  }, [s, d, u, l]);
  const R = S.phase === "running" && S.seenActive;
  O(() => {
    if (S.phase === "running") {
      if (!l) {
        R || T({ phase: "running", seenActive: !0 });
        return;
      }
      R && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, l, t]);
  const P = j(() => {
    const D = new Map(g);
    if (k.renderedAt === u)
      for (const [U, H] of k.edits) D.set(U, H);
    return D;
  }, [g, k, u]), I = L((D) => {
    const U = `${D || ""}`.trim();
    U && y({ itemId: U, page: vg(U) });
  }, []), M = L(() => y(null), []), x = L((D, U) => {
    w((H) => {
      const q = new Map(H.renderedAt === u ? H.edits : []);
      return q.set(D, U), { renderedAt: u, edits: q };
    }), b((H) => new Map(H).set(D, (H.get(D) || 0) + 1));
  }, [u]), C = L(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await s.rerender(a), T({ phase: "running", seenActive: !1 }), await o();
      } catch (D) {
        T({ phase: "failed", message: (D == null ? void 0 : D.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), B = c ? dx : !l || S.phase === "running" || S.phase === "submitting" ? ux : "";
  return j(() => ({
    available: i,
    blockedReason: B,
    port: s,
    ownerJobId: d,
    target: m,
    select: I,
    close: M,
    memory: E,
    pendingEdits: P,
    savedCounts: v,
    markSaved: x,
    rerender: S,
    startRerender: C
  }), [i, B, s, d, m, I, M, E, P, v, x, S, C]);
}
function hx(e, t) {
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
function mx(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = fx({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = L((f, m) => {
    Dl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), a(f));
  }, [c, a, t, i, l]);
  hx(s.available ? u : null, n);
  const d = j(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, y] of s.savedCounts) f.set(m, (f.get(m) || 0) + y);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function px({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function gx({ documentId: e, jobId: t, versions: n }) {
  const { study: r, currentVersionId: o } = n, s = px(n, t), [a, i] = A(!1), [c, l] = A(""), u = N(0);
  O(() => {
    u.current += 1, i(!1), l("");
  }, [e, t]);
  const d = L((f) => {
    const m = Rr();
    if (!m || !r || f === s || a) return;
    const y = ++u.current;
    i(!0), l(""), (async () => {
      const p = o !== r.versionId, k = f ? r.versionId : p ? o : mf(e), w = await m.resolveJob(e, k);
      if (!w) throw new Error(f ? "学习版还没生成好。" : "没有能读的译文。");
      return await m.select(e, k), f && p && pf(e, o), w;
    })().then((p) => {
      var w, v;
      if (y !== u.current) return;
      i(!1);
      const k = (w = globalThis.location) == null ? void 0 : w.href;
      k && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", yu(k, p)));
    }).catch((p) => {
      y === u.current && (i(!1), l((p == null ? void 0 : p.message) || "换不过去，请稍后再试。"));
    });
  }, [e, r, o, s, a]);
  return j(() => r ? { on: s, busy: a, error: c, choose: d } : null, [r, s, a, c, d]);
}
const yx = "reader-finder-input";
function bx(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function wx(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!bx(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(yx) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Ed = "retainpdf.reader.sidebar.v1", vx = ["search", "bookmarks", "visited", "issues"], kx = 900;
function Sx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ed)) || "{}");
    return { tab: vx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Tx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ed, JSON.stringify(e));
  } catch {
  }
}
function Ex() {
  const e = `(min-width: ${kx}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Mx(e, t) {
  const [n] = A(Sx), [r, o] = A(null), [s, a] = A(n.tab), c = Ex(), l = L((T) => {
    o(T), T && a(T);
  }, []);
  O(() => {
    Tx({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((T) => T ? null : s), [s]), d = L((T) => {
    o((E) => E === T ? null : T), a(T);
  }, []), [f, m] = A(""), [y, g] = A("");
  O(() => {
    const T = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => g(T), T ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [p, k] = A(0), w = L(() => {
    l("search"), k((T) => T + 1);
  }, [l]);
  wx(w);
  const v = L(() => {
    c || o(null);
  }, [c]), b = L((T) => {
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
    findTerm: y,
    findFocus: p,
    jumpFromFinder: b,
    jumpToPageFromFinder: S
  };
}
const xx = 1500, Rx = 30, Ix = 450, Lc = { back: [], forward: [], visited: [] };
function Md(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Rx);
}
function Px(e, t, n) {
  const r = Md(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Nx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Ax(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function _x({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(Lc), s = N({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = N(0), i = N(0), c = N(null);
  O(() => {
    o(Lc), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => an(s.current.shellEl, s.current.pane), []), u = L((g) => zt(s.current.shellEl, g, "auto", s.current.pane), []), d = L((g) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), w = k - a.current < xx;
    a.current = k, o((v) => Px(v, { ...p, at: k, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((b) => ({ ...b, visited: Md(b.visited, { ...v, at: Date.now(), source: g }) }));
    }, Ix);
  }, [l]), f = L((g, p) => (...k) => {
    d(g), p(...k);
  }, [d]), m = L((g) => {
    const p = l();
    if (!p) return !1;
    const k = Nx(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, g);
    return !k || !u(k.to) ? !1 : (a.current = 0, o(k.history), !0);
  }, [l, u]);
  O(() => {
    const g = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Ax(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [m]);
  const y = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: y };
}
const Lx = 250, Cx = 6, $x = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Ox(e) {
  const [t, n] = A(null), r = N(e);
  return r.current = e, O(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: k } = a;
      a = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(p) && w < 6) {
          w += 1, requestAnimationFrame(v);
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
      var w, v;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (v = (w = p.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, $x);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var T, E;
        o = null;
        const b = r.current.here();
        if (!s || !b) return;
        const S = r.current.pause();
        a = { from: b, release: S }, n(b.page), (E = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || E.removeAllRanges(), s.target.click();
      }, Lx));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > Cx && (l(), s = null);
    }, m = () => {
      a ? u() : (l(), s = null);
    }, y = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, g = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", y, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function Dx({ page: e }) {
  return e ? /* @__PURE__ */ _("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Bx(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Sl(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Fx(e, t) {
  return t === null || e !== t;
}
function zx(e, t) {
  const { boot: n } = e, r = N(null), o = N(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ke(e.viewStateKey), a = Bx({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: sn()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Fx(e.mode, o.current) && (o.current = null, Ft(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Hx = [];
function Ux(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = N({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((p, k) => {
    r((w) => ({ ...w, [k]: { url: o.current[k], nodes: p } }));
  }, []), a = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : Hx;
  }, [n, t.sourceUrl, t.translatedUrl]), i = N({}), [c, l] = A(0), u = L((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((w) => w + 1);
  }, []), [d, f] = A(null), m = L((p) => f(p), []), y = L(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const g = j(() => {
    const p = (k, w) => {
      const v = i.current[k];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: y, zoomDocuments: g };
}
const xd = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], fa = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], fI = (e) => {
  var t;
  return ((t = xd.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, hI = (e) => {
  var t;
  return ((t = fa.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, jx = Ms.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ _(Me, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Cc = xd.map(({ key: e, label: t }) => ({ value: e, label: t })), $c = fa.map(({ key: e, label: t }) => ({ value: e, label: t }));
function Wx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = A(!1), i = N(null);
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
  }, [s]), /* @__PURE__ */ _("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Wf, { ...ke, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ _("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Qr, { label: "纸", value: e, options: jx, columns: Ms.length, onChange: t }),
      /* @__PURE__ */ _("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Qr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Cc, columns: Cc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Qr, { label: "灯", value: r ? n.lamp : "", options: $c, columns: $c.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Rd() {
  const e = bn();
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
const qx = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Kx({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = Rd();
  return f ? /* @__PURE__ */ _("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Jr, { ink: f, titles: qx }),
    t || !m ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(Gc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Br, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(qf, { ...ke, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Kf, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Wx, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Vf, { ...ke, "aria-hidden": !0 }) })
  ] }) : null;
}
const Vx = 120, Oc = 12, Xx = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function mr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function Yx(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Oc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Oc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (mr(t, o, e.top) || mr(t, o, e.bottom) || mr(t, e.left, s) || mr(t, e.right, s)) return !0;
  }
  return !1;
}
function Jx(e, t, n) {
  const r = () => e.querySelectorAll(Xx);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, Yx(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, Vx));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const Gx = 5, So = [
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
], Dc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function Zx({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = N(null), u = N(null), d = a ? "pad" : Yr(t);
  O(() => {
    const b = () => {
      var T, E;
      const S = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((E = l.current) == null ? void 0 : E.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(R.dataset.desk ?? "");
        if (R.hidden = !P, !P) continue;
        const I = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        R.style.transform !== I && Object.assign(R.style, { transform: I, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return b(), c(b);
  }, [c, e, s]), O(() => {
    var b;
    return (b = e.current) == null ? void 0 : b.desk.lay(s);
  }, [e, s]), O(() => {
    var b, S;
    (b = e.current) == null || b.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const b = () => {
      var I;
      const T = l.current;
      if (!T) return;
      const [E, R, P] = Jo("var(--bg)", T);
      (I = e.current) == null || I.desk.dress(Object.fromEntries(Xr.map((M) => [M, Jo(`var(--${M})`, T)])), E + R + P < 300);
    };
    b();
    const S = new MutationObserver(b);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (b) => {
    if (b === "lamp" || b === "shade") {
      o();
      return;
    }
    if (b === "pad") {
      i(!a);
      return;
    }
    i(!1), t && Ir(t, b === "cup" ? null : b);
  }, m = (b) => {
    const S = l.current.getBoundingClientRect();
    return [b.clientX - S.left, b.clientY - S.top];
  }, y = (b) => (S) => {
    var I;
    const T = (I = e.current) == null ? void 0 : I.desk;
    if (S.button > 0 || !T) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [E, R] = m(S), P = T.footOf(b);
    u.current = { thing: b, x: E, y: R, dx: P[0] - E, dy: P[1] - R, moved: !1 };
  }, g = (b) => {
    var R, P, I;
    const S = u.current, [T, E] = m(b);
    if (!S || !b.buttons) {
      const M = w(b.currentTarget.dataset.desk ?? "", [T, E]);
      b.currentTarget.title = v(M), (R = e.current) == null || R.desk.hover(M);
      return;
    }
    !S.moved && Math.hypot(T - S.x, E - S.y) < Gx || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (I = e.current) == null || I.desk.drag(S.thing, T + S.dx, E + S.dy));
  }, p = () => {
    var b, S, T;
    (b = l.current) == null || b.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, k = (b) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? w(b, [S.x, S.y]) : b);
  }, w = (b, [S, T]) => {
    var E, R;
    return ((E = So.find((P) => P.key === b)) == null ? void 0 : E.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(S, T)) ?? b : b;
  }, v = (b) => {
    var S;
    return b === "lamp" || b === "shade" ? `${n ? Dc[r][1] : Dc[r][0]}（按住能挪）` : d && (b === d || b === "cup") ? "放回去（Esc）" : ((S = So.find((T) => T.key === b)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: So.filter(({ thing: b }) => b === "pad" ? s : t || b === "lamp").map(({ key: b, thing: S, label: T }) => {
    var R;
    const E = S === "lamp";
    return /* @__PURE__ */ h(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": b,
        "aria-label": b === "lamp" ? (R = fa.find((P) => P.key === r)) == null ? void 0 : R.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": E ? n : b === "cup" ? void 0 : d === b,
        title: v(b),
        onPointerDown: y(S),
        onPointerMove: g,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: k(b)
      },
      b
    );
  }) });
}
function Qx({ stage: e, onFrame: t }) {
  var u;
  const n = (u = He()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = fd(n, r.page);
  return /* @__PURE__ */ _("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ _("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function eR({ stage: e, bookmarks: t, onFrame: n }) {
  const r = N(null), o = t.map(({ page: a }) => a).join();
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
      X,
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
const qe = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, pr = 0.03, tR = 5e-3, To = { wide: 0.03, high: 0.034 }, Id = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ha = (e) => !e.source && !e.anchor.selectedText, nR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Pd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const rR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Nd(e, t, n = (qe.wide - 2 * qe.pad) / qe.font, r = qe.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(rR) ?? []) {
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
const qn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Ad(e, t, n) {
  const r = (2 * qe.pad + Math.max(qe.minLines, t) * qe.font * qe.line) / n, o = e ?? { x: 1 - qe.wide / 2 - 0.02, y: 0.04 };
  return { x: qn(o.x - qe.wide / 2, 0, 1 - qe.wide), y: qn(o.y, 0, 1 - r), w: qe.wide, h: r };
}
function _d(e, t, n) {
  const r = To.high / t;
  return { x: n ? 1 - To.wide : 0, y: qn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: To.wide, h: r };
}
function oR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!ha(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: _d(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Nd(Pd(u.body), o), y = Ad(d ? a : u.anchor.point, m.length, n), g = c(u.id), p = g > 0 ? { up: g, box: { ...y, h: Math.max(tR / n, y.h * Math.cos(g * Math.PI / 2)) } } : { box: y, corner: { x: y.x + y.w - pr, y: y.y + y.h - pr / n, w: pr, h: pr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function sR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function aR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function iR(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: qn(e.x, 0, 1), y: qn(e.y, 0, 1) },
    selectedText: ""
  };
}
let gr;
const yr = /* @__PURE__ */ new Map();
function Ld(e) {
  const t = yr.get(e);
  if (t !== void 0) return t;
  if (gr ?? (gr = document.createElement("canvas").getContext("2d")), !gr) return [...e].length;
  gr.font = `100px ${Id}`;
  const n = gr.measureText(e).width / 100;
  return yr.size > 5e3 && yr.clear(), yr.set(e, n), n;
}
const Bc = 900;
class cR {
  constructor(t, n, r) {
    dt(this, "pages", /* @__PURE__ */ new Map());
    dt(this, "wanted", "");
    dt(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (Bc + 40)}px`, s.pieces = uR(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Bc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(_e, `${t}`), s.setAttribute(Ce, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Dn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!Du(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: dR(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = lR(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function lR(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Fc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function uR(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function dR(e, t) {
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
const fR = 420, Eo = 3, Mo = 9, Cd = 5, hR = 16, mR = 28, pR = 34, zc = (e) => e.pointerType === "mouse" ? Cd : hR;
class gR {
  constructor(t, n, r, o) {
    dt(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    dt(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    dt(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    dt(this, "touch", !1);
    dt(this, "start", [0, 0]);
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], zc(t))) {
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
      nn(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || aR(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, xo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: Go[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), fR)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Eo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Eo : Mo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], zc(t), mR) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Eo : Mo;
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
        s.points = Pu(s.points, Hc(r.x), Hc(r.y)), this.changed();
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
      !r && o <= Mo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], Cd)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, xo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = Fc(s.start, n.from.start) ? s.start : n.from.start, i = Fc(n.from.end, s.end) ? s.end : n.from.end;
    xo(a, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), y = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const p = g.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - y.left) / f.width, ((l === s ? m.top : m.bottom) - y.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < pR) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Iu(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const Hc = (e) => Math.min(1, Math.max(0, e));
function xo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function nn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const yR = 206, un = 10, $d = 60;
function bR({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, a, l]);
  const u = a ? s.notes.find((m) => m.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === At ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(vR, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(wR, { ...f, sheet: ha(u), children: /* @__PURE__ */ h(Uo, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Od(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Ad(t.point, n, o) : _d(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Lr = (e, t, n) => Math.max(t, Math.min(e, n));
function wR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = N(null);
  return Ie(() => {
    const a = () => {
      const l = s.current, u = Od(e.current, t, qe.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Lr(m, un, d.clientWidth - l.offsetWidth - un)}px`, l.style.top = `${Lr(u.y, un, d.clientHeight - l.offsetHeight - $d)}px`;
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
function vR({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = N(null), l = N(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = N(!1), m = N(!1), y = N(r);
  y.current = r;
  const g = N({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: v, state: b } = g.current, S = v.trim();
    try {
      if (!r && S) {
        let { id: T } = await b.create(t, S);
        s.push({ undo: () => b.drop(T), redo: async () => {
          ({ id: T } = await b.create(t, S));
        } });
      } else r && !S ? await b.remove(r.id) : r && S !== r.body && await b.updateBody(r.id, S);
      m.current || b.close();
    } catch {
      f.current = !1;
    }
  }, k = N(p);
  k.current = p;
  const w = N(!1);
  return O(() => {
    a ? w.current = !0 : w.current && k.current();
  }, [a]), O(() => (m.current = !1, () => {
    var v;
    m.current = !0, g.current.text.trim() !== (((v = y.current) == null ? void 0 : v.body) ?? "") && k.current();
  }), []), Ie(() => {
    const v = l.current;
    v && (v.style.height = "0", v.style.height = `${v.scrollHeight}px`);
  }, [u]), Ie(() => {
    const v = Nd(Pd((r == null ? void 0 : r.body) ?? ""), Ld).length;
    let b = !0;
    const S = () => {
      var C, B, D;
      const R = c.current, P = R == null ? void 0 : R.parentElement, I = Od(e.current, t, v, !0);
      if (!R || !P || (R.style.visibility = I ? "" : "hidden", !I)) return;
      const M = Math.max(I.w, yR);
      if (R.style.width = `${M}px`, R.style.fontSize = `${M / qe.wide * qe.font}px`, R.style.left = `${Lr(I.x + (I.w - M) / 2, un, P.clientWidth - M - un)}px`, R.style.top = `${Lr(I.y, un, P.clientHeight - R.offsetHeight - $d)}px`, !b) return;
      b = !1, R.style.setProperty("--from", `${I.w / M}`), (C = l.current) == null || C.focus({ preventScroll: !0 });
      const x = ((B = l.current) == null ? void 0 : B.value.length) ?? 0;
      (D = l.current) == null || D.setSelectionRange(x, x);
    };
    S();
    const T = new ResizeObserver(S);
    c.current && T.observe(c.current);
    const E = n(S);
    return () => {
      T.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ _(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Id },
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
          Vn,
          {
            ref: l,
            rows: qe.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (v) => d(v.target.value),
            onBlur: (v) => {
              var b;
              (b = c.current) != null && b.contains(v.relatedTarget) || p();
            },
            onKeyDown: (v) => {
              v.key !== "Escape" && !(v.key === "Enter" && (v.metaKey || v.ctrlKey)) || (v.preventDefault(), v.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (v) => v.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Dr, { ...gs, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Dd = "retainpdf.reader.notes-up.v1", kR = 260;
function SR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Dd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function TR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Dd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function ER(e) {
  var p, k;
  const t = N(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = N(null), [a] = A(SR), i = N(/* @__PURE__ */ new Map()), c = L((w, v) => {
    if ((a.get(w) ?? 0) === v) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const b = a.get(w) ?? 0, S = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : kR, E = () => {
      const R = T ? Math.min(1, (performance.now() - S) / T) : 1, P = b + (v - b) * R * R * (3 - 2 * R);
      P > 0 ? a.set(w, P) : a.delete(w), R < 1 ? i.current.set(w, requestAnimationFrame(E)) : (i.current.delete(w), TR([...a.keys()])), t.current.refresh();
    };
    E();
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
    const w = (v) => {
      v.key !== "Escape" || zn(v.target) || (v.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  O(() => {
    var v;
    if (!f) return;
    if (r) {
      (v = t.current.notes) == null || v.state.close();
      return;
    }
    const w = (b) => {
      var S;
      b.key !== "Escape" || b.defaultPrevented || zn(b.target) || (b.preventDefault(), b.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const m = L((w, v = () => !1) => {
    var R;
    const { notes: b, stage: S } = t.current, T = (R = S.current) == null ? void 0 : R.aspectOf(w);
    if (!b || !T) return [];
    const { open: E } = b.state;
    return oR({
      notes: b.state.notes,
      page: w,
      aspect: T,
      right: S.current.onRightHand(w),
      measure: Ld,
      hidden: E != null && E.editing ? E.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: b.pointed && v(b.pointed.serial) ? b.pointed : null
    });
  }, [a]), y = j(() => ({
    at: (w) => sR(m(w.page), w.x, w.y),
    leave: () => {
      var v, b, S;
      const w = (v = t.current.notes) == null ? void 0 : v.state;
      return w != null && w.open ? (w.open.editing ? (S = (b = document.activeElement) == null ? void 0 : b.blur) == null || S.call(b) : w.close(), !0) : !1;
    },
    open: (w) => {
      var S;
      const v = (S = t.current.notes) == null ? void 0 : S.state, b = v == null ? void 0 : v.notes.find((T) => T.id === w);
      b && v.setOpen({ id: w, editing: ha(b) && !nR(b.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: v, pane: b, setSheet: S } = t.current;
      S(!1), v == null || v.state.startDraft(iR(w, b, v.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var P, I;
      const w = s.current, { notes: v, history: b } = t.current, S = w && ((P = v == null ? void 0 : v.state.notes.find((M) => M.id === w.id)) == null ? void 0 : P.anchor), T = w && ((I = m(w.page).find((M) => M.id === w.id)) == null ? void 0 : I.box);
      if (s.current = null, !w || !S || !T) {
        t.current.refresh();
        return;
      }
      const E = { ...S, page: w.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, R = (M) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(w.id, M);
      };
      R(E), b.push({ undo: () => R(S), redo: () => R(E) });
    }
  }), [m, c, a]), g = L(() => t.current.notes ? { ...y, sheet: t.current.sheet } : null, [y]);
  return { on: m, forHand: g };
}
const Uc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), jc = 1600;
function Ro(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function MR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function xR({ book: e }) {
  var Ee, W;
  const t = ((Ee = yn()) == null ? void 0 : Ee.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: y, page: g, pageTo: p, paper: k, title: w, shut: v, onShut: b } = e, { bookmarks: S } = Gn(e.scope), T = N(null), E = N(null), R = N(null), P = N(null), I = Rd(), M = N({ tools: I, history: s, pane: r });
  M.current = { tools: I, history: s, pane: r };
  const x = N(/* @__PURE__ */ new Set()), C = L((z) => (x.current.add(z), () => {
    x.current.delete(z);
  }), []), B = N({ serial: 0, over: 0 }), D = N(null), U = N(null), H = N(e.page);
  H.current = e.page;
  const q = N(k);
  q.current = k;
  const K = N(w);
  K.current = w;
  const [ee, se] = A("loading"), G = L((z) => (z !== B.current.serial && (B.current = { serial: z, over: performance.now() + jc }, setTimeout(() => pe.current(), jc + 20)), performance.now() < B.current.over), []), pe = N(() => {
  }), { on: le, forHand: ae } = ER({ notes: I.notes, ink: I.ink, pane: r, history: s, sheet: i, setSheet: c, stage: U, refresh: () => pe.current() }), re = L(() => {
    var V;
    const z = U.current, $ = D.current;
    if (!z || !$) return;
    const J = P.current, ue = E.current, de = ((V = globalThis.getSelection) == null ? void 0 : V.call(globalThis)) ?? null, ve = !!(ue && (de != null && de.rangeCount) && !de.isCollapsed && ue.contains(de.getRangeAt(0).startContainer)) ? Vr(de) : [], fe = J != null && J.marking ? "mark" : "pick";
    z.setMarks((ne) => {
      var xe, Re;
      const Q = le(ne, G), ge = M.current.tools.paint(ne, M.current.pane).map((Ae) => Ae.kind === "highlight" && Ae.pointed && !G(Ae.pointed) ? { ...Ae, pointed: void 0 } : Ae);
      ((xe = J == null ? void 0 : J.live) == null ? void 0 : xe.page) === ne && ge.push({ kind: "stroke", id: `live-${J.live.stroke.points.length}`, ...J.live.stroke });
      const oe = (Re = ve.find((Ae) => Ae.page === ne)) == null ? void 0 : Re.rects;
      if (!ge.length && !oe && !Q.length) return null;
      const we = !!(J != null && J.touch && !J.marking && ve.length === 1), Pe = JSON.stringify([
        ge.map((Ae) => Ae.kind === "highlight" ? [Ae.id, Ae.pointed ?? 0, Ae.rects.length] : [Ae.id, Ae.color, Ae.points.length]),
        (oe == null ? void 0 : oe.map((Ae) => [Ae.x, Ae.y, Ae.w, Ae.h].map((Ue) => +Ue.toFixed(5)))) ?? null,
        fe,
        we,
        Q
      ]);
      return { paints: ge, notes: Q, selection: oe ? { rects: oe, tone: fe, ends: we } : null, key: Pe };
    }, (ne) => Eu(`var(--${ne})`, $));
  }, [le, G]);
  pe.current = re, O(() => {
    const z = D.current;
    if (!z || !n || t < 1) return;
    let $ = null, J = !1;
    se("loading");
    const ue = Uc(z.clientWidth), de = new ResizeObserver(() => {
      Object.assign(ue, Uc(z.clientWidth)), $ == null || $.resize();
    }), ce = Jx(T.current.parentElement, z, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: oe, y: we, w: Pe, h: xe }) => ({ left: oe - Pe / 2, right: oe + Pe / 2, top: we - xe / 2, bottom: we + xe / 2 }))
    }), ve = () => $ == null ? void 0 : $.setBackground(getComputedStyle(z).backgroundColor), fe = new MutationObserver(ve);
    (async () => {
      const [{ BookStage: oe }, we] = await Promise.all([import("./book-stage-CskNiYdY.js"), MR(n, t)]);
      if (J) return;
      $ = U.current = new oe({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: we,
        room: ue,
        onPage: m,
        onZoom: y,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var xe;
          return (xe = T.current) == null ? void 0 : xe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const xe of x.current) xe();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), ce.check();
        },
        page: H.current,
        onShut: b,
        paper: q.current,
        title: K.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Pe = R.current = new cR(E.current, M.current.pane, n);
      P.current = new gR($, Pe, () => ({
        notes: ae(),
        ink: M.current.tools.ink,
        marker: M.current.tools.marker,
        words: M.current.tools.words,
        history: M.current.history,
        pane: M.current.pane
      }), re), o.current = {
        goToPage: (xe) => $ == null ? void 0 : $.goToPage(xe),
        turn: (xe) => $ == null ? void 0 : $.turn(xe),
        zoomBy: (xe) => $ == null ? void 0 : $.zoomBy(xe),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (xe) => $ == null ? void 0 : $.desk.setLight(xe),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), re(), de.observe(z), fe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), se("ready");
    })().catch((oe) => {
      J || (console.warn("[reader] 书本没打开：", oe), se("failed"));
    });
    const V = (oe) => {
      oe.preventDefault();
      const { deltaX: we, deltaY: Pe, deltaMode: xe, ctrlKey: Re, metaKey: Ae } = oe;
      $ == null || $.wheel({ ...Ro(oe, z), deltaX: we, deltaY: Pe, deltaMode: xe, ctrlKey: Re, metaKey: Ae });
    }, ne = (oe) => {
      var Pe;
      if (oe.defaultPrevented || oe.metaKey || oe.ctrlKey || oe.altKey || oe.shiftKey || oe.key !== "ArrowLeft" && oe.key !== "ArrowRight") return;
      const we = oe.target;
      (Pe = we == null ? void 0 : we.closest) != null && Pe.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || zn(we) || (oe.preventDefault(), $ == null || $.turn(oe.key === "ArrowRight" ? 1 : -1));
    }, Q = T.current;
    Q == null || Q.addEventListener("wheel", V, { passive: !1 });
    const ge = Q ? Jl(Q, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const oe = $.takeHold();
      return { move: (we, Pe) => $ == null ? void 0 : $.carry(oe, we, Pe), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ne), () => {
      var oe, we;
      J = !0, de.disconnect(), fe.disconnect(), ce.stop(), Q == null || Q.removeEventListener("wheel", V), ge == null || ge(), window.removeEventListener("keydown", ne), o.current = null, b(!1), (oe = P.current) == null || oe.drop(), P.current = null, (we = R.current) == null || we.clear(), R.current = null, U.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, m, b, y, re, ae, e.scope]), O(() => {
    var z;
    ee === "ready" && ((z = U.current) == null || z.setPaper(k));
  }, [ee, k]), O(() => {
    var z;
    ee === "ready" && ((z = U.current) == null || z.setTitle(w));
  }, [ee, w]);
  const be = (W = I.ink) == null ? void 0 : W.setTool;
  O(() => {
    var z, $, J;
    v && ((z = P.current) == null || z.drop(), be == null || be(null), c(!1), R.current && ((J = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || J.removeAllRanges()));
  }, [v, be, c]), O(() => {
    var z;
    ee === "ready" && ((z = R.current) == null || z.show(g === p ? [g] : [g, p]).catch(() => {
    }));
  }, [ee, g, p, n]), O(re, [re, I, ee]), O(() => {
    let z = 0;
    const $ = () => {
      cancelAnimationFrame(z), z = requestAnimationFrame(re);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(z), document.removeEventListener("selectionchange", $);
    };
  }, [re]), O(() => {
    const z = T.current;
    if (z)
      return Zv(z, {
        flatten: ($, J) => {
          var V, ne;
          const ue = D.current, de = ue == null ? void 0 : ue.getBoundingClientRect(), ce = de && ((V = U.current) == null ? void 0 : V.spotAt($ - de.left, J - de.top)), ve = ce && ((ne = R.current) == null ? void 0 : ne.slotOf(ce.page));
          if (!ve) return null;
          const fe = ve.slot.getBoundingClientRect();
          return { target: ve.slot, clientX: fe.left + ce.x * fe.width, clientY: fe.top + ce.y * fe.height };
        },
        project: ($) => {
          var V, ne, Q;
          const J = [...((V = E.current) == null ? void 0 : V.children) ?? []].find((ge) => {
            const oe = ge.getBoundingClientRect();
            return $.left < oe.right && $.right > oe.left;
          }), ue = J && wn(J), de = (ne = D.current) == null ? void 0 : ne.getBoundingClientRect();
          if (!ue || !de) return null;
          const ce = [];
          for (const ge of [$.left, $.right])
            for (const oe of [$.top, $.bottom]) {
              const we = (Q = U.current) == null ? void 0 : Q.pointOf(ue.page, (ge - ue.left) / ue.width, (oe - ue.top) / ue.height);
              if (!we) return null;
              ce.push(we);
            }
          const ve = ce.map((ge) => ge[0] + de.left), fe = ce.map((ge) => ge[1] + de.top);
          return { left: Math.min(...ve), right: Math.max(...ve), top: Math.min(...fe), bottom: Math.max(...fe) };
        }
      });
  }, []), O(() => {
    const z = D.current, $ = (J) => {
      var ue;
      (ue = P.current) != null && ue.dragged && J.stopPropagation();
    };
    return z == null || z.addEventListener("click", $), () => z == null ? void 0 : z.removeEventListener("click", $);
  }, [n]);
  const Se = (z) => ($) => {
    var Q;
    const J = P.current;
    if (!J || $.button > 0) return;
    if (z === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: ge, clientY: oe } = Ro($, $.currentTarget);
      (Q = U.current) == null || Q.desk.point(z === "up" ? null : [ge, oe]);
    }
    const { pointerId: ue, pointerType: de, buttons: ce, width: ve, height: fe, timeStamp: V, type: ne } = $;
    J[z]({ pointerId: ue, pointerType: de, buttons: ce, width: ve, height: fe, timeStamp: V, type: ne, ...Ro($, $.currentTarget) });
  };
  return /* @__PURE__ */ _("div", { ref: T, className: "reader-book", "data-reader-book": ee, onPointerMoveCapture: (z) => {
    var J, ue;
    const $ = z.pointerType === "touch" ? null : (J = D.current) == null ? void 0 : J.getBoundingClientRect();
    $ && ((ue = U.current) == null || ue.desk.point([z.clientX - $.left, z.clientY - $.top]));
  }, onPointerLeave: () => {
    var z, $;
    !((z = I.ink) != null && z.tool) && !i && (($ = U.current) == null || $.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: D,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": v ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: Se("down"),
        onMouseDown: (z) => {
          var $;
          ($ = P.current) != null && $.dragged && z.preventDefault();
        },
        onPointerMove: Se("move"),
        onPointerUp: Se("up"),
        onPointerCancel: Se("up"),
        onPointerLeave: () => {
          var z;
          return (z = P.current) == null ? void 0 : z.leave();
        }
      },
      br(n)
    ),
    ee === "ready" ? /* @__PURE__ */ h(eR, { stage: U, bookmarks: S, onFrame: C }, `flags-${br(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ h(Zx, { stage: U, ink: I.ink, lit: a, lamp: u, onLamp: l, pad: !!I.notes, sheet: i, onSheet: c, onFrame: C }, `desk-${br(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ h(Qx, { stage: U, onFrame: C }, `edge-${br(n)}`) : null,
    ee === "ready" && I.notes ? /* @__PURE__ */ h(bR, { stage: U, notes: I.notes, history: s, pages: [g, p], onFrame: C }) : null,
    /* @__PURE__ */ h("div", { ref: E, className: "reader-book-flat" }),
    ee === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: ee === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Io = /* @__PURE__ */ new WeakMap();
let RR = 1;
function br(e) {
  return e ? (Io.has(e) || Io.set(e, RR++), Io.get(e)) : 0;
}
function Bd(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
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
  return (hl(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function IR(e, t) {
  const n = N([]), r = N([]), o = N(Promise.resolve()), [, s] = A(0), a = L(() => s((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], a();
  }, [a]), c = L((m, y, g) => {
    const p = m.current.pop();
    p && (y.current.push(p), o.current = o.current.then(() => p[g]()).catch(() => {
    }), a());
  }, [a]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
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
const PR = 350, NR = 300, AR = 1200;
function _R({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: s, loadTranslatedPdf: a, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = A(() => {
    var $;
    return (($ = Ke(n)) == null ? void 0 : $.book) === !0;
  });
  O(() => {
    var $;
    return d((($ = Ke(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, m = Bd(f, e, t), [y, g] = A(() => {
    var $;
    return (($ = Ke(n)) == null ? void 0 : $.bookPaper) ?? ja;
  });
  O(() => {
    var $;
    return g((($ = Ke(n)) == null ? void 0 : $.bookPaper) ?? ja);
  }, [n]);
  const p = L(($) => {
    Ft(n, { bookPaper: $ }), g($);
  }, [n]), [k, w] = A(i), v = N(k);
  v.current = k;
  const [b, S] = A(i), [T, E] = A(1), [R, P] = A(!1), [I, M] = A(!1), [x, C] = A("desk"), [B, D] = A("day"), [U, H] = A(!1);
  O(() => H(!1), [f, o, n]);
  const [q, K] = A(!1), ee = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleShut();
  }, [l]), se = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleLamp();
  }, [l]), G = L(($) => {
    var J;
    return (J = l.current) == null ? void 0 : J.setLight($);
  }, [l]), pe = L(($) => {
    M($.lit), C($.lamp), D($.window);
  }, []), le = IR(f, `${n}:${o}`), ae = N({ page: i, goToPage: c, syncedAt: -1 / 0 });
  ae.current.page = i, ae.current.goToPage = c;
  const re = N(void 0), be = L(($) => {
    $ ? (w(ae.current.page), E(1)) : re.current && (clearTimeout(re.current), re.current = void 0, w((J) => (queueMicrotask(() => ae.current.goToPage(J)), J))), Ft(n, { book: $ }), d($);
  }, [n]), Se = L(() => be(!u), [be, u]), ye = L(($, J) => {
    w($), S(J);
    const ue = Rn($, "cover") === Rn(v.current, "cover");
    v.current = $, !ue && (clearTimeout(re.current), re.current = setTimeout(() => {
      re.current = void 0, Rn($, "cover") !== Rn(ae.current.page, "cover") && (ae.current.syncedAt = performance.now(), ae.current.goToPage($));
    }, PR));
  }, []);
  O(() => () => clearTimeout(re.current), []), O(() => {
    if (!f) return;
    l.current || w(i);
    const $ = setTimeout(() => {
      var J;
      re.current || performance.now() - ae.current.syncedAt < AR || (J = l.current) == null || J.goToPage(i);
    }, NR);
    return () => clearTimeout($);
  }, [i, f, l]);
  const Ee = s[o], [W, z] = A(null);
  return O(() => {
    if (z(null), !f || Ee || o !== "translated") return;
    let $ = !1;
    return a().then((J) => {
      $ || z(J);
    }), () => {
      $ = !0;
    };
  }, [f, Ee, o, a]), j(
    () => ({ on: f, title: m, pane: o, pdf: Ee ?? W, page: k, pageTo: Math.max(k, b), zoom: T, desk: R, lit: I, sheet: U, setSheet: H, shut: q, onShut: K, toggleShut: ee, scope: n, paper: y, setPaper: p, history: le, handle: l, setOn: be, toggle: Se, toggleLamp: se, onPage: ye, onZoom: E, onDesk: P, lamp: x, window: B, setLight: G, onLight: pe }),
    [f, m, o, Ee, W, k, b, T, R, I, U, q, ee, n, y, p, le, l, be, Se, se, ye, x, B, G, pe]
  );
}
const LR = ["ask"], CR = ["ink"], $R = { crop: "截图：书本里还不能用" };
function OR() {
  const e = zp(), { boot: t, panes: n, session: r } = e, o = _x({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Ox(o), i = N(null), c = L((Te, Fe, Rt = "跳转") => {
    var Ma;
    s(Rt), (Ma = i.current) == null || Ma.goToPage(Te), e.goToPage(Te, Fe);
  }, [s, e.goToPage]), l = L((Te, Fe, Rt = "跳转") => {
    s(Rt), e.jumpToAnchor({ block_id: Te }, Fe);
  }, [s, e.jumpToAnchor]), u = L((Te) => c(Te, void 0, "目录"), [c]), d = L((Te) => l(Te, void 0, "目录"), [l]), f = L((Te) => c(Te, void 0, "页码"), [c]), m = rM(e.viewStateKey), y = m.panel, g = m.setPanel, p = y !== null, k = ax(), { reserveRight: w } = k, v = p || w > 0, b = y ? tT(y) : 0, S = p ? b : w, T = Mx(e, s), { finder: E, findTerm: R } = T, P = !!E && T.pinned, [I, M] = A(!1), x = I && T.pinned, [C, B] = A(null), D = nM(C, e.currentPage), U = Bd(D.shape === "wide", r.documentId, r.title || ""), [H, q] = A(!1), K = L(() => {
    I ? M(!1) : q((Te) => !Te);
  }, [I]), ee = L((Te) => {
    M(Te), q(!1);
  }, []), se = L(() => {
    g(null);
  }, []);
  ix(w, y, se);
  const { liveTranslationVisible: G, setLiveTranslationVisible: pe, paneComposition: le, liveToggles: ae, sourceViewOnly: re, visiblePdfMode: be } = DM(
    e,
    p,
    $M(e.shell.shellWidth, v || P || x)
  );
  zx(e, re);
  const Se = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: ye, toggleDocDark: Ee } = MM(), { latestLivePage: W, jumpToLatestLivePage: z, offerCompletion: $, setCompletionDismissedKey: J, sourcePaneAction: ue } = BM(e, {
    liveTranslationVisible: G,
    setLiveTranslationVisible: pe,
    liveToggles: ae,
    sourceViewOnly: re,
    visiblePdfMode: be
  }), de = L((Te) => {
    const Fe = OM(Te, e.liveTranslationAvailable);
    Fe !== null && pe(Fe), e.setModeKeepingPage(Te);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ce = L((Te) => {
    g(Te);
  }, []), [ve] = A(iM), fe = L((Te) => e.jumpToAnchor({ block_id: Te }), [e.jumpToAnchor]), V = L((Te) => l(Te, void 0, "待改"), [l]), ne = wM(e.sourceOnly ? "" : r.jobId, e.currentPage, V), [Q, ge] = A(null), oe = l, { bookmarks: we, onPdfOutline: Pe, onPdfDocument: xe, zoomItem: Re, setZoomItem: Ae, zoomBlock: Ue, closeZoom: Ze, zoomDocuments: tt } = Ux(e), { blockEdit: je, editBlock: Be, revisedBlocks: nt } = mx(e, be, ve), [rt, ot] = A(null), st = L(() => ot(null), []), Jt = Kv({ documentId: r.documentId, jobId: r.jobId }), Y = gx({ documentId: r.documentId, jobId: r.jobId, versions: Jt }), [F, Z] = A(!1), te = F ? null : r.translatedLayout, he = e.sessionFiles.translatedUrl, Ne = N(null), me = L(() => {
    var Te;
    if (!he) return Promise.resolve(null);
    if (((Te = Ne.current) == null ? void 0 : Te.url) !== he) {
      const Fe = fl(he).catch((Rt) => (console.warn("[reader] 译文 PDF 没读到：", Rt), Ne.current = null, null));
      Ne.current = { url: he, promise: Fe };
    }
    return Ne.current.promise;
  }, [he]), ie = _R({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: be !== "compare" && e.showHud,
    pane: be === "translated" ? "translated" : "source",
    documents: tt,
    loadTranslatedPdf: me,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), ze = L(() => {
    ie.on && ie.setOn(!1), (!ie.on || e.spread === "off") && e.toggleSpread();
  }, [ie, e.spread, e.toggleSpread]);
  Kp({
    toggleDocDark: ie.on ? void 0 : Ee,
    mode: be,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ie.on ? i : void 0,
    currentPage: ie.on ? ie.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ie.on ? "cover" : e.layoutSpread,
    toggleSpread: ze,
    enabled: e.showHud
  });
  const Fd = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: F,
      setUsePdf: Z,
      layout: te,
      loadPdf: me
    }),
    [r.translatedLayout, F, te, me]
  ), {
    readerApi: zd,
    contributionStore: Hd,
    contributions: ma,
    pageLayers: pa,
    compareVersion: ga,
    textMarks: ya,
    menuSections: ba,
    pointerTakenId: wa
  } = cx(e, k, {
    translationVersions: Jt,
    bookmarks: we,
    regionHover: ve,
    assistantPanel: y,
    closeAssistant: se,
    openAssistant: ce,
    visiblePdfMode: be,
    changeWorkspace: de,
    jumpToBlockIn: oe,
    zoomDocuments: tt,
    editBlock: je.available && !je.blockedReason ? Be : null,
    translatedPane: Fd,
    panelHost: Q,
    goToPage: c
  }), va = !!wa, [Ud, jd] = A([]), Wd = j(() => ({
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
    regionHover: ve,
    jumpToBlock: fe,
    revisedBlocks: nt,
    onPdfOutline: Pe,
    onPdfDocument: xe,
    zoomBlock: Ue,
    textMarks: ya,
    pageLayers: pa,
    editBlock: je.available ? Be : void 0,
    blockEdit: je,
    editShowsSource: be !== "compare",
    findTerm: E === "search" ? R : "",
    compareVersion: ga,
    translatedLayout: te,
    pointerTaken: va,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: re,
    download: e.download,
    goToPage: f,
    assistant: { select: ce, close: se },
    docDark: ye,
    toggleDocDark: Ee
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
    ve,
    fe,
    nt,
    Pe,
    xe,
    Ue,
    ya,
    pa,
    je,
    Be,
    be,
    E,
    R,
    ga,
    te,
    va,
    e.sourceOnly,
    re,
    e.download,
    f,
    ce,
    se,
    ye,
    Ee
  ]), qd = j(() => ({
    currentPage: ie.on ? ie.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ie.on, ie.page, e.currentPage, n.hudNumPages]), Kd = [
    bl,
    `is-workspace-${Se}`,
    p ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    x ? "is-toc-docked" : "",
    le.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), ka = {
    mode: be,
    documentReady: !!r.jobId,
    sourceViewOnly: re,
    onModeChange: de,
    compareExtra: /* @__PURE__ */ h(Et, { place: "compare" }),
    study: Y,
    liveTranslation: ae.topBarPill ? {
      visible: G,
      state: e.liveTranslation,
      onToggle: () => pe((Te) => !Te),
      latestPage: G ? W : null,
      currentPage: e.currentPage,
      onJumpToLatest: z
    } : null,
    completion: $ ? {
      onOpenCompare: () => {
        J(e.viewStateKey), de("compare");
      }
    } : null,
    start: /* @__PURE__ */ h(Qp, { onBeforeClose: r.prepareClose })
  }, Sa = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: be !== "compare", onToggle: ze }, Ta = {
    on: ie.on,
    available: be !== "compare",
    zoom: ie.zoom,
    pageTo: ie.pageTo,
    shut: ie.shut,
    tray: /* @__PURE__ */ h(Kx, { history: ie.history, desk: ie.desk, lit: ie.lit, onLamp: ie.toggleLamp, sheet: ie.sheet, onSheet: ie.setSheet, light: { lamp: ie.lamp, window: ie.window }, onLight: ie.setLight, paper: ie.paper, onPaper: ie.setPaper, shut: ie.shut, onShut: ie.toggleShut }),
    onTurn: (Te) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.turn(Te);
    },
    onToggle: ie.toggle,
    onZoom: (Te) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.zoomBy(Te);
    },
    onZoomReset: () => {
      var Te;
      return (Te = i.current) == null ? void 0 : Te.zoomReset();
    }
  }, Ea = {
    ...ka,
    bookmarkScope: e.viewStateKey,
    spread: Sa,
    book: Ta,
    panel: y,
    finder: { open: E, onToggle: T.toggleSidebar, issueCount: ne.issues.length },
    toc: { open: I || H, onToggle: K, bookmarks: we, onJumpPage: u, onJumpBlock: d },
    notice: /* @__PURE__ */ h(xc, { edit: je })
  };
  return /* @__PURE__ */ h(Cb, { api: zd, store: Hd, children: /* @__PURE__ */ h($y, { value: Wd, hud: qd, children: /* @__PURE__ */ _(
    "div",
    {
      className: Kd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": Se,
      "data-pointer-taken": wa || void 0,
      onContextMenu: (Te) => {
        const Fe = kM(Te);
        if (!Fe) return;
        const Rt = [
          ...c0(),
          ...pi(ma, { ...Kr(Te), page: Fe.page })
        ];
        !Rt.length && !ba.length || (Te.preventDefault(), jd(Rt), ot(Fe));
      },
      children: [
        /* @__PURE__ */ _("div", { className: "reader-workspace", children: [
          x ? /* @__PURE__ */ h(vc, { bookmarks: we, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: ee }) : null,
          /* @__PURE__ */ h(AM, { state: T, bookmarkScope: e.viewStateKey, issues: ne, journal: o, outline: we }),
          /* @__PURE__ */ _("div", { className: "reader-stage", ref: B, "data-form": ie.on ? "book" : D.shape, style: { "--reader-side": `${D.side}px` }, children: [
            ie.on ? /* @__PURE__ */ h(Mb, { ...ka }) : null,
            x ? null : /* @__PURE__ */ h(vc, { bookmarks: we, onJumpPage: u, onJumpBlock: d, pinned: I, onPinChange: ee, called: H, onCalledChange: q, tucked: ie.on, tabs: ie.on || D.shape !== "wide" }),
            ie.on ? /* @__PURE__ */ h(hM, { active: y }) : null,
            /* @__PURE__ */ h(m0, { menuItemsAt: (Te) => pi(ma, Te) }),
            /* @__PURE__ */ h(
              pb,
              {
                paneComposition: le,
                markdownSplit: p,
                assistantSplit: v,
                fixedPanelWidth: b,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: ue
              }
            ),
            ie.on ? /* @__PURE__ */ h(xR, { book: ie }) : null,
            /* @__PURE__ */ h(qT, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            ie.on ? /* @__PURE__ */ h(
              mE,
              {
                mode: be,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(yd, { open: E, onToggle: T.toggleSidebar, issueCount: ne.issues.length }),
                leftSlot: /* @__PURE__ */ h(xc, { edit: je }),
                askSlot: /* @__PURE__ */ h(Et, { place: "side", only: LR }),
                toolsSlot: /* @__PURE__ */ h(Et, { place: "bottom", without: CR, off: $R }),
                spread: Sa,
                book: Ta
              }
            ) : D.shape === "phone" ? /* @__PURE__ */ h(GE, { ...Ea }) : /* @__PURE__ */ h(YE, { ...Ea, wide: D.shape === "wide", title: U, contents: !x })
          ] }),
          /* @__PURE__ */ _(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(rT, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: ge })
              ]
            }
          )
        ] }),
        p && !b ? /* @__PURE__ */ h(jT, {}) : null,
        /* @__PURE__ */ h(
          _M,
          {
            session: r,
            zoomDocuments: tt,
            translatedLayout: te,
            zoomItem: Re,
            setZoomItem: Ae,
            closeZoom: Ze,
            visiblePdfMode: be
          }
        ),
        /* @__PURE__ */ h(SM, { menu: rt, onClose: st, actions: Ud, sections: ba }),
        /* @__PURE__ */ h(Mw, { extensions: Gr }),
        /* @__PURE__ */ h(aM, {}),
        /* @__PURE__ */ h(Dx, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function mI() {
  return /* @__PURE__ */ h(OR, {});
}
export {
  $v as A,
  nI as B,
  eI as C,
  He as D,
  Qa as E,
  hI as F,
  fI as G,
  qe as H,
  Go as I,
  Id as J,
  Os as N,
  sI as P,
  tk as Q,
  mI as R,
  OR as a,
  _u as b,
  nS as c,
  js as d,
  lI as e,
  $u as f,
  Wi as g,
  gw as h,
  Ur as i,
  pw as j,
  Jn as k,
  rI as l,
  oI as m,
  aI as n,
  iI as o,
  dI as p,
  cI as q,
  gk as r,
  uI as s,
  tI as t,
  Ge as u,
  uv as v,
  mu as w,
  La as x,
  zb as y,
  Ub as z
};
//# sourceMappingURL=ReaderApp-DhOAdHYx.js.map

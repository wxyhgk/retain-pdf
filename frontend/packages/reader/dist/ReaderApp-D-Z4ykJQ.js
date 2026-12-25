var xu = Object.defineProperty;
var Fa = (e) => {
  throw TypeError(e);
};
var Pu = (e, t, n) => t in e ? xu(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ct = (e, t, n) => Pu(e, typeof t != "symbol" ? t + "" : t, n), Ba = (e, t, n) => t.has(e) || Fa("Cannot " + n);
var fn = (e, t, n) => (Ba(e, t, "read from private field"), n ? n.call(e) : t.get(e)), za = (e, t, n) => t.has(e) ? Fa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ha = (e, t, n, r) => (Ba(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as O, jsx as h, Fragment as Re } from "react/jsx-runtime";
import { useState as _, useEffect as D, useMemo as W, useCallback as L, useRef as A, useLayoutEffect as Ce, memo as cn, createContext as Ft, useContext as vt, Fragment as kr, forwardRef as Mu, useImperativeHandle as zo, useSyncExternalStore as Bt, Component as Ru, Suspense as Bn, lazy as ln, useId as zi } from "react";
import { pdfjs as An, Page as Iu, Document as Au } from "react-pdf";
import { requireAdapter as un, getReaderAdapters as tt } from "./adapters.js";
import { resolveReaderDownloadName as Nu, resolveReaderDownloadUrls as _u, READER_PROGRESS_COPY as pt, trimString as mr, READER_DOWNLOAD_ACTIONS as Lu, disabledReason as $u } from "./runtime/state.js";
import { r as Cu, b as Ou } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as so, isFinishedJobStatus as Nn } from "@retainpdf/domain/job";
import { n as Hi, d as Du, f as Cr, k as Ua, b as Fu, c as Bu, j as qe, p as nt, g as zu, l as et, i as Sr, e as Ui, r as Hu } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Uu } from "@retainpdf/api/documents";
import { isReaderTransportError as ju, createReaderTransportError as Wu } from "./contracts.js";
import { toast as io, Toaster as qu } from "sonner";
import { BackIcon as ji, BAR_ICON as ve, EditIcon as Wi, ITEM_ICON as Ie, EnlargeIcon as Ku, DoneIcon as _n, CloseIcon as ft, CopyIcon as Ho, UpIcon as Vu, DownIcon as Xu, HistoryIcon as Yu, LoadingIcon as Ju, SourceIcon as qi, CompareIcon as Ki, TranslatedIcon as Vi, LiveIcon as Gu, ArrowDownIcon as Zu, FinishedIcon as Qu, StickyIcon as Uo, SMALL_ICON as zn, AskIcon as jo, DeleteIcon as Tr, AnnotateIcon as Hn, AttachPageIcon as ed, CropIcon as td, VersionsIcon as nd, HighlightIcon as rd, HtmlPageIcon as od, UndoIcon as Xi, InkIcon as ja, MarkdownIcon as ad, QuizIcon as sd, PrevIcon as Wo, NextIcon as Yi, ZoomOutIcon as Ji, ZoomInIcon as Gi, BoardIcon as Zi, PlayIcon as id, TraceIcon as cd, HelpIcon as Qi, DownloadIcon as ld, BookmarkedIcon as ud, BookmarkIcon as dd, MoreIcon as fd, CaretIcon as co, CARET_ICON as pr, SpreadIcon as hd, BookIcon as md, DocDarkOnIcon as pd, DocDarkIcon as gd, SearchIcon as ec, PinnedIcon as yd, PinIcon as bd, CaretRightIcon as wd, PapersIcon as vd, RedoIcon as kd, LampIcon as Sd, ClosedBookIcon as Td } from "@retainpdf/icons";
import { Button as G, Textarea as qo, IconButton as At, Input as Ko, SegmentedControl as Or } from "@retainpdf/ui";
import { e as tc, m as Ed, a as nc, c as xd } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Un } from "react-dom";
import { recordsOf as Pd, buildMaterial as Md, createIndexedDbStore as Rd } from "@retainpdf/quiz";
const Id = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Ad = "", Nd = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Vo = (e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, BE = (...e) => {
  var n;
  return (((n = tt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, zE = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, gt = () => un("defaultReaderDataPort"), Wa = () => un("defaultReaderPageConfigPort"), qa = {
  get apiPrefix() {
    return gt().apiPrefix;
  },
  fetchProtected: (...e) => gt().fetchProtected(...e),
  loadMarkdownPayload: (e) => gt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => gt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => gt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => gt().loadJobPayload(e),
  loadReaderPayload: (e, t) => gt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => gt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return gt().liveTranslation;
  }
}, rc = {
  messageTargetOrigin: () => Wa().messageTargetOrigin(),
  readerJobId: () => Wa().readerJobId()
}, oc = () => {
  var e;
  return ((e = tt()) == null ? void 0 : e.liveTranslation) ?? null;
}, rn = () => {
  var t;
  const e = tt();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ye = () => {
  const e = tt();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => un("fetchDocumentByJobId")(...n),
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
}, _d = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ld = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, $d = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Cd = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Nu(...e);
}, Od = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? _u(...e);
}, Dd = (...e) => un("downloadProtectedResource")(...e), Fd = (...e) => un("failDownloadToast")(...e), HE = (e, t) => un("resolveMarkdownAssetUrl")(e, t), Ka = "/api/v1", ac = 2 * 1024 * 1024, Bd = [500, 2e3];
function sc(e, { onFailure: t, retryDelays: n = Bd } = {}) {
  const r = new An.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Va = !1;
function ic() {
  if (Va)
    return;
  const e = rn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (An.GlobalWorkerOptions.workerSrc = e, Va = !0);
}
const zd = 48 * 1024 * 1024;
function Hd(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Ud = 2, Qe = /* @__PURE__ */ new Map();
function lo(e, t) {
  Qe.delete(e), Qe.set(e, t);
}
function Xa(e) {
  if (Qe.size < Ud) return;
  const t = Qe.keys().next().value;
  t && Qe.delete(t);
}
async function jd(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Xo(e, t = rn().fetchProtected, n = {}) {
  var u, d, f, m, w, b, p, k, g;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Qe.has(r)) {
    const y = Qe.get(r);
    return lo(r, y), y;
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
    const y = new Error(`读取 PDF 失败 (${s.status})`);
    y.status = s.status;
    const v = await jd(s);
    throw v && (y.reason = v), y;
  }
  const i = Wd(r, s, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return Xa(), Qe.set(r, y), y;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (g = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || g.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Qe.has(r) ? lo(r, l) : (Xa(), Qe.set(r, l)), l;
}
function Wd(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < zd ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const qd = { file: null, loading: !1, error: "" }, Kd = { file: null, loading: !0, error: "" };
function Vd(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = _(null);
  if (D(() => {
    if (t || !n) return;
    const s = Qe.get(n);
    if (s) {
      lo(n, s);
      return;
    }
    const i = new AbortController();
    return Xo(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return qd;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Qe.get(n);
  return a ? { file: a, loading: !1, error: "" } : Kd;
}
async function cc(e, t) {
  ic();
  const n = await Xo(Vo(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = rn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: ac,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await An.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = An.getDocument({ ...o, range: sc(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Xd() {
  const e = () => {
    var r;
    return Cu(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = _(e);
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
function Yd() {
  const e = Xd(), t = W(() => $d(rc), [e]), n = W(() => Ld(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Jd(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = _({
    documentId: "",
    jobId: ""
  }), [u, d] = _({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", w = n || f, [b, p] = _({
    jobId: "",
    documentId: ""
  }), k = b.jobId === w ? b.documentId : "", g = t || k, y = !!t && !w, [v, S] = _(null), x = (v == null ? void 0 : v.sessionIdentity) === r && v.documentId === g ? v : null, T = y || !!x, I = L((N) => {
    const P = `${N.documentId || ""}`.trim();
    if (!P || a.current && a.current !== P) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: P
      });
    else if (!a.current)
      return;
    const E = `${N.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: P,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((N) => N && N.sessionIdentity !== r ? null : N);
  }, [r]);
  const M = L((N) => {
    switch (N.type) {
      case "resolved-document-job":
        l({ documentId: N.documentId, jobId: N.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: N.documentId, jobId: N.jobId });
        break;
      case "resolved-job-document":
        p((P) => P.jobId === N.jobId && P.documentId === N.documentId ? P : { jobId: N.jobId, documentId: N.documentId });
        break;
      case "committed-source":
        S({
          documentId: N.documentId,
          revision: N.revision,
          sessionIdentity: N.sessionIdentity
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
    documentId: g,
    sourceOnly: y,
    committedDocumentSource: v,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: x,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: M
  };
}
function Ya(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Gd(e) {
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
function Ja(e, t) {
  return Vo(so(e, t));
}
function lc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Zd(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !lc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function uo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Nd.progress,
        stage: n,
        percent: e,
        text: t
      },
      rc.messageTargetOrigin()
    );
  } catch {
  }
}
function gr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), uo({ percent: t, text: n, stage: r });
}
function Qd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = _(null), [l, u] = _(null), [d, f] = _(""), [m, w] = _(0), b = d === n ? i : null, p = d === n ? l : null, k = Ya(b), g = Nn(k), y = L(() => {
    w((M) => M + 1);
  }, []), v = L((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = L((M) => {
    c(null), u(null), f(M);
  }, []), x = A(""), T = A(""), I = L(async () => {
    const M = o.current;
    if (!M || x.current === M) return;
    const N = Ye().loadJobPayload;
    if (typeof N != "function") return;
    const P = a.current.value;
    x.current = M;
    try {
      const E = await N(M);
      if (s.current || a.current.value !== P || o.current !== M || !E || typeof E != "object")
        return;
      const R = Ya(E);
      c(E), f(r.current), !Nn(R) && T.current === M && (T.current = ""), R === "succeeded" && T.current !== M && (T.current = M, w((C) => C + 1));
    } catch {
    } finally {
      x.current === M && (x.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || g || !b) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [g, I, b, t]), {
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
    refreshJobStatus: I,
    publishPayload: v,
    clearPayload: S
  };
}
function fo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function ef(e, t) {
  e(t), fo(t);
}
function tf(e) {
  const [t, n] = _(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), fo(a));
  }, [e]), o = L((a) => {
    ef(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), fo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ga(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function nf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ga(n.active_job_id),
    activeVersionId: Ga(n.active_version_id)
  };
}
function rf(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function of(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function af(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const sf = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function cf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = sf.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function lf(e) {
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
async function ho(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  gr(s, r, n, "download");
  const i = await Xo(t, rn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (gr(s, o, n, "download"), i);
}
async function uf(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  gr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    ho({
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
    ho({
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
function df(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function ff({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Uu,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(df(o.href, t, a)), !0);
}
function hf(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Yo = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function hn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function uc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Yo(c.fill) }] : [];
  }), o = Za(t.blocks), a = Dr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Dr([c.cover])[0] ?? null, rules: Dr(c.rules), blocks: Za(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Dr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Yo(n.fill) }] : [];
  });
}
function Za(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Yo(n.color), lines: o }];
  });
}
function mf(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = uc(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function pf(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return mf(a, o);
}
const gf = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), yf = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function bf(e) {
  const t = `${e || ""}`.trim();
  return gf.has(t) ? t : "not_kept";
}
const Qa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, wf = (e) => `RPR ${e}`;
async function mo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Qa(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: bf(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const g = k, y = Math.floor(Oe(g.index));
    y >= 0 && c.set(y + 1, `${g.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const g = k;
    return g.family && g.url ? [{ key: `${g.key || ""}` || void 0, family: wf(`${g.family}`), weight: Oe(g.weight) || 400, url: `${g.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Oe(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const g = f.indexOf(k - 1);
      return g >= 0 ? g + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const g = c.get(k);
      if (!g) return Promise.resolve(null);
      let y = w.get(k);
      return y || (y = n(g).then(async (v) => v.ok ? uc(Qa(await v.json())) : null).catch(() => null), w.set(k, y)), y;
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
function vf(e, t = fetch) {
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
function dc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const es = /* @__PURE__ */ new Set();
async function kf(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (es.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), es.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function fc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await kf(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Sf() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Tf = 5e3, Ef = 360;
function hc() {
  try {
    const e = qa.fetchProtected;
    return {
      apiPrefix: qa.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Vo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function xf(e, t) {
  const [n, r] = _({ status: "idle" }), [o, a] = _(0), s = A(Sf()).current, i = A(hc()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const w = await pf(s);
        d = w ? vf(w) : null;
      } else {
        const w = await mo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const b = yf.has(w.reason || "");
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
      const f = d, m = await fc(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: dc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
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
  return D(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Ef) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      mo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, Tf);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Pf = 3e3, Mf = ["erase", "tables"];
function Rf(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function If(e) {
  return !!(e && e.fonts.length && Mf.every((t) => e.features.has(t)));
}
async function Af(e, { signal: t, waitMs: n = Pf } = {}) {
  const r = hc();
  if (!e || !r || Rf()) return null;
  const o = (async () => {
    const c = (await mo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !If(c) || t != null && t.aborted ? null : await fc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: dc(c.fonts) } : null;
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
const qn = {
  regions: null,
  metadata: null
};
function Nf(e) {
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
  } = e, [g, y] = _(""), [v, S] = _(""), [x, T] = _(null), [I, M] = _(null), [N, P] = _(null), [E, R] = _(!1), [C, F] = _(""), [H, Z] = _([]), [V, Y] = _(!1), [oe, he] = _(() => ({
    source: null,
    translated: null
  })), [Q, ke] = _(
    qn
  ), [be, me] = _({
    loading: !0,
    percent: 4,
    text: pt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const re = new AbortController(), Pe = b.current.value, pe = lf({
      sessionEpochRef: b,
      closingRef: p,
      abort: re,
      sessionEpoch: Pe
    });
    k.current = re;
    const ne = Ye();
    if (p.current)
      return re.abort(), () => {
        k.current === re && (k.current = null);
      };
    let fe = !1;
    function U(ae, ge) {
      pe.markFailed(), Y(!0), me({
        loading: !1,
        percent: 100,
        text: ae,
        stage: "failed",
        failed: !0
      }), uo({ percent: 100, text: ge, stage: "failed" });
    }
    function z() {
      R(!0), fe || Y(!0), me({
        loading: !1,
        percent: 100,
        text: pt.ready,
        stage: "ready",
        failed: !1
      }), uo({ percent: 100, text: pt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? Ja(
        l.documentId,
        l.revision
      ) : Id() ? Ad : ne.resolveResourceUrl(so(r));
    }
    async function K() {
      var te;
      let ae = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((te = ne.fetchDocument) == null ? void 0 : te.call(ne, r));
        le && (ae = nf(le));
      } catch {
      }
      const ge = rf({
        link: ae,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (ge.kind === "follow-active-job") {
        if (pe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ge.jobId
        }), ge.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ge.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ge.kind === "open-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ge.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const ce = $();
      if (pe.isInactive()) return;
      y(ce), S(""), F(""), f(c);
      const j = await ho({
        url: ce,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: pe,
        setBoot: me
      });
      if (!pe.isInactive()) {
        if (!j) {
          U("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(j), z();
      }
    }
    async function J() {
      var Ge;
      const ae = !l, ge = !!(ae && ne.loadSessionSnapshot && ne.loadReaderOptionalArtifacts), ce = ge ? ne.loadReaderOptionalArtifacts(t) : null, j = await ((Ge = ne.loadSessionSnapshot) == null ? void 0 : Ge.call(ne, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ae && !ge
      })), te = j ? {
        jobPayload: j.sourcePayload,
        manifestPayload: j.manifestPayload,
        readerMetadata: j.readerMetadata,
        regionsPayload: j.regions,
        readerErrors: j.readerErrors
      } : await ne.loadReaderPayload(t, {
        includeOptionalArtifacts: ae
      });
      if (pe.isInactive()) return;
      let le = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          le = j.linkedDocument;
        else {
          try {
            le = await ne.fetchDocumentByJobId(Ka, t);
          } catch {
          }
          if (pe.isInactive()) return;
        }
      const Te = Gd(te.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      Te && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Te
      });
      const ie = of({
        payloadDocumentId: Te,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ie.kind === "restore-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ie.documentId,
          revision: ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const we = ne.resolveReaderSourcePdf(te.manifestPayload), Le = ne.resolveReaderTranslatedPdfUrl(te.jobPayload, te.manifestPayload), xe = typeof we == "string" ? we : ne.resolveReaderArtifactUrl(we), He = r || Te, Me = l != null && l.documentId ? Ja(
        l.documentId,
        l.revision
      ) : xe || (He ? ne.resolveResourceUrl(so(He)) : ""), Je = l ? "" : Le || "";
      y(Me || ""), S(Je), F(Zd(te.jobPayload, t)), d({
        jobPayload: te.jobPayload || null,
        manifestPayload: te.manifestPayload || null,
        sessionIdentity: c
      });
      let it = null;
      const ot = () => (it = Je ? Af(t, { signal: pe.signal }) : Promise.resolve(null), uf({
        sourceFinal: Me || "",
        translatedFinal: it.then((ye) => ye ? "" : Je),
        fence: pe,
        setBoot: me
      })), mt = !!(Me || Je), Be = ce && mt ? ot() : null;
      Be == null || Be.catch(() => {
      });
      const Ke = (ye) => {
        pe.isInactive() || (Z(l ? [] : Hi(ye.regionsPayload)), he(l ? { source: null, translated: null } : Du(ye.readerMetadata)), ke(l ? qn : ye.readerErrors ?? qn), Y(!0));
      };
      if (ce ? (fe = !0, ce.then(Ke)) : Ke(te), !mt) {
        U(pt.failed, pt.failed);
        return;
      }
      const Ve = await (Be ?? ot());
      if (Ve.status !== "inactive") {
        if (Ve.status === "incomplete") {
          U("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Ve.sourceBytes), M(Ve.translatedBytes), P(await it ?? null), z();
      }
    }
    async function se() {
      R(!1), T(null), M(null), P(null), Z([]), Y(!1), he({ source: null, translated: null }), ke(qn), gr(me, 8, pt.metadata, "metadata");
      try {
        if (s) {
          await K();
          return;
        }
        if (!t) {
          U(pt.failed, pt.failed);
          return;
        }
        await J();
      } catch (ae) {
        if (pe.isClosedOrStale() || (ae == null ? void 0 : ae.name) === "AbortError") return;
        pe.markFailed();
        const ge = Number(ae == null ? void 0 : ae.status), ce = `${(ae == null ? void 0 : ae.reason) || ""}`, j = cf({ status: ge, reason: ce, sessionJobId: t });
        if (j && (await ff({
          apiPrefix: Ka,
          documentId: j,
          expiredJobId: t
        }) || pe.isClosedOrStale()))
          return;
        if (af({
          status: ge,
          reason: ce,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const te = ae instanceof Error ? ae.message : pt.failed;
        U(te, te);
      }
    }
    return se(), () => {
      re.abort(), k.current === re && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, w, n, c, u, d, f, m]), {
    sourceUrl: g,
    translatedUrl: v,
    sourceFile: x,
    translatedFile: I,
    translatedLayout: N,
    assetsReady: E,
    title: C,
    regions: H,
    regionsSettled: V,
    readerMetadata: oe,
    readerErrors: Q,
    boot: be
  };
}
function _f() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Yd(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), c = A(""), l = A(""), u = A(() => {
  }), d = L(() => u.current(), []), f = Jd({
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
  } = f, { mode: k, setMode: g, switchSessionMode: y } = tf(p);
  u.current = () => {
    y("source");
  }, i.current = a, c.current = w, l.current = m;
  const v = Qd({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: x,
    jobStatus: T,
    jobTerminal: I,
    jobRefreshRevision: M,
    refreshJobArtifacts: N,
    refreshJobStatus: P
  } = v, E = Nf({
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
    publishPayload: v.publishPayload,
    clearPayload: v.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: M,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = L(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), C = W(
    () => ({
      fetchProtected: Ye().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: x,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: p
    }),
    [m, S, x, E.sourceUrl, E.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: w,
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
    download: C,
    refreshJobArtifacts: N,
    refreshJobStatus: P,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Lf = 160, $f = 8, Cf = 0;
function Of() {
  const e = A(null), [t, n] = _(null), [r, o] = _(Cf), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Lf || o((u) => Math.abs(u - l) < $f ? u : l);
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
function Df(e) {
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
const Fr = { source: 0, translated: 0 };
function Ff(e, t) {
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
  const [d, f] = _(() => ({
    identity: l,
    pages: Fr
  })), [m, w] = _(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : Fr, p = m.identity === l ? m.tick : 0, k = Df({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: g } = k, y = L((P, E) => {
    u.current === l && f((R) => {
      const C = R.identity === l ? R.pages : Fr;
      return C[E] === P && R.identity === l ? R : {
        identity: l,
        pages: { ...C, [E]: P }
      };
    });
  }, [l]), v = A(null), S = L(() => {
    v.current && clearTimeout(v.current);
    const P = l;
    v.current = setTimeout(() => {
      v.current = null, u.current === P && w((E) => ({
        identity: P,
        tick: E.identity === P ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (v.current && (clearTimeout(v.current), v.current = null), f((P) => P.identity === l && P.pages.source === 0 && P.pages.translated === 0 ? P : { identity: l, pages: { source: 0, translated: 0 } }), w((P) => P.identity === l && P.tick === 0 ? P : { identity: l, tick: 0 }), () => {
    v.current && (clearTimeout(v.current), v.current = null);
  }), [l]);
  const x = W(
    () => Math.max(b.source, b.translated),
    [b]
  ), T = g === "translated" ? b.translated : b.source || b.translated, I = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, N = `${l}-${p}-${I}-${n}-${b.source}-${b.translated}-${M}`;
  return {
    ...k,
    numPagesByPane: b,
    hudNumPages: x,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: y,
    onMetrics: S,
    rowSyncRevision: N
  };
}
const $e = "data-reader-page", _e = "data-reader-pane", Er = "data-natural-height", mc = "reader-react-root", Jo = "reader-react-grid", pc = "reader-react-scroll-shell", zt = "reader-react-pdf-pane", gc = "reader-react-pdf-page", yr = "reader-react-pdf-page-placeholder", Go = "reader-react-pdf-page-slot";
function on(e, t) {
  const n = e != null ? `[${$e}="${e}"]` : `[${$e}]`;
  return t ? `${n}[${_e}="${t}"]` : n;
}
function xr() {
  return `.${Go}[${$e}]`;
}
function br(e) {
  return Number(e.getAttribute($e));
}
const yc = 0.25, wr = 1, Bf = 0.05, jn = 0.5, zf = 16, Hf = 8, bc = zf + Hf, Uf = 720;
function Gt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function wc(e) {
  return Number.isFinite(e) && e < Uf;
}
function Yt(e, t = Number.POSITIVE_INFINITY) {
  return wc(t) && (e === "source" || e === "translated") ? wr : jn;
}
function wt(e) {
  return Number.isFinite(e) ? Math.min(wr, Math.max(yc, e)) : jn;
}
function Ln(e, t) {
  const n = wt(Number(e) + t * Bf);
  return Math.round(n * 100) / 100;
}
function jf(e) {
  return Math.round(wt(e) * 100);
}
function vc(e) {
  const n = (Number(e) || 0) - bc;
  return Math.max(160, Math.floor(n));
}
function Wf(e, t = jn) {
  const n = wt(t);
  return vc((Number(e) || 0) * n);
}
function qf(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${_e}]`)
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
const Kf = 8;
function Vf(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Kf ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const kc = 200, Zo = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ts = "wove";
function Xf(e) {
  var t;
  return (t = Zo.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Yf = 960;
function Jf(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Gf(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Yf ? "off" : e;
}
function vn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Zf(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ns(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Zf(vn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Qf = [
  "markdown",
  "annotations",
  "whiteboard"
], eh = Qf;
function Sc(e) {
  return eh.includes(e);
}
const th = "retainpdf:reader:view:v1:", rs = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), nh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Tc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function po(e) {
  return `${e || ""}`.trim();
}
function rh({
  documentId: e,
  jobId: t
}) {
  const n = po(e);
  if (n) return `document:${n}`;
  const r = po(t);
  return r ? `job:${r}` : "";
}
function Ec(e) {
  const t = po(e);
  return t ? `${th}${t}` : "";
}
function oh(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function ah(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!rs.has(t) || !rs.has(n) || t === n))
    return { left: t, right: n };
}
function sh(e) {
  return e === null ? null : Sc(e) ? e : void 0;
}
function ih(e) {
  return nh.has(e) ? e : void 0;
}
function xc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = oh(t.anchor), r = Number(t.zoom), o = ih(t.mode), a = Jf(t.spread), s = Xf(t.bookPaper), i = ah(t.splitLayout), c = sh(t.assistantPanel);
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
function We(e, t = Tc()) {
  const n = Ec(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? xc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = Tc()) {
  const r = Ec(e);
  if (!r || !n) return null;
  const o = We(e, n), a = xc({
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
function ch(e, t, n = "") {
  var f;
  const [r, o] = _(() => {
    var m;
    return ((m = We(n)) == null ? void 0 : m.zoom) ?? Yt(e, Gt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), c = A(((f = We(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var b;
    if (s.current === n) return;
    s.current = n;
    const m = (b = We(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const w = m ?? Yt(e, Gt());
    i.current = 1, a.current = w, o(w);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = Yt(e, Gt()), w = a.current;
    Math.abs(m - w) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = L((m, w) => {
    const b = wt(m), p = a.current;
    Math.abs(b - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : b / (p || 1), a.current = b, c.current = !0, _t(s.current, { zoom: b }), o(b));
  }, []), u = L((m) => {
    l(Ln(a.current, m));
  }, [l]), d = L((m) => {
    l(Yt(m));
  }, [l]);
  return Ce(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, qf(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function lh(e, t) {
  const [n, r] = _(() => {
    var u;
    return ((u = We(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), a = A(e), s = A(n);
  s.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = We(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, _t(a.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const uh = 160, dh = 3e-3, os = 50, fh = 16, hh = 800;
function mh(e, t = 0) {
  const n = t === 1 ? fh : t === 2 ? hh : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-os, Math.min(os, r));
  return Math.exp(-o * dh);
}
function ph(e, t, n = 0) {
  return wt(e * mh(t, n));
}
function gh(e) {
  return Math.round(wt(e) * 100) / 100;
}
function yh(e, t, n) {
  const r = wt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return wt(t) / r;
  const a = (o + bc) / r;
  return vc(a * wt(t)) / o;
}
function bh(e) {
  return Array.from(e.querySelectorAll(xr()));
}
function wh(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function vh(e, t, n) {
  let r = null;
  for (const s of bh(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = wh(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute($e) || "",
    pane: o.getAttribute(_e) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function kh(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Pc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${xr()}[${$e}="${t.page}"][${_e}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (kh(n, e).scrollLeft += a);
}
function Sh(e, t, n, r) {
  const o = e.querySelector(`.${Jo}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function mn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Th = 600, Eh = 1e3;
function xh(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Pc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Eh);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function Ph(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = gh(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        mn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, mn(f.grid));
      }, Th), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = s.current;
        b && (b.fallback && clearTimeout(b.fallback), s.current = null, mn(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: vh(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = ph(d.target, u.deltaY, u.deltaMode);
      const f = yh(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = Sh(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, uh);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), mn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), mn(c.grid), !(!e || !c.anchor) && (Pc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = xh(e, c.anchor)));
  }, [t, e]);
}
function Mh(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const Qo = 56;
function Mc(e, t = Qo) {
  return e.getBoundingClientRect().top + t;
}
function Rc(e, t) {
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
  const o = br(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Zt(e, t, n = Qo) {
  if (!e)
    return null;
  const r = on(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Mc(e, n), i = Rc(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Lt(e, t, n = "auto", r, o = Qo) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(on(a, r))), i || (i = e.querySelector(on(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Rh(e, t, n = "smooth", r) {
  return Lt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function go(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    Lt(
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
function Ih(e, t, n) {
  return go(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Ic(e, t) {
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
function Ah(e, t, n = !0, r = "", o) {
  const [a, s] = _(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = on(void 0, o), f = () => {
      if (c) return;
      const b = Array.from(i.querySelectorAll(d));
      if (!b.length)
        return;
      const p = Mc(i), k = Rc(b, p);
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
const Nh = `canvas, .react-pdf__Page, .${gc}, .${yr}`, as = /* @__PURE__ */ new WeakMap();
function _h(e) {
  const t = Number(e.getAttribute(Er));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = as.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Nh), as.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Lh(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function $h(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(xr()).forEach((r) => {
    const o = br(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = _h(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ch(e, t, n = "", r) {
  const [o, a] = _(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, Ce(() => {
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
      const v = $h(y);
      Lh(s.current, v) || (s.current = v, a(v)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const w = window.setTimeout(m, 100), b = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let g = null;
    return k && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => m()), g.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(b), window.clearTimeout(p), g == null || g.disconnect();
    };
  }, [e, t, n]), o;
}
const Oh = [0, 48, 140, 320, 560], Dh = 700, Fh = [80, 200, 400], Bh = 500, zh = 50, Hh = /* @__PURE__ */ new Set([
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
]), Uh = 180, ss = [0, 48, 140, 320, 700, 1200];
function jh(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((E = We(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), m = A(null), w = A(null), b = A(a), p = A(""), k = A(n);
  k.current = n;
  const g = L(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = L(() => {
    !l.current && c.current == null || (g(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [g]), v = L((R = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const C = () => {
      w.current = null, _t(b.current, {
        anchor: at(i.current)
      });
    };
    R ? C() : w.current = setTimeout(C, Uh);
  }, []), S = L((R) => {
    i.current = at(R), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, zh);
  }, []);
  D(() => {
    if (!o)
      return;
    let R = !1, C = null, F = null, H = null;
    const Z = () => {
      if (R) return;
      const V = e.current;
      if (!V) {
        H = setTimeout(Z, 50);
        return;
      }
      C = V, F = () => {
        if (l.current)
          return;
        const Y = Zt(C, k.current);
        Y && (i.current = Y, v());
      }, C.addEventListener("scroll", F, { passive: !0 }), l.current || F();
    };
    return Z(), () => {
      R = !0, H != null && clearTimeout(H), C && F && C.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, v]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Hh.has(F.key) && y();
    };
    return R.addEventListener("wheel", y, { passive: !0 }), R.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", y), R.removeEventListener("touchmove", y), window.removeEventListener("keydown", C);
    };
  }, [o, e, y]), Ce(() => {
    var C;
    if (b.current === a) return;
    v(!0), g(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = a, p.current = "";
    const R = (C = We(a)) == null ? void 0 : C.anchor;
    i.current = R ? at(R) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, v, g]), D(() => {
    var C;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const R = at(
      ((C = We(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, c.current = R, l.current = !0, g(), d.current = go(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: ss,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Math.max(...ss) + 160), () => g();
  }, [o, s, a, e, S, g]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, g();
      return;
    }
    const R = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = R, i.current = R, g(), d.current = go(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Oh,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Dh), () => {
      g();
    };
  }, [r, o, n, e, S, g]), D(() => () => {
    g(), m.current != null && (clearTimeout(m.current), m.current = null), v(!0);
  }, [g, v]);
  const x = L(() => {
    const R = Zt(
      e.current,
      k.current
    );
    return at(R || i.current);
  }, [e]), T = L(() => {
    l.current = !0;
    const R = Zt(
      e.current,
      k.current
    ), C = at(R ?? i.current);
    return i.current = C, c.current = C, v(), C;
  }, [e, v]), I = L((R, C, F) => {
    const H = F || k.current, Z = Ic(R, C || 1), V = { page: Z, fraction: 0 };
    i.current = V, l.current = !0, c.current = V, v(), g(), Rh(e.current, Z, "smooth", H), d.current = Ih(
      () => e.current,
      Z,
      {
        behavior: "auto",
        pane: H,
        delaysMs: Fh,
        onDone: () => S(V)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(V);
    }, Bh);
  }, [e, S, g, v]), M = L(() => at(i.current), []), N = L(() => l.current, []), P = L(() => {
    if (!l.current || !c.current)
      return;
    const R = at(c.current);
    Lt(
      e.current,
      R,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: x,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: M,
    isRestoring: N,
    repinIfRestoring: P
  };
}
function Wh(e, t) {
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
function Ac(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const qh = [0, 80, 200, 400, 800], Kh = 120, Vh = 400;
function Xh(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const m = A(i);
  m.current = i;
  const w = A(n);
  w.current = n, D(() => {
    var v, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = _d(), p = Wh(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const k = Ac(b, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (v = w.current) == null || v.call(w);
      return;
    }
    t.current = k, b && ((S = m.current) == null || S.call(m, b, p));
    const g = [];
    let y = 0;
    for (const x of qh)
      y = Math.max(y, x), g.push(
        setTimeout(() => {
          d.current(p);
        }, x)
      );
    return g.push(
      setTimeout(() => {
        var x;
        (x = w.current) == null || x.call(w);
      }, y + Kh)
    ), () => {
      for (const x of g) clearTimeout(x);
    };
  }, [r, o, c, l, t, u]);
}
function Yh(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Jh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Vh,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(a);
  u.current = a;
  const d = A(l);
  d.current = l;
  const f = A(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const w = ((k = globalThis.location) == null ? void 0 : k.search) || "", b = Ou(w, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = Ac(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Yh)(b);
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
function Gh(e) {
  const t = A(""), [n, r] = _(!1), o = L(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Xh(a, t, o), Jh(e, t, n);
}
const pn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Zh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function is(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Nc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = is(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = is(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Qh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Nc(r, t, n);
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
function em(e) {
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
function tm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function nm(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function rm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function om(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const cs = [250, 500, 1e3, 2e3, 4e3], Br = [80, 160, 320, 640, 1e3, 1500], ls = [250, 500, 1e3, 2e3, 4e3, 5e3];
function yo(e, t) {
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
function ea(e) {
  return ju(e) ? `${e.code || ""}`.trim() : "";
}
function Kn(e, t) {
  const n = ea(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function am(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Nc(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Wu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = ea(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Br[Math.min(s, Br.length - 1)];
    if (await yo(i, r), s >= Br.length + 2) throw a;
  }
}
function sm({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = _(pn), s = A(o), i = A("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Nn(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = pn, a(pn);
      return;
    }
    const d = r === void 0 ? oc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? s.current : pn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = y, a(y);
      return;
    }
    const m = new AbortController();
    let w = !1;
    const b = {
      ...f ? s.current : pn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = b, a(b);
    const p = (y) => {
      m.signal.aborted || a((v) => {
        const S = y(v);
        return s.current = S, S;
      });
    }, k = async () => {
      let y = 0;
      for (; !m.signal.aborted; )
        try {
          const v = await d.fetchLayout(c, { signal: m.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: Zh(v),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError") return;
          const S = ea(v);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Kn(v, "实时译文暂不可用")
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
            error: Kn(v, "正在等待 OCR 版面数据")
          })), await yo(cs[Math.min(y, cs.length - 1)], m.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await k(), !w || m.signal.aborted) return;
      let y = 0;
      for (; !m.signal.aborted; ) {
        u || p((v) => ({
          ...v,
          connection: v.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: v.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (v) => {
              if (v.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await am(
                  c,
                  v,
                  s.current,
                  m.signal,
                  d
                );
              } catch (x) {
                if ((x == null ? void 0 : x.name) === "AbortError" || m.signal.aborted) throw x;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, v.seq),
                  error: Kn(x, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((x) => {
                const T = Qh(x, v, S);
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
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Kn(v, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((v) => ({
            ...v,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await yo(ls[Math.min(y, ls.length - 1)], m.signal).catch(() => {
        }), y += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function im(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function cm(e, t = !0) {
  const [n, r] = _(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ye().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(im(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const lm = 4500;
function um(e) {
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
const dm = /* @__PURE__ */ new Set(["book", "translate"]);
function _c(e) {
  return !!(e.jobId && e.sourceUrl && dm.has(e.workflow));
}
function fm(e) {
  return !!(_c(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function hm() {
  const e = _f(), t = _c({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = fm({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Nn(o) && (r.current.running = !0);
  const a = sm({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Of(), u = cm(e.jobId, !e.sourceOnly), d = rh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: w } = ch(e.mode, s, d);
  Ph(i, m, w);
  const b = Ff(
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
  ), p = A(null), { spread: k, toggleSpread: g } = lh(d, () => {
    var Q;
    return (Q = p.current) == null ? void 0 : Q.call(p);
  }), y = Gf(k, b.compareMode, c), v = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: S,
    goToPage: x,
    repinIfRestoring: T
  } = jh(s, {
    primaryPane: b.primaryPane,
    mode: v,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: b.primaryNumPages > 0
  });
  p.current = S, D(() => {
    T();
  }, [c, T]);
  const I = Ch(
    s,
    b.compareMode,
    b.rowSyncRevision,
    T
  ), M = Ah(
    s,
    b.primaryNumPages,
    !e.boot.loading,
    `${v}-${m}-${b.metricsTick}`,
    b.primaryPane
  ), N = L((Q, ke) => {
    var me, re;
    const be = Math.max(
      Number(b.hudNumPages) || 0,
      Number(b.primaryNumPages) || 0,
      Number((me = b.numPagesByPane) == null ? void 0 : me.source) || 0,
      Number((re = b.numPagesByPane) == null ? void 0 : re.translated) || 0
    );
    x(Q, be, ke);
  }, [x, b.hudNumPages, b.primaryNumPages, b.numPagesByPane]), [P, E] = _(null), R = A(null), C = L((Q) => {
    R.current && clearTimeout(R.current), E(Q), Q && (R.current = setTimeout(() => E(null), lm));
  }, []);
  D(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const F = L((Q) => {
    const ke = Cr(e.regions, Q);
    return ke ? Ua(ke, b.primaryPane).page : null;
  }, [e.regions, b.primaryPane]), H = L((Q, ke) => {
    const be = ke || b.primaryPane, me = typeof Q == "object" && Q ? `${Q.block_id || ""}`.trim() : "", re = typeof Q == "object" && Q ? `${Q.image_url || ""}`.trim() : "", Pe = typeof Q == "object" && Q ? Q.page_idx != null ? Number(Q.page_idx) + 1 : Q.page != null ? Number(Q.page) : null : typeof Q == "number" ? Q + 1 : null, pe = Fu(e.regions, re, Pe) || Cr(e.regions, me) || (typeof Q == "object" ? Bu(e.regions, Q) : null);
    let ne = pe ? Ua(pe, be).page : null;
    ne == null && (ne = um(Q)), !(ne == null || ne < 1) && (C(pe), N(ne, be));
  }, [C, N, b.primaryPane, e.regions]);
  Gh({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: b.hudNumPages || 0,
    currentPage: M,
    goToPage: N,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Q) => {
      C(Cr(e.regions, Q.blockId));
    }
  });
  const { setModeKeepingPage: Z } = Mh({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    C(null);
  }, [f, C]);
  const V = !e.boot.loading && !e.boot.failed, Y = W(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), oe = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), he = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: w,
    spread: k,
    layoutSpread: y,
    toggleSpread: g,
    shell: Y,
    panes: b,
    sessionFiles: oe,
    rowHeights: I,
    goToPage: N,
    activeRegion: P,
    jumpToAnchor: H,
    setModeKeepingPage: Z,
    download: e.download,
    showHud: V,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Y, b, oe, I, N, P, H, Z, V, m, w, k, y, g, d, a, n, u]);
  return W(() => ({
    ...he,
    currentPage: M
  }), [he, M]);
}
const mm = [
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
], pm = [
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
function gm(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of mm)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function ym(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const bm = ".reader-notes-panel";
function $n(e) {
  return e instanceof Element ? !!e.closest(bm) : !1;
}
function wm(e) {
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
      var g, y;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || ym(b.target) || $n(b.target))
        return;
      const p = b.key, k = gm(p);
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
              a(Ln(o, 1));
              return;
            case "zoom-out":
              a(Ln(o, -1));
              return;
            case "zoom-reset":
              a(Yt(t, Gt()));
              return;
            case "next-page":
              c(ns(s, 1, u, i));
              return;
            case "prev-page":
              c(ns(s, -1, u, i));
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
const vm = "retainpdf:soft-reader-close";
function km() {
  return new URL("./index.html", window.location.href).href;
}
function Sm() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: vm },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Tm(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Em() {
  if (!(typeof window > "u") && !Sm()) {
    if (Tm(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(km());
  }
}
function xm({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Pm({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ O(xm, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Em();
  }, children: [
    /* @__PURE__ */ h(ji, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Mm = 3e3, Rm = 8;
async function Im(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Am(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Nm(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Mm;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Am(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, w = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < Rm && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Im(e, i);
  })), a;
}
function ta(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function _m(e, t) {
  let n = null;
  for (const r of ta(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Pt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Lm = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, $m = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Cm = {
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
}, us = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Om(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => us(o ?? a ?? "", Lm)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => us(o ?? a ?? "", $m)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Cm[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Dm(e) {
  return Pt(e.translatedBlockText) || Pt(e.translated.text) || Pt(e.source.text);
}
const Fm = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Bm(e) {
  const t = [];
  for (const n of e) {
    if (!Fm(n)) continue;
    const r = Om(Dm(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const zm = 24, Hm = 60;
function ds(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - zm), o = Math.min(e.length, n + t.length + Hm), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Um(e, t, n = 200) {
  const r = Pt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = Pt(a.translatedBlockText) || Pt(a.translated.text), c = i ? ds(i, r) : null, l = c ?? ds(Pt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Vn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function kn(e, t) {
  const n = Pt(t).toLowerCase();
  if (!n || !e) return Vn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Vn(e.slice(a, s))}<mark class="reader-find-mark">${Vn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Vn(e.slice(a));
}
function jm(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Wm = /^data-[a-z0-9-]+$/;
function fs(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function qm(e, t, n = "") {
  if (!t.length) return kn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += kn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Wm.test(c)).map(([c, l]) => ` ${c}="${fs(l)}"`).join("");
    o += `<mark class="${fs(s.className)}"${i}>${kn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + kn(e.slice(a), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function Km(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Vm(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Xm(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const Ym = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Lc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Jm(e) {
  const t = Lc(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: Ym[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function Gm(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Zm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function Qm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Lc(e).sort((a, s) => De(a.ts).localeCompare(De(s.ts)));
  for (const a of o) {
    const s = new Date(De(a.ts)).getTime(), i = De(a.reader_item_id) || De(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, De(a.new_text));
  }
  return n;
}
const ep = {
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
function tp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = ep[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const np = /* @__PURE__ */ new Set(["text", "formula"]);
function na(e) {
  return np.has(e);
}
function $c(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || na(qe(n));
}
function rp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !na(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const op = 300, ap = 72;
function sp(e, t) {
  if (e.width >= op && e.height >= ap)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const ip = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function cp(e, t, n) {
  return e.flatMap((r) => {
    if (!ip.has(qe(r.region))) return [];
    const o = nt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function hs(e, t, n) {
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
async function lp(e) {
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
const up = "reader-text-hover-copy", dp = "reader-text-hover-edit", fp = "reader-text-hover-zoom", hp = "reader-text-hover-id";
function mp(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Cc = "reader-text-hover-tools";
function Xn({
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
const pp = 26, gp = 220;
function yp(e, t = gp) {
  return e.height < pp * 2 || e.width < t;
}
function bp({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? _n : e === "failed" ? ft : Ho, { ...Ie, "aria-hidden": !0 });
}
function wp({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = _("idle"), [u, d] = _("idle"), [f] = _(() => mp()), m = A([]), w = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((x) => window.clearTimeout(x)), m.current = [];
    };
  }, [w]), !e) return null;
  const b = zu(e.highlight.region, t), p = qe(e.highlight.region), k = (S, x) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const I = await lp(S);
    x(I ? "copied" : "failed"), m.current.push(window.setTimeout(() => x("idle"), 1200));
  }, g = p === "formula" ? "复制 LaTeX" : "复制", y = a || e.rect, v = s || (yp(y) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: y,
      children: /* @__PURE__ */ O(
        "div",
        {
          className: Cc,
          "data-placement": v,
          style: v === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              Xn,
              {
                className: hp,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && na(p) ? /* @__PURE__ */ h(
              Xn,
              {
                className: dp,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Wi, { ...Ie, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              Xn,
              {
                className: up,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : g,
                onClick: k(b, l),
                children: /* @__PURE__ */ h(bp, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              Xn,
              {
                className: fp,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Ku, { ...Ie, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function vp(e, t) {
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
function kp(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = nt(
      vp(e, a),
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
const Sp = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Tp = 256, gn = /* @__PURE__ */ new Map();
function Ep(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Oc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = tc(t, { bareLatex: !0 }), o = Ep(n), a = Ed(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = gn.get(t);
  if (!s && (s = nc(o, r), gn.set(t, s), gn.size > Tp)) {
    const i = gn.keys().next().value;
    i !== void 0 && gn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function zr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function yt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function xp(e, t) {
  const n = e.typography, r = yt(t) || 1, o = yt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = zr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = yt(n == null ? void 0 : n.fit_min_font_size_pt), u = yt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, w = yt(n == null ? void 0 : n.leading_em), b = [
    yt(n == null ? void 0 : n.padding_top_pt) || 0,
    yt(n == null ? void 0 : n.padding_right_pt) || 0,
    yt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    yt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Sp,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (zr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : zr(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function Pp(e, t, n, r) {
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
const Mp = 512, yn = /* @__PURE__ */ new Map();
let bo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  bo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  bo += 1;
}));
function Rp(e, t, n, r) {
  return [
    bo,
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
function ra({ item: e, pageScale: t }) {
  const n = A(null), r = W(
    () => Oc(e.translatedText),
    [e.translatedText]
  ), [o, a] = _(r.fallbackHtml), s = W(
    () => xp(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, w, b] = s.padding, p = Math.max(1, e.rect.width - b - m), k = Math.max(1, e.rect.height - f - w), g = Rp(o, p, k, s);
    let y = yn.get(g);
    if (y === void 0 && (y = Pp(
      (v) => (d.style.fontSize = `${v}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), yn.set(g, y), yn.size > Mp)) {
      const v = yn.keys().next().value;
      v !== void 0 && yn.delete(v);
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
function Ip({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => kp(e, t, n, r),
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
        ra,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Ap = cn(Ip);
function Np({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ O("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        ra,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: qe(a.highlight.region),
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
const _p = cn(Np), Dc = 24, Et = Dc * 2 + 4, bt = 24, Lp = 4, $p = 6, $t = (e) => e.left + e.width, Rt = (e) => e.top + e.height;
function Sn(e, t) {
  const n = Math.min($t(e), $t(t)) - Math.max(e.left, t.left), r = Math.min(Rt(e), Rt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const ms = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= $t(t) && r >= t.top && r <= Rt(t);
}, Cp = (e) => e.height > 40 && e.height > e.width * 2.5;
function Op(e, t, n) {
  if (!t.length || e.height < bt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Rt)), o = $t(e) - 4 - n;
  for (const a of [r, Rt(e) - 2]) {
    const s = Math.max(e.top, a - bt), i = { left: o, top: s, width: n, height: bt };
    if (!t.some((c) => Sn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Dp(e, t) {
  const n = [], r = (a) => {
    const s = Dc + Lp, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: $t(e), top: i, width: s, height: Et } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Et } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - bt - 3, width: Et, height: bt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Rt(e), width: Et, height: bt + 3 } }), r(!0);
  const o = Op(e, t, Et);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: $t(e) - 4 - Et, top: e.top + o, width: Et, height: bt } }), n;
}
function Fp(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((g) => g.width > 0 && g.height > 0 && !Cp(g)), i = s.filter((g) => ms(g, t)), c = s.filter((g) => !ms(g, t)), l = n.filter((g) => g !== t && Sn(g, t) < t.width * t.height * 0.5), u = Dp(t, i).filter(({ box: g, overhang: y }) => {
    const v = y ? $p : 0;
    return g.left >= -v && $t(g) <= r + v && g.top >= 0 && Rt(g) <= o;
  }), d = ({ placement: g, tailTop: y }) => y === void 0 ? { placement: g } : { placement: g, tailTop: y }, f = ({ box: g }) => !c.some((y) => Sn(g, y) > 0), m = u.filter((g) => g.placement !== "tail"), w = m.find((g) => f(g) && !l.some((y) => Sn(g.box, y) > 0));
  if (w) return d(w);
  const b = m.find(f) || u.find((g) => g.placement === "tail" && f(g));
  if (b) return d(b);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const g of u) {
    const y = c.reduce((v, S) => v + Sn(g.box, S), 0);
    y < k && (p = g, k = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function Bp(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - bt - 3 : Rt(r);
  return t >= r.left - 4 && t <= r.left + Et + 4 && n >= a && n <= a + bt + 3;
}
const Hr = (e) => e.left + e.width, Ur = (e) => e.top + e.height;
function zp(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Hr(e) || d < e.top || d > Ur(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Hr(l)), i = Math.max(i, Ur(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Hr(e) + r, s + n) - c.left, c.height = Math.min(Ur(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Hp(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Up(e, t, n, r) {
  const [o, a] = _(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Hp(s) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? zp(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Fp({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Fc(e) {
  return e.isComposing || e.keyCode === 229;
}
function jp({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = _(null), [i, c] = _(!1), [l, u] = _([]), [d, f] = _(""), [m, w] = _(""), [b, p] = _(!1), [k, g] = _(null), [y, v] = _([]), S = r.drafts, x = r.generation, T = L(async (P, E) => {
    if (e)
      try {
        u(Jm(await e.fetchRevisions(P, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), g(null), v([]), w(""), !e || !t || !n) return;
    let P = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (P) return;
      const R = E == null ? void 0 : E.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: H } = Xm(R);
      s({ readerItemId: n, itemId: C, source: F, current: H }), f(S.get(n) ?? H);
    }).catch((E) => {
      P || g({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      P || c(!1);
    }), T(t, n), () => {
      P = !0;
    };
  }, [e, t, n, T]);
  const I = L((P) => {
    f(P), n && S.set(n, P);
  }, [n, S]), M = L(async (P, E) => {
    if (!e || !a || b) return !1;
    const R = P ?? d;
    if (!R.trim()) return !1;
    p(!0), g(null), v([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (E ?? m).trim() || "在阅读页手动修改",
        ...x.current != null ? { expected_generation: x.current } : {}
      }), F = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(F) && (x.current = F), S.delete(a.readerItemId), s({ ...a, current: R }), f(R), w(""), (C == null ? void 0 : C.changed) === !1 ? g({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), g({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (C) {
      const F = C;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (x.current = null), g({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), v(tp(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, b, d, m, t, o, T, S, x]), N = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: m,
    setReason: w,
    saving: b,
    status: k,
    issues: y,
    save: M,
    discardDraft: N
  };
}
const Bc = "reader-inline-edit";
function Wp({ text: e }) {
  const [t, n] = _("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Oc(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ O("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function qp({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var N;
  const s = e.itemId, i = jp({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = _(!1), [u, d] = _(!1), f = A(null), m = sp(e.rect, t), w = W(() => rp(o), [o]), b = w.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, g = n.blockedReason, y = !p || i.draft === p.current, { close: v, select: S } = n, x = L((P) => {
    const E = w[b + P];
    E && (S(E), a == null || a(E));
  }, [w, b, S, a]), T = L(() => {
    i.discardDraft(), v();
  }, [i, v]), I = L(async (P, E) => {
    await i.save(P, E) && v();
  }, [i, v]);
  D(() => {
    const P = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), x(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", P), () => window.removeEventListener("keydown", P);
  }, [x]), Ce(() => {
    const P = f.current;
    if (!P) return;
    P.style.height = "auto";
    const E = m.mode === "inline" ? m.minHeight : 0;
    P.style.height = `${Math.max(E, P.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const M = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ O(Re, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ O(
      "div",
      {
        className: `${Bc} is-${m.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((N = n.target) == null ? void 0 : N.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (P) => P.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            G,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((P) => !P),
              children: p.source
            }
          ) : null,
          g ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: g }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            qo,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!g,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (P) => i.setDraft(P.target.value),
              onKeyDown: (P) => {
                P.key === "Enter" && (P.metaKey || P.ctrlKey) ? (P.preventDefault(), y || I()) : P.key === "Escape" && (P.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Wp, { text: i.draft }) : null,
          /* @__PURE__ */ O("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => x(-1), children: /* @__PURE__ */ h(Vu, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= w.length - 1, onClick: () => x(1), children: /* @__PURE__ */ h(Xu, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ko,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!g || !p,
                onChange: (P) => i.setReason(P.target.value),
                onKeyDown: (P) => {
                  Fc(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), y || I()) : P.key === "Escape" && (P.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ O(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((P) => !P),
                children: [
                  /* @__PURE__ */ h(Yu, { ...Ie, "aria-hidden": !0 }),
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
                disabled: k || !!g || y || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((P) => /* @__PURE__ */ h("li", { children: P }, P)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((P, E) => {
            const R = P.text === p.current, C = [Gm(P.ts), P.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ O("li", { "data-block-edit-history": P.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ O("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ O("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  P.reason ? ` · ${P.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ h(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!g,
                    onClick: () => {
                      I(P.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: P.text })
            ] }, `${P.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ps = 6e3;
function zc(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Hc(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > ps && (s *= ps / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Wn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = A(null), [i, c] = _({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = Hc(n, m, r, w), p = s.current, k = p == null ? void 0 : p.getContext("2d");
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
  }, [e, l]), /* @__PURE__ */ O(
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
const Kp = 1600, Pr = { left: 0, top: 0, width: 1, height: 1 };
function Uc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Vp(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Xp(e, t, n = Pr, r = Kp) {
  const o = await e.getPage(t), a = Hc(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Uc(s);
}
async function Yp(e, t = Pr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Uc(s);
}
function Jp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function jc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const bn = /* @__PURE__ */ new Map(), Gp = 512;
function gs(e) {
  let t = bn.get(e);
  if (!t && (t = xd(e, !1).then(jc), bn.set(e, t), bn.size > Gp)) {
    const n = bn.keys().next().value;
    n !== void 0 && bn.delete(n);
  }
  return t;
}
function Zp(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ys = "rgb(40, 110, 215)", Qp = 70, eg = 1400, tg = 520, ng = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function rg(e) {
  if (ng() || typeof e.animate != "function") return;
  const t = Zp(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ys }, { color: ys, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function og(e, t, n) {
  return !t || !n ? gs(e) : n(t).then((r) => jc(r) ?? gs(e));
}
function ag({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((g) => g.blocks)];
    for (const g of k) for (const y of g.lines) for (const v of y.items) "tex" in v && p.set(v.tex, v.svg);
    return [...p];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, g]) => [k, await og(k, g, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, w = A(null);
  D(() => {
    const p = w.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const v of k) v.removeAttribute("data-risen");
    const g = /* @__PURE__ */ new Set(), y = new IntersectionObserver((v) => {
      for (const S of v) {
        if (!S.isIntersecting) continue;
        const x = S.target;
        x.setAttribute("data-risen", "run"), y.unobserve(x);
        const T = x.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          g.delete(I), x.setAttribute("data-risen", "done");
        }, Math.min(T * Qp, eg) + tg + 100);
        g.add(I);
      }
    }, { threshold: 0.2 });
    for (const v of k) y.observe(v);
    return () => {
      y.disconnect();
      for (const v of g) clearTimeout(v);
    };
  }, [a, e]);
  const b = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || rg(p.currentTarget);
  };
  return /* @__PURE__ */ O(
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
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: hn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: hn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: hn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, g) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: hn(k.fill) }, `${p.id}:rule:${g}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const g = hn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: g,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: g },
              children: p.lines.map((y, v) => /* @__PURE__ */ O("g", { className: "reader-layout-line", style: { "--l": v }, children: [
                c ? sg(y, c).map(([S, x], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: y.baseline - p.fontSize * 0.9,
                    width: x - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                y.items.map((S, x) => {
                  const T = `${v}:${x}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const M = hf(S, y.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: M.y,
                        width: M.width,
                        height: M.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": y.baseline,
                        onClick: b,
                        dangerouslySetInnerHTML: { __html: I.inner }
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
                l ? ig(y, l).map(({ mark: S, x0: x, x1: T }, I) => /* @__PURE__ */ O(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x, y: y.baseline - p.fontSize * 0.9, width: T - x, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: x, x2: T, y1: y.baseline + p.fontSize * 0.18, y2: y.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, v))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function sg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = oa(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Wc(e, s, s + n.length));
  return a;
}
function oa(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Wc(e, t, n) {
  const { starts: r } = oa(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function ig(e, t) {
  if (!e.items.length) return [];
  const { text: n } = oa(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Wc(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function aa({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = _(null), m = e.pages.has(t);
  D(() => {
    if (!m) return;
    let v = !0;
    return e.loadPage(t).then((S) => {
      v && f({ source: e, page: t, data: S });
    }), () => {
      v = !1;
    };
  }, [e, t, m]);
  const w = W(() => new Map(e.fonts.flatMap((v) => v.key ? [[v.key, v.family]] : [])), [e]), b = W(() => (v) => e.loadMath(v), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const g = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ O(Re, { children: [
    i && g ? /* @__PURE__ */ h(Wn, { pdf: i, page: g, region: Pr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      ag,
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
const qc = Ft(null), Kc = Ft(null);
function cg({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(qc.Provider, { value: e, children: /* @__PURE__ */ h(Kc.Provider, { value: t, children: n }) });
}
function rt() {
  return vt(qc);
}
function Mr() {
  return vt(Kc);
}
const Vc = 1.414;
function lg({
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
  liveTranslationMissing: g = !1
}) {
  var ge, ce;
  const y = rt(), v = y == null ? void 0 : y.revisedBlocks, S = y == null ? void 0 : y.blockEdit, x = S == null ? void 0 : S.pendingEdits, T = y == null ? void 0 : y.editBlock, I = (y == null ? void 0 : y.findTerm) || "", M = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", N = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, P = !!(N != null && N.source.pages.has(e)), E = y == null ? void 0 : y.textMarks, R = W(
    () => E ? ({ str: j }) => qm(j, E(j), I) : I ? ({ str: j }) => kn(j, I) : void 0,
    [I, E]
  ), C = A(c ?? Vc), [F, H] = _(C.current);
  D(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, H(c));
  }, [c]);
  const Z = A(u);
  Z.current = u;
  const V = A(null), Y = A((j) => {
    var te;
    V.current = j, (te = Z.current) == null || te.call(Z, j);
  }).current, oe = A(null), he = A(`${t}@${n}`);
  Ce(() => {
    const j = `${t}@${n}`;
    he.current !== j && (he.current = j, o && dg(V.current, oe.current));
  }, [o, n, t]), D(() => {
    o || jr(oe.current);
  }, [o]), D(() => () => jr(oe.current), []);
  const Q = Math.max(120, Math.floor(t * F)), ke = Math.max(Q, Math.ceil(s || 0)), be = nt(d, t, Q), me = W(
    () => cp(f, t, Q),
    [Q, f, t]
  ), [re, Pe] = _(null), pe = typeof w == "function", ne = pe ? m ?? null : re, fe = (j) => {
    pe ? j !== (m ?? null) && (w == null || w(j)) : Pe((te) => te === j ? te : j);
  }, U = W(
    () => me.find((j) => j.itemId === ne) || null,
    [ne, me]
  ), z = r === "translated" && ((ge = S == null ? void 0 : S.target) == null ? void 0 : ge.itemId) || "", $ = W(
    () => z && me.find((j) => j.itemId === z) || null,
    [z, me]
  ), K = Up(V, o ? U : null, me, t), J = (j) => {
    var we, Le, xe, He;
    if (j.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      fe(null);
      return;
    }
    if (j.buttons !== 0) {
      fe(null);
      return;
    }
    if ((Le = (we = j.target) == null ? void 0 : we.closest) != null && Le.call(we, `.${Cc}`) || (He = (xe = j.target) == null ? void 0 : xe.closest) != null && He.call(xe, `.${Bc}`)) return;
    const te = j.currentTarget.getBoundingClientRect(), le = j.clientX - te.left, Te = j.clientY - te.top;
    if (Bp(K, le, Te)) return;
    const ie = hs(me, le, Te);
    fe((ie == null ? void 0 : ie.itemId) || null);
  }, se = (j) => {
    if (j.pointerType === "mouse") return;
    const te = j.currentTarget.getBoundingClientRect(), le = hs(
      me,
      j.clientX - te.left,
      j.clientY - te.top
    );
    fe((le == null ? void 0 : le.itemId) || null);
  }, ae = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs(C.current - j) < 1e-3 || (C.current = j, H(j), l == null || l(e, j));
  };
  return /* @__PURE__ */ O(
    "div",
    {
      ref: Y,
      [$e]: e,
      [_e]: r,
      [Er]: Q,
      className: Go,
      onPointerMoveCapture: J,
      onPointerDown: se,
      onDoubleClick: (j) => {
        const te = y == null ? void 0 : y.zoomBlock;
        !te || y != null && y.pointerTaken || !U || qe(U.highlight.region) === "figure" && (j.preventDefault(), te(U.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && fe(null);
      },
      style: {
        width: t,
        height: ke,
        minHeight: ke
      },
      children: [
        o ? /* @__PURE__ */ h(
          Iu,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !P,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: gc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: yr,
                style: { width: t, height: Q }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const te = j.getViewport({ scale: 1 });
                if (te.width > 0) {
                  const le = te.height / te.width;
                  ae(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              jr(oe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: yr,
            style: { width: t, height: Q },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: oe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        be ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: be,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && k ? /* @__PURE__ */ h(
          Ap,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: Q
          }
        ) : null,
        o && k && g ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (x != null && x.size) ? /* @__PURE__ */ h(_p, { targets: me, edits: x, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ h(
          qp,
          {
            target: $,
            page: { width: t, height: Q },
            edit: S,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (v != null && v.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: me.filter((j) => v.has(j.itemId)).map((j) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && N && P ? /* @__PURE__ */ h(
          aa,
          {
            source: N.source,
            page: e,
            width: t,
            height: Q,
            fontFamily: N.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (ce = y == null ? void 0 : y.pageLayers) == null ? void 0 : ce.map((j) => /* @__PURE__ */ h(kr, { children: j.render({ page: e, width: t, height: Q, pane: M, active: o }) }, j.id)),
        /* @__PURE__ */ h(
          wp,
          {
            target: o && !(y != null && y.pointerTaken) && (U == null ? void 0 : U.itemId) !== ($ == null ? void 0 : $.itemId) ? U : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: U && (v == null ? void 0 : v.get(U.itemId)) || 0,
            onEdit: T,
            onZoom: y == null ? void 0 : y.zoomBlock,
            frameRect: K == null ? void 0 : K.rect,
            placement: K == null ? void 0 : K.placement,
            tailTop: K == null ? void 0 : K.tailTop
          }
        )
      ]
    }
  );
}
const ug = cn(lg);
function dg(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function jr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Wr = 5, fg = "120% 0px", hg = 120, mg = "25% 0px";
let bs = 1;
const ws = /* @__PURE__ */ new WeakMap();
function pg(e) {
  if (!e) return 0;
  const t = ws.get(e);
  if (t) return t;
  const n = bs;
  return bs += 1, ws.set(e, n), n;
}
function gg() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const yg = Mu(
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
    activeRegion: g = null,
    regions: y = [],
    readerMetadata: v = null,
    hoveredRegionId: S = null,
    onHoverRegion: x,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: N
  }, P) {
    ic();
    const { file: E, loading: R, error: C } = Vd(n, r), F = `${n}\0${pg(E)}`, H = A(F);
    H.current = F;
    const [Z, V] = _(null), Y = W(() => {
      const B = Hd(E);
      if (!B) return null;
      if ("ranged" in B) {
        const X = sc(B.ranged, {
          onFailure: () => V({ identity: F, retry: X.retry })
        });
        return { range: X };
      }
      return B;
    }, [E, n]), oe = (Z == null ? void 0 : Z.identity) === F ? Z : null, [he, Q] = _(0), ke = he > 0;
    D(() => {
      if (!(!oe || !b))
        return b(t, { opened: ke, retry: () => {
          V(null), oe.retry();
        } }), () => b(t, null);
    }, [oe, b, ke, t]);
    const [be, me] = _(""), [re, Pe] = _(null), [pe, ne] = _(480), fe = A(null), U = A(0), z = W(() => gg(), []), $ = W(() => ({
      cMapUrl: rn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: rn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: ac,
      disableAutoFetch: !0
    }), []);
    zo(P, () => re, [re]), D(() => {
      const B = (de) => {
        U.current = de, ne(de);
      }, X = (de) => {
        const Ae = Vf(de, U.current);
        if (Ae !== "ignore") {
          if (fe.current && clearTimeout(fe.current), Ae === "immediate") {
            B(de);
            return;
          }
          fe.current = setTimeout(() => B(de), kc);
        }
      }, ee = !!(c && c >= 80);
      X(ee ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ee = !ee && i && typeof ResizeObserver < "u" ? new ResizeObserver((de) => {
        var Ae, Fe;
        X(((Fe = (Ae = de[0]) == null ? void 0 : Ae.contentRect) == null ? void 0 : Fe.width) ?? i.clientWidth);
      }) : null;
      return Ee && i && Ee.observe(i), () => {
        Ee == null || Ee.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [c, i, a]);
    const K = W(
      () => Wf(pe, o),
      [pe, o]
    ), [J, se] = _(() => /* @__PURE__ */ new Map()), [ae, ge] = _(() => /* @__PURE__ */ new Set()), [ce, j] = _(() => /* @__PURE__ */ new Set()), te = A(/* @__PURE__ */ new Map()), le = A(null), Te = A(null), [ie, we] = _(() => /* @__PURE__ */ new Set()), Le = A(/* @__PURE__ */ new Map()), xe = L((B, X) => {
      se((ee) => {
        if (ee.get(B) === X) return ee;
        const ue = new Map(ee);
        return ue.set(B, X), ue;
      });
    }, []), He = L((B, X) => {
      const ee = te.current, ue = ee.get(B), Ee = [le.current, Te.current];
      if (ue)
        for (const de of Ee)
          try {
            de == null || de.unobserve(ue);
          } catch {
          }
      if (X) {
        ee.set(B, X);
        for (const de of Ee)
          try {
            de == null || de.observe(X);
          } catch {
          }
      } else
        ee.delete(B);
    }, []), Me = A(/* @__PURE__ */ new Map()), Je = L((B) => {
      const X = Me.current;
      let ee = X.get(B);
      return ee || (ee = (ue) => He(B, ue), X.set(B, ee)), ee;
    }, [He]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = Le.current, X = new IntersectionObserver(
        (ee) => {
          const ue = [], Ee = [];
          for (const de of ee) {
            const Ae = de.target, Fe = br(Ae);
            Number.isFinite(Fe) && (de.isIntersecting ? ue : Ee).push(Fe);
          }
          if ((ue.length || Ee.length) && ge((de) => {
            let Ae = null;
            for (const Fe of ue)
              de.has(Fe) || (Ae = Ae || new Set(de), Ae.add(Fe));
            for (const Fe of Ee)
              de.has(Fe) && (Ae = Ae || new Set(de), Ae.delete(Fe));
            return Ae || de;
          }), ue.length) {
            for (const de of ue) {
              const Ae = B.get(de);
              Ae && (clearTimeout(Ae), B.delete(de));
            }
            j((de) => {
              let Ae = null;
              for (const Fe of ue)
                de.has(Fe) || (Ae = Ae || new Set(de), Ae.add(Fe));
              return Ae || de;
            });
          }
          for (const de of Ee)
            B.has(de) || B.set(de, setTimeout(() => {
              B.delete(de), j((Ae) => {
                if (!Ae.has(de)) return Ae;
                const Fe = new Set(Ae);
                return Fe.delete(de), Fe;
              });
            }, hg));
        },
        { root: i, rootMargin: fg, threshold: 0 }
      );
      le.current = X;
      for (const ee of te.current.values())
        try {
          X.observe(ee);
        } catch {
        }
      return () => {
        X.disconnect(), le.current === X && (le.current = null);
        for (const ee of B.values()) clearTimeout(ee);
        B.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (X) => {
          we((ee) => {
            let ue = null;
            for (const Ee of X) {
              const de = br(Ee.target);
              !Number.isFinite(de) || Ee.isIntersecting === ee.has(de) || (ue = ue || new Set(ee), Ee.isIntersecting ? ue.add(de) : ue.delete(de));
            }
            return ue || ee;
          });
        },
        { root: i, rootMargin: mg, threshold: 0 }
      );
      Te.current = B;
      for (const X of te.current.values())
        try {
          B.observe(X);
        } catch {
        }
      return () => {
        B.disconnect(), Te.current === B && (Te.current = null);
      };
    }, [i]);
    const it = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      Q(0), me(""), ge(/* @__PURE__ */ new Set()), j(/* @__PURE__ */ new Set()), se(/* @__PURE__ */ new Map()), te.current.clear();
      const B = Le.current;
      for (const X of B.values()) clearTimeout(X);
      B.clear(), k == null || k(0, t);
    }, [F, k, t]);
    const ot = L(
      (B) => {
        if (H.current !== F) return;
        const X = B.numPages;
        Q(X), me(""), k == null || k(X, t), f == null || f({ numPages: X, pane: t }), w && typeof B.getPage == "function" && w(B, t), m && typeof B.getOutline == "function" && Nm(B).then((ee) => {
          H.current === F && m(ee, t);
        }, () => {
        });
      },
      [F, f, m, w, k, t]
    ), mt = L(
      (B) => {
        if (H.current !== F) return;
        const X = (B == null ? void 0 : B.message) || "PDF 解析失败";
        me(X), Q(0), k == null || k(0, t), p == null || p(B, t);
      },
      [F, p, k, t]
    ), Be = W(
      () => he > 0 ? Array.from({ length: he }, (B, X) => X + 1) : [],
      [he]
    );
    D(() => {
      typeof IntersectionObserver < "u" || j(new Set(Be));
    }, [Be]);
    const Ke = W(
      () => et(g, v, t),
      [g, v, t]
    ), Ve = W(() => {
      const B = /* @__PURE__ */ new Map();
      for (const X of y) {
        const ee = et(X, v, t);
        if (!ee) continue;
        const ue = B.get(ee.box.page) || [];
        ue.push(ee), B.set(ee.box.page, ue);
      }
      return B;
    }, [t, v, y]), Ge = W(() => {
      const B = /* @__PURE__ */ new Set();
      if (!S) return B;
      for (const [X, ee] of Ve)
        ee.some((ue) => ue.itemId === S) && B.add(X);
      return B;
    }, [S, Ve]), ye = W(() => {
      if (he === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (ae.size === 0) {
        const ue = Math.min(he, Wr * 2 + 1);
        return new Set(Array.from({ length: ue }, (Ee, de) => de + 1));
      }
      const X = /* @__PURE__ */ new Set(), ee = l === "off" ? Wr : Wr * 2;
      for (const ue of ae)
        for (let Ee = -ee; Ee <= ee; Ee++) {
          const de = ue + Ee;
          de >= 1 && de <= he && X.add(de);
        }
      return X;
    }, [he, Be, i, a, ae, l]), jt = !n || !!C || !!be, q = n && (C || be) || s;
    return /* @__PURE__ */ O(
      "section",
      {
        ref: Pe,
        className: `reader-panel ${zt}${a ? "" : " is-hidden"}`,
        [_e]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          N ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: N }) : null,
          M ? /* @__PURE__ */ O("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: M })
          ] }) : null,
          jt && !R ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: q }) : null,
          R ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Y && !C ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${K}px` },
              children: /* @__PURE__ */ h(
                Au,
                {
                  file: Y,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: ot,
                  onLoadError: mt,
                  className: "reader-react-pdf-document",
                  children: Be.map((B) => {
                    if (ye.has(B))
                      return /* @__PURE__ */ h(
                        ug,
                        {
                          pane: t,
                          pageNumber: B,
                          width: K,
                          devicePixelRatio: z,
                          active: ce.has(B),
                          textLayer: !it || ie.has(B),
                          syncedMinHeight: (u == null ? void 0 : u.get(B)) || 0,
                          onMetrics: d,
                          cachedAspect: J.get(B),
                          onAspectChange: xe,
                          sentinelRef: Je(B),
                          regionHighlight: (Ke == null ? void 0 : Ke.box.page) === B ? Ke : null,
                          regionTargets: Ve.get(B),
                          hoveredRegionId: S && Ge.has(B) ? S : null,
                          onHoverRegion: x,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(B - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(B - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: nm(T, B - 1)
                        },
                        `${t}-${B}`
                      );
                    const ee = J.get(B) ?? Vc, ue = Math.max(120, Math.floor(K * ee)), Ee = Math.max(ue, Math.ceil((u == null ? void 0 : u.get(B)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Je(B),
                        [$e]: B,
                        [_e]: t,
                        [Er]: ue,
                        className: `${Go} is-placeholder`,
                        style: {
                          width: K,
                          height: Ee,
                          minHeight: Ee
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: yr,
                            style: { width: K, height: ue },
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
), vs = cn(yg), bg = 2e3, wg = 6, vg = 500, ks = "reader-react-resizing";
function kg(e, t) {
  const n = A(null), r = A(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const v = Sg(e), S = Zt(e, v);
      if (!S) return;
      s = { pane: v, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, w = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((v) => {
      let S = !1;
      for (const x of v) {
        const T = Math.round(x.contentRect.height);
        p.has(x.target) && p.get(x.target) !== T && (S = !0), p.set(x.target, T);
      }
      S && Lt(e, c, "auto", i);
    }), g = () => {
      var v;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(ks);
      for (const S of Ss) e.removeEventListener(S, g);
      ((v = r.current) == null ? void 0 : v.stop) === g && (r.current = null);
    }, y = () => {
      Lt(e, c, "auto", i);
      const v = e.scrollHeight;
      w = v === m ? w + 1 : 0, m = v;
      const S = performance.now() - b;
      w >= wg && (v !== f || S > vg) || S > bg ? g() : u = requestAnimationFrame(y);
    };
    for (const v of Ss) e.addEventListener(v, g, { passive: !0 });
    for (const v of Array.from(e.children)) k == null || k.observe(v);
    e.classList.add(ks), r.current = { ...s, stop: g }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, w = 0, u = requestAnimationFrame(y);
    }, kc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Sg(e) {
  for (const t of Array.from(e.querySelectorAll(`[${$e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(_e) || null;
  }
  return null;
}
const Ss = ["wheel", "touchstart", "keydown", "pointerdown"], Tg = 3;
function Xc(e, t) {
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
      if (Math.hypot(l, u) < Tg) return;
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
function Eg(e) {
  D(() => {
    if (e)
      return Xc(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${zt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function xg(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Pg(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(zt)) && ((n = e.hasAttribute) != null && n.call(e, _e)));
}
function Mg(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Pg(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${zt}[${_e}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = xg(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Rg(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Ig(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Ts = 12;
function sa(e) {
  return Array.from(e.querySelectorAll(`.${zt}[${_e}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Ag(e) {
  const t = e.getBoundingClientRect();
  return sa(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(_e) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Ng(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function _g(e, t) {
  return e ? sa(e).find((n) => n.getAttribute(_e) === t) ?? null : null;
}
function Lg({ shellEl: e }) {
  const [t, n] = _([]), r = A(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Ag(e);
      n((i) => Ng(i, s) ? i : s);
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
        for (const d of sa(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h($g, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function $g({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ts * 2), r = Rg(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const m = _g(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (m = f.currentTarget).setPointerCapture) == null || w.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Ig(e, n, r.size, f.clientX - m.startX));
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
      style: { left: e.left + Ts, width: n },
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
function Yc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Cg(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Og({ compare: e, onDone: t }) {
  return /* @__PURE__ */ O("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Yc(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(_n, { ...Ie, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Ju, { ...Ie, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ O("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ O(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(_n, { ...Ie, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ O(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(ft, { ...Ie, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Es({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Cg(t), a = [e === "compare" ? "对比" : "正在读", r, Yc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ O("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Dg({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = _({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${_e}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${_e}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ O("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Es, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Es, { role: "reading", ...n }) }) : null
  ] });
}
const Fg = () => () => {
}, xs = () => null;
function Bg({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function zg(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Hg(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Ug(e) {
  const t = rt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? jn, b = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, v = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, x = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, N = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, P = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), R = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), H = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), V = (t == null ? void 0 : t.regionHover) ?? null, [Y, oe] = _(null), he = Bt(
    V ? V.subscribe : Fg,
    V ? () => V.get().itemId : xs,
    V ? () => V.get().itemId : xs
  ), Q = V ? he : Y, ke = L((U) => {
    V ? V.set(U, "pdf") : oe(U);
  }, [V]), be = Bg({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), re = Number.isFinite(p) && p > 0 ? zg(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !be.compareMode && b === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  kg(m, re), Mg(m, be.compareMode), Eg(m);
  const [Pe, pe] = _({}), ne = L((U, z) => {
    pe(($) => ({ ...$, [U]: z }));
  }, []), fe = [be.showSource && Pe.source, be.showTranslated && Pe.translated].filter((U) => !!U);
  return /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ O(
      "div",
      {
        ref: f,
        className: pc,
        "data-reader-region-count": H.length,
        "data-reader-structured-region-count": H.filter(Sr).length,
        "data-reader-metadata-ready": Z ? "true" : "false",
        children: [
          /* @__PURE__ */ O(
            "main",
            {
              className: `${Jo} reader-mode-${be.mode}`,
              "data-reader-mode": be.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                g ? /* @__PURE__ */ h(
                  vs,
                  {
                    pane: "source",
                    url: x,
                    preloadedFile: M,
                    userZoom: w,
                    visible: be.showSource,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: P,
                    emptyLabel: v ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : R,
                    onDocument: S ? void 0 : C,
                    onMissingPart: ne,
                    activeRegion: F,
                    regions: (S == null ? void 0 : S.regions) ?? H,
                    readerMetadata: Z,
                    hoveredRegionId: Q,
                    onHoverRegion: ke,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Hg(a) : "",
                    paneAction: d && be.showTranslated ? /* @__PURE__ */ O(Re, { children: [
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
                  vs,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: N,
                    userZoom: w,
                    visible: be.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: P,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : R,
                    onDocument: T ? void 0 : C,
                    onMissingPart: ne,
                    activeRegion: F,
                    regions: H,
                    readerMetadata: Z,
                    hoveredRegionId: Q,
                    onHoverRegion: ke,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Lg, { shellEl: m }),
          S ? /* @__PURE__ */ h(Dg, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    fe.length ? /* @__PURE__ */ O("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: fe.every((U) => U.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => fe.forEach((U) => U.retry()), children: "重试" })
    ] }) : null
  ] });
}
const jg = 72, Yn = 1500, Wg = 2e3, qg = 1200;
function Kg(e, t) {
  return e - t < jg;
}
function Vg(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Xg(e, t) {
  const [n, r] = _(!0), o = A(null), a = A(!1), s = A(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var v;
    const u = (v = e.current) == null ? void 0 : v.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (Kg(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(Yn)));
    }, w = () => {
      a.current && (a.current = !1, c(Yn));
    }, b = (S) => {
      s.current = S.target instanceof Element && Vg(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const x = S.relatedTarget;
      if (x instanceof Node && ((I = e.current) != null && I.contains(x))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(Yn);
    }, k = () => {
      a.current || (r(!0), c(Yn));
    }, g = () => {
      s.current = !1;
    }, y = e.current;
    return c(Wg), y == null || y.addEventListener("focusin", b), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", g), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", b), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", g), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(qg)));
  }, [t, c]), n;
}
const Yg = [
  { id: "source", label: "原文", Icon: qi },
  { id: "compare", label: "对照", Icon: Ki },
  { id: "translated", label: "译文", Icon: Vi }
];
function Jg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Gg(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Zg(e) {
  const t = rt(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? Jg(a.state) : "", l = A(null), u = Xg(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ O("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ O("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Yg.map(({ id: d, label: f, Icon: m }) => {
          const w = n === d, b = Gg({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ O(kr, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${w ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": w,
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
        a ? /* @__PURE__ */ O("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ O(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${c}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ h(Gu, { ...ve, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ O(
            G,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ h(Zu, { ...ve, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ O(
          G,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ h(Qu, { ...ve, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Jc = [];
function Qg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Jc;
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
function Ps(e, t) {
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
function ey(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function ty(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function ny(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function ry(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function oy(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function ay(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function sy(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Rr = Ft(null), Gc = Ft(null);
function iy({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Rr.Provider, { value: r, children: n });
}
function Ze() {
  const e = vt(Rr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const cy = () => () => {
}, Ms = () => Jc;
function ly(e) {
  return Bt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function ia() {
  var t;
  const e = (t = vt(Rr)) == null ? void 0 : t.store;
  return Bt((e == null ? void 0 : e.subscribe) ?? cy, (e == null ? void 0 : e.getSnapshot) ?? Ms, (e == null ? void 0 : e.getSnapshot) ?? Ms);
}
function ht(e) {
  var a;
  const t = (a = vt(Rr)) == null ? void 0 : a.store, n = vt(Gc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class uy extends Ru {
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
const dy = cn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Re, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(uy, { id: n, children: /* @__PURE__ */ h(fy, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function fy({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Gc.Provider, { value: r, children: n });
}
function hy({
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
      G,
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
const Qt = "draft";
function Jn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function wo(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function my({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [a, s] = _(null), [i, c] = _(null), [l, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [m, w] = _(0), b = L(() => w((N) => N + 1), []), p = A(t);
  p.current = t;
  const k = A(r);
  k.current = r, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let N = !0;
    return e.list(t).then(
      (P) => {
        N && (o(Jn(P)), f({ status: "ready", message: "" }));
      },
      (P) => {
        if (!N) return;
        const E = P instanceof Error ? P.message : String(P);
        u(E), f({ status: "failed", message: E });
      }
    ), () => {
      N = !1;
    };
  }, [e, t, n, m]);
  const g = (N) => {
    throw u(N instanceof Error ? N.message : String(N)), N;
  }, y = L(async (N, P, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const R = await e.create({ documentId: t, anchor: N, body: P, ...E ? { source: E } : {} }).catch(g);
    return p.current === t && o((C) => Jn([...C.filter((F) => F.id !== R.id), R])), R;
  }, [e, t]), v = L(async (N, P) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, N, { body: P }).catch(g);
    return p.current === t && o((R) => Jn(R.map((C) => C.id === E.id ? E : C))), E;
  }, [e, t]), S = L(async (N, P) => {
    if (e) {
      if (N === Qt) {
        if (!i) return;
        const E = await y(i, P);
        c(null), s({ id: E.id, editing: !1 });
        return;
      }
      await v(N, P), s({ id: N, editing: !1 });
    }
  }, [e, i, y, v]), x = L(async (N) => {
    if (N === Qt) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, N).catch(g), o((P) => P.filter((E) => E.id !== N)), s((P) => (P == null ? void 0 : P.id) === N ? null : P));
  }, [e, t]), T = L(async (N, P) => {
    const E = k.current.find((C) => C.id === N);
    if (!e || !E) return;
    const R = (C) => o((F) => Jn(F.map((H) => H.id === N ? { ...H, anchor: C } : H)));
    u(""), R(P);
    try {
      await e.update(t, N, { anchor: P });
    } catch (C) {
      if (p.current !== t) return;
      R(E.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), I = L((N) => {
    c(N), s({ id: Qt, editing: !0 });
  }, []), M = L(() => {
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
      updateBody: v,
      move: T,
      remove: x,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: x,
      startDraft: I,
      close: M
    }),
    [e, r, a, i, l, d, b, y, S, v, T, x, I, M]
  );
}
const py = "retainpdf:reader:favorites:v1:", gy = 500, ca = 2e3;
function la() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Zc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${py}${t}` : "";
}
function yy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ca), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Pn(e, t = la()) {
  const n = Zc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = yy(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const vo = /* @__PURE__ */ new Set();
function by(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return vo.add(n), () => {
    vo.delete(n);
  };
}
function Qc(e, t, n) {
  const r = Zc(e), o = t.slice(0, gy);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...vo]) a(e);
  return o;
}
function wy(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, ca);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function vy(e, t, { storage: n = la(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Sy } = {}) {
  const a = Pn(e, n), s = `${t.text || ""}`.trim().slice(0, ca), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || wy(a, s, i) ? a : Qc(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function ky(e, t, n = la()) {
  return Qc(e, Pn(e, n).filter((r) => r.id !== t), n);
}
function Sy() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Ty(e) {
  const [t, n] = _(() => Pn(e));
  D(() => (n(Pn(e)), by(e, () => n(Pn(e)))), [e]);
  const r = L(
    (a) => n(vy(e, a)),
    [e]
  ), o = L((a) => n(ky(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Gn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Ey(e, t) {
  const [n, r] = _([]), [o, a] = _(""), [s, i] = _({ status: "loading", message: "" }), [c, l] = _(0), u = L(() => l((w) => w + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let w = !1;
    return e.list(t).then(
      (b) => {
        w || (r(b), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (b) => {
        if (w) return;
        const p = (b == null ? void 0 : b.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: Gn(b) }), p || a(`高亮没读出来：${Gn(b)}`);
      }
    ), () => {
      w = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const w = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(w);
  }, [o]);
  const f = L(async (w) => {
    if (!e || !t) return null;
    d.current += 1;
    const b = { ...w, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, b]);
    try {
      const p = await e.create(t, w);
      return r((k) => k.map((g) => g.id === b.id ? p : g)), p;
    } catch (p) {
      return r((k) => k.filter((g) => g.id !== b.id)), a(Gn(p)), null;
    }
  }, [e, t]), m = L(async (w) => {
    if (!e || !t || w.startsWith("pending-")) return !1;
    let b;
    r((p) => (b = p.find((k) => k.id === w), p.filter((k) => k.id !== w)));
    try {
      return await e.remove(t, w), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (b && r((k) => [...k, b]), a(Gn(p)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const Mn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function el(e, t) {
  const n = Mn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Mn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function tl(e) {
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
function xy({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && el(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Mn(i.text),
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
      quote: Mn(i.anchor.selectedText),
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
      quote: Mn(i.text),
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
function UE(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Py(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function My(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function jE(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Py(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(My(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const WE = "page", Ry = "retainpdf:reader:annotation-draft:v1:", Rs = /* @__PURE__ */ new Map();
function Iy(e) {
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
function Ay(e) {
  const t = Rs.get(e);
  if (t) return t;
  const n = `${Ry}${e}:`, r = e ? Iy(n) : /* @__PURE__ */ new Map(), o = {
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
  return Rs.set(e, o), o;
}
const qr = (e, t) => e.trim() === t.trim();
function Ny({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = _({}), [u, d] = _({}), f = Ay(e), m = A({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const w = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), k = A(/* @__PURE__ */ new Set()), g = L((x) => {
    const { key: T } = x, I = () => b.current.has(T) ? b.current.get(T) : (m.current.annotations.find((E) => E.key === T) ?? x).note, M = async () => {
      const E = f.get(T);
      if (!E || k.current.has(T)) return;
      const R = I(), C = (R == null ? void 0 : R.body) ?? "";
      let F = E.text.trim(), H = !1;
      if (!(qr(F, E.base) && !p.current.has(T)) && !qr(F, C)) {
        if (C.trim() && !qr(C, E.base) && C.trim() !== p.current.get(T) && (F = F ? `${C.trim()}

${F}` : C.trim(), H = !0), R)
          F ? b.current.set(T, await s(R.id, F)) : x.highlight && (await i(R), b.current.set(T, null));
        else if (F && x.highlight) {
          const { status: Y } = m.current.notesLoad;
          if (m.current.documentId === e && Y !== "ready") throw new Error(Y === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(T, await a(tl(x.highlight), F));
        }
        p.current.set(T, F);
      }
      const V = f.get(T);
      V && V.text !== E.text ? f.set(T, { text: H ? `${F}

${V.text}` : V.text, base: F }) : f.set(T, null), H && d((Y) => ({ ...Y, [T]: (Y[T] ?? 0) + 1 }));
    }, N = (w.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: R, ...C } = E;
        return C;
      }),
      (E) => {
        throw l((R) => ({ ...R, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    w.current.set(T, N);
    const P = () => {
      w.current.get(T) === N && (w.current.delete(T), b.current.delete(T));
    };
    return N.then(P, P), N;
  }, [e, f, a, s, i]), y = L(async (x) => {
    k.current.add(x.key);
    const T = w.current.get(x.key);
    if (!T) return x.note;
    let I = x.note;
    return await T.catch(() => {
    }).then(() => {
      b.current.has(x.key) && (I = b.current.get(x.key));
    }), I;
  }, []), v = L((x, T) => {
    if (!T) {
      k.current.delete(x);
      return;
    }
    f.set(x, null), l(({ [x]: I, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const x of f.keys()) {
        const T = m.current.annotations.find((I) => I.key === x);
        T && g(T).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: g, close: y, closed: v }), [f, c, u, g, y, v]);
}
const _y = 6e3;
function Ly(e) {
  const [t, n] = _(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), _y);
    return () => clearTimeout(i);
  }, [t]);
  const a = L((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = L(() => {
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
const ua = "annotations", nl = Ft(null);
function Ir() {
  const e = vt(nl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function $y() {
  var e;
  try {
    const t = Ye();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Cy({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = Ze(), o = W($y, []), a = Ey(o.highlights, t), s = my({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Ty(n), u = W(
    () => xy({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = A(0), f = A({}), [m, w] = _(null), [b, p] = _(null), { removed: k, offerUndo: g, undo: y } = Ly(n), [v, S] = _(""), [x, T] = _(null), [I, M] = _(!1), N = W(() => ({ host: x, setHost: T, taken: I, setTaken: M }), [x, I]);
  D(() => {
    w(null), p(null), S("");
  }, [n]), D(() => {
    if (!v) return;
    const ne = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(ne);
  }, [v]);
  const P = L((ne, fe) => {
    d.current += 1, w({ key: ne, from: fe, serial: d.current });
  }, []), E = L((ne) => {
    const fe = `highlight:${ne.id}`;
    p(fe), P(fe, "page"), r(ua);
  }, [r, P]), R = !!(o.notes && t), { create: C, updateBody: F, remove: H } = s, Z = L(async (ne) => {
    await H(ne.id);
    const fe = a.highlights.some((U) => el(ne, U)) ? "批注" : "笔记";
    g(fe, async () => {
      await C(ne.anchor, ne.body, ne.source);
    });
  }, [a.highlights, H, C, g]), V = Ny({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: C,
    updateBody: F,
    removeNote: Z
  }), { add: Y, remove: oe } = a, { drafts: he, close: Q, closed: ke } = V, be = L(async (ne) => {
    var K;
    const { key: fe, highlight: U, favorite: z } = ne;
    if (z) {
      l(z.id), g("收藏", async () => c(z));
      return;
    }
    let $ = !1;
    try {
      const J = await Q(ne);
      if (!U) {
        J && await Z(J), $ = !0;
        return;
      }
      const se = ((K = he.get(fe)) == null ? void 0 : K.text.trim()) || (J == null ? void 0 : J.body) || "";
      J && await H(J.id);
      const ae = (J == null ? void 0 : J.anchor) ?? tl(U);
      $ = await oe(U.id);
      let ge = !$;
      if (!$ && !J) return;
      g($ ? "高亮" : "批注", async () => {
        const { id: ce, createdAt: j, ...te } = U;
        if (!ge && !await Y(te)) throw new Error("高亮没存成");
        ge = !0, se && await C(ae, se, J == null ? void 0 : J.source);
      });
    } catch (J) {
      throw S(`没删成：${J instanceof Error ? J.message : String(J)}`), J;
    } finally {
      ke(fe, $);
    }
  }, [l, c, Z, oe, H, Y, C, g, he, Q, ke]), me = L(async (ne) => {
    const fe = u.find(({ note: U }) => (U == null ? void 0 : U.id) === ne);
    fe != null && fe.note ? fe.highlight ? await Z(fe.note) : await be(fe) : await H(ne);
  }, [u, H, Z, be]), re = W(() => ({ ...s, remove: me }), [s, me]), Pe = !!(o.highlights && t), pe = W(
    () => ({ canHighlight: Pe, canWrite: R, highlights: a, notes: re, annotations: u, focus: m, point: P, editing: b, setEditing: p, annotate: E, saver: V, remove: be, removed: k, undo: y, offerUndo: g, top: N, problem: v, bridge: f }),
    [Pe, R, a, re, u, m, P, b, E, V, be, k, y, g, N, v]
  );
  return /* @__PURE__ */ h(nl.Provider, { value: pe, children: e });
}
const Oy = cn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Cy, { children: /* @__PURE__ */ h(dy, { extensions: t }) });
});
let Zn = null;
function Dy() {
  return Zn || (Zn = import("marked").catch((e) => {
    throw Zn = null, e;
  })), Zn;
}
function Fy(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function By(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Fy(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function zy(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await Dy(), { text: s, slots: i } = tc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await nc(c, i) : c;
        o && By(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Hy = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Uy(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Hy, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function jy({ body: e, onCite: t }) {
  const n = A(null);
  return zy(n, W(() => Uy(e), [e])), /* @__PURE__ */ h(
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
function rl({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? Qt, [i, c] = _((e == null ? void 0 : e.body) ?? ""), [l, u] = _(!1);
  D(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ O(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${wo(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Uo, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ft, { ...Ie, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ O("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            qo,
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
          /* @__PURE__ */ O("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(G, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(G, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ O(Re, { children: [
          /* @__PURE__ */ h(jy, { body: e.body, onCite: a }),
          /* @__PURE__ */ O("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ O(G, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(jo, { ...Ie, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Tr, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Wi, { ...Ie, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Wy({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var m;
    return Math.round((((m = f.point) == null ? void 0 : m.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: Qt }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: m, id: w }) => {
    var p, k;
    const b = ((p = e.open) == null ? void 0 : p.id) === w;
    return /* @__PURE__ */ O("div", { className: "reader-note-pin-slot", style: { top: u(m) }, "data-open": b ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        G,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": b,
          "aria-label": f ? `笔记：${wo(f.body)}` : "正在记的这一笔",
          title: f ? wo(f.body, 80) : "正在记的这一笔",
          onPointerDown: (g) => g.stopPropagation(),
          onClick: () => b ? e.close() : e.setOpen({ id: w, editing: !f }),
          children: /* @__PURE__ */ h(Uo, { ...zn, "aria-hidden": !0 })
        }
      ),
      b ? /* @__PURE__ */ h(rl, { note: f, anchor: m, editing: ((k = e.open) == null ? void 0 : k.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, w);
  }) });
}
function ol([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function qy(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function al(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => ol(o, t));
}
function Ky(e, t, n = 0.06) {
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
function Vy(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Xy = 4200, Yy = 314, Jy = 1.1;
function Gy(e) {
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
function Zy({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Ky(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Yy, Math.round(a.width * r.width * Jy));
  return /* @__PURE__ */ O("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Wn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    al(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Vy(i, a) }, c))
  ] });
}
function Qy({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = A(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function eb({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (g) => {
    var v, S;
    const y = g.itemId ? n.find((x) => x.itemId === g.itemId) : null;
    return ((v = et(y, r, "source")) == null ? void 0 : v.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((x) => x.page === g.page)) ?? null;
  };
  const m = A(() => null);
  m.current = (g, y) => {
    const v = g.itemId ? n.find((T) => T.itemId === g.itemId) : null, S = et(v, r, "translated"), x = S && S.box.page === y ? nt(S, 1, 1) : null;
    return x ? [x] : null;
  };
  const w = L(async (g) => {
    const y = f.current(g);
    if (y || !g.page || !a) return y;
    const v = g.page;
    return d.current.has(v) || d.current.set(v, a.getPage(v).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(v);
  }, [a]);
  D(() => {
    if (!c) return;
    const g = setTimeout(() => l(null), Xy);
    return () => clearTimeout(g);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const b = L((g) => {
    const y = qy(g, s);
    if (!y) return;
    const { pane: v, page: S } = y;
    o(S, v, "出处");
    const x = Date.now();
    if (v === "translated") {
      const T = m.current(g, S);
      T ? l({ pane: v, page: S, boxes: T, serial: x }) : w(g).then((I) => l({ pane: v, page: S, boxes: I && g.blockBox ? [ol(g.blockBox, I)] : [], serial: x }));
      return;
    }
    w(g).then((T) => l({ pane: v, page: S, boxes: al(g, T), serial: x }));
  }, [o, w, s]), p = L(async (g) => {
    let y = i.current.get(g);
    !y && u && t && ([y] = await u(t, [g]).catch(() => []), y && i.current.set(g, y)), y && b(y);
  }, [u, t, b]);
  return { citations: W(() => u && t ? {
    resolve: async (g) => {
      const y = await u(t, g);
      for (const v of y) i.current.set(v.ref, v);
      return y.map(Gy);
    },
    open: (g) => {
      const y = i.current.get(g.ref);
      y && b(y);
    },
    preview: a ? (g) => {
      const y = i.current.get(g.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Zy, { pdf: a, citation: y, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, b, a, w]), flash: c, openRef: u && t ? p : null };
}
async function da(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return Xp(a, t, r);
  const s = o ?? document.querySelector(`[${_e}="${n}"] [${$e}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Yp(s, r);
}
const tb = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Is = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function nb(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(tb, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => rb(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function rb(e) {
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
    t += Is.test(o) || Is.test(a) ? r : ` ${r}`;
  }
  return t;
}
const ob = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function As(e) {
  return ob.test(e);
}
function ab(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function sb(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (As(c.text) || ab(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) As(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function ib(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Ns(s) : null;
    i && cb(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Ns(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Ns(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function cb(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const ko = ".textLayer, .reader-layout-page, .reader-html-page", Qn = ".reader-layout-page", _s = "svg.reader-layout-math";
function So(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function lb(e) {
  var t, n;
  return ((t = So(e.startContainer)) == null ? void 0 : t.closest(ko)) ?? ((n = So(e.endContainer)) == null ? void 0 : n.closest(ko)) ?? null;
}
const ub = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, db = /^[\p{Script=Latin}\p{N}(\[$]/u;
function fb(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${_s}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(_s))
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
    const w = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && w !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const b = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > b * 0.2 && ub.test(n) && db.test(u) && (n += " ");
    }
    n += u, r = m, o = w, a = f;
  }
  return n;
}
function hb(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = So(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Qn)) ?? (n != null && n.querySelector(Qn) ? n : null);
  if (r) {
    const o = r.matches(Qn) ? [r] : [...r.querySelectorAll(Qn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => fb(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function sl(e) {
  return nb(hb(e));
}
const mb = 4e3;
function pb(e, t, n) {
  if (e.length) {
    const o = _m(e, n), a = o ? ta(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ls(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${$e}]`)) ?? null;
  return r ? { text: sl(e).slice(0, mb), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ar(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = et(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = nt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function gb({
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
  const c = Number(e.getAttribute($e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(_e) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((w) => w.itemId === r) ?? null : null) ?? (d ? Ar(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: pb(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const yb = 50, To = 1, bb = 200;
function wb(e, t) {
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
function $s(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Cs(e, t, n) {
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
const vb = 8;
function Os(e, t) {
  const n = $s(e), r = $s(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Cs(n.chars, r, !1), s = Cs(n.chars, r, !0), i = Math.min(vb, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function Ds(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function kb(e, t, n, r, o, a = 0) {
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
function Sb(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - To), a = Math.min(r, n[1] + To);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Tb(e, t, n) {
  if (e.selection) {
    const s = Os(e.sourceText, e.selection);
    if (s) return Ds(t, s, "source");
    const i = t.every((c) => c.translated) ? Os(e.translatedText, e.selection) : null;
    return i ? Ds(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = kb(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Eb = 1200;
function xb(e, t, n = Eb) {
  return Promise.race([Pb(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Pb(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < bb) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Sr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + To || i > yb || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, b) => `${e.itemId}#${b + 1}`), l = wb(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = et(a, o, e.pane), f = d ? nt(d, 1, 1) : null, m = Tb(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? Sb(e, u, m) : e;
  } catch {
    return e;
  }
}
function Mb(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${$e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute($e)) || 0, i = (o.closest(`[${_e}]`) ?? o).getAttribute(_e) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function il({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = _(null), a = A(null), s = A(null);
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
      return Mb(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ O(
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
        const f = Vp(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ O("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Fs = 5e4, Rb = 2e4;
function Kr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function qE(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Ib(e, t = null) {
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
function Ab(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function cl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function KE(e, t) {
  var r;
  const n = cl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function VE(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Nb(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? _b(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function _b(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Lb(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Nb(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Ab(o.selection, n),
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
function $b(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Kr(e.question.text, Fs), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Kr(e.answer.text, Fs),
      thought: e.answer.thought ? Kr(e.answer.thought, Rb) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Cb(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ob(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Db(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Fb(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Bb = 50, ll = 2, Vr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function zb() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Bs(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Hb({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = _(!1), [i, c] = _(Vr), [l, u] = _(!1), [d, f] = _(""), [m, w] = _("idle"), [b, p] = _(null), [k, g] = _(0), [y, v] = _([]), S = L((U) => {
    p(U), v([]);
  }, []), x = L((U) => v((z) => [...z, U].slice(-ll)), []), [T, I] = _(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), N = A(/* @__PURE__ */ new Map()), P = (U) => {
    if (!U) return null;
    const z = N.current.get(U);
    return z || (E.current.records.some(($) => $.message_id === U) ? U : null);
  }, E = A(i);
  E.current = i;
  const R = A(t);
  R.current = t;
  const C = A(0), F = L(async (U, z, $, K = []) => {
    if (!r) return;
    const J = await r.messages(U.conversation_id, { limit: Bb, ...$ ? { beforeSeq: $ } : {} }), se = [...J.messages, ...K];
    C.current += 1;
    const ae = {
      conversation: U,
      main: z ?? U,
      records: se,
      compactions: J.compactions || [],
      hasMore: J.has_more,
      key: `${U.conversation_id}:${C.current}`,
      initial: Lb(se, J.compactions || [], R.current.documentId)
    };
    E.current = ae, c(ae);
  }, [r]), H = L(async () => {
    s(!0);
    const U = E.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) === "main" && U.status !== "archived")) {
      u(!0), f("");
      try {
        const z = await r.main(R.current.documentId || void 0);
        await F(z, z);
      } catch (z) {
        f(z instanceof Error ? z.message : String(z));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), Z = L((U) => {
    S(U), H();
  }, [H]), V = A(t.documentId);
  D(() => {
    V.current !== t.documentId && (V.current = t.documentId, E.current = Vr, c(Vr), S(null), I(/* @__PURE__ */ new Map()), N.current.clear(), a && H());
  }, [t.documentId, a, H]);
  const Y = L(async () => {
    const U = E.current, z = U.records[0];
    if (!(!U.conversation || !z || !U.hasMore)) {
      u(!0);
      try {
        await F(U.conversation, U.main, z.seq, U.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), oe = L(async (U) => {
    const z = () => E.current.records.some(($) => $.message_id === U);
    for (let $ = 0; $ < 20 && !z() && E.current.hasMore; $ += 1) await Y();
    for (const [$, K] of N.current) if (K === U) return $;
    return z() ? U : null;
  }, [Y]), he = L(async (U) => {
    const $ = E.current.conversation;
    if (!r || !$) return;
    for (const ce of U.memoryIds) M.current.add(ce);
    let K = U.memoryIds;
    if (!K.length && o && U.startedAt) {
      const ce = Ob(
        await o.list({ source_conversation_id: $.conversation_id, created_after: Cb(U.startedAt) }).catch(() => []),
        M.current
      );
      for (const te of ce) M.current.add(te.id);
      K = ce.map((te) => te.id);
      const j = U.answerId;
      ce.length && j && I((te) => new Map(te).set(j, ce));
    }
    const J = $b({ ...U, memoryIds: K }, R.current.documentId, zb(), P(U.editedFrom));
    let se;
    try {
      se = await r.append($.conversation_id, J);
    } catch (ce) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(Bs(ce))) throw ce;
      await r.reopen($.conversation_id), se = await r.append($.conversation_id, J);
    }
    const [ae, ge] = se.messages;
    U.questionId && ae && N.current.set(U.questionId, ae.message_id), U.answerId && ge && N.current.set(U.answerId, ge.message_id), c((ce) => {
      var j;
      return ((j = ce.conversation) == null ? void 0 : j.conversation_id) === $.conversation_id ? { ...ce, conversation: se.conversation, records: [...ce.records, ...se.messages] } : ce;
    }), n == null || n(se.messages), se.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => g((ce) => ce + 1), () => {
    });
  }, [r, o, n]), Q = L(async (U) => {
    const z = E.current.conversation, $ = P(U);
    if (!r || !z || !$) return null;
    try {
      await r.supersede(z.conversation_id, $);
    } catch (se) {
      if (!/ask_message_superseded/.test(Bs(se))) throw se;
    }
    const K = E.current.records.find((se) => se.message_id === $), J = E.current.records.findIndex((se) => se.message_id === $);
    return c((se) => ({ ...se, records: se.records.map((ae, ge) => ge >= J && J >= 0 && !ae.superseded_at ? { ...ae, superseded_at: "now" } : ae) })), (K == null ? void 0 : K.selection) ?? null;
  }, [r]), ke = L((U) => {
    he(U).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [he]), be = L(async (U) => {
    var K;
    const z = E.current, $ = z.main;
    if (!(!r || !$ || ((K = z.conversation) == null ? void 0 : K.kind) !== "main")) {
      f("");
      try {
        const J = Db(z.records, U), se = await r.fork({
          parent_id: $.conversation_id,
          ...J ? { forked_from_message_id: J } : {},
          title: Fb(U.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await F(se, $);
      } catch (J) {
        f(`开不了副对话：${J instanceof Error ? J.message : String(J)}`);
      }
    }
  }, [r, F]), me = L(async (U) => {
    const z = E.current.main;
    if (r)
      try {
        await F(await r.get(U), z);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, F]), re = L(async () => {
    const U = E.current.main;
    U && await F(U, U).catch(() => {
    });
  }, [F]), Pe = L(async () => {
    const U = E.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) !== "side")) {
      w("busy");
      try {
        await r.close(U.conversation_id), w("idle"), await re();
      } catch {
        w("failed");
      }
    }
  }, [r, re]), pe = L(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), ne = L(async (U) => {
    f(""), S(null);
    try {
      await F(U, E.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [F, S]), fe = L(async () => {
    const U = E.current.main;
    if (!r || !U) return;
    await r.archive(U.conversation_id);
    const z = await r.main(R.current.documentId || void 0);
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
    addExtra: x,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: H,
    ask: Z,
    close: L(() => s(!1), []),
    loadEarlier: Y,
    locate: oe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: P,
    onTurn: ke,
    rewrite: Q,
    fork: be,
    openSide: me,
    backToMain: re,
    closeSide: Pe,
    archiveMain: fe,
    listArchived: pe,
    viewArchived: ne,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function zs(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Ib({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Ub({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = _([]), s = A(0), i = A(r);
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
      (b) => f(b.map((p) => zs(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => zs(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((w) => !f.some((b) => b.messageId === w.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function jb(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Wb(e, t, n) {
  var o;
  const r = cl(e);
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
function qb({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Hn, { ...Ie, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Kb({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h(Hn, { ...Ie, "aria-hidden": !0 }),
    /* @__PURE__ */ O("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ O("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Vb = ln(() => import("./ReaderAskPanel-BEGbnwFz.js"));
function Xb({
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
  activePanel: g = null,
  panelHost: y = null
}) {
  const v = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((q, B, X) => {
    const ee = q ? a.find((de) => de.itemId === q) : null, ue = ee ? et(ee, s, B) : null, Ee = ue && ue.box.page === X ? nt(ue, 1, 1) : null;
    return Ee ? { x: Ee.left, y: Ee.top } : null;
  }, [a, s]), x = Ub({ port: e, documentId: n, resetKey: l, pointOf: S }), T = Hb({ port: e, book: v, onAppended: x.addRecords }), I = eb({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: w.source, visibleMode: k }), [M, N] = _(null), [P, E] = _(null), R = L(
    (q, B, X, ee) => gb({
      pageElement: (q == null ? void 0 : q.closest(`[${$e}]`)) ?? null,
      clientX: B,
      clientY: X,
      itemId: c(),
      selection: ee,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), C = L(() => {
    var B;
    const q = Ls(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !q.text || !q.element || !q.rect ? null : R(q.element, q.rect.left + q.rect.width / 2, q.rect.top + q.rect.height / 2, q.text);
  }, [R]), [F, H] = _(null), [Z, V] = _(null), Y = A({ visible: T.visible, pending: T.pending, legacy: P });
  Y.current = { visible: T.visible, pending: T.pending, legacy: P };
  const oe = A(0), he = L((q) => {
    const B = ++oe.current;
    xb(q, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((X) => {
      B === oe.current && Q(X);
    });
  }, [e, r, a, s, T.ask]), Q = (q) => {
    const { visible: B, pending: X, legacy: ee } = Y.current;
    if (B && !ee && X && !Yb(X, q)) {
      H(q);
      return;
    }
    H(null), E(null), T.ask(q);
  };
  D(() => {
    (!T.pending || !T.visible) && H(null);
  }, [T.pending, T.visible]);
  const ke = W(() => F ? {
    label: Jb(F),
    replace: () => {
      H(null), T.setPending(F);
    },
    ...T.extras.length < ll ? {
      add: () => {
        H(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const q = (B) => {
      var ue;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const X = B.target;
      if ((ue = X == null ? void 0 : X.closest) != null && ue.call(X, "input, textarea, select, [contenteditable='true']")) return;
      const ee = C();
      ee && (B.preventDefault(), B.stopImmediatePropagation(), he(ee));
    };
    return window.addEventListener("keydown", q, !0), () => window.removeEventListener("keydown", q, !0);
  }, [e, C, he]);
  const be = A(w);
  be.current = w;
  const me = A(b);
  me.current = b;
  const re = L(async ({ page: q, pane: B, region: X, canvas: ee }) => {
    const ue = await da({ ...be.current, loadTranslated: () => {
      var Ee;
      return ((Ee = me.current) == null ? void 0 : Ee.call(me)) ?? Promise.resolve(null);
    } }, { page: q, pane: B, region: X, canvas: ee });
    return new File([ue], Jp(q, X), { type: "image/png" });
  }, []), [Pe, pe] = _(null), ne = A(T.pending);
  ne.current = T.pending;
  const fe = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(ed, { ...Ie, "aria-hidden": !0 }),
    run: () => {
      const q = ne.current, B = (q == null ? void 0 : q.pane) || (k === "translated" ? "translated" : "source");
      return re({ page: (q == null ? void 0 : q.page) || p() || 1, pane: B, region: Pr });
    }
  }], [re, p, k]), [U, z] = _(!1), [$, K] = _(""), J = L(async (q) => {
    z(!1), K("");
    try {
      const B = await re(q), X = R(q.point.target, q.point.x, q.point.y, "");
      pe((ee) => ({ id: ((ee == null ? void 0 : ee.id) || 0) + 1, files: [B] })), X ? he({ ...X, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (B) {
      K(B instanceof Error ? B.message : String(B));
    }
  }, [re, R, he]), se = L(() => z(!1), []), ae = L(() => {
    K(""), z((q) => !q);
  }, []), ge = L(async (q) => {
    if (q.threadId && (e != null && e.threads) && n) {
      try {
        const B = await e.threads.get(n, q.threadId);
        E({ anchor: B.anchor || q.anchor, messages: B.messages || [], mark: q });
      } catch {
        E({ anchor: q.anchor, messages: [], mark: q });
      }
      return;
    }
    await ce(q.messageId);
  }, [e, n]), ce = async (q) => {
    E(null), await T.openMain();
    const B = q ? await T.locate(q) : null;
    B && V((X) => ({ id: B, serial: ((X == null ? void 0 : X.serial) || 0) + 1 }));
  }, j = A(ce);
  j.current = ce;
  const te = L((q) => {
    var B;
    return void j.current((B = q.source) == null ? void 0 : B.messageId);
  }, []), le = W(() => t.enabled ? qb({
    anchorOf: (q) => Wb(q, S, k === "translated" ? "translated" : "source"),
    sourceOf: (q) => {
      var ee;
      const B = (ee = T.view.conversation) == null ? void 0 : ee.conversation_id, X = q ? T.storedIdOf(q) : null;
      return B && X ? { conversationId: B, messageId: X } : null;
    },
    save: (q, B, X) => {
      t.create(q, B, X).then(
        (ee) => N((ue) => ({ note: ee, error: "", serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 })),
        (ee) => N((ue) => ({ note: null, error: ee instanceof Error ? ee.message : String(ee), serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, T.view.conversation, T.storedIdOf]), Te = L((q) => {
    u(q.anchor.page, q.anchor.pane, "笔记"), t.setOpen({ id: q.id, editing: !1 }), N(null);
  }, [u, t.setOpen]), ie = L((q) => {
    var ee;
    if (!e) return [];
    const B = Ls(((ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) ?? null), X = R(q.target, q.clientX, q.clientY, B.element ? B.text : "");
    return X ? [{
      key: "ask",
      label: X.selection ? "问这段" : "在这里提问",
      hint: X.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: X.selection ? "提问" : void 0,
      onSelect: () => he(X)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        K(""), z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !X.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(jb(X, o))
    }] : []] : [];
  }, [e, R, he, t.enabled, t.startDraft, o]), we = P ? {
    anchor: P.anchor,
    messages: P.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && P.mark.threadId ? () => {
      e.threads.remove(n, P.mark.threadId).catch(() => {
      }), x.removeMark(P.mark.key), E(null);
    } : void 0
  } : null, Le = W(() => f ? (q, B) => {
    f(q, B ?? void 0), requestAnimationFrame(() => m(q, "translated"));
  } : null, [f, m]), xe = L((q) => $c(a, q), [a]), [He, Me] = _(0), Je = L(({ mode: q, width: B }) => {
    Me(q === "dock" ? Math.round(B) : 0);
  }, []), it = !T.persistent || !!T.view.conversation || !!T.error, [ot, mt] = _(0);
  D(() => {
    if (!T.visible) return;
    mt(p());
    let q = 0;
    const B = () => {
      window.clearTimeout(q), q = window.setTimeout(() => mt(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(q);
    };
  }, [T.visible, p]);
  const Be = e && (T.visible && it || P) ? /* @__PURE__ */ h(Bn, { fallback: null, children: /* @__PURE__ */ h(
    Vb,
    {
      port: e,
      jobId: r,
      book: v,
      ask: T,
      legacy: we,
      onShowSelection: ({ page: q, pane: B }) => u(q, B, "提问"),
      onJumpToPage: (q) => u(q, void 0, "提问"),
      pageCount: d,
      onLayout: Je,
      dockTaken: g !== null,
      dockHost: y,
      onEditBlock: Le,
      canEditBlock: xe,
      attachTools: fe,
      attachRequest: Pe,
      reading: ot > 0 ? { page: ot, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: ke,
      focusMessage: Z,
      extraAnswerActions: le ? [le] : void 0,
      citations: I.citations
    }
  ) }) : null, Ke = L(() => N(null), []), Ve = U || $ || M ? /* @__PURE__ */ O(Re, { children: [
    U ? /* @__PURE__ */ h(il, { onDone: (q) => void J(q), onCancel: se }) : null,
    $ ? /* @__PURE__ */ O("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => K(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ h(Kb, { saved: M, onShow: Te, onDone: Ke })
  ] }) : null, Ge = T.visible && it || !!P, ye = T.close, jt = L(() => {
    if (Ge) {
      E(null), ye();
      return;
    }
    T.openMain();
  }, [Ge, ye, T.openMain]);
  return { marks: x.marks, onMark: ge, menuItems: ie, panel: Be, overlay: Ve, cropping: U, toggleCrop: ae, open: T.openMain, toggle: jt, showing: Ge, reserveRight: Ge ? He : 0, enabled: !!e, backToConversation: te, citationFlash: I.flash, openCitation: I.openRef };
}
function Yb(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Jb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Gb = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Zb() {
  const e = Ze(), t = W(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Ir(), o = Xb({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: m, showing: w, reserveRight: b, backToConversation: p, citationFlash: k, openCitation: g } = o, y = n.enabled;
  D(() => (r.current = f ? { backToConversation: p, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, f, p, g]);
  const v = W(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: jo,
      pressed: w,
      onClick: m
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: td,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || k ? ({ page: S, width: x, height: T, pane: I }) => /* @__PURE__ */ O(Re, { children: [
      /* @__PURE__ */ h(Qy, { flash: k, page: S, pane: I, width: x, height: T }),
      a.length ? /* @__PURE__ */ h(hy, { marks: a, page: S, height: T, onOpen: s }) : null,
      y ? /* @__PURE__ */ h(Wy, { notes: n, page: S, height: T, onBack: p, onCite: g, pane: I, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Gb,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, m, w, b, u, d, y, n, p, e.visibleMode, k, g]);
  return ht(v), /* @__PURE__ */ O(Re, { children: [
    c,
    l
  ] });
}
const Qb = { id: "ask", title: "提问", Component: Zb };
function ew({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function fa(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const tw = ln(() => import("./AnnotationsPanel-BJz_TTTT.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), ul = { id: ua, label: "批注", short: "批注", Icon: Hn, needsJob: !1, width: 340 };
function nw() {
  const e = Ze(), t = e.activePanel === ul.id;
  if (!fa(t)) return null;
  const r = /* @__PURE__ */ h(Bn, { fallback: null, children: /* @__PURE__ */ h(tw, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Un(r, e.panelHost) : r;
}
function rw() {
  const { activePanel: e, versionId: t } = Ze(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Ir(), l = W(() => a ? {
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
  return ht(l), /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h(nw, {}),
    /* @__PURE__ */ h(ew, { removed: n, onUndo: r }),
    o && e !== ua ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const ow = {
  id: "annotations",
  title: "批注",
  Component: rw,
  panels: [ul]
};
function Eo() {
  try {
    return Ye().translationVersions ?? null;
  } catch {
    return null;
  }
}
function aw(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function sw(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function iw(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function cw({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, a] = _(null);
  D(() => {
    r([]);
    const i = Eo();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = sw(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function lw({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = _(null), [s, i] = _(""), [c, l] = _(""), u = A(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = L((w) => {
    const b = Eo(), p = n.find((g) => g.versionId === w);
    if (!b || !p || !e) return;
    const k = ++u.current;
    i(w), l(""), (async () => {
      const g = Ye(), y = await b.resolveJob(e, w);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const v = await g.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), S = g.resolveReaderTranslatedPdfUrl(v.jobPayload, v.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: y, url: S, regions: aw(Hi(v.regionsPayload)) };
    })().then((g) => {
      k === u.current && a(g);
    }).catch((g) => {
      k === u.current && l((g == null ? void 0 : g.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = L(async () => {
    var p, k;
    const w = Eo();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (g) {
      l((g == null ? void 0 : g.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", iw(b, o.jobId))), a(null);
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
function uw(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: nd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Og, { compare: e, onDone: t })
  } : null;
}
function dw(e) {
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
function fw() {
  var i;
  const e = Ze(), t = lw({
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
    const c = uw(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: dw(t) };
  }, [t]);
  return ht(s), null;
}
const hw = { id: "compare", title: "对比版本", Component: fw }, xo = "data-page-surface", Po = /* @__PURE__ */ new WeakMap();
function mw(e, t) {
  return Po.set(e, t), e.setAttribute(xo, ""), () => {
    Po.delete(e), e.removeAttribute(xo);
  };
}
function an(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${xo}]`);
  return t ? Po.get(t) ?? null : null;
}
function ha(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = an(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function dl(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : fl(e.getRangeAt(0));
}
function fl(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(ko);
    if (!c) continue;
    const l = c.closest(`.${zt}`) ?? c;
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
  return ib(r);
}
const er = (e) => Math.min(1, Math.max(0, e));
function hl(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = er((r.left - s.left) / s.width), c = er((r.top - s.top) / s.height), l = { x: i, y: c, w: er((r.right - s.left) / s.width) - i, h: er((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function dn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Er)) || 0;
  return {
    page: Number(e.getAttribute($e)) || 0,
    pane: e.getAttribute(_e) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Nr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = dl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${$e}][${_e}]`)) {
    const a = dn(o);
    a && r.push(a);
  }
  return hl(n, r);
}
const pw = ".textLayer", Hs = 8, gw = 34, yw = 56;
function ml(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Nt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = lb(n);
  if (!r) return null;
  const o = sl(e);
  if (!o) return null;
  const a = r.closest(`[${$e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute($e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(_e)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function ma(e) {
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
const pl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function bw() {
  const e = Nt();
  return e ? [{ key: "copy", label: "复制", hint: pl ? "⌘C" : "Ctrl+C", onSelect: () => {
    ma(e.text);
  } }] : [];
}
function ww(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function vw(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function kw(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Us(e, t) {
  const n = ml(e), r = n == null ? void 0 : n.closest(pw), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = ww(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = sb(vw(c), s - i);
  if (!l) return null;
  const u = kw(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Sw(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Us(t.startContainer, "start"), r = Us(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Tw({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), a = A(e);
  a.current = e;
  const [s, i] = _(null), c = A(null), l = L(() => {
    var I;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null, m = dl(f), w = m.length && f ? an(ml(f.getRangeAt(0).startContainer)) : null, b = w ? m.flatMap((M) => w.project(M) ?? []) : m, p = w ? [] : b, k = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((M, N) => {
      const P = d.children[N] ?? d.appendChild(document.createElement("div"));
      P.className = "reader-selection-band", P.style.left = `${M.left - k.left}px`, P.style.top = `${M.top - k.top}px`, P.style.width = `${M.right - M.left}px`, P.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const g = Nt(f);
    if (!g || !b.length) {
      n.current = !1, i(null);
      return;
    }
    const y = b[0], v = b[b.length - 1], S = (Math.min(...b.map((M) => M.left)) + Math.max(...b.map((M) => M.right))) / 2 - k.left, x = y.top - k.top - Hs - gw, T = x >= yw ? x : v.bottom - k.top + Hs;
    i((M) => {
      var R;
      const N = M && M.text === g.text ? M.actions : a.current({
        target: g.layer,
        clientX: (m[0].left + m[0].right) / 2,
        clientY: (m[0].top + m[0].bottom) / 2,
        page: g.page
      }).filter((C) => C.inSelectionBar), P = ((R = c.current) == null ? void 0 : R.offsetWidth) || 220, E = Math.min(Math.max(S, P / 2 + 8), k.width - P / 2 - 8);
      return M && M.text === g.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: g.text, page: g.page, pane: g.pane, actions: N };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, m = d == null ? void 0 : d.closest(`.${mc}`);
    if (!d || !f) return;
    const w = () => {
      m && delete m.dataset.selectPane;
    }, b = (y) => {
      var x, T, I;
      const v = y.target;
      if (v && ((x = c.current) != null && x.contains(v))) return;
      n.current = !1, i(null);
      const S = (I = (T = v == null ? void 0 : v.closest) == null ? void 0 : T.call(v, `[${$e}][${_e}]`)) == null ? void 0 : I.getAttribute(_e);
      r.current = !!(S || an(v)) && y.button === 0, m && S && y.button === 0 && (m.dataset.selectPane = S);
    }, p = (y) => {
      var x;
      w();
      const v = r.current;
      if (r.current = !1, y.button !== 0 || !v) return;
      const S = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null;
      Nt(S) && (Sw(S), n.current = !0, u());
    }, k = (y) => {
      const v = Nt();
      !v || !y.clipboardData || (y.clipboardData.setData("text/plain", v.text), y.preventDefault());
    }, g = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", b, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", u), document.addEventListener("copy", k), document.addEventListener("keydown", g), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      w(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", b, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", k), document.removeEventListener("keydown", g), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      Ew,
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
function Ew({ bar: e, onDone: t, ref: n }) {
  const [r, o] = _(!1);
  return D(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ O(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ O(
          G,
          {
            className: "reader-selection-action",
            title: pl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ma(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(_n, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ho, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? jo;
          return /* @__PURE__ */ O(
            G,
            {
              className: "reader-selection-action",
              title: a.disabled || (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Ie, "aria-hidden": !0 }),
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
function tr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function js(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function xw(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Pw = 4e3, Mw = 104;
function gl(e, t) {
  const n = Nt();
  if (!n) return null;
  const r = Nr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Pw), a = r.map((i) => xw(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], w = Ar(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
      return t.add({
        page: u.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (w == null ? void 0 : w.itemId) ?? null,
        rects: u.rects.slice(0, 200),
        text: o,
        color: "yellow"
      });
    });
    return (l = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || l.removeAllRanges(), i;
  }, sames: a, done: a.every(Boolean) };
}
function Rw(e, t, n = null) {
  const r = gl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: rd,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Hn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function Iw({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = A(null), s = A(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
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
function Aw({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = _(!1);
  return /* @__PURE__ */ O(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ O(G, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(Hn, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ O(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ma(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Ho, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ O(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Tr, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Nw() {
  const e = Ze(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Ir(), [l, u] = _(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: m, versionId: w } = e;
  D(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, I = (P) => {
      var Z, V, Y, oe;
      if (P.button !== 0 || ((V = (Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) == null ? void 0 : V.isCollapsed) === !1) return;
      const E = ha(P), R = (oe = (Y = E.target) == null ? void 0 : Y.closest) == null ? void 0 : oe.call(Y, `[${$e}][${_e}]`), C = R ? dn(R) : null;
      if (!C) {
        an(E.target) && u(null);
        return;
      }
      const F = tr(t.highlights, C.page, C.pane, w), H = js(F, (E.clientX - C.left) / C.width, (E.clientY - C.top) / C.height);
      u(H ? { highlight: H, left: Math.max(Mw, P.clientX), top: Math.max(8, P.clientY - 42) } : null), H && s(`highlight:${H.id}`, "page");
    }, M = () => u(null), N = (P) => {
      P.key !== "Escape" || !f.current || (P.stopPropagation(), M());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", N), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", N);
    };
  }, [m, r, t.highlights, w, s]);
  const { highlights: b, add: p, remove: k } = t, { regions: g, metadata: y } = e, v = L(() => Rw({ regions: g, metadata: y, versionId: w }, { highlights: b, add: p }, o ? i : null), [g, y, w, b, p, o, i]), S = W(() => ({
    mark: async () => {
      const T = gl({ regions: g, metadata: y, versionId: w }, { highlights: b, add: p });
      return T ? (await Promise.all(T.mark())).filter((M, N) => !!M && !T.sames[N]) : [];
    },
    at: (T, I, M, N) => js(tr(b, T, I, w), M, N),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: M }) => (I == null ? void 0 : I.id) === T && M),
    remove: ({ id: T }) => k(T),
    restore: ({ id: T, createdAt: I, ...M }) => p(M)
  }), [g, y, w, b, p, k, n]), x = W(() => r ? {
    menuItems: v,
    pageLayer: ({ page: T, pane: I, width: M, height: N, active: P }) => P && I !== "compare" ? /* @__PURE__ */ h(Iw, { highlights: tr(b, T, I, w), width: M, height: N, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, I) => tr(b, T, I, w).map(({ id: M, rects: N }) => ({
        kind: "highlight",
        id: M,
        rects: N,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${M}` ? a.serial : void 0
      }))
    }
  } : {}, [r, v, b, w, a, S]);
  return ht(x), /* @__PURE__ */ O(Re, { children: [
    l ? /* @__PURE__ */ h(
      Aw,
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
const _w = { id: "highlights", title: "高亮", Component: Nw }, Lw = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', nr = 1.5;
function $w(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Cw(e) {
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
function Ow({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, w) => (m.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const m of d) {
      const w = $w(m, a);
      if (!w) continue;
      const b = et(m, o, "source");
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
          typography: a === "source" && w.kind !== "display_formula" ? { font_family: Lw } : void 0,
          rect: {
            left: p.left - nr,
            top: p.top - nr,
            width: p.width + nr * 2,
            height: p.height + nr * 2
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
      children: /* @__PURE__ */ h(ra, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Dw = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ws = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Fw() {
  var x;
  const e = Ze(), [t, n] = _(null), [r, o] = _(0), [a, s] = _(!1), i = W(() => Cw(e.regions), [e.regions]), c = xf(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((x = l == null ? void 0 : l.source.background) == null ? void 0 : x.url) || "", [w, b] = _(null);
  D(() => {
    if (b(null), !m) return;
    const T = new AbortController();
    return cc(m, T.signal).then((I) => {
      !T.signal.aborted && I && b(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: g, setWorkspace: y, translatedPane: v } = e, S = W(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && g === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: od,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ O("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Dw.filter((M) => M.value !== "translated" || p).map((M) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === M.value,
              title: M.hint,
              onClick: () => {
                T(M.value), I();
              },
              children: M.label
            },
            M.label
          )),
          t === "translated" && d ? /* @__PURE__ */ O(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ O("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ws[d.reason] || Ws.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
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
          t === "translated" && f ? /* @__PURE__ */ O(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          v.canHtml ? /* @__PURE__ */ O(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": v.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  v.setUsePdf(!v.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ O(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((M) => !M), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: M, height: N, pane: P, active: E }) => !E || P !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        aa,
        {
          source: l.source,
          page: I,
          width: M,
          height: N,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ h(
        Ow,
        {
          page: I,
          width: M,
          height: N,
          regions: i.get(I) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, g, y, l, a, d, f, u, w, v]);
  return ht(S), null;
}
const Bw = { id: "html-page", title: "HTML 页", Component: Fw };
function yl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Mo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = yl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const _r = ["danger", "accent", "ok"], bl = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Lr(e) {
  return e != null && e.tool ? e.tool === "pen" ? _r.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function wl(e, t) {
  !t || t === Lr(e) ? e.setTool(null) : _r.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const vl = (e, t) => _r.includes(e) ? Mo(`var(--${e})`, t) : [0, 0, 0];
function zw({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", vl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function kl({ ink: e, titles: t, onPick: n }) {
  const r = Lr(e);
  return /* @__PURE__ */ h(Re, { children: bl.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        wl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(zw, { tool: o, picture: a })
    },
    o
  )) });
}
function Hw(e) {
  const t = Lr(e), [n, r] = _(null);
  return D(() => {
    var s;
    const o = (s = bl.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, vl(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Uw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function jw({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h(kl, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Xi, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Tr, { ...ve, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function qs({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(jw, { ink: e, page: t, onPick: n }) });
}
function Ww(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Uw(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const qw = "danger", Ro = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Sl(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Ks = 0.015, Io = "retainpdf.reader.ink.v1:";
function Vs(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Io + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Kw(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Io + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Io + e);
    } catch {
    }
}
function Tl(e, t, n, r, o, a) {
  const s = Ks * Ks;
  return e.filter((i) => pa(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function pa(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function El(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Vw(e) {
  const [t, n] = _(null), [r, o] = _(qw), [a, s] = _(() => Vs(e)), i = A(a), c = A([]);
  D(() => {
    const p = Vs(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, s(p), Kw(e, p);
  }, [e]), u = L((p) => {
    const k = i.current, g = p(k);
    g !== k && (c.current = [...c.current.slice(-49), k], l(g));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((g) => [...g, { ...p, id: k }]), k;
  }, [u]), f = L((p) => {
    u((k) => [...k, ...p.filter((g) => !k.some(({ id: y }) => y === g.id))]);
  }, [u]), m = L((p) => {
    p.length && u((k) => k.filter((g) => !p.includes(g.id)));
  }, [u]), w = L((p) => {
    u((k) => k.some((g) => g.page === p) ? k.filter((g) => g.page !== p) : k);
  }, [u]), b = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: w }),
    [t, r, a, d, f, m, b, w]
  );
}
const Xw = "reader-ink-layer";
function Yw(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Xs({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Yw(e.points, t, n),
      style: { stroke: Sl(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Jw({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = _(null), c = A(!1), l = o.strokes.filter((k) => pa(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const g = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (k.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, m = (k, g) => o.erase(Tl(o.strokes, e, t, k, g, r / Math.max(1, n))), w = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i([[g, y]]);
  }, b = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i((v) => v ? El(v, g, y) : [[g, y]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Ro[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ O(
    "svg",
    {
      className: Xw,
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
        l.map((k) => /* @__PURE__ */ h(Xs, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Xs, { stroke: { tool: o.tool, color: d, width: Ro[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Gw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Zw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: ja,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ O("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(ja, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Sl(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(qs, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(qs, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(Jw, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => pa(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Gw
  };
}
function Qw() {
  const e = Ze(), t = Vw(e.resetKey);
  Ww(t);
  const n = Hw(t), r = W(() => Zw(t, n), [t, n]);
  return ht(r), null;
}
const ev = { id: "ink", title: "画笔", Component: Qw }, tv = ln(() => import("./ReaderMarkdownPanel-DwzgbCVc.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), xl = { id: "markdown", label: "Markdown", short: "MD", Icon: ad, needsJob: !0 };
function nv() {
  const e = Ze(), t = e.activePanel === xl.id;
  if (!fa(t)) return null;
  const r = /* @__PURE__ */ h(Bn, { fallback: null, children: /* @__PURE__ */ h(tv, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Un(r, e.panelHost) : r;
}
const rv = {
  id: "markdown",
  title: "Markdown",
  Component: nv,
  panels: [xl]
}, ov = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), av = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Pl = (e) => `${e.subType || ""}`.toLowerCase();
function Ml(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${Ui(r)}$$` : r;
}
function sv(e, t) {
  return e.flatMap((n) => {
    const r = Pl(n);
    if (ov.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = Ml(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...av.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function XE(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Pl(t) || (t.headingLevel ? "heading" : t.regionType), text: Ml(t, "source") }));
}
function Rl(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function iv(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = Rl(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function ga(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = Rl(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function cv(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = ga(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function YE(e, t, n) {
  const r = e.length ? ta(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function lv({ marks: e, dots: t, width: n, height: r, onOpen: o }) {
  return !e.length && !t.length ? null : /* @__PURE__ */ O(Re, { children: [
    e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: n, height: r }, "aria-hidden": "true", children: e.flatMap(({ rects: a }) => a).map((a, s) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: a.x * n, top: a.y * r, width: a.w * n, height: a.h * r } }, s)) }) : null,
    t.map((a) => {
      const s = `这里做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`;
      return /* @__PURE__ */ h(
        G,
        {
          className: "reader-quiz-dot",
          "data-known": a.left ? void 0 : "true",
          style: { left: Math.max(2, a.box.x * n - 24), top: a.box.y * r },
          "aria-label": s,
          title: s,
          onPointerDown: (i) => i.stopPropagation(),
          onClick: (i) => {
            i.stopPropagation(), o(a);
          },
          children: a.left || /* @__PURE__ */ h(_n, { ...zn, "aria-hidden": !0 })
        },
        a.key
      );
    })
  ] });
}
const rr = { questions: [], attempts: [] }, Xr = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Wt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function uv(e, t, n) {
  const [r, o] = _(rr), [a, s] = _("loading"), [i, c] = _(""), l = A(rr), u = A(null), d = A(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((x) => Wt(S, x)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${Xr(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(rr), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = rr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (x) => {
      u.current = null, l.current = Wt(S, l.current), c(`没存下来：${Xr(x)}`);
    }));
  }, [e]), w = L((S) => {
    o((x) => Wt(x, S)), l.current = Wt(l.current, S), m();
  }, [m]), b = A(r);
  b.current = r;
  const p = L((S) => {
    const x = new Set(S), T = (N) => ({ questions: N.questions.filter(({ id: P }) => !x.has(P)), attempts: N.attempts.filter(({ questionId: P }) => !x.has(P)) }), I = { questions: b.current.questions.filter(({ id: N }) => x.has(N)), attempts: b.current.attempts.filter(({ questionId: N }) => x.has(N)) };
    if (!e || !I.questions.length) return;
    const M = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const N of S) await e.remove(N);
      } catch (N) {
        if (d.current !== M) return;
        o((P) => Wt(P, I)), c(`没删成：${Xr(N)}`);
        return;
      }
      d.current === M && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === M && o((N) => Wt(I, N));
      });
    })();
  }, [e, t, n]), k = L(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), g = L((S) => w({ questions: [...S] }), [w]), y = L((S) => w({ attempts: [S] }), [w]), v = W(() => Pd(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: a, records: v, problem: i, retry: k, add: g, record: y, remove: p }), [r, a, v, i, k, g, y, p]);
}
const Ys = 12, dv = (e, t, n) => Math.max(t, Math.min(e, n));
function JE({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = dv(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + Ys;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - Ys - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function fv({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const hv = /[\p{L}\p{N}]/u;
function Il(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) hv.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function mv(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of Il(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function pv(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Il(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const or = 12;
function Yr(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < or * 2) return null;
  const o = e.indexOf(t.slice(0, or), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-or), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + or] : null;
}
function gv(e, t, n = () => !0) {
  const r = pv(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = mv(e), [s, ...i] = r;
  for (let c = 0, l = Yr(o, s, c); l; c = l[0] + 1, l = Yr(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = Yr(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const Js = 30, yv = 120, Al = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function bv(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Nl(e, t) {
  var r;
  const n = Al(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${on(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(on(t.page, t.pane))) ?? null;
}
const Gs = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = an(e);
  return o ? o.project(r) : r;
};
function Zs(e, t, n = []) {
  const r = t && Nl(e, t), o = r && dn(r), a = o && Gs(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Gs(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function wv(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && dn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = hl(fl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = gv(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function vv(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = _([]), o = A(0), a = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((w) => ga(w, t.current)), [d] = u;
    if (!d) return;
    Zs(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (w) => {
      var y, v, S;
      const { shellEl: b } = t.current, p = Al(t.current), k = (y = Zs(t.current, d, w)) == null ? void 0 : y.source;
      if (!b || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const g = fv({ room: bv(p), source: k, card: ((v = c()) == null ? void 0 : v.getBoundingClientRect()) ?? null });
      g && ((S = b.scrollTo) == null || S.call(b, { top: b.scrollTop + g, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let w = 0; w <= Js; w += 1) {
      const b = w === Js;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const g = Nl(t.current, p), y = p.quote && g ? wv(g, p) : p.quote ? null : [];
        if (y === null && !b) return;
        const v = y != null && y.length ? y : p.box ? [p.box] : [], S = g != null && g.closest(".reader-book") ? g.getAttribute(_e) : p.pane;
        m[k] = { page: p.page, pane: S, rects: v }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(v);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (w === 0 && f([]), await new Promise((p) => setTimeout(p, yv)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const kv = ln(() => import("./QuizCard-qBhE7-mu.js")), Sv = ln(() => import("./QuizReview-BcaXRSIq.js")), Tv = "(max-width: 899px)";
function Ev() {
  try {
    const e = Ye();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Rd() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function xv() {
  const e = Ze(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c } = Ir(), l = W(Ev, []), u = uv(l.learning, t, i), d = vv(e), [f, m] = _(null), w = A(0);
  D(() => m(null), [n]);
  const b = L((E) => {
    w.current += 1, m({ ...E, serial: w.current });
  }, []), p = L(() => m(null), []), k = L((E) => {
    const R = Nt(), C = R ? Nr() : [], F = E.target.closest(`[${$e}]`), H = F && dn(F), Z = (R == null ? void 0 : R.pane) ?? ((H == null ? void 0 : H.pane) === "translated" ? "translated" : "source");
    let V = R ? iv(r, o, C) : [];
    if (!V.length && H) {
      const Y = Ar(r, o, Z, H.page, { x: (E.clientX - H.left) / H.width, y: (E.clientY - H.top) / H.height });
      V = Y ? [Y.itemId] : [];
    }
    return Md(sv(r, Z), V, { pane: Z, selection: R == null ? void 0 : R.text });
  }, [r, o]), { questions: g, records: y, status: v } = u, S = !!l.learning, x = L((E) => {
    if (!S || !E.target.closest(`[${$e}]`)) return [];
    const R = r.length ? k(E) : null, C = new Set(R == null ? void 0 : R.focus), F = g.filter((V) => V.focus.some((Y) => C.has(Y))), H = [...F.filter(({ id: V }) => {
      var Y;
      return ((Y = y.get(V)) == null ? void 0 : Y.last) !== "right";
    }), ...F.filter(({ id: V }) => {
      var Y;
      return ((Y = y.get(V)) == null ? void 0 : Y.last) === "right";
    })].map(({ id: V }) => V), Z = t ? r.length ? R ? v === "loading" ? "题库还没读好，等一下" : !H.length && !l.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: sd,
      disabled: Z || void 0,
      onSelect: () => {
        var Y, oe;
        if (!R) return;
        const V = R.blocks.find((he) => he.ref === R.focus[0]);
        (oe = (Y = globalThis.getSelection) == null ? void 0 : Y.call(globalThis)) == null || oe.removeAllRanges(), b({ kind: "ask", ids: H, material: R, spot: V ? ga({ ref: V.ref, page: V.page, quote: "", pane: R.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [S, t, r, o, a, k, g, y, v, l, b]), T = W(() => cv(g, (E) => {
    const R = y.get(E);
    return R ? R.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [g, y, r, o, a]), I = L((E) => b({ kind: "review", ids: E.ids, material: null, spot: null }), [b]), { marks: M } = d, N = W(() => ({
    menuItems: x,
    ...M.length || T.length ? {
      pageLayer: ({ page: E, pane: R, width: C, height: F, active: H }) => {
        const Z = (V) => V.filter((Y) => Y.page === E && Y.pane === R);
        return H ? /* @__PURE__ */ h(lv, { marks: Z(M), dots: Z(T), width: C, height: F, onOpen: I }) : null;
      }
    } : {},
    ...M.length ? {
      book: { paint: (E, R) => M.filter((C) => C.page === E && C.pane === R).map(({ rects: C }, F) => ({ kind: "highlight", id: `quiz-${F}`, rects: C })) }
    } : {}
  }), [x, M, T, I]);
  ht(N);
  const P = L((E) => {
    var R;
    (R = globalThis.matchMedia) != null && R.call(globalThis, Tv).matches && s(), b({ kind: "review", ids: E, material: null, spot: null });
  }, [b, s]);
  return /* @__PURE__ */ O(Bn, { fallback: null, children: [
    f ? /* @__PURE__ */ h(kv, { session: f, book: u, port: l.ask, source: d, onClose: p }, f.serial) : null,
    c.host && S && t ? Un(/* @__PURE__ */ h(Sv, { book: u, onStart: P, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Pv = { id: "quiz", title: "考考我", Component: xv };
function Mv() {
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
const Qs = { figure: "图", table: "表", formula: "公式", text: "文字" }, Tt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ya(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = zc({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Rv(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? nt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = zc({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Iv(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Av(e, t) {
  const n = (o) => {
    const a = qe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Nv({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var N;
  const c = t.find((P) => P.itemId === e) ?? null, l = W(() => c ? Av(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = _(Tt.indexOf(1)), m = Tt[d], w = A(null), [b, p] = _(0);
  Ce(() => {
    const P = w.current;
    if (!P) return;
    const E = () => p(P.clientWidth);
    E();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return R == null || R.observe(P), () => R == null ? void 0 : R.disconnect();
  }, []);
  const k = L((P) => {
    const E = l[u + P];
    E && s(E.itemId);
  }, [l, u, s]);
  D(() => {
    const P = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), k(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), k(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((R) => Math.min(Tt.length - 1, R + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (E.key === "0")
        E.preventDefault(), f(Tt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", P, !0), () => window.removeEventListener("keydown", P, !0);
  }, [i, k]), D(() => {
    const P = w.current;
    if (!P) return;
    const E = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(Tt.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return P.addEventListener("wheel", E, { passive: !1 }), () => P.removeEventListener("wheel", E);
  }, []);
  const g = A(null);
  if (!c) return null;
  const y = qe(c), v = o.map((P) => ({
    pane: P,
    pdf: (P === "translated" && a ? r.source : r[P]) ?? null,
    where: ya(c, n, P)
  })).filter((P) => !!(P.pdf && P.where)), S = 16, x = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, x * 0.9) - 56 - 32 - (v.length > 1 ? 26 : 0), I = v.length ? Iv(Math.max(120, (b - S * (v.length - 1) - 32) / v.length), T, v.map((P) => P.where.aspect)) : 0, M = ((N = v[0]) == null ? void 0 : N.where.page) ?? c.source.page;
  return /* @__PURE__ */ O("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Qs[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ O("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ O("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ O("span", { className: "reader-zoom-title", children: [
          Qs[y] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ O("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(Wo, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(Yi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((P) => Math.max(0, P - 1)), children: /* @__PURE__ */ h(Ji, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ O(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Tt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Tt.length - 1, onClick: () => f((P) => Math.min(Tt.length - 1, P + 1)), children: /* @__PURE__ */ h(Gi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: w,
          className: "reader-zoom-body",
          onPointerDown: (P) => {
            const E = w.current;
            !E || P.button !== 0 || (g.current = { x: P.clientX, y: P.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(P.pointerId));
          },
          onPointerMove: (P) => {
            const E = w.current, R = g.current;
            !E || !R || (E.scrollLeft = R.left - (P.clientX - R.x), E.scrollTop = R.top - (P.clientY - R.y));
          },
          onPointerUp: () => {
            g.current = null;
          },
          children: v.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: v.map(({ pane: P, pdf: E, where: R }) => /* @__PURE__ */ O("figure", { className: "reader-zoom-column", children: [
            v.length > 1 ? /* @__PURE__ */ h("figcaption", { children: P === "source" ? "原文" : "译文" }) : null,
            P === "translated" && a ? /* @__PURE__ */ h(_l, { layout: a, pdf: E, where: R, cssWidth: I * m }) : /* @__PURE__ */ h(
              Wn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: R.page,
                region: R.fraction,
                cssWidth: I * m,
                label: `${P === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, P)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function _l({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ O("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          aa,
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
const _v = 4e3;
function Lv(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Sr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? nt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function $v(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${$e}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(_e) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Sr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = Lv(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function Cv(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = ya(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return da({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function Ov(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: Zi }, a = Nt();
  if (a) {
    const w = a.text.slice(0, _v), b = (f = Nr()[0]) == null ? void 0 : f.rects[0], p = b ? Ar(e.regions, e.metadata, a.pane, a.page, { x: b.x + Math.min(b.w, 0.01), y: b.y + b.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, g = (y) => {
      var v, S;
      (S = (v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) == null || S.removeAllRanges(), n(y);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => g({ kind: "quote", text: w, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => g({ kind: "teach", text: w, source: k }) }
    ];
  }
  const s = $v(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = ya(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => Cv(e, i, c), d = qe(i) === "formula" ? Ui(Hu(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const Dv = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, Fv = ln(() => import("./ReaderWhiteboardPanel-CUVylm2x.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Ao = { id: "whiteboard", label: "白板", short: "白板", Icon: Zi, needsJob: !1 };
function Bv() {
  const e = Ze(), t = e.activePanel === Ao.id, n = fa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => Mv(), [r]), d = W(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((T) => {
    u.put(T), l(Ao.id);
  }, [u, l]), [m, w] = _(!1), b = L(() => w(!1), []);
  D(() => {
    t || w(!1);
  }, [t]);
  const p = ({ page: T, pane: I, region: M, canvas: N }) => {
    w(!1), f({ kind: "picture", source: { page: T, pane: I }, picture: () => da({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: I, region: M, canvas: N }) });
  }, k = W(() => ({
    onCrop: () => w(!0),
    ...t && Dv() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [g, y] = _(""), v = L((T) => Ov({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = W(() => ({ menuItems: v, takesPointer: m }), [v, m]);
  if (ht(S), !n) return null;
  const x = /* @__PURE__ */ h(Bn, { fallback: null, children: /* @__PURE__ */ h(Fv, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: y }) });
  return /* @__PURE__ */ O(Re, { children: [
    e.panelHost ? Un(x, e.panelHost) : x,
    m ? /* @__PURE__ */ h(il, { then: "放上白板", onDone: p, onCancel: b }) : null,
    g && !t ? /* @__PURE__ */ O("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      g,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const zv = {
  id: "whiteboard",
  title: "白板",
  Component: Bv,
  panels: [Ao]
}, Ll = "reader-xref", No = "data-xref", Tn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Hv = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Tn})`), Uv = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function _o(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function jv(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Wv(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function qv(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = qe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function Kv(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Vv(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = qe(r), s = Wv(r);
    if (a === "formula") {
      for (const w of s.matchAll(Uv)) {
        const b = _o(w[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Hv.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = jv(i[1]), u = _o(i[2]), d = qv(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], m = new Map(e.map((w, b) => [w.itemId, b]));
    f.sort((w, b) => (m.get(w) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Kv(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Xv = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Tn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Tn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Tn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Tn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Yv(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Xv) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = _o(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function Jv(e, t) {
  return Yv(e, t).map((n) => ({ start: n.start, end: n.end, className: Ll, attrs: { [No]: n.key } }));
}
const Gv = { figure: "图", table: "表", equation: "式" };
function ei(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Gv[e.kind]} ${e.label}`;
}
const Zv = 380, Qv = 320, qt = 8;
function e0(e, t, n) {
  const r = Math.max(qt, Math.min(e.left, n.width - t.width - qt)), o = e.bottom + qt, a = o + t.height <= n.height - qt ? o : Math.max(qt, e.top - qt - t.height);
  return { left: r, top: a };
}
function t0({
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
    const w = m === "translated" && !r.translated ? o : null, b = w ? r.source : r[m], p = b ? Rv(a, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Zv, Qv / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = e0(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ O("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ O("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: ei(e.target) }),
      /* @__PURE__ */ O("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(_l, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: ei(e.target) })
  ] });
}
const n0 = 250;
function r0(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function o0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function a0({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = _(null), [s, i] = _({ back: [], forward: [] }), c = A(s);
  c.current = s;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: w } = u.current;
    return Zt(m, w);
  }, []);
  D(() => {
    if (!e) return;
    const m = (y) => {
      var v, S;
      return (S = (v = y.target) == null ? void 0 : v.closest) == null ? void 0 : S.call(v, `.${Ll}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (y) => {
      var T;
      const v = m(y);
      if (!v) return;
      const S = u.current.index.get(v.getAttribute(No) || "");
      if (!S) return;
      const x = ((T = v.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const I = v.getBoundingClientRect();
        a({ target: S, pane: x, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, n0);
    }, p = (y) => {
      const v = m(y);
      !v || v.contains(y.relatedTarget) || (w(), a(null));
    }, k = (y) => {
      var I, M;
      const v = m(y);
      if (!v || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(v.getAttribute(No) || "");
      if (!S) return;
      y.preventDefault(), y.stopPropagation(), w(), a(null);
      const x = ((M = v.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((N) => r0(N, T)), u.current.follow(S, x);
    }, g = () => {
      w(), a(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", g, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", g);
    };
  }, [e, d]);
  const f = L((m) => {
    const w = d();
    if (!w) return !1;
    const b = o0(c.current, w, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Lt(p, b.to, "auto", k) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const s0 = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function i0() {
  const e = Ze(), t = W(() => Vv(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = a0({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Jv(s, t) : void 0,
    shortcuts: s0
  }), [t]);
  return ht(a), /* @__PURE__ */ O(Re, { children: [
    o.preview ? /* @__PURE__ */ h(t0, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ O(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(ji, { ...Ie, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const c0 = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: i0 }, ti = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), $l = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, l0 = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function u0(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Jr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function st(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? u0(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function lt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ni(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function d0(e) {
  return e.role === "reviewer" ? `审校${Jr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Jr(e.range)}` : `翻译${Jr(e.range)}`;
}
function f0(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${$l[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = st(l, r, u.map((d) => d.id), (d) => lt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = st(c, r, [l], (d) => lt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return st({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: d0(l) }, r, o, (m) => lt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return st(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return st(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => lt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = st(a, r, t.ok_ids, (f) => lt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = st(u, r, d, (f) => lt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = st(a, r, o, (u) => lt(u, n, `${l0[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? ni(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? ni(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function h0(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function m0(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const p0 = $l, g0 = 1800;
function y0() {
  let e = ti, t = [];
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
      s && t.push(a), e = f0(e, a), o();
    },
    finish() {
      e = h0(e), o();
    },
    reset(a = !0) {
      e = ti, a || (t = []), o();
    },
    recorded: () => t
  };
}
function b0(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), g0) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Cl(e, t) {
  return Bt(e.subscribe, () => e.get().pages[t]);
}
function w0(e) {
  return Bt(e.subscribe, e.get);
}
function v0({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => y0(), [r]), a = Bt(o.subscribe, () => o.get().started), [s, i] = _(!0), [c, l] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = A(null), [m, w] = _("");
  D(() => {
    n && w(r);
  }, [n, r]);
  const b = m === r;
  D(() => {
    if (!e || !t || !b) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (g) => o.push(g) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, b, o]), D(() => {
    if (!a || !t) return;
    const k = oc();
    if (!k) return;
    const g = new AbortController();
    return k.fetchLayout(t, { signal: g.signal }).then(
      (y) => l(new Map(y.pages.map((v) => [v.page_idx, v]))),
      () => {
      }
    ), () => g.abort();
  }, [a, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = L((k) => {
    var g;
    (g = f.current) == null || g.call(f), i(!0), d(!0), f.current = b0(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const k0 = 58;
function S0(e) {
  const [t, n] = _(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + k0, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function T0({ trace: e, shellEl: t, total: n }) {
  const r = w0(e.store), o = S0(t), [a, s] = _(0);
  if (D(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const w of Object.values(m.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Un(
    /* @__PURE__ */ O(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ O("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ O(Re, { children: [
              /* @__PURE__ */ O(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(id, { ...zn, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ft, { ...Ie, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const E0 = 45, x0 = 0.9;
function P0() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function M0(e, t = !0) {
  const n = [...e], r = !t || P0() || typeof requestAnimationFrame != "function", [o, a] = _(r ? n.length : 0), s = A(e), i = A(o);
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
      const w = c - i.current, b = Math.max(E0, w / x0);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ri = {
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
function R0(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function I0({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = M0(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ O("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ O("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function A0({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ O("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ O("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ft, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ O("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function N0({ store: e, pageIdx: t }) {
  const n = Cl(e, t);
  if (!n) return null;
  const { done: r, active: o } = m0(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${p0[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ O("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function _0({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ O("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && R0(t) ? /* @__PURE__ */ h(I0, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${ri.skipped} · ${t.note}` : ri[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(A0, { item: t, onClose: () => o(null) }) : null
  ] });
}
function L0({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Cl(e, o), [s, i] = _(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ O("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(_0, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(N0, { store: e, pageIdx: o })
  ] });
}
function $0() {
  const e = Ze(), t = W(() => {
    try {
      return Ye().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = v0({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: cd,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(L0, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return ht(l), o && a ? /* @__PURE__ */ h(T0, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const C0 = { id: "translation-trace", title: "翻译过程", Component: $0 }, $r = [ev, rv, ow, hw, c0, _w, Qb, Pv, zv, C0, Bw];
function ba(e = $r) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function O0(e, t = $r) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function D0(e) {
  const t = rt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Re, { children: (e.tabs ?? ba()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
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
function F0(e) {
  const t = rt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = ba().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ O("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: w }) => /* @__PURE__ */ O(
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
          /* @__PURE__ */ h(u, { ...Ie, "aria-hidden": !0 }),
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
function B0(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function z0(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function H0(e) {
  return e / 100 * window.innerHeight;
}
function U0(e) {
  return e / 100 * window.innerWidth;
}
function j0(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function En({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = j0(n);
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
      r = z0(t, o);
      break;
    }
    case "em": {
      r = B0(t, o);
      break;
    }
    case "vh": {
      r = H0(o);
      break;
    }
    case "vw": {
      r = U0(o);
      break;
    }
  }
  return r;
}
function Xe(e) {
  return parseFloat(e.toFixed(3));
}
function sn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Lo(e) {
  const { panels: t } = e, n = sn({ group: e });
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
      const u = En({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Xe(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = En({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Xe(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = En({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Xe(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = En({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Xe(u / n * 100);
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
function $o(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? W0 : q0
  );
}
function W0(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function q0(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ol(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Dl(e, t) {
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
function K0({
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
    const { x: i, y: c } = Dl(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ne(o, "No rect found"), o;
}
let ar;
function V0() {
  return ar === void 0 && (typeof matchMedia == "function" ? ar = !!matchMedia("(pointer:coarse)").matches : ar = !1), ar;
}
function Fl(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = $o(
    n,
    Array.from(t.children).filter(Ol).map((w) => ({ element: w }))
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
            const k = f.element.getBoundingClientRect(), g = b.getBoundingClientRect();
            let y;
            if (c) {
              const v = n === "horizontal" ? new DOMRect(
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
                    v,
                    S
                  ];
                  break;
                }
                case 1: {
                  const x = m[0], T = K0({
                    orientation: n,
                    rects: [k, g],
                    targetRect: x.element.getBoundingClientRect()
                  });
                  y = [
                    x,
                    T === k ? S : v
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
            for (const v of y) {
              let S = "width" in v ? v : v.element.getBoundingClientRect();
              const x = V0() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < x) {
                const I = x - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < x) {
                const I = x - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const T = w <= l || w > u;
              !i && !T && s.push({
                group: e,
                groupSize: sn({ group: e }),
                panels: [f, p],
                separator: "width" in v ? void 0 : v,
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
class Bl {
  constructor() {
    za(this, xt, {});
  }
  addListener(t, n) {
    const r = fn(this, xt)[t];
    return r === void 0 ? fn(this, xt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = fn(this, xt)[t];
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
    Ha(this, xt, {});
  }
  removeListener(t, n) {
    const r = fn(this, xt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
xt = new WeakMap();
let en = {
  cursorFlags: 0,
  state: "inactive"
};
const wa = new Bl();
function Ct() {
  return en;
}
function X0(e) {
  return wa.addListener("change", e);
}
function Y0(e) {
  const t = en, n = { ...en };
  n.cursorFlags = e, en = n, wa.emit("change", {
    prev: t,
    next: n
  });
}
function tn(e) {
  const t = en;
  en = e, wa.emit("change", {
    prev: t,
    next: e
  });
}
const J0 = (e) => e, Gr = () => {
}, zl = 1, Hl = 2, Ul = 4, jl = 8, oi = 3, ai = 12;
let sr;
function si() {
  return sr === void 0 && (sr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (sr = !0)), sr;
}
function G0({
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
        if (e && si()) {
          const a = (e & zl) !== 0, s = (e & Hl) !== 0, i = (e & Ul) !== 0, c = (e & jl) !== 0;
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
    return si() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ii = /* @__PURE__ */ new WeakMap();
function va(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ii.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ct();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = G0({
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
  ii.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let dt = /* @__PURE__ */ new Map();
const Wl = new Bl();
function Z0(e) {
  dt = new Map(dt), dt.delete(e);
}
function ci(e, t) {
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
function Ht() {
  return dt;
}
function ka(e, t) {
  return Wl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function kt(e, t, n) {
  const r = dt.get(e);
  dt = new Map(dt), dt.set(e, t), Wl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function ql(e) {
  const t = Ct();
  let n = !1;
  switch (t.state) {
    case "active":
      tn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (va(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Mt(r.group.id, !0);
        kt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function li(e) {
  e.defaultPrevented || ql(e.currentTarget);
}
function Q0(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Dl(n, a.rect);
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
function ek(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function tk(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: fi(e),
    b: fi(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ne(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: di(ui(n.a)),
    b: di(ui(n.b))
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
const nk = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function rk(e) {
  const t = getComputedStyle(Kl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function ok(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || rk(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || nk.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ui(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ne(n, "Missing node"), ok(n)) return n;
  }
  return null;
}
function di(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function fi(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Kl(e);
  return t;
}
function Kl(e) {
  const { parentNode: t } = e;
  return ek(t) ? t.host : t;
}
function ak(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function sk({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ol(n) || n.contains(e) || e.contains(n))
    return !0;
  if (tk(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (ak(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Sa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Fl(o), s = Q0(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && sk({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function ik(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ue(e, t, n = 0) {
  return Math.abs(Xe(e) - Xe(t)) <= n;
}
function ut(e, t) {
  return Ue(e, t) ? 0 : e > t ? 1 : -1;
}
function Jt({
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
  return r = Math.min(i, r), r = Xe(r), r;
}
function Cn({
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
          const v = i[b];
          if (Ne(
            v != null,
            `Previous layout not found for panel index ${b}`
          ), Ue(v, k)) {
            const S = y - v;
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
          const v = i[b];
          if (Ne(
            v != null,
            `Previous layout not found for panel index ${b}`
          ), Ue(v, y)) {
            const S = v - k;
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
      const k = i[b], { collapsible: g, collapsedSize: y, minSize: v } = p;
      if (g && ut(k, v) < 0)
        if (e > 0) {
          const S = v - y, x = S / 2, T = k + e;
          ut(T, v) < 0 && (e = ut(e, x) <= 0 ? 0 : S);
        } else {
          const S = v - y, x = 100 - S / 2, T = k - e;
          ut(T, v) < 0 && (e = ut(100 + e, x) > 0 ? 0 : -S);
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
      const v = Jt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: y,
        size: 100
      }) - y;
      if (k += v, p += b, p < 0 || p >= n.length)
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
      const g = k - p, y = Jt({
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
  if (ik(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    Ne(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const k = p + f, g = Jt({
      overrideDisabledPanels: s,
      panelConstraints: n[b],
      prevSize: p,
      size: k
    });
    if (l[b] = g, !Ue(g, k)) {
      let y = k - g, v = e < 0 ? d : u;
      for (; v >= 0 && v < n.length; ) {
        const S = l[v];
        Ne(
          S != null,
          `Previous layout not found for panel index ${v}`
        );
        const x = S + y, T = Jt({
          overrideDisabledPanels: s,
          panelConstraints: n[v],
          prevSize: S,
          size: x
        });
        if (Ue(S, T) || (y -= T - S, l[v] = T), Ue(y, 0))
          break;
        e > 0 ? v-- : v++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (b, p) => p + b,
    0
  );
  if (!Ue(m, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((b, p, k) => (b[w[k]] = p, b), {});
}
function Ot(e, t) {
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
    const u = Jt({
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
      const l = c + a, u = Jt({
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
function Vl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Ht();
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
      const g = d[k];
      return (g == null ? void 0 : g.collapsible) && Ue(g.collapsedSize, u[g.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, g) => k + u[g.id], 0);
      return {
        ...u,
        [t]: Xe(100 - p)
      };
    }
    return Cn({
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
    }), k = Dt({
      layout: p,
      panelConstraints: d
    });
    Ot(w, k) || kt(f, {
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
      const { group: l } = n(), { element: u } = o(), d = sn({ group: l }), f = En({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Xe(f / d * 100);
      i(m);
    }
  };
}
function hi(e) {
  if (e.defaultPrevented)
    return;
  const t = Ht();
  Sa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Vl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function fr(e) {
  const t = Ht();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Xl({
  groupId: e
}) {
  const t = () => {
    const n = Ht();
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
      return r ? i : (Ot(i, l) || kt(a, {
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
  const n = fr(e), r = Mt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ne(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ne(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Xl({ groupId: n.id }).getLayout(), c = Cn({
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
  Ot(i, l) || kt(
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
function mi(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = fr(t);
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
        const r = fr(t), o = Mt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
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
        const r = fr(t).separators.map(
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
function pi(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Ht(), n = Sa(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), tn({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Yl({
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
      defaultLayoutDeferred: g,
      derivedPanelConstraints: y,
      groupSize: v,
      layout: S,
      separatorToPanels: x
    } = k;
    if (y && S && x) {
      const T = Cn({
        delta: b,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ot(T, S)) {
        if (b !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? zl : Hl;
              break;
            }
            case "vertical": {
              i |= b < 0 ? Ul : jl;
              break;
            }
          }
      } else
        kt(l.group, {
          defaultLayoutDeferred: g,
          derivedPanelConstraints: y,
          groupSize: v,
          layout: T,
          separatorToPanels: x
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & oi : c |= i & oi, t.movementY === 0 ? c |= s & ai : c |= i & ai, Y0(c), va(e);
}
function gi(e) {
  const t = Ht(), n = Ct();
  switch (n.state) {
    case "active":
      Yl({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function yi(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ct(), n = Ht();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        tn({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = Mt(a.group.id, !0);
          kt(a.group, s, {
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
      Yl({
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
      const a = Sa(e, n);
      a.length === 0 ? t.state !== "inactive" && tn({
        cursorFlags: 0,
        state: "inactive"
      }) : tn({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), va(e.currentTarget);
      break;
    }
  }
}
function bi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ct().state) {
      case "hover":
        tn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function wi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || ql(e.currentTarget) && e.preventDefault();
}
function vi(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Xe(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Xe((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function ck(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = sn({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Xe(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function lk(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function uk({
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
        const m = f / 100 * n, w = Xe(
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
      u[d] = Xe(
        f / a * l
      );
    }
  else {
    const d = Xe(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function dk(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Kt = /* @__PURE__ */ new Map();
function fk(e) {
  let t = !0;
  Ne(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((w) => {
    for (const b of w) {
      const { borderBoxSize: p, target: k } = b;
      if (k === e.element) {
        if (t) {
          const g = sn({ group: e });
          if (g === 0)
            return;
          const y = Mt(e.id);
          if (!y)
            return;
          const v = Lo(e), S = y.defaultLayoutDeferred ? vi(v) : y.layout, x = uk({
            group: e,
            nextGroupSize: g,
            prevGroupSize: y.groupSize,
            prevLayout: S
          }), T = Dt({
            layout: x,
            panelConstraints: v
          });
          if (!y.defaultLayoutDeferred && Ot(y.layout, T) && lk(
            y.derivedPanelConstraints,
            v
          ) && y.groupSize === g)
            return;
          kt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: v,
            groupSize: g,
            layout: T,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        ck(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((w) => {
    Ne(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && a.observe(w.element);
  });
  const s = sn({ group: e }), i = Lo(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (dk(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? vi(i), d = Dt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Kt.set(
    f,
    (Kt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Fl(e).forEach((w) => {
    w.separator && m.set(w.separator, w.panels);
  }), kt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((w) => {
    Ne(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", mi);
  }), Kt.get(f) === 1 && (f.addEventListener("contextmenu", li, !0), f.addEventListener("dblclick", hi, !0), f.addEventListener("pointerdown", pi, !0), f.addEventListener("pointerleave", gi), f.addEventListener("pointermove", yi), f.addEventListener("pointerout", bi), f.addEventListener("pointerup", wi, !0)), function() {
    t = !1, Kt.set(
      f,
      Math.max(0, (Kt.get(f) ?? 0) - 1)
    ), Z0(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", mi);
    }), Kt.get(f) || (f.removeEventListener(
      "contextmenu",
      li,
      !0
    ), f.removeEventListener(
      "dblclick",
      hi,
      !0
    ), f.removeEventListener(
      "pointerdown",
      pi,
      !0
    ), f.removeEventListener("pointerleave", gi), f.removeEventListener("pointermove", yi), f.removeEventListener("pointerout", bi), f.removeEventListener("pointerup", wi, !0)), a.disconnect();
  };
}
function hk() {
  const [e, t] = _({}), n = L(() => t({}), []);
  return [e, n];
}
function Ta(e) {
  const t = zi();
  return `${e ?? t}`;
}
const Ut = typeof window < "u" ? Ce : D;
function Rn(e) {
  const t = A(e);
  return Ut(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Ea(...e) {
  return Rn((t) => {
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
function xa(e) {
  const t = A({ ...e });
  return Ut(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Jl = Ft(null);
function mk(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: J0
  });
  zo(t, () => n.current, []), Ut(() => {
    Object.assign(
      n.current,
      Xl({ groupId: e })
    );
  });
}
function Gl({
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
  const w = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), b = Rn((P) => {
    Ot(w.current.onLayoutChange, P) || (w.current.onLayoutChange = P, c == null || c(P));
  }), p = Rn(
    (P, E) => {
      Ot(w.current.onLayoutChanged, P) || (w.current.onLayoutChanged = P, l == null || l(P, { isUserInteraction: E }));
    }
  ), k = Ta(i), g = A(null), [y, v] = hk(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), x = Ea(g, a);
  mk(k, s);
  const T = Rn(
    (P, E) => {
      const R = Ct(), C = ci(P), F = Mt(P);
      if (F) {
        let H = !1;
        switch (R.state) {
          case "active": {
            H = R.hitRegions.some(
              (Z) => Z.group === C
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[E] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), I = xa({
    defaultLayout: n,
    disableCursor: r
  }), M = W(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: k,
      orientation: u,
      registerPanel: (P) => {
        const E = S.current;
        return E.panels = $o(u, [
          ...E.panels,
          P
        ]), v(), () => {
          E.panels = E.panels.filter(
            (R) => R !== P
          ), v();
        };
      },
      registerSeparator: (P) => {
        const E = S.current;
        return E.separators = $o(u, [
          ...E.separators,
          P
        ]), v(), () => {
          E.separators = E.separators.filter(
            (R) => R !== P
          ), v();
        };
      },
      updatePanelProps: (P, { disabled: E }) => {
        const R = S.current.panels.find(
          (H) => H.id === P
        );
        R && (R.panelConstraints.disabled = E);
        const C = ci(k), F = Mt(k);
        C && F && kt(C, {
          ...F,
          derivedPanelConstraints: Lo(C)
        });
      },
      updateSeparatorProps: (P, {
        disabled: E,
        disableDoubleClick: R
      }) => {
        const C = S.current.separators.find(
          (F) => F.id === P
        );
        C && (C.disabled = E, C.disableDoubleClick = R);
      }
    }),
    [T, k, v, u, I]
  ), N = A(null);
  return Ut(() => {
    const P = g.current;
    if (P === null)
      return;
    const E = S.current;
    let R;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === E.panels.length) {
      R = {};
      for (const oe of E.panels) {
        const he = I.defaultLayout[oe.id];
        he !== void 0 && (R[oe.id] = he);
      }
    }
    const C = {
      disabled: !!o,
      element: P,
      id: k,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    N.current = C;
    const F = fk(C), { defaultLayoutDeferred: H, derivedPanelConstraints: Z, layout: V } = Mt(C.id, !0);
    !H && Z.length > 0 && (b(V), p(V, !1));
    const Y = ka(k, (oe) => {
      const { defaultLayoutDeferred: he, derivedPanelConstraints: Q, layout: ke } = oe.next;
      if (he || Q.length === 0)
        return;
      const be = C.panels.map(({ id: re }) => re).join(",");
      C.mutableState.layouts[be] = ke, Q.forEach((re) => {
        if (re.collapsible) {
          const { layout: Pe } = oe.prev ?? {};
          if (Pe) {
            const pe = Ue(
              re.collapsedSize,
              ke[re.panelId]
            ), ne = Ue(
              re.collapsedSize,
              Pe[re.panelId]
            );
            pe && !ne && (C.mutableState.expandedPanelSizes[re.panelId] = Pe[re.panelId]);
          }
        }
      });
      const me = Ct().state !== "active";
      b(ke), me && p(ke, oe.isUserInteraction);
    });
    return () => {
      N.current = null, F(), Y();
    };
  }, [
    o,
    k,
    p,
    b,
    u,
    y,
    I
  ]), D(() => {
    const P = N.current;
    P && (P.mutableState.defaultLayout = n, P.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Jl.Provider, { value: M, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
      ref: x,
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
Gl.displayName = "Group";
function Pa() {
  const e = vt(Jl);
  return Ne(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function pk(e, t) {
  const { id: n } = Pa(), r = A({
    collapse: Gr,
    expand: Gr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Gr
  });
  zo(t, () => r.current, []), Ut(() => {
    Object.assign(
      r.current,
      Vl({ groupId: n, panelId: e })
    );
  });
}
function Co({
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
  const b = !!c, p = Ta(c), k = xa({
    disabled: a
  }), g = A(null), y = Ea(g, s), {
    getPanelStyles: v,
    id: S,
    orientation: x,
    registerPanel: T,
    updatePanelProps: I
  } = Pa(), M = d !== null, N = Rn(
    (C, F, H) => {
      d == null || d(C, c, H);
    }
  );
  Ut(() => {
    const C = g.current;
    if (C !== null) {
      const F = {
        element: C,
        id: p,
        idIsStable: b,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: M ? N : void 0,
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
    N,
    T,
    k
  ]), D(() => {
    I(p, { disabled: a });
  }, [a, p, I]), pk(p, f);
  const P = () => {
    const C = v(S, p);
    if (C)
      return JSON.stringify(C);
  }, E = Bt(
    (C) => ka(S, C),
    P,
    P
  );
  let R;
  return E ? R = JSON.parse(E) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...w,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...gk,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...R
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
            touchAction: x === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Co.displayName = "Panel";
const gk = {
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
function yk({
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
      layout: Cn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Dt({
      layout: Cn({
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
function Zl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = Ta(a), l = xa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, m] = _("inactive"), [w, b] = _(!1), p = A(null), k = Ea(p, o), {
    disableCursor: g,
    id: y,
    orientation: v,
    registerSeparator: S,
    updateSeparatorProps: x
  } = Pa(), T = v === "horizontal" ? "vertical" : "horizontal";
  Ut(() => {
    const N = p.current;
    if (N !== null) {
      const P = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: N,
        id: c
      }, E = S(P), R = X0(
        (F) => {
          m(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (H) => H.separator === P
            ) ? F.next.state : "inactive"
          );
        }
      ), C = ka(
        y,
        (F) => {
          const { derivedPanelConstraints: H, layout: Z, separatorToPanels: V } = F.next, Y = V.get(P);
          if (Y) {
            const oe = Y[0], he = Y.indexOf(oe);
            d(
              yk({
                layout: Z,
                panelConstraints: H,
                panelId: oe.id,
                panelIndex: he
              })
            );
          }
        }
      );
      return () => {
        R(), C(), E();
      };
    }
  }, [y, c, S, l]), D(() => {
    x(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, x]);
  let I;
  n && !g && (I = "not-allowed");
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
        w ? M = "focus" : M = f;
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
Zl.displayName = "Separator";
const Ma = 30, Ra = 65, On = 50, bk = 100 - Ra, wk = 100 - Ma;
function vk(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ra, Math.max(Ma, t)) : On;
}
function Ia(e) {
  return 100 - e;
}
function Vt(e) {
  return `${e}%`;
}
const Aa = "reader-document", Dn = "reader-assistant", Ql = "retainpdf.reader.ai-split-layout.v1", kk = {
  [Aa]: Ia(On),
  [Dn]: On
};
function Na(e) {
  const t = vk(e == null ? void 0 : e[Dn]);
  return {
    [Aa]: Ia(t),
    [Dn]: t
  };
}
function Sk() {
  try {
    const e = JSON.parse(localStorage.getItem(Ql) || "null");
    return Na(e);
  } catch {
    return kk;
  }
}
function Tk(e) {
  try {
    localStorage.setItem(Ql, JSON.stringify(Na(e)));
  } catch {
  }
}
function Zr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Na(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Dn]}vw`
  );
}
function Ek() {
  const e = A(null), [t] = _(Sk);
  Ce(() => {
    const o = e.current;
    return Zr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Zr(e.current, o);
  }, []), r = L((o, a) => {
    Zr(e.current, o), a.isUserInteraction && Tk(o);
  }, []);
  return /* @__PURE__ */ O(
    Gl,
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
          Co,
          {
            id: Aa,
            defaultSize: Vt(Ia(On)),
            minSize: Vt(bk),
            maxSize: Vt(wk)
          }
        ),
        /* @__PURE__ */ h(
          Zl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Co,
          {
            id: Dn,
            defaultSize: Vt(On),
            minSize: Vt(Ma),
            maxSize: Vt(Ra)
          }
        )
      ]
    }
  );
}
function xk({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = _(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ O("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ O("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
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
function Pk({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(xk, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ O(Re, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ O("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ O("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Mk(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Rk(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function Ik() {
  const [e, t] = _(!1), n = zi(), r = A(null), o = ia(), a = W(() => [...pm, ...sy(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Mk(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ O("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(Qi, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ O(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ O("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ O("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ O("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: Rk(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Ak = ["source", "sideBySide", "translated"], Nk = { source: "", translated: "", sideBySide: "" };
function _k(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = mr(e.sourceUrl), n = mr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Od({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Lk(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? _k(e) : Nk,
    [e]
  ), o = W(
    () => Ak.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = mr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Cd(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Dd(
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
        Fd(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const $k = {
  source: qi,
  sideBySide: Ki,
  translated: Vi
}, Ck = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Ok(e) {
  const t = rt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Lk(n), i = A(null);
  return D(() => {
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
  }, []), /* @__PURE__ */ O("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ O("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(ld, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Lu[c], u = mr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : $u(c, r), w = $k[c];
      return /* @__PURE__ */ O(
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
            /* @__PURE__ */ h(w, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ O("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ O("span", { className: "reader-download-action-label", children: [
                Ck[c],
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
const Dk = "retainpdf:reader:bookmarks:v1:", Fk = 200;
function _a() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function eu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Dk}${t}` : "";
}
function Bk(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function In(e, t = _a()) {
  const n = eu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Bk(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Oo = /* @__PURE__ */ new Set();
function zk(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Oo.add(n), () => {
    Oo.delete(n);
  };
}
function Do(e, t, n) {
  const r = eu(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Fk);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Oo]) a(e);
  return o;
}
function Hk(e, t, n = "", { storage: r = _a(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = In(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Do(e, a.filter((i) => i.page !== s), r) : Do(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Uk(e, t, n = _a()) {
  return Do(e, In(e, n).filter((r) => r.page !== t), n);
}
function tu(e, t) {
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
function La(e, t) {
  const [n, r] = _(() => In(e));
  D(() => (r(In(e)), zk(e, () => r(In(e)))), [e]);
  const o = L((s) => {
    r(Hk(e, s, tu(t, s)));
  }, [e, t]), a = L((s) => r(Uk(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function jk({ filled: e }) {
  return e ? /* @__PURE__ */ h(ud, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(dd, { ...ve, "aria-hidden": !0 });
}
function Wk({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: a, toggle: s } = La(e, o);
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
      children: /* @__PURE__ */ h(jk, { filled: l })
    }
  ) });
}
function qk({ children: e }) {
  const [t, n] = _(!1), r = A(null), o = () => n(!1);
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
  }, [t]), /* @__PURE__ */ O("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(fd, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function xn({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ O(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ O("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const ki = ["ask"];
function Kk(e) {
  const t = (n) => {
    const r = ki.indexOf(n.id);
    return r < 0 ? ki.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Fo = Ft(null), Vk = ["ink"];
function hr({
  place: e,
  active: t = null,
  extensions: n = $r,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? Kk(n) : n, [i, c] = _(null), l = ia(), u = vt(Fo), d = e === "bottom" ? u == null ? void 0 : u.part : void 0, f = (g) => !d || Vk.includes(g) === (d === "bar"), m = (g) => {
    var y;
    return (((y = l.find((v) => v.id === g)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((v) => (v.place ?? "side") === e && !(r != null && r.includes(v.key)) && (!o || o.includes(v.key)) && f(v.key));
  }, w = () => c(null), b = (() => {
    if (!i) return null;
    for (const { id: g } of s)
      for (const y of m(g)) {
        if (`${g}:${y.key}:popup` === i && y.popup) return y.popup(w);
        if (`${g}:${y.key}:dropdown` === i && y.dropdown) return y.dropdown(w);
      }
    return null;
  })(), p = A(null);
  D(() => {
    if (!i) return;
    const g = (v) => {
      var S;
      (S = p.current) != null && S.contains(v.target) || w();
    }, y = (v) => {
      v.key === "Escape" && w();
    };
    return document.addEventListener("pointerdown", g, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", g, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const k = s.map((g) => {
    const y = m(g.id), v = e === "side" && !o ? ba([g]) : [];
    return !y.length && !v.length ? null : /* @__PURE__ */ O(kr, { children: [
      y.map((S) => {
        var I;
        const x = `${g.id}:${S.key}`, T = S.Icon;
        return /* @__PURE__ */ O("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            xn,
            {
              name: d === "more" ? S.label : void 0,
              note: (I = a == null ? void 0 : a[S.key]) == null ? void 0 : I.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
              disabled: !!(a != null && a[S.key]),
              "aria-pressed": !!S.pressed || i === `${x}:popup`,
              "aria-expanded": S.popup ? i === `${x}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var M, N;
                if (S.popup) {
                  c((P) => P === `${x}:popup` ? null : `${x}:popup`);
                  return;
                }
                (M = S.onClick) == null || M.call(S), w(), (N = u == null ? void 0 : u.close) == null || N.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(co, { ...pr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...ve, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${x}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((M) => M === `${x}:dropdown` ? null : `${x}:dropdown`),
              children: /* @__PURE__ */ h(co, { ...pr, "aria-hidden": !0 })
            }
          ) : null
        ] }, x);
      }),
      v.length ? /* @__PURE__ */ h(D0, { active: t, tabs: v }) : null
    ] }, g.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ O("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
const Xk = 14;
function Yk(e, t, n) {
  return t + 2 * (Math.max(e, n) + Xk);
}
function Jk(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function Gk(e, t) {
  const [n, r] = _(0), o = A([]);
  Ce(() => {
    o.current = [], r(0);
  }, [t]);
  const a = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = Yk(c("start"), c("center"), c("end")), r(Jk(n, o.current, i.clientWidth));
  }, s = A(a);
  return s.current = a, Ce(() => {
    s.current();
  }), Ce(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => s.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function Zk(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Qk(e) {
  var E, R;
  const t = rt(), n = Mr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? jn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (E = e.book) != null && E.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : jf(a), f = u ? !u.shut && u.zoom > 0.86 : a > yc + 1e-3, m = u ? !u.shut && u.zoom < 3.99 : a < wr - 1e-3, w = Yt(r, Gt()), b = u ? "恢复整本刚好放下" : w >= wr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", p = A(null), k = A(null), g = Gk(p, u ? "book" : "pages"), [y, v] = _(!1), [S, x] = _(`${i}`);
  D(() => {
    y || x(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, y]);
  const T = () => {
    if (v(!1), !l || c <= 0)
      return;
    const C = Number(`${S}`.trim());
    l(Ic(C, c));
  }, I = e.spread && !e.spread.available ? "对照已经是两栏" : (R = e.spread) != null && R.on && !e.spread.fits && !u ? "这里太窄，先照单页排" : void 0, M = (C, F) => () => {
    C(), F == null || F();
  }, N = (C) => t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    e.spread ? /* @__PURE__ */ h(
      xn,
      {
        name: C ? "双页" : void 0,
        note: I,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
        "aria-label": "双页",
        title: u ? "双页：换回上下滚，一行放两页（S）" : Zk(e.spread),
        disabled: !e.spread.available,
        onClick: M(e.spread.onToggle, C),
        children: /* @__PURE__ */ h(hd, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.book ? /* @__PURE__ */ h(
      xn,
      {
        name: C ? "书本" : void 0,
        note: e.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": u ? "true" : "false",
        "aria-label": "书本",
        title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !e.book.available,
        onClick: M(e.book.onToggle, C),
        children: /* @__PURE__ */ h(md, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t != null && t.toggleDocDark ? /* @__PURE__ */ h(
      xn,
      {
        name: C ? "深色文档" : void 0,
        note: u ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": t.docDark ? "true" : "false",
        "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!u,
        onClick: M(t.toggleDocDark, C),
        children: t.docDark ? /* @__PURE__ */ h(pd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(gd, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] }) : null, P = /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !f,
        onClick: () => u ? u.onZoom(-1) : s(Ln(a, -1)),
        children: /* @__PURE__ */ h(Ji, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ O(
      "button",
      {
        type: "button",
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${d}%，点击${b}`,
        title: b,
        onClick: () => u ? u.onZoomReset() : s(w),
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
        onClick: () => u ? u.onZoom(1) : s(Ln(a, 1)),
        children: /* @__PURE__ */ h(Gi, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
  return /* @__PURE__ */ O("footer", { className: "reader-bottombar", ref: p, "data-reader-hud": "true", "data-fit": g, "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ O("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Wk,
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
    /* @__PURE__ */ O("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: i <= 1 ? "合上书（←）" : "往前翻（←）", disabled: u.shut, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ h(Wo, { ...ve, "aria-hidden": !0 }) }) : null,
        y ? /* @__PURE__ */ O(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (C) => {
              C.preventDefault(), T();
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
                  onChange: (C) => x(C.target.value.replace(/[^\d]/g, "")),
                  onBlur: T,
                  onKeyDown: (C) => {
                    C.key === "Escape" && (C.preventDefault(), v(!1), x(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ O("span", { className: "reader-react-hud-page-suffix", children: [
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
              !l || c <= 0 || (x(`${i}`), v(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: u.shut ? "翻开（→）" : "往后翻（→）", disabled: !u.shut && u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ h(Yi, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      g < 1 ? N() : null,
      g < 2 ? P : null
    ] }),
    /* @__PURE__ */ O("div", { className: "reader-bottombar-end", children: [
      g ? /* @__PURE__ */ h(Fo.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      g ? /* @__PURE__ */ h(qk, { children: (C) => /* @__PURE__ */ O(Re, { children: [
        g > 1 ? P : null,
        N(C),
        /* @__PURE__ */ h(Fo.Provider, { value: { part: "more", close: C }, children: e.toolsSlot }),
        /* @__PURE__ */ h(xn, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var F, H;
          C(), (H = (F = k.current) == null ? void 0 : F.querySelector("button")) == null || H.click();
        }, children: /* @__PURE__ */ h(Qi, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: k, children: /* @__PURE__ */ h(Ik, {}) })
    ] })
  ] });
}
function Si(e) {
  var t, n;
  return Sc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function eS(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: Si(We(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Si(We(e))
    });
  }, [e]), D(() => {
    t.scope === e && _t(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = L((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Bo = "download-toast";
function tS({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ O("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ O("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function nS(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    io.dismiss(Bo);
    return;
  }
  io.custom(
    () => /* @__PURE__ */ h(tS, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Bo, duration: 1 / 0 }
  );
}
function rS() {
  const e = L((t) => {
    t && (t.setState = nS, t.hide = () => io.dismiss(Bo));
  }, []);
  return /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h(qu, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ti = { itemId: null, origin: null };
function oS() {
  let e = Ti;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ti : { itemId: n, origin: r };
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
const Ei = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, aS = [];
function sS({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ O("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ O(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(ec, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function iS({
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
  const m = ((I = rt()) == null ? void 0 : I.regions) ?? aS, w = W(() => Um(m, s), [m, s]), [b, p] = _(-1);
  D(() => p(-1), [s]);
  const k = A(null), g = A(null), y = A(n);
  y.current = n, D(() => {
    if (c) return;
    const M = (P) => {
      var R, C;
      const E = P.target;
      !E || (R = g.current) != null && R.contains(E) || (C = E.closest) != null && C.call(E, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, N = (P) => {
      P.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", N), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", N);
    };
  }, [c]);
  const v = A(null);
  D(() => {
    var M;
    e === "search" && ((M = k.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, N, P;
    e === "search" && b >= 0 && ((P = (N = (M = v.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : N.scrollIntoView) == null || P.call(N, { block: "nearest" }));
  }, [e, b]);
  const S = (M) => {
    const N = w[M];
    N && (p(M), r(N.itemId));
  }, x = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = x.includes(e) ? e : "search";
  return /* @__PURE__ */ O("aside", { ref: g, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Ei[T]}`, children: [
    /* @__PURE__ */ O("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: x.map((M) => /* @__PURE__ */ O(G, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        Ei[M],
        M === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ O(Re, { children: [
      /* @__PURE__ */ O("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Ko,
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
              Fc(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(jm(b, w.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: v, className: "reader-finder-list", children: w.map((M, N) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": N === b ? "true" : void 0, onClick: () => S(N), children: [
        /* @__PURE__ */ O("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ h("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function nu(e, t = []) {
  for (const n of e)
    t.push(n), nu(n.children, t);
  return t;
}
const cS = 24, wn = 28, xi = 15;
function ru(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function lS(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: nu(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function uS(e, t) {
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
function dS(e, t) {
  const n = ru(e) > cS, r = Math.max(1, Math.ceil(e.length / wn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= wn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(wn / 2)), o.length - wn);
  return o.slice(s, s + wn);
}
function fS(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const hS = [];
function Pi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var N, P;
  const s = ((N = rt()) == null ? void 0 : N.regions) ?? hS, i = ((P = Mr()) == null ? void 0 : P.currentPage) ?? 1, c = W(() => lS(e, Bm(s)), [e, s]), l = W(() => uS(c, i), [c, i]), u = W(() => dS(c, l), [c, l]), d = ru(c), [f, m] = _(""), w = W(() => fS(c, f), [c, f]), [b, p] = _(() => /* @__PURE__ */ new Set()), k = A(null), g = A(!1), y = () => {
    l.chapterId && !b.has(l.chapterId) && p((E) => new Set(E).add(l.chapterId)), g.current = !0;
  };
  if (D(() => {
    (r || o) && y();
  }, [r, o]), Ce(() => {
    var E, R, C;
    g.current && (g.current = !1, (C = (R = (E = k.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !c.length) return null;
  const v = (E) => p((R) => {
    const C = new Set(R);
    return C.has(E) ? C.delete(E) : C.add(E), C;
  }), S = (E, R) => {
    p((C) => C.has(R) ? C : new Set(C).add(R)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, x = !!f.trim(), T = (E, R) => /* @__PURE__ */ O(
    G,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, R),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ O("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), I = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ O("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-toc-pin", "aria-label": I, title: I, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(yd, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(bd, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    d > xi ? /* @__PURE__ */ O("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(ec, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Ko,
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
      f ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ h(ft, { ...zn, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: k, children: w.length ? w.map((E) => {
      const R = x || b.has(E.id);
      return /* @__PURE__ */ O("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ O("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${E.title}」`,
              onClick: () => v(E.id),
              children: R ? /* @__PURE__ */ h(co, { ...pr, "aria-hidden": !0 }) : /* @__PURE__ */ h(wd, { ...pr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        R ? E.children.map((C) => /* @__PURE__ */ h("div", { children: T(C, E.id) }, C.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ O(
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
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= xi ? "true" : void 0, children: M })
      ]
    }
  );
}
const mS = 0.06, pS = 600;
function gS(e, t, n) {
  return t > 0 && e + t * mS < n;
}
function yS(e, t) {
  const [n, r] = _(!1), o = A(0);
  return Ce(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= pS);
        return;
      }
      const u = [...s.querySelectorAll(xr())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(gS(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${Jo}, .${zt}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const bS = 300;
function wS({ active: e }) {
  const t = rt(), n = A(null), r = yS(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = _(!1), s = A(void 0), i = A(!1), c = r && !o;
  return D(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (w) => {
      var b;
      (b = n.current) != null && b.contains(w.target) || d();
    }, m = (w) => {
      w.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ O(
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
        }, bS));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(Wo, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ O("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(hr, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Ok, {})
        ] })
      ]
    }
  );
}
function vS(e) {
  const [t, n] = _([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ye().loadIssues;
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
function kS(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const SS = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, TS = ["failed", "content", "layout"];
function ES(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function xS(e, t, n) {
  const r = vS(e), [o, a] = _(-1);
  D(() => a(-1), [r]);
  const s = L((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || ES(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, w = kS(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), m(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function PS(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function MS(e) {
  var r, o;
  if (e.shiftKey || PS(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${pc}`)) && !an(t)) return null;
  const n = Number((o = (r = ha(e).target) == null ? void 0 : r.closest(`[${$e}]`)) == null ? void 0 : o.getAttribute($e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function RS({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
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
  }, [e, t]), Ce(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ O("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ O(
      G,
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
    r.map((c) => /* @__PURE__ */ h(kr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function IS({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ O("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const ou = "retainpdf:reader:doc-theme:v1", Mi = "data-reader-doc";
function au() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function AS(e = au()) {
  try {
    return (e == null ? void 0 : e.getItem(ou)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function NS(e, t = au()) {
  try {
    t == null || t.setItem(ou, e);
  } catch {
  }
}
function Ri(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Mi, "dark") : t.removeAttribute(Mi));
}
function _S() {
  const [e, t] = _(() => AS());
  D(() => {
    Ri(e);
  }, [e]), D(() => () => Ri("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return NS(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function LS({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = La(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ O("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ O(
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
    /* @__PURE__ */ h(G, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function $S({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ O("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    TS.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ O("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ O("h4", { children: [
          SS[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(G, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ O("span", { className: "reader-issues-page", children: [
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
function CS(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function OS(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function DS({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ O("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = CS(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ O(
        G,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ O("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ O("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                OS(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function FS({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, w = rt(), b = Mr(), p = (b == null ? void 0 : b.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Re, { children: a ? /* @__PURE__ */ h(
    iS,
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
        LS,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        DS,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h($S, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function BS({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Re, { children: n ? /* @__PURE__ */ h(
    Nv,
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
function zS(e) {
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
const HS = 720;
function US(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= HS;
}
function jS(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function WS(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = _(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = zS({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = em({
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
  const d = A(null);
  return D(() => {
    d.current !== e.viewStateKey && rm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function qS(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = tm(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = _(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && om({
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
function KS() {
  const [e] = _(Qg), t = ly(e), n = oy(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function VS(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function XS(e, t, {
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
  const { session: p, panes: k } = e, g = A(e.currentPage);
  g.current = e.currentPage;
  const y = L(() => g.current, []), v = W(() => ({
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
    w,
    m
  ]), { contributionStore: S, contributions: x, reserveRight: T } = t, I = W(() => ey(x), [x]), M = W(() => ay(x), [x]), N = W(() => ry(x), [x]), P = W(() => ty(x), [x]), E = ny(x);
  return { readerApi: v, contributionStore: S, contributions: x, pageLayers: I, compareVersion: M, textMarks: N, menuSections: P, pointerTakenId: E, reserveRight: T };
}
function YS() {
  try {
    return Ye().translationEdit ?? null;
  } catch {
    return null;
  }
}
const JS = "这本书正在处理（翻译或排版），处理完才能改。", GS = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function ZS({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = YS(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Km(s), l = !t || Nn(t), u = Zm(n), [d, f] = _(""), [m, w] = _(null), [b, p] = _(() => /* @__PURE__ */ new Map()), [k, g] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, v] = _(() => /* @__PURE__ */ new Map()), [S, x] = _({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    w(null), T.drafts.clear(), T.generation.current = null, v(/* @__PURE__ */ new Map()), x({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || c || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((H) => {
      F || f(`${H || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, c, a, s]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let F = !1;
    return a.fetchRevisions(d).then((H) => {
      F || p(Qm(H, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        I || x({ phase: "running", seenActive: !0 });
        return;
      }
      I && x(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const M = W(() => {
    const F = new Map(b);
    if (k.renderedAt === u)
      for (const [H, Z] of k.edits) F.set(H, Z);
    return F;
  }, [b, k, u]), N = L((F) => {
    const H = `${F || ""}`.trim();
    H && w({ itemId: H, page: Vm(H) });
  }, []), P = L(() => w(null), []), E = L((F, H) => {
    g((Z) => {
      const V = new Map(Z.renderedAt === u ? Z.edits : []);
      return V.set(F, H), { renderedAt: u, edits: V };
    }), v((Z) => new Map(Z).set(F, (Z.get(F) || 0) + 1));
  }, [u]), R = L(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      x({ phase: "submitting" });
      try {
        await a.rerender(s), x({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        x({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), C = c ? GS : !l || S.phase === "running" || S.phase === "submitting" ? JS : "";
  return W(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: m,
    select: N,
    close: P,
    memory: T,
    pendingEdits: M,
    savedCounts: y,
    markSaved: E,
    rerender: S,
    startRerender: R
  }), [i, C, a, d, m, N, P, T, M, y, E, S, R]);
}
function QS(e, t) {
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
function eT(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = ZS({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = L((f, m) => {
    $c(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  QS(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, w] of a.savedCounts) f.set(m, (f.get(m) || 0) + w);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const tT = "reader-finder-input";
function nT(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function rT(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!nT(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(tT) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const su = "retainpdf.reader.sidebar.v1", oT = ["search", "bookmarks", "visited", "issues"], aT = 900;
function sT() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(su)) || "{}");
    return { tab: oT.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function iT(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(su, JSON.stringify(e));
  } catch {
  }
}
function cT() {
  const e = `(min-width: ${aT}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function lT(e, t) {
  const [n] = _(sT), [r, o] = _(null), [a, s] = _(n.tab), c = cT(), l = L((x) => {
    o(x), x && s(x);
  }, []);
  D(() => {
    iT({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((x) => x ? null : a), [a]), d = L((x) => {
    o((T) => T === x ? null : x), s(x);
  }, []), [f, m] = _(""), [w, b] = _("");
  D(() => {
    const x = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => b(x), x ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, k] = _(0), g = L(() => {
    l("search"), k((x) => x + 1);
  }, [l]);
  rT(g);
  const y = L(() => {
    c || o(null);
  }, [c]), v = L((x) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: x }), y();
  }, [e.jumpToAnchor, y, t]), S = L((x) => {
    t == null || t("书签"), e.goToPage(x), y();
  }, [e.goToPage, y, t]);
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
    jumpFromFinder: v,
    jumpToPageFromFinder: S
  };
}
const uT = 1500, dT = 30, fT = 450, Ii = { back: [], forward: [], visited: [] };
function iu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, dT);
}
function hT(e, t, n) {
  const r = iu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function mT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function pT(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function gT({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(Ii), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), c = A(null);
  D(() => {
    o(Ii), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => Zt(a.current.shellEl, a.current.pane), []), u = L((b) => Lt(a.current.shellEl, b, "auto", a.current.pane), []), d = L((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), g = k - s.current < uT;
    s.current = k, o((y) => hT(y, { ...p, at: k, source: "跳走前" }, g)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((v) => ({ ...v, visited: iu(v.visited, { ...y, at: Date.now(), source: b }) }));
    }, fT);
  }, [l]), f = L((b, p) => (...k) => {
    d(b), p(...k);
  }, [d]), m = L((b) => {
    const p = l();
    if (!p) return !1;
    const k = mT(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || pT(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const w = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: w };
}
const yT = 250, bT = 6, wT = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function vT(e) {
  const [t, n] = _(null), r = A(e);
  return r.current = e, D(() => {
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
      const k = (y = (g = p.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, wT);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var x, T;
        o = null;
        const v = r.current.here();
        if (!a || !v) return;
        const S = r.current.pause();
        s = { from: v, release: S }, n(v.page), (T = (x = window.getSelection) == null ? void 0 : x.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, yT));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > bT && (l(), a = null);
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
function kT({ page: e }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function ST(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : wc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function TT(e, t) {
  return t === null || e !== t;
}
function ET(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = We(e.viewStateKey), s = ST({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Gt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      TT(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const xT = [];
function PT(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((p, k) => {
    r((g) => ({ ...g, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : xT;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = _(0), u = L((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((g) => g + 1);
  }, []), [d, f] = _(null), m = L((p) => f(p), []), w = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const b = W(() => {
    const p = (k, g) => {
      const y = i.current[k];
      return y && y.url === g ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: w, zoomDocuments: b };
}
const cu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], $a = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], GE = (e) => {
  var t;
  return ((t = cu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, ZE = (e) => {
  var t;
  return ((t = $a.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, MT = Zo.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ O(Re, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Ai = cu.map(({ key: e, label: t }) => ({ value: e, label: t })), Ni = $a.map(({ key: e, label: t }) => ({ value: e, label: t }));
function RT({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = _(!1), i = A(null);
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
  }, [a]), /* @__PURE__ */ O("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(vd, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ O("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Or, { label: "纸", value: e, options: MT, columns: Zo.length, onChange: t }),
      /* @__PURE__ */ O("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Or, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Ai, columns: Ai.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Or, { label: "灯", value: r ? n.lamp : "", options: Ni, columns: Ni.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function lu() {
  const e = ia();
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
const IT = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function AT({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = lu();
  return f ? /* @__PURE__ */ O("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(kl, { ink: f, titles: IT }),
    t || !m ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(Uo, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Xi, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(kd, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Sd, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(RT, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Td, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const NT = 120, _i = 12, _T = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function ir(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function LT(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > _i && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > _i) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (ir(t, o, e.top) || ir(t, o, e.bottom) || ir(t, e.left, a) || ir(t, e.right, a)) return !0;
  }
  return !1;
}
function $T(e, t, n) {
  const r = () => e.querySelectorAll(_T);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, LT(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, NT));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const CT = 5, Qr = [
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
], Li = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function OT({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = s ? "pad" : Lr(t);
  D(() => {
    const v = () => {
      var x, T;
      const S = new Map((((x = e.current) == null ? void 0 : x.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const M = S.get(I.dataset.desk ?? "");
        if (I.hidden = !M, !M) continue;
        const N = `translate(${(M.x - M.w / 2).toFixed(1)}px, ${(M.y - M.h / 2).toFixed(1)}px) rotate(${M.turn.toFixed(3)}rad)`;
        I.style.transform !== N && Object.assign(I.style, { transform: N, width: `${M.w.toFixed(1)}px`, height: `${M.h.toFixed(1)}px` });
      }
    };
    return v(), c(v);
  }, [c, e, a]), D(() => {
    var v;
    return (v = e.current) == null ? void 0 : v.desk.lay(a);
  }, [e, a]), D(() => {
    var v, S;
    (v = e.current) == null || v.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const v = () => {
      var N;
      const x = l.current;
      if (!x) return;
      const [T, I, M] = Mo("var(--bg)", x);
      (N = e.current) == null || N.desk.dress(Object.fromEntries(_r.map((P) => [P, Mo(`var(--${P})`, x)])), T + I + M < 300);
    };
    v();
    const S = new MutationObserver(v);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (v) => {
    if (v === "lamp" || v === "shade") {
      o();
      return;
    }
    if (v === "pad") {
      i(!s);
      return;
    }
    i(!1), t && wl(t, v === "cup" ? null : v);
  }, m = (v) => {
    const S = l.current.getBoundingClientRect();
    return [v.clientX - S.left, v.clientY - S.top];
  }, w = (v) => (S) => {
    var N;
    const x = (N = e.current) == null ? void 0 : N.desk;
    if (S.button > 0 || !x) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, I] = m(S), M = x.footOf(v);
    u.current = { thing: v, x: T, y: I, dx: M[0] - T, dy: M[1] - I, moved: !1 };
  }, b = (v) => {
    var I, M, N;
    const S = u.current, [x, T] = m(v);
    if (!S || !v.buttons) {
      const P = g(v.currentTarget.dataset.desk ?? "", [x, T]);
      v.currentTarget.title = y(P), (I = e.current) == null || I.desk.hover(P);
      return;
    }
    !S.moved && Math.hypot(x - S.x, T - S.y) < CT || (S.moved = !0, (M = l.current) == null || M.setAttribute("data-dragging", "true"), (N = e.current) == null || N.desk.drag(S.thing, x + S.dx, T + S.dy));
  }, p = () => {
    var v, S, x;
    (v = l.current) == null || v.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((x = e.current) == null || x.desk.settle(u.current.thing));
  }, k = (v) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? g(v, [S.x, S.y]) : v);
  }, g = (v, [S, x]) => {
    var T, I;
    return ((T = Qr.find((M) => M.key === v)) == null ? void 0 : T.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, x)) ?? v : v;
  }, y = (v) => {
    var S;
    return v === "lamp" || v === "shade" ? `${n ? Li[r][1] : Li[r][0]}（按住能挪）` : d && (v === d || v === "cup") ? "放回去（Esc）" : ((S = Qr.find((x) => x.key === v)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Qr.filter(({ thing: v }) => v === "pad" ? a : t || v === "lamp").map(({ key: v, thing: S, label: x }) => {
    var I;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": v,
        "aria-label": v === "lamp" ? (I = $a.find((M) => M.key === r)) == null ? void 0 : I.label : x || void 0,
        "aria-hidden": x ? void 0 : !0,
        tabIndex: x ? void 0 : -1,
        "aria-pressed": T ? n : v === "cup" ? void 0 : d === v,
        title: y(v),
        onPointerDown: w(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var M;
          return (M = e.current) == null ? void 0 : M.desk.hover(null);
        },
        onClick: k(v)
      },
      v
    );
  }) });
}
function DT({ stage: e, onFrame: t }) {
  var u;
  const n = (u = rt()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = tu(n, r.page);
  return /* @__PURE__ */ O("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ O("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function FT({ stage: e, bookmarks: t, onFrame: n }) {
  const r = A(null), o = t.map(({ page: s }) => s).join();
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
      G,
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
const je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, cr = 0.03, BT = 5e-3, eo = { wide: 0.03, high: 0.034 }, uu = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ca = (e) => !e.source && !e.anchor.selectedText, zT = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function du(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const HT = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function fu(e, t, n = (je.wide - 2 * je.pad) / je.font, r = je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(HT) ?? []) {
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
const Fn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function hu(e, t, n) {
  const r = (2 * je.pad + Math.max(je.minLines, t) * je.font * je.line) / n, o = e ?? { x: 1 - je.wide / 2 - 0.02, y: 0.04 };
  return { x: Fn(o.x - je.wide / 2, 0, 1 - je.wide), y: Fn(o.y, 0, 1 - r), w: je.wide, h: r };
}
function mu(e, t, n) {
  const r = eo.high / t;
  return { x: n ? 1 - eo.wide : 0, y: Fn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: eo.wide, h: r };
}
function UT({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ca(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: mu(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = fu(du(u.body), o), w = hu(d ? s : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...w, h: Math.max(BT / n, w.h * Math.cos(b * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - cr, y: w.y + w.h - cr / n, w: cr, h: cr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function jT(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function WT({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function qT(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Fn(e.x, 0, 1), y: Fn(e.y, 0, 1) },
    selectedText: ""
  };
}
let lr;
const ur = /* @__PURE__ */ new Map();
function pu(e) {
  const t = ur.get(e);
  if (t !== void 0) return t;
  if (lr ?? (lr = document.createElement("canvas").getContext("2d")), !lr) return [...e].length;
  lr.font = `100px ${uu}`;
  const n = lr.measureText(e).width / 100;
  return ur.size > 5e3 && ur.clear(), ur.set(e, n), n;
}
const $i = 900;
class KT {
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * ($i + 40)}px`, a.pieces = XT(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = $i / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute($e, `${t}`), a.setAttribute(_e, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new An.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: YT(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = VT(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function VT(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Ci(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function XT(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function YT(e, t) {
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
const JT = 420, to = 3, no = 9, gu = 5, GT = 16, ZT = 28, QT = 34, Oi = (e) => e.pointerType === "mouse" ? gu : GT;
class eE {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Oi(t))) {
      Xt(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Xt(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Xt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || WT(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (Xt(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, ro(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Ro[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Xt(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), JT)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > to && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? to : no)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Oi(t), ZT) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? to : no;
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
        a.points = El(a.points, Di(r.x), Di(r.y)), this.changed();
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
      !r && o <= no && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Xt();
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
    if (n.pointEdge([t.clientX, t.clientY], gu)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, ro(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Ci(a.start, n.from.start) ? a.start : n.from.start, i = Ci(n.from.end, a.end) ? a.end : n.from.end;
    ro(s, i);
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
      if (k && Math.hypot(k[0] - t, k[1] - n) < QT) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = Tl(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const Di = (e) => Math.min(1, Math.max(0, e));
function ro(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Xt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const tE = 206, nn = 10, yu = 60;
function nE({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === Qt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(oE, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(rE, { ...f, sheet: Ca(u), children: /* @__PURE__ */ h(rl, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function bu(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? hu(t.point, n, o) : mu(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const vr = (e, t, n) => Math.max(t, Math.min(e, n));
function rE({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = A(null);
  return Ce(() => {
    const s = () => {
      const l = a.current, u = bu(e.current, t, je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${vr(m, nn, d.clientWidth - l.offsetWidth - nn)}px`, l.style.top = `${vr(u.y, nn, d.clientHeight - l.offsetHeight - yu)}px`;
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
function oE({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = A(!1), m = A(!1), w = A(r);
  w.current = r;
  const b = A({ text: u, state: i, shown: s });
  b.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: v } = b.current, S = y.trim();
    try {
      if (!r && S) {
        let { id: x } = await v.create(t, S);
        a.push({ undo: () => v.drop(x), redo: async () => {
          ({ id: x } = await v.create(t, S));
        } });
      } else r && !S ? await v.remove(r.id) : r && S !== r.body && await v.updateBody(r.id, S);
      m.current || v.close();
    } catch {
      f.current = !1;
    }
  }, k = A(p);
  k.current = p;
  const g = A(!1);
  return D(() => {
    s ? g.current = !0 : g.current && k.current();
  }, [s]), D(() => (m.current = !1, () => {
    var y;
    m.current = !0, b.current.text.trim() !== (((y = w.current) == null ? void 0 : y.body) ?? "") && k.current();
  }), []), Ce(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), Ce(() => {
    const y = fu(du((r == null ? void 0 : r.body) ?? ""), pu).length;
    let v = !0;
    const S = () => {
      var R, C, F;
      const I = c.current, M = I == null ? void 0 : I.parentElement, N = bu(e.current, t, y, !0);
      if (!I || !M || (I.style.visibility = N ? "" : "hidden", !N)) return;
      const P = Math.max(N.w, tE);
      if (I.style.width = `${P}px`, I.style.fontSize = `${P / je.wide * je.font}px`, I.style.left = `${vr(N.x + (N.w - P) / 2, nn, M.clientWidth - P - nn)}px`, I.style.top = `${vr(N.y, nn, M.clientHeight - I.offsetHeight - yu)}px`, !v) return;
      v = !1, I.style.setProperty("--from", `${N.w / P}`), (R = l.current) == null || R.focus({ preventScroll: !0 });
      const E = ((C = l.current) == null ? void 0 : C.value.length) ?? 0;
      (F = l.current) == null || F.setSelectionRange(E, E);
    };
    S();
    const x = new ResizeObserver(S);
    c.current && x.observe(c.current);
    const T = n(S);
    return () => {
      x.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ O(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: uu },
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
          qo,
          {
            ref: l,
            rows: je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var v;
              (v = c.current) != null && v.contains(y.relatedTarget) || p();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Tr, { ...zn, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const wu = "retainpdf.reader.notes-up.v1", aE = 260;
function sE() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(wu)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function iE(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(wu, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function cE(e) {
  var p, k;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = A(null), [s] = _(sE), i = A(/* @__PURE__ */ new Map()), c = L((g, y) => {
    if ((s.get(g) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(g) ?? 0);
    const v = s.get(g) ?? 0, S = performance.now(), x = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : aE, T = () => {
      const I = x ? Math.min(1, (performance.now() - S) / x) : 1, M = v + (y - v) * I * I * (3 - 2 * I);
      M > 0 ? s.set(g, M) : s.delete(g), I < 1 ? i.current.set(g, requestAnimationFrame(T)) : (i.current.delete(g), iE([...s.keys()])), t.current.refresh();
    };
    T();
  }, [s]);
  D(() => () => {
    for (const g of i.current.values()) cancelAnimationFrame(g);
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
    const g = (y) => {
      y.key !== "Escape" || $n(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  D(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const g = (v) => {
      var S;
      v.key !== "Escape" || v.defaultPrevented || $n(v.target) || (v.preventDefault(), v.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [f, r]);
  const m = L((g, y = () => !1) => {
    var I;
    const { notes: v, stage: S } = t.current, x = (I = S.current) == null ? void 0 : I.aspectOf(g);
    if (!v || !x) return [];
    const { open: T } = v.state;
    return UT({
      notes: v.state.notes,
      page: g,
      aspect: x,
      right: S.current.onRightHand(g),
      measure: pu,
      hidden: T != null && T.editing ? T.id : null,
      moved: a.current,
      up: (M) => s.get(M) ?? 0,
      pointed: v.pointed && y(v.pointed.serial) ? v.pointed : null
    });
  }, [s]), w = W(() => ({
    at: (g) => jT(m(g.page), g.x, g.y),
    leave: () => {
      var y, v, S;
      const g = (y = t.current.notes) == null ? void 0 : y.state;
      return g != null && g.open ? (g.open.editing ? (S = (v = document.activeElement) == null ? void 0 : v.blur) == null || S.call(v) : g.close(), !0) : !1;
    },
    open: (g) => {
      var S;
      const y = (S = t.current.notes) == null ? void 0 : S.state, v = y == null ? void 0 : y.notes.find((x) => x.id === g);
      v && y.setOpen({ id: g, editing: Ca(v) && !zT(v.body) });
    },
    flip: (g) => c(g, s.get(g) ? 0 : 1),
    stick: (g) => {
      const { notes: y, pane: v, setSheet: S } = t.current;
      S(!1), y == null || y.state.startDraft(qT(g, v, y.versionId));
    },
    drag: (g) => {
      a.current = g, t.current.refresh();
    },
    drop: () => {
      var M, N;
      const g = a.current, { notes: y, history: v } = t.current, S = g && ((M = y == null ? void 0 : y.state.notes.find((P) => P.id === g.id)) == null ? void 0 : M.anchor), x = g && ((N = m(g.page).find((P) => P.id === g.id)) == null ? void 0 : N.box);
      if (a.current = null, !g || !S || !x) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: g.page, itemId: null, point: { x: x.x + x.w / 2, y: x.y } }, I = (P) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(g.id, P);
      };
      I(T), v.push({ undo: () => I(S), redo: () => I(T) });
    }
  }), [m, c, s]), b = L(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: m, forHand: b };
}
const Fi = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Bi = 1600;
function oo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function lE(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function uE({ book: e }) {
  var fe, U;
  const t = ((fe = Mr()) == null ? void 0 : fe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: w, page: b, pageTo: p, paper: k, title: g, shut: y, onShut: v } = e, { bookmarks: S } = La(e.scope), x = A(null), T = A(null), I = A(null), M = A(null), N = lu(), P = A({ tools: N, history: a, pane: r });
  P.current = { tools: N, history: a, pane: r };
  const E = A(/* @__PURE__ */ new Set()), R = L((z) => (E.current.add(z), () => {
    E.current.delete(z);
  }), []), C = A({ serial: 0, over: 0 }), F = A(null), H = A(null), Z = A(e.page);
  Z.current = e.page;
  const V = A(k);
  V.current = k;
  const Y = A(g);
  Y.current = g;
  const [oe, he] = _("loading"), Q = L((z) => (z !== C.current.serial && (C.current = { serial: z, over: performance.now() + Bi }, setTimeout(() => ke.current(), Bi + 20)), performance.now() < C.current.over), []), ke = A(() => {
  }), { on: be, forHand: me } = cE({ notes: N.notes, ink: N.ink, pane: r, history: a, sheet: i, setSheet: c, stage: H, refresh: () => ke.current() }), re = L(() => {
    var j;
    const z = H.current, $ = F.current;
    if (!z || !$) return;
    const K = M.current, J = T.current, se = ((j = globalThis.getSelection) == null ? void 0 : j.call(globalThis)) ?? null, ge = !!(J && (se != null && se.rangeCount) && !se.isCollapsed && J.contains(se.getRangeAt(0).startContainer)) ? Nr(se) : [], ce = K != null && K.marking ? "mark" : "pick";
    z.setMarks((te) => {
      var xe, He;
      const le = be(te, Q), Te = P.current.tools.paint(te, P.current.pane).map((Me) => Me.kind === "highlight" && Me.pointed && !Q(Me.pointed) ? { ...Me, pointed: void 0 } : Me);
      ((xe = K == null ? void 0 : K.live) == null ? void 0 : xe.page) === te && Te.push({ kind: "stroke", id: `live-${K.live.stroke.points.length}`, ...K.live.stroke });
      const ie = (He = ge.find((Me) => Me.page === te)) == null ? void 0 : He.rects;
      if (!Te.length && !ie && !le.length) return null;
      const we = !!(K != null && K.touch && !K.marking && ge.length === 1), Le = JSON.stringify([
        Te.map((Me) => Me.kind === "highlight" ? [Me.id, Me.pointed ?? 0, Me.rects.length] : [Me.id, Me.color, Me.points.length]),
        (ie == null ? void 0 : ie.map((Me) => [Me.x, Me.y, Me.w, Me.h].map((Je) => +Je.toFixed(5)))) ?? null,
        ce,
        we,
        le
      ]);
      return { paints: Te, notes: le, selection: ie ? { rects: ie, tone: ce, ends: we } : null, key: Le };
    }, (te) => yl(`var(--${te})`, $));
  }, [be, Q]);
  ke.current = re, D(() => {
    const z = F.current;
    if (!z || !n || t < 1) return;
    let $ = null, K = !1;
    he("loading");
    const J = Fi(z.clientWidth), se = new ResizeObserver(() => {
      Object.assign(J, Fi(z.clientWidth)), $ == null || $.resize();
    }), ae = $T(x.current.parentElement, z, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: ie, y: we, w: Le, h: xe }) => ({ left: ie - Le / 2, right: ie + Le / 2, top: we - xe / 2, bottom: we + xe / 2 }))
    }), ge = () => $ == null ? void 0 : $.setBackground(getComputedStyle(z).backgroundColor), ce = new MutationObserver(ge);
    (async () => {
      const [{ BookStage: ie }, we] = await Promise.all([import("./book-stage-CDKPVM6q.js"), lE(n, t)]);
      if (K) return;
      $ = H.current = new ie({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: we,
        room: J,
        onPage: m,
        onZoom: w,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var xe;
          return (xe = x.current) == null ? void 0 : xe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const xe of E.current) xe();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), ae.check();
        },
        page: Z.current,
        onShut: v,
        paper: V.current,
        title: Y.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Le = I.current = new KT(T.current, P.current.pane, n);
      M.current = new eE($, Le, () => ({
        notes: me(),
        ink: P.current.tools.ink,
        marker: P.current.tools.marker,
        history: P.current.history,
        pane: P.current.pane
      }), re), o.current = {
        goToPage: (xe) => $ == null ? void 0 : $.goToPage(xe),
        turn: (xe) => $ == null ? void 0 : $.turn(xe),
        zoomBy: (xe) => $ == null ? void 0 : $.zoomBy(xe),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (xe) => $ == null ? void 0 : $.desk.setLight(xe),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), re(), se.observe(z), ce.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), he("ready");
    })().catch((ie) => {
      K || (console.warn("[reader] 书本没打开：", ie), he("failed"));
    });
    const j = (ie) => {
      ie.preventDefault();
      const { deltaX: we, deltaY: Le, deltaMode: xe, ctrlKey: He, metaKey: Me } = ie;
      $ == null || $.wheel({ ...oo(ie, z), deltaX: we, deltaY: Le, deltaMode: xe, ctrlKey: He, metaKey: Me });
    }, te = (ie) => {
      var Le;
      if (ie.defaultPrevented || ie.metaKey || ie.ctrlKey || ie.altKey || ie.shiftKey || ie.key !== "ArrowLeft" && ie.key !== "ArrowRight") return;
      const we = ie.target;
      (Le = we == null ? void 0 : we.closest) != null && Le.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || $n(we) || (ie.preventDefault(), $ == null || $.turn(ie.key === "ArrowRight" ? 1 : -1));
    }, le = x.current;
    le == null || le.addEventListener("wheel", j, { passive: !1 });
    const Te = le ? Xc(le, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const ie = $.takeHold();
      return { move: (we, Le) => $ == null ? void 0 : $.carry(ie, we, Le), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", te), () => {
      var ie, we;
      K = !0, se.disconnect(), ce.disconnect(), ae.stop(), le == null || le.removeEventListener("wheel", j), Te == null || Te(), window.removeEventListener("keydown", te), o.current = null, v(!1), (ie = M.current) == null || ie.drop(), M.current = null, (we = I.current) == null || we.clear(), I.current = null, H.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, m, v, w, re, me, e.scope]), D(() => {
    var z;
    oe === "ready" && ((z = H.current) == null || z.setPaper(k));
  }, [oe, k]), D(() => {
    var z;
    oe === "ready" && ((z = H.current) == null || z.setTitle(g));
  }, [oe, g]);
  const Pe = (U = N.ink) == null ? void 0 : U.setTool;
  D(() => {
    var z, $, K;
    y && ((z = M.current) == null || z.drop(), Pe == null || Pe(null), c(!1), I.current && ((K = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || K.removeAllRanges()));
  }, [y, Pe, c]), D(() => {
    var z;
    oe === "ready" && ((z = I.current) == null || z.show(b === p ? [b] : [b, p]).catch(() => {
    }));
  }, [oe, b, p, n]), D(re, [re, N, oe]), D(() => {
    let z = 0;
    const $ = () => {
      cancelAnimationFrame(z), z = requestAnimationFrame(re);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(z), document.removeEventListener("selectionchange", $);
    };
  }, [re]), D(() => {
    const z = x.current;
    if (z)
      return mw(z, {
        flatten: ($, K) => {
          var j, te;
          const J = F.current, se = J == null ? void 0 : J.getBoundingClientRect(), ae = se && ((j = H.current) == null ? void 0 : j.spotAt($ - se.left, K - se.top)), ge = ae && ((te = I.current) == null ? void 0 : te.slotOf(ae.page));
          if (!ge) return null;
          const ce = ge.slot.getBoundingClientRect();
          return { target: ge.slot, clientX: ce.left + ae.x * ce.width, clientY: ce.top + ae.y * ce.height };
        },
        project: ($) => {
          var j, te, le;
          const K = [...((j = T.current) == null ? void 0 : j.children) ?? []].find((Te) => {
            const ie = Te.getBoundingClientRect();
            return $.left < ie.right && $.right > ie.left;
          }), J = K && dn(K), se = (te = F.current) == null ? void 0 : te.getBoundingClientRect();
          if (!J || !se) return null;
          const ae = [];
          for (const Te of [$.left, $.right])
            for (const ie of [$.top, $.bottom]) {
              const we = (le = H.current) == null ? void 0 : le.pointOf(J.page, (Te - J.left) / J.width, (ie - J.top) / J.height);
              if (!we) return null;
              ae.push(we);
            }
          const ge = ae.map((Te) => Te[0] + se.left), ce = ae.map((Te) => Te[1] + se.top);
          return { left: Math.min(...ge), right: Math.max(...ge), top: Math.min(...ce), bottom: Math.max(...ce) };
        }
      });
  }, []), D(() => {
    const z = F.current, $ = (K) => {
      var J;
      (J = M.current) != null && J.dragged && K.stopPropagation();
    };
    return z == null || z.addEventListener("click", $), () => z == null ? void 0 : z.removeEventListener("click", $);
  }, [n]);
  const pe = (z) => ($) => {
    var le;
    const K = M.current;
    if (!K || $.button > 0) return;
    if (z === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: Te, clientY: ie } = oo($, $.currentTarget);
      (le = H.current) == null || le.desk.point(z === "up" ? null : [Te, ie]);
    }
    const { pointerId: J, pointerType: se, buttons: ae, width: ge, height: ce, timeStamp: j, type: te } = $;
    K[z]({ pointerId: J, pointerType: se, buttons: ae, width: ge, height: ce, timeStamp: j, type: te, ...oo($, $.currentTarget) });
  };
  return /* @__PURE__ */ O("div", { ref: x, className: "reader-book", "data-reader-book": oe, onPointerMoveCapture: (z) => {
    var K, J;
    const $ = z.pointerType === "touch" ? null : (K = F.current) == null ? void 0 : K.getBoundingClientRect();
    $ && ((J = H.current) == null || J.desk.point([z.clientX - $.left, z.clientY - $.top]));
  }, onPointerLeave: () => {
    var z, $;
    !((z = N.ink) != null && z.tool) && !i && (($ = H.current) == null || $.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: F,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": y ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: pe("down"),
        onMouseDown: (z) => {
          var $;
          ($ = M.current) != null && $.dragged && z.preventDefault();
        },
        onPointerMove: pe("move"),
        onPointerUp: pe("up"),
        onPointerCancel: pe("up"),
        onPointerLeave: () => {
          var z;
          return (z = M.current) == null ? void 0 : z.leave();
        }
      },
      dr(n)
    ),
    oe === "ready" ? /* @__PURE__ */ h(FT, { stage: H, bookmarks: S, onFrame: R }, `flags-${dr(n)}`) : null,
    oe === "ready" ? /* @__PURE__ */ h(OT, { stage: H, ink: N.ink, lit: s, lamp: u, onLamp: l, pad: !!N.notes, sheet: i, onSheet: c, onFrame: R }, `desk-${dr(n)}`) : null,
    oe === "ready" ? /* @__PURE__ */ h(DT, { stage: H, onFrame: R }, `edge-${dr(n)}`) : null,
    oe === "ready" && N.notes ? /* @__PURE__ */ h(nE, { stage: H, notes: N.notes, history: a, pages: [b, p], onFrame: R }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    oe === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: oe === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const ao = /* @__PURE__ */ new WeakMap();
let dE = 1;
function dr(e) {
  return e ? (ao.has(e) || ao.set(e, dE++), ao.get(e)) : 0;
}
function fE(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  D(() => {
    var i, c;
    if (!e || !t) return;
    let s = !1;
    return Promise.resolve((c = (i = Ye()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      s || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]);
  const a = r.documentId === t ? r.title : "";
  return (lc(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function hE(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, a] = _(0), s = L(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = L((m, w, b) => {
    const p = m.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), s());
  }, [s]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const m = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || $n(w.target) || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const mE = 350, pE = 300, gE = 1200;
function yE({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = _(() => {
    var $;
    return (($ = We(n)) == null ? void 0 : $.book) === !0;
  });
  D(() => {
    var $;
    return d((($ = We(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, m = fE(f, e, t), [w, b] = _(() => {
    var $;
    return (($ = We(n)) == null ? void 0 : $.bookPaper) ?? ts;
  });
  D(() => {
    var $;
    return b((($ = We(n)) == null ? void 0 : $.bookPaper) ?? ts);
  }, [n]);
  const p = L(($) => {
    _t(n, { bookPaper: $ }), b($);
  }, [n]), [k, g] = _(i), y = A(k);
  y.current = k;
  const [v, S] = _(i), [x, T] = _(1), [I, M] = _(!1), [N, P] = _(!1), [E, R] = _("desk"), [C, F] = _("day"), [H, Z] = _(!1);
  D(() => Z(!1), [f, o, n]);
  const [V, Y] = _(!1), oe = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleShut();
  }, [l]), he = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleLamp();
  }, [l]), Q = L(($) => {
    var K;
    return (K = l.current) == null ? void 0 : K.setLight($);
  }, [l]), ke = L(($) => {
    P($.lit), R($.lamp), F($.window);
  }, []), be = hE(f, `${n}:${o}`), me = A({ page: i, goToPage: c, syncedAt: -1 / 0 });
  me.current.page = i, me.current.goToPage = c;
  const re = A(void 0), Pe = L(($) => {
    $ ? (g(me.current.page), T(1)) : re.current && (clearTimeout(re.current), re.current = void 0, g((K) => (queueMicrotask(() => me.current.goToPage(K)), K))), _t(n, { book: $ }), d($);
  }, [n]), pe = L(() => Pe(!u), [Pe, u]), ne = L(($, K) => {
    g($), S(K);
    const J = vn($, "cover") === vn(y.current, "cover");
    y.current = $, !J && (clearTimeout(re.current), re.current = setTimeout(() => {
      re.current = void 0, vn($, "cover") !== vn(me.current.page, "cover") && (me.current.syncedAt = performance.now(), me.current.goToPage($));
    }, mE));
  }, []);
  D(() => () => clearTimeout(re.current), []), D(() => {
    if (!f) return;
    l.current || g(i);
    const $ = setTimeout(() => {
      var K;
      re.current || performance.now() - me.current.syncedAt < gE || (K = l.current) == null || K.goToPage(i);
    }, pE);
    return () => clearTimeout($);
  }, [i, f, l]);
  const fe = a[o], [U, z] = _(null);
  return D(() => {
    if (z(null), !f || fe || o !== "translated") return;
    let $ = !1;
    return s().then((K) => {
      $ || z(K);
    }), () => {
      $ = !0;
    };
  }, [f, fe, o, s]), W(
    () => ({ on: f, title: m, pane: o, pdf: fe ?? U, page: k, pageTo: Math.max(k, v), zoom: x, desk: I, lit: N, sheet: H, setSheet: Z, shut: V, onShut: Y, toggleShut: oe, scope: n, paper: w, setPaper: p, history: be, handle: l, setOn: Pe, toggle: pe, toggleLamp: he, onPage: ne, onZoom: T, onDesk: M, lamp: E, window: C, setLight: Q, onLight: ke }),
    [f, m, o, fe, U, k, v, x, I, N, H, V, oe, n, w, p, be, l, Pe, pe, he, ne, E, C, Q, ke]
  );
}
const bE = ["ask"], wE = ["ink"], vE = { crop: "截图：书本里还不能用" };
function kE() {
  const e = hm(), { boot: t, panes: n, session: r } = e, o = gT({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = vT(o), i = A(null), c = L((Se, ze, St = "跳转") => {
    var Da;
    a(St), (Da = i.current) == null || Da.goToPage(Se), e.goToPage(Se, ze);
  }, [a, e.goToPage]), l = L((Se, ze, St = "跳转") => {
    a(St), e.jumpToAnchor({ block_id: Se }, ze);
  }, [a, e.jumpToAnchor]), u = L((Se) => c(Se, void 0, "目录"), [c]), d = L((Se) => l(Se, void 0, "目录"), [l]), f = L((Se) => c(Se, void 0, "页码"), [c]), m = eS(e.viewStateKey), w = m.panel, b = m.setPanel, p = w !== null, k = KS(), { reserveRight: g } = k, y = p || g > 0, v = w ? O0(w) : 0, S = p ? v : g, x = lT(e, a), { finder: T, findTerm: I } = x, M = !!T && x.pinned, [N, P] = _(!1), E = N && x.pinned, R = L(() => {
    b(null);
  }, []);
  VS(g, w, R);
  const { liveTranslationVisible: C, setLiveTranslationVisible: F, paneComposition: H, liveToggles: Z, sourceViewOnly: V, visiblePdfMode: Y } = WS(
    e,
    p,
    US(e.shell.shellWidth, y || M || E)
  );
  ET(e, V);
  const oe = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: he, toggleDocDark: Q } = _S(), { latestLivePage: ke, jumpToLatestLivePage: be, offerCompletion: me, setCompletionDismissedKey: re, sourcePaneAction: Pe } = qS(e, {
    liveTranslationVisible: C,
    setLiveTranslationVisible: F,
    liveToggles: Z,
    sourceViewOnly: V,
    visiblePdfMode: Y
  }), pe = L((Se) => {
    const ze = jS(Se, e.liveTranslationAvailable);
    ze !== null && F(ze), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ne = L((Se) => {
    b(Se);
  }, []), [fe] = _(oS), U = L((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), z = L((Se) => l(Se, void 0, "待改"), [l]), $ = xS(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [K, J] = _(null), se = l, { bookmarks: ae, onPdfOutline: ge, onPdfDocument: ce, zoomItem: j, setZoomItem: te, zoomBlock: le, closeZoom: Te, zoomDocuments: ie } = PT(e), { blockEdit: we, editBlock: Le, revisedBlocks: xe } = eT(e, Y, fe), [He, Me] = _(null), Je = L(() => Me(null), []), it = cw({ documentId: r.documentId, jobId: r.jobId }), [ot, mt] = _(!1), Be = ot ? null : r.translatedLayout, Ke = e.sessionFiles.translatedUrl, Ve = A(null), Ge = L(() => {
    var Se;
    if (!Ke) return Promise.resolve(null);
    if (((Se = Ve.current) == null ? void 0 : Se.url) !== Ke) {
      const ze = cc(Ke).catch((St) => (console.warn("[reader] 译文 PDF 没读到：", St), Ve.current = null, null));
      Ve.current = { url: Ke, promise: ze };
    }
    return Ve.current.promise;
  }, [Ke]), ye = yE({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: Y !== "compare" && e.showHud,
    pane: Y === "translated" ? "translated" : "source",
    documents: ie,
    loadTranslatedPdf: Ge,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), jt = L(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  wm({
    toggleDocDark: ye.on ? void 0 : Q,
    mode: Y,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ye.on ? i : void 0,
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ye.on ? "cover" : e.layoutSpread,
    toggleSpread: jt,
    enabled: e.showHud
  });
  const q = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: ot,
      setUsePdf: mt,
      layout: Be,
      loadPdf: Ge
    }),
    [r.translatedLayout, ot, Be, Ge]
  ), {
    readerApi: B,
    contributionStore: X,
    contributions: ee,
    pageLayers: ue,
    compareVersion: Ee,
    textMarks: de,
    menuSections: Ae,
    pointerTakenId: Fe
  } = XS(e, k, {
    translationVersions: it,
    bookmarks: ae,
    regionHover: fe,
    assistantPanel: w,
    closeAssistant: R,
    openAssistant: ne,
    visiblePdfMode: Y,
    changeWorkspace: pe,
    jumpToBlockIn: se,
    zoomDocuments: ie,
    editBlock: we.available && !we.blockedReason ? Le : null,
    translatedPane: q,
    panelHost: K,
    goToPage: c
  }), Oa = !!Fe, [vu, ku] = _([]), Su = W(() => ({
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
    regionHover: fe,
    jumpToBlock: U,
    revisedBlocks: xe,
    onPdfOutline: ge,
    onPdfDocument: ce,
    zoomBlock: le,
    textMarks: de,
    pageLayers: ue,
    editBlock: we.available ? Le : void 0,
    blockEdit: we,
    editShowsSource: Y !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: Ee,
    translatedLayout: Be,
    pointerTaken: Oa,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: V,
    download: e.download,
    goToPage: f,
    assistant: { select: ne, close: R },
    docDark: he,
    toggleDocDark: Q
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
    fe,
    U,
    xe,
    ge,
    ce,
    le,
    de,
    ue,
    we,
    Le,
    Y,
    T,
    I,
    Ee,
    Be,
    Oa,
    e.sourceOnly,
    V,
    e.download,
    f,
    ne,
    R,
    he,
    Q
  ]), Tu = W(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), Eu = [
    mc,
    `is-workspace-${oe}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    H.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(iy, { api: B, store: X, children: /* @__PURE__ */ h(cg, { value: Su, hud: Tu, children: /* @__PURE__ */ O(
    "div",
    {
      className: Eu,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": oe,
      "data-pointer-taken": Fe || void 0,
      onContextMenu: (Se) => {
        const ze = MS(Se);
        if (!ze) return;
        const St = [
          ...bw(),
          ...Ps(ee, { ...ha(Se), page: ze.page })
        ];
        !St.length && !Ae.length || (Se.preventDefault(), ku(St), Me(ze));
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ h(Pi, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: P }) : null,
          /* @__PURE__ */ h(FS, { state: x, bookmarkScope: e.viewStateKey, issues: $, journal: o, outline: ae }),
          /* @__PURE__ */ O("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              Zg,
              {
                mode: Y,
                documentReady: !!r.jobId,
                sourceViewOnly: V,
                onModeChange: pe,
                compareExtra: /* @__PURE__ */ h(hr, { place: "compare" }),
                liveTranslation: Z.topBarPill ? {
                  visible: C,
                  state: e.liveTranslation,
                  onToggle: () => F((Se) => !Se),
                  latestPage: C ? ke : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: be
                } : null,
                completion: me ? {
                  onOpenCompare: () => {
                    re(e.viewStateKey), pe("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Pm, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ h(Pi, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: N, onPinChange: P }),
            /* @__PURE__ */ h(wS, { active: w }),
            /* @__PURE__ */ h(Tw, { menuItemsAt: (Se) => Ps(ee, Se) }),
            /* @__PURE__ */ h(
              Ug,
              {
                paneComposition: H,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: v,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Pe
              }
            ),
            ye.on ? /* @__PURE__ */ h(uE, { book: ye }) : null,
            /* @__PURE__ */ h(Pk, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              Qk,
              {
                mode: Y,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(sS, { open: T, onToggle: x.toggleSidebar, issueCount: $.issues.length }),
                leftSlot: /* @__PURE__ */ h(IS, { edit: we }),
                askSlot: /* @__PURE__ */ h(hr, { place: "side", only: bE }),
                toolsSlot: /* @__PURE__ */ h(hr, { place: "bottom", without: ye.on ? wE : void 0, off: ye.on ? vE : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Y !== "compare", onToggle: jt },
                book: {
                  on: ye.on,
                  available: Y !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  shut: ye.shut,
                  tray: /* @__PURE__ */ h(AT, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, light: { lamp: ye.lamp, window: ye.window }, onLight: ye.setLight, paper: ye.paper, onPaper: ye.setPaper, shut: ye.shut, onShut: ye.toggleShut }),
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
          /* @__PURE__ */ O(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(F0, { active: w }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: J })
              ]
            }
          )
        ] }),
        p && !v ? /* @__PURE__ */ h(Ek, {}) : null,
        /* @__PURE__ */ h(
          BS,
          {
            session: r,
            zoomDocuments: ie,
            translatedLayout: Be,
            zoomItem: j,
            setZoomItem: te,
            closeZoom: Te,
            visiblePdfMode: Y
          }
        ),
        /* @__PURE__ */ h(RS, { menu: He, onClose: Je, actions: vu, sections: Ae }),
        /* @__PURE__ */ h(Oy, { extensions: $r }),
        /* @__PURE__ */ h(rS, {}),
        /* @__PURE__ */ h(kT, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function QE() {
  return /* @__PURE__ */ h(kE, {});
}
export {
  By as A,
  HE as B,
  BE as C,
  rt as D,
  Om as E,
  ZE as F,
  GE as G,
  je as H,
  Ro as I,
  uu as J,
  jy as N,
  WE as P,
  QE as R,
  kE as a,
  Ml as b,
  zy as c,
  ga as d,
  XE as e,
  Al as f,
  Zs as g,
  Dv as h,
  qE as i,
  KE as j,
  VE as k,
  zE as l,
  Ib as m,
  cl as n,
  Fc as o,
  JE as p,
  My as q,
  bv as r,
  YE as s,
  Py as t,
  Ze as u,
  Ir as v,
  UE as w,
  jE as x,
  qa as y,
  Dy as z
};
//# sourceMappingURL=ReaderApp-D-Z4ykJQ.js.map

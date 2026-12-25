var wu = Object.defineProperty;
var _a = (e) => {
  throw TypeError(e);
};
var vu = (e, t, n) => t in e ? wu(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ct = (e, t, n) => vu(e, typeof t != "symbol" ? t + "" : t, n), La = (e, t, n) => t.has(e) || _a("Cannot " + n);
var dn = (e, t, n) => (La(e, t, "read from private field"), n ? n.call(e) : t.get(e)), $a = (e, t, n) => t.has(e) ? _a("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ca = (e, t, n, r) => (La(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as O, jsx as h, Fragment as Ae } from "react/jsx-runtime";
import { useState as _, useEffect as D, useMemo as W, useCallback as L, useRef as A, useLayoutEffect as De, memo as cn, createContext as Dt, useContext as wt, Fragment as br, forwardRef as ku, useImperativeHandle as Co, useSyncExternalStore as Ft, Component as Su, Suspense as wr, lazy as Dn, useId as $i } from "react";
import { pdfjs as In, Page as Tu, Document as Eu } from "react-pdf";
import { requireAdapter as ln, getReaderAdapters as Qe } from "./adapters.js";
import { resolveReaderDownloadName as xu, resolveReaderDownloadUrls as Mu, READER_PROGRESS_COPY as mt, trimString as dr, READER_DOWNLOAD_ACTIONS as Pu, disabledReason as Ru } from "./runtime/state.js";
import { r as Iu, b as Au } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as no, isFinishedJobStatus as An } from "@retainpdf/domain/job";
import { n as Ci, d as Nu, f as Nr, k as Oa, b as _u, c as Lu, j as Xe, p as st, g as $u, l as at, i as Oi, e as Cu } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Ou } from "@retainpdf/api/documents";
import { isReaderTransportError as Du, createReaderTransportError as Fu } from "./contracts.js";
import { toast as ro, Toaster as Bu } from "sonner";
import { BackIcon as Di, BAR_ICON as ve, EditIcon as Fi, ITEM_ICON as Ie, EnlargeIcon as zu, DoneIcon as Nn, CloseIcon as ft, CopyIcon as Oo, UpIcon as Hu, DownIcon as Uu, HistoryIcon as ju, LoadingIcon as Wu, SourceIcon as Bi, CompareIcon as zi, TranslatedIcon as Hi, LiveIcon as qu, ArrowDownIcon as Ku, FinishedIcon as Vu, StickyIcon as Do, SMALL_ICON as Fn, AskIcon as Fo, DeleteIcon as vr, AnnotateIcon as Bn, AttachPageIcon as Xu, CropIcon as Yu, VersionsIcon as Ju, HighlightIcon as Gu, HtmlPageIcon as Zu, UndoIcon as Ui, InkIcon as Da, MarkdownIcon as Qu, QuizIcon as ed, PrevIcon as Bo, NextIcon as ji, ZoomOutIcon as Wi, ZoomInIcon as qi, PlayIcon as td, TraceIcon as nd, HelpIcon as Ki, DownloadIcon as rd, BookmarkedIcon as od, BookmarkIcon as ad, MoreIcon as sd, CaretIcon as oo, CARET_ICON as fr, SpreadIcon as id, BookIcon as cd, DocDarkOnIcon as ld, DocDarkIcon as ud, SearchIcon as Vi, PinnedIcon as dd, PinIcon as fd, CaretRightIcon as hd, PapersIcon as md, RedoIcon as pd, LampIcon as gd, ClosedBookIcon as yd } from "@retainpdf/icons";
import { Button as G, Textarea as zo, IconButton as At, Input as Ho, SegmentedControl as _r } from "@retainpdf/ui";
import { e as Xi, m as bd, a as Yi, c as wd } from "./markdown-math-B8jhIfTG.js";
import { createPortal as kr } from "react-dom";
import { recordsOf as vd, buildMaterial as kd, createIndexedDbStore as Sd } from "@retainpdf/quiz";
const Td = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Ed = "", xd = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Uo = (e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, xE = (...e) => {
  var n;
  return (((n = Qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, ME = () => {
  var e, t;
  return ((t = (e = Qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, pt = () => ln("defaultReaderDataPort"), Fa = () => ln("defaultReaderPageConfigPort"), Ba = {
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
}, Ji = {
  messageTargetOrigin: () => Fa().messageTargetOrigin(),
  readerJobId: () => Fa().readerJobId()
}, Gi = () => {
  var e;
  return ((e = Qe()) == null ? void 0 : e.liveTranslation) ?? null;
}, rn = () => {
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
    fetchDocumentByJobId: (...n) => ln("fetchDocumentByJobId")(...n),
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
}, Md = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Pd = () => {
  var e, t;
  return ((t = (e = Qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Rd = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Id = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? xu(...e);
}, Ad = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Mu(...e);
}, Nd = (...e) => ln("downloadProtectedResource")(...e), _d = (...e) => ln("failDownloadToast")(...e), PE = (e, t) => ln("resolveMarkdownAssetUrl")(e, t), za = "/api/v1", Zi = 2 * 1024 * 1024, Ld = [500, 2e3];
function Qi(e, { onFailure: t, retryDelays: n = Ld } = {}) {
  const r = new In.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Ha = !1;
function ec() {
  if (Ha)
    return;
  const e = rn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (In.GlobalWorkerOptions.workerSrc = e, Ha = !0);
}
const $d = 48 * 1024 * 1024;
function Cd(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Od = 2, Ze = /* @__PURE__ */ new Map();
function ao(e, t) {
  Ze.delete(e), Ze.set(e, t);
}
function Ua(e) {
  if (Ze.size < Od) return;
  const t = Ze.keys().next().value;
  t && Ze.delete(t);
}
async function Dd(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function jo(e, t = rn().fetchProtected, n = {}) {
  var u, d, f, m, v, b, p, k, g;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ze.has(r)) {
    const y = Ze.get(r);
    return ao(r, y), y;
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
    const w = await Dd(s);
    throw w && (y.reason = w), y;
  }
  const i = Fd(r, s, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return Ua(), Ze.set(r, y), y;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (g = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || g.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ze.has(r) ? ao(r, l) : (Ua(), Ze.set(r, l)), l;
}
function Fd(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < $d ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Bd = { file: null, loading: !1, error: "" }, zd = { file: null, loading: !0, error: "" };
function Hd(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = _(null);
  if (D(() => {
    if (t || !n) return;
    const s = Ze.get(n);
    if (s) {
      ao(n, s);
      return;
    }
    const i = new AbortController();
    return jo(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Bd;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ze.get(n);
  return a ? { file: a, loading: !1, error: "" } : zd;
}
async function tc(e, t) {
  ec();
  const n = await jo(Uo(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = rn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Zi,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await In.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = In.getDocument({ ...o, range: Qi(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Ud() {
  const e = () => {
    var r;
    return Iu(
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
function jd() {
  const e = Ud(), t = W(() => Rd(Ji), [e]), n = W(() => Pd(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Wd(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", v = n || f, [b, p] = _({
    jobId: "",
    documentId: ""
  }), k = b.jobId === v ? b.documentId : "", g = t || k, y = !!t && !v, [w, S] = _(null), M = (w == null ? void 0 : w.sessionIdentity) === r && w.documentId === g ? w : null, E = y || !!M, I = L((N) => {
    const x = `${N.documentId || ""}`.trim();
    if (!x || a.current && a.current !== x) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: x
      });
    else if (!a.current)
      return;
    const T = `${N.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((N) => N && N.sessionIdentity !== r ? null : N);
  }, [r]);
  const P = L((N) => {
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
        p((x) => x.jobId === N.jobId && x.documentId === N.documentId ? x : { jobId: N.jobId, documentId: N.documentId });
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
    sessionJobId: v,
    resolvedJobDocument: b,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: g,
    sourceOnly: y,
    committedDocumentSource: w,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: M,
    sourceViewOnly: E,
    refreshCommittedDocument: I,
    applyIdentityEvent: P
  };
}
function ja(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function qd(e) {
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
function Wa(e, t) {
  return Uo(no(e, t));
}
function nc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Kd(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !nc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function so({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: xd.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ji.messageTargetOrigin()
    );
  } catch {
  }
}
function hr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), so({ percent: t, text: n, stage: r });
}
function Vd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = _(null), [l, u] = _(null), [d, f] = _(""), [m, v] = _(0), b = d === n ? i : null, p = d === n ? l : null, k = ja(b), g = An(k), y = L(() => {
    v((P) => P + 1);
  }, []), w = L((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = L((P) => {
    c(null), u(null), f(P);
  }, []), M = A(""), E = A(""), I = L(async () => {
    const P = o.current;
    if (!P || M.current === P) return;
    const N = Ge().loadJobPayload;
    if (typeof N != "function") return;
    const x = a.current.value;
    M.current = P;
    try {
      const T = await N(P);
      if (s.current || a.current.value !== x || o.current !== P || !T || typeof T != "object")
        return;
      const R = ja(T);
      c(T), f(r.current), !An(R) && E.current === P && (E.current = ""), R === "succeeded" && E.current !== P && (E.current = P, v((C) => C + 1));
    } catch {
    } finally {
      M.current === P && (M.current = "");
    }
  }, []);
  return D(() => {
    E.current = "";
  }, [n]), D(() => {
    if (!t || g || !b) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(P);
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
    publishPayload: w,
    clearPayload: S
  };
}
function io(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Xd(e, t) {
  e(t), io(t);
}
function Yd(e) {
  const [t, n] = _(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), io(a));
  }, [e]), o = L((a) => {
    Xd(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), io(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function qa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Jd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: qa(n.active_job_id),
    activeVersionId: qa(n.active_version_id)
  };
}
function Gd(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Zd(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Qd(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const ef = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function tf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = ef.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function nf(e) {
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
async function co(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  hr(s, r, n, "download");
  const i = await jo(t, rn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (hr(s, o, n, "download"), i);
}
async function rf(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  hr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    co({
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
    co({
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
function of(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function af({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Ou,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(of(o.href, t, a)), !0);
}
function sf(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Ce = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Wo = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ce(t[0]), Ce(t[1]), Ce(t[2])];
};
function fn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function rc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ce(t.index));
  if (n < 0 || !(Ce(t.width) > 0) || !(Ce(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Ce) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Wo(c.fill) }] : [];
  }), o = Ka(t.blocks), a = Lr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Lr([c.cover])[0] ?? null, rules: Lr(c.rules), blocks: Ka(c.blocks) }] : [];
  });
  return { index: n, width: Ce(t.width), height: Ce(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Lr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ce) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Wo(n.fill) }] : [];
  });
}
function Ka(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Ce(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Ce(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Ce(l.w),
          h: Ce(l.h),
          d: Ce(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Ce(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Ce(s.x), baseline: Ce(s.baseline), width: Ce(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Wo(n.color), lines: o }];
  });
}
function cf(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = rc(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function lf(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ce(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return cf(a, o);
}
const uf = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), df = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function ff(e) {
  const t = `${e || ""}`.trim();
  return uf.has(t) ? t : "not_kept";
}
const Va = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, hf = (e) => `RPR ${e}`;
async function lo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Va(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: ff(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const g = k, y = Math.floor(Ce(g.index));
    y >= 0 && c.set(y + 1, `${g.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const g = k;
    return g.family && g.url ? [{ key: `${g.key || ""}` || void 0, family: hf(`${g.family}`), weight: Ce(g.weight) || 400, url: `${g.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Ce(k))) : [], m = d != null && d.url ? {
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
      return y || (y = n(g).then(async (w) => w.ok ? rc(Va(await w.json())) : null).catch(() => null), v.set(k, y)), y;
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
function mf(e, t = fetch) {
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
function oc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Xa = /* @__PURE__ */ new Set();
async function pf(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Xa.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Xa.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function ac(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await pf(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function gf() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const yf = 5e3, bf = 360;
function sc() {
  try {
    const e = Ba.fetchProtected;
    return {
      apiPrefix: Ba.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Uo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function wf(e, t) {
  const [n, r] = _({ status: "idle" }), [o, a] = _(0), s = A(gf()).current, i = A(sc()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const v = await lf(s);
        d = v ? mf(v) : null;
      } else {
        const v = await lo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const b = df.has(v.reason || "");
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
      const f = d, m = await ac(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: oc(f.fonts) });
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
      if (u += 1, u > bf) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      lo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, yf);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const vf = 3e3, kf = ["erase", "tables"];
function Sf(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Tf(e) {
  return !!(e && e.fonts.length && kf.every((t) => e.features.has(t)));
}
async function Ef(e, { signal: t, waitMs: n = vf } = {}) {
  const r = sc();
  if (!e || !r || Sf()) return null;
  const o = (async () => {
    const c = (await lo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Tf(c) || t != null && t.aborted ? null : await ac(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: oc(c.fonts) } : null;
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
const Un = {
  regions: null,
  metadata: null
};
function xf(e) {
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
  } = e, [g, y] = _(""), [w, S] = _(""), [M, E] = _(null), [I, P] = _(null), [N, x] = _(null), [T, R] = _(!1), [C, F] = _(""), [H, Z] = _([]), [V, Y] = _(!1), [oe, he] = _(() => ({
    source: null,
    translated: null
  })), [Q, ke] = _(
    Un
  ), [be, me] = _({
    loading: !0,
    percent: 4,
    text: mt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const re = new AbortController(), Me = b.current.value, pe = nf({
      sessionEpochRef: b,
      closingRef: p,
      abort: re,
      sessionEpoch: Me
    });
    k.current = re;
    const ne = Ge();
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
      }), so({ percent: 100, text: ge, stage: "failed" });
    }
    function z() {
      R(!0), fe || Y(!0), me({
        loading: !1,
        percent: 100,
        text: mt.ready,
        stage: "ready",
        failed: !1
      }), so({ percent: 100, text: mt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? Wa(
        l.documentId,
        l.revision
      ) : Td() ? Ed : ne.resolveResourceUrl(no(r));
    }
    async function K() {
      var te;
      let ae = { activeJobId: "", activeVersionId: "" };
      try {
        const de = await ((te = ne.fetchDocument) == null ? void 0 : te.call(ne, r));
        de && (ae = Jd(de));
      } catch {
      }
      const ge = Gd({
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
      const le = $();
      if (pe.isInactive()) return;
      y(le), S(""), F(""), f(c);
      const j = await co({
        url: le,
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
        E(j), z();
      }
    }
    async function J() {
      var Je;
      const ae = !l, ge = !!(ae && ne.loadSessionSnapshot && ne.loadReaderOptionalArtifacts), le = ge ? ne.loadReaderOptionalArtifacts(t) : null, j = await ((Je = ne.loadSessionSnapshot) == null ? void 0 : Je.call(ne, {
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
      let de = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          de = j.linkedDocument;
        else {
          try {
            de = await ne.fetchDocumentByJobId(za, t);
          } catch {
          }
          if (pe.isInactive()) return;
        }
      const Ee = qd(te.jobPayload) || `${(de == null ? void 0 : de.document_id) || ""}`.trim();
      Ee && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ee
      });
      const ce = Zd({
        payloadDocumentId: Ee,
        linkedActiveJobId: `${(de == null ? void 0 : de.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(de == null ? void 0 : de.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ce.kind === "restore-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ce.documentId,
          revision: ce.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const we = ne.resolveReaderSourcePdf(te.manifestPayload), _e = ne.resolveReaderTranslatedPdfUrl(te.jobPayload, te.manifestPayload), xe = typeof we == "string" ? we : ne.resolveReaderArtifactUrl(we), He = r || Ee, Pe = l != null && l.documentId ? Wa(
        l.documentId,
        l.revision
      ) : xe || (He ? ne.resolveResourceUrl(no(He)) : ""), Ye = l ? "" : _e || "";
      y(Pe || ""), S(Ye), F(Kd(te.jobPayload, t)), d({
        jobPayload: te.jobPayload || null,
        manifestPayload: te.manifestPayload || null,
        sessionIdentity: c
      });
      let it = null;
      const nt = () => (it = Ye ? Ef(t, { signal: pe.signal }) : Promise.resolve(null), rf({
        sourceFinal: Pe || "",
        translatedFinal: it.then((ye) => ye ? "" : Ye),
        fence: pe,
        setBoot: me
      })), ht = !!(Pe || Ye), Be = le && ht ? nt() : null;
      Be == null || Be.catch(() => {
      });
      const qe = (ye) => {
        pe.isInactive() || (Z(l ? [] : Ci(ye.regionsPayload)), he(l ? { source: null, translated: null } : Nu(ye.readerMetadata)), ke(l ? Un : ye.readerErrors ?? Un), Y(!0));
      };
      if (le ? (fe = !0, le.then(qe)) : qe(te), !ht) {
        U(mt.failed, mt.failed);
        return;
      }
      const Ke = await (Be ?? nt());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          U("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(Ke.sourceBytes), P(Ke.translatedBytes), x(await it ?? null), z();
      }
    }
    async function ie() {
      R(!1), E(null), P(null), x(null), Z([]), Y(!1), he({ source: null, translated: null }), ke(Un), hr(me, 8, mt.metadata, "metadata");
      try {
        if (s) {
          await K();
          return;
        }
        if (!t) {
          U(mt.failed, mt.failed);
          return;
        }
        await J();
      } catch (ae) {
        if (pe.isClosedOrStale() || (ae == null ? void 0 : ae.name) === "AbortError") return;
        pe.markFailed();
        const ge = Number(ae == null ? void 0 : ae.status), le = `${(ae == null ? void 0 : ae.reason) || ""}`, j = tf({ status: ge, reason: le, sessionJobId: t });
        if (j && (await af({
          apiPrefix: za,
          documentId: j,
          expiredJobId: t
        }) || pe.isClosedOrStale()))
          return;
        if (Qd({
          status: ge,
          reason: le,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const te = ae instanceof Error ? ae.message : mt.failed;
        U(te, te);
      }
    }
    return ie(), () => {
      re.abort(), k.current === re && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, v, n, c, u, d, f, m]), {
    sourceUrl: g,
    translatedUrl: w,
    sourceFile: M,
    translatedFile: I,
    translatedLayout: N,
    assetsReady: T,
    title: C,
    regions: H,
    regionsSettled: V,
    readerMetadata: oe,
    readerErrors: Q,
    boot: be
  };
}
function Mf() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = jd(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), c = A(""), l = A(""), u = A(() => {
  }), d = L(() => u.current(), []), f = Wd({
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
  } = f, { mode: k, setMode: g, switchSessionMode: y } = Yd(p);
  u.current = () => {
    y("source");
  }, i.current = a, c.current = v, l.current = m;
  const w = Vd({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: M,
    jobStatus: E,
    jobTerminal: I,
    jobRefreshRevision: P,
    refreshJobArtifacts: N,
    refreshJobStatus: x
  } = w, T = xf({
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
    jobRefreshRevision: P,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = L(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), C = W(
    () => ({
      fetchProtected: Ge().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: M,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: p
    }),
    [m, S, M, T.sourceUrl, T.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: E,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: v,
    sessionIdentity: a,
    sourceOnly: b,
    mode: k,
    setMode: g,
    sourceUrl: T.sourceUrl,
    translatedUrl: T.translatedUrl,
    sourceFile: T.sourceFile,
    translatedFile: T.translatedFile,
    translatedLayout: T.translatedLayout,
    assetsReady: T.assetsReady,
    boot: T.boot,
    title: T.title,
    regions: T.regions,
    regionsSettled: T.regionsSettled,
    readerMetadata: T.readerMetadata,
    readerErrors: T.readerErrors,
    download: C,
    refreshJobArtifacts: N,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Pf = 160, Rf = 8, If = 0;
function Af() {
  const e = A(null), [t, n] = _(null), [r, o] = _(If), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Pf || o((u) => Math.abs(u - l) < Rf ? u : l);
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
function Nf(e) {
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
const $r = { source: 0, translated: 0 };
function _f(e, t) {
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
    pages: $r
  })), [m, v] = _(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : $r, p = m.identity === l ? m.tick : 0, k = Nf({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: g } = k, y = L((x, T) => {
    u.current === l && f((R) => {
      const C = R.identity === l ? R.pages : $r;
      return C[T] === x && R.identity === l ? R : {
        identity: l,
        pages: { ...C, [T]: x }
      };
    });
  }, [l]), w = A(null), S = L(() => {
    w.current && clearTimeout(w.current);
    const x = l;
    w.current = setTimeout(() => {
      w.current = null, u.current === x && v((T) => ({
        identity: x,
        tick: T.identity === x ? T.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (w.current && (clearTimeout(w.current), w.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    w.current && (clearTimeout(w.current), w.current = null);
  }), [l]);
  const M = W(
    () => Math.max(b.source, b.translated),
    [b]
  ), E = g === "translated" ? b.translated : b.source || b.translated, I = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, N = `${l}-${p}-${I}-${n}-${b.source}-${b.translated}-${P}`;
  return {
    ...k,
    numPagesByPane: b,
    hudNumPages: M,
    primaryNumPages: E,
    metricsTick: p,
    onNumPages: y,
    onMetrics: S,
    rowSyncRevision: N
  };
}
const $e = "data-reader-page", Le = "data-reader-pane", Sr = "data-natural-height", ic = "reader-react-root", qo = "reader-react-grid", cc = "reader-react-scroll-shell", Bt = "reader-react-pdf-pane", lc = "reader-react-pdf-page", mr = "reader-react-pdf-page-placeholder", Ko = "reader-react-pdf-page-slot";
function on(e, t) {
  const n = e != null ? `[${$e}="${e}"]` : `[${$e}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function Tr() {
  return `.${Ko}[${$e}]`;
}
function pr(e) {
  return Number(e.getAttribute($e));
}
const uc = 0.25, gr = 1, Lf = 0.05, zn = 0.5, $f = 16, Cf = 8, dc = $f + Cf, Of = 720;
function Jt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function fc(e) {
  return Number.isFinite(e) && e < Of;
}
function Xt(e, t = Number.POSITIVE_INFINITY) {
  return fc(t) && (e === "source" || e === "translated") ? gr : zn;
}
function bt(e) {
  return Number.isFinite(e) ? Math.min(gr, Math.max(uc, e)) : zn;
}
function _n(e, t) {
  const n = bt(Number(e) + t * Lf);
  return Math.round(n * 100) / 100;
}
function Df(e) {
  return Math.round(bt(e) * 100);
}
function hc(e) {
  const n = (Number(e) || 0) - dc;
  return Math.max(160, Math.floor(n));
}
function Ff(e, t = zn) {
  const n = bt(t);
  return hc((Number(e) || 0) * n);
}
function Bf(e, t) {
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
const zf = 8;
function Hf(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < zf ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const mc = 200, Vo = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ya = "wove";
function Uf(e) {
  var t;
  return (t = Vo.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const jf = 960;
function Wf(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function qf(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < jf ? "off" : e;
}
function wn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Kf(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ja(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Kf(wn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Vf = [
  "markdown",
  "annotations"
], Xf = Vf;
function pc(e) {
  return Xf.includes(e);
}
const Yf = "retainpdf:reader:view:v1:", Ga = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Jf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function gc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function uo(e) {
  return `${e || ""}`.trim();
}
function Gf({
  documentId: e,
  jobId: t
}) {
  const n = uo(e);
  if (n) return `document:${n}`;
  const r = uo(t);
  return r ? `job:${r}` : "";
}
function yc(e) {
  const t = uo(e);
  return t ? `${Yf}${t}` : "";
}
function Zf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Qf(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ga.has(t) || !Ga.has(n) || t === n))
    return { left: t, right: n };
}
function eh(e) {
  return e === null ? null : pc(e) ? e : void 0;
}
function th(e) {
  return Jf.has(e) ? e : void 0;
}
function bc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Zf(t.anchor), r = Number(t.zoom), o = th(t.mode), a = Wf(t.spread), s = Uf(t.bookPaper), i = Qf(t.splitLayout), c = eh(t.assistantPanel);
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
function We(e, t = gc()) {
  const n = yc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? bc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Nt(e, t, n = gc()) {
  const r = yc(e);
  if (!r || !n) return null;
  const o = We(e, n), a = bc({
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
function nh(e, t, n = "") {
  var f;
  const [r, o] = _(() => {
    var m;
    return ((m = We(n)) == null ? void 0 : m.zoom) ?? Xt(e, Jt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), c = A(((f = We(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var b;
    if (s.current === n) return;
    s.current = n;
    const m = (b = We(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const v = m ?? Xt(e, Jt());
    i.current = 1, a.current = v, o(v);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = Xt(e, Jt()), v = a.current;
    Math.abs(m - v) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = L((m, v) => {
    const b = bt(m), p = a.current;
    Math.abs(b - p) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : b / (p || 1), a.current = b, c.current = !0, Nt(s.current, { zoom: b }), o(b));
  }, []), u = L((m) => {
    l(_n(a.current, m));
  }, [l]), d = L((m) => {
    l(Xt(m));
  }, [l]);
  return De(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Bf(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function rh(e, t) {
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
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Nt(a.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const oh = 160, ah = 3e-3, Za = 50, sh = 16, ih = 800;
function ch(e, t = 0) {
  const n = t === 1 ? sh : t === 2 ? ih : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Za, Math.min(Za, r));
  return Math.exp(-o * ah);
}
function lh(e, t, n = 0) {
  return bt(e * ch(t, n));
}
function uh(e) {
  return Math.round(bt(e) * 100) / 100;
}
function dh(e, t, n) {
  const r = bt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return bt(t) / r;
  const a = (o + dc) / r;
  return hc(a * bt(t)) / o;
}
function fh(e) {
  return Array.from(e.querySelectorAll(Tr()));
}
function hh(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function mh(e, t, n) {
  let r = null;
  for (const s of fh(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = hh(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute($e) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function ph(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function wc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Tr()}[${$e}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (ph(n, e).scrollLeft += a);
}
function gh(e, t, n, r) {
  const o = e.querySelector(`.${qo}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function hn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const yh = 600, bh = 1e3;
function wh(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || wc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), bh);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function vh(e, t, n) {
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
      const d = uh(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        hn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, hn(f.grid));
      }, yh), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = s.current;
        b && (b.fallback && clearTimeout(b.fallback), s.current = null, hn(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: mh(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = lh(d.target, u.deltaY, u.deltaMode);
      const f = dh(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = gh(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, oh);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), hn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), De(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), hn(c.grid), !(!e || !c.anchor) && (wc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = wh(e, c.anchor)));
  }, [t, e]);
}
function kh(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const Xo = 56;
function vc(e, t = Xo) {
  return e.getBoundingClientRect().top + t;
}
function kc(e, t) {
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
  const o = pr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Gt(e, t, n = Xo) {
  if (!e)
    return null;
  const r = on(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = vc(e, n), i = kc(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function _t(e, t, n = "auto", r, o = Xo) {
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
function Sh(e, t, n = "smooth", r) {
  return _t(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function fo(e, t, n) {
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
function Th(e, t, n) {
  return fo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Sc(e, t) {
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
function Eh(e, t, n = !0, r = "", o) {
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
      const p = vc(i), k = kc(b, p);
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
const xh = `canvas, .react-pdf__Page, .${lc}, .${mr}`, Qa = /* @__PURE__ */ new WeakMap();
function Mh(e) {
  const t = Number(e.getAttribute(Sr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Qa.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(xh), Qa.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Ph(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Rh(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Tr()).forEach((r) => {
    const o = pr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Mh(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ih(e, t, n = "", r) {
  const [o, a] = _(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, De(() => {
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
      const w = Rh(y);
      Ph(s.current, w) || (s.current = w, a(w)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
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
const Ah = [0, 48, 140, 320, 560], Nh = 700, _h = [80, 200, 400], Lh = 500, $h = 50, Ch = /* @__PURE__ */ new Set([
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
]), Oh = 180, es = [0, 48, 140, 320, 700, 1200];
function Dh(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((T = We(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), m = A(null), v = A(null), b = A(a), p = A(""), k = A(n);
  k.current = n;
  const g = L(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = L(() => {
    !l.current && c.current == null || (g(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [g]), w = L((R = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const C = () => {
      v.current = null, Nt(b.current, {
        anchor: rt(i.current)
      });
    };
    R ? C() : v.current = setTimeout(C, Oh);
  }, []), S = L((R) => {
    i.current = rt(R), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, $h);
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
        const Y = Gt(C, k.current);
        Y && (i.current = Y, w());
      }, C.addEventListener("scroll", F, { passive: !0 }), l.current || F();
    };
    return Z(), () => {
      R = !0, H != null && clearTimeout(H), C && F && C.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, w]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Ch.has(F.key) && y();
    };
    return R.addEventListener("wheel", y, { passive: !0 }), R.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", y), R.removeEventListener("touchmove", y), window.removeEventListener("keydown", C);
    };
  }, [o, e, y]), De(() => {
    var C;
    if (b.current === a) return;
    w(!0), g(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = a, p.current = "";
    const R = (C = We(a)) == null ? void 0 : C.anchor;
    i.current = R ? rt(R) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, w, g]), D(() => {
    var C;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const R = rt(
      ((C = We(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, c.current = R, l.current = !0, g(), d.current = fo(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: es,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Math.max(...es) + 160), () => g();
  }, [o, s, a, e, S, g]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, g();
      return;
    }
    const R = c.current ? rt(c.current) : rt(i.current);
    return l.current = !0, c.current = R, i.current = R, g(), d.current = fo(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Ah,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Nh), () => {
      g();
    };
  }, [r, o, n, e, S, g]), D(() => () => {
    g(), m.current != null && (clearTimeout(m.current), m.current = null), w(!0);
  }, [g, w]);
  const M = L(() => {
    const R = Gt(
      e.current,
      k.current
    );
    return rt(R || i.current);
  }, [e]), E = L(() => {
    l.current = !0;
    const R = Gt(
      e.current,
      k.current
    ), C = rt(R ?? i.current);
    return i.current = C, c.current = C, w(), C;
  }, [e, w]), I = L((R, C, F) => {
    const H = F || k.current, Z = Sc(R, C || 1), V = { page: Z, fraction: 0 };
    i.current = V, l.current = !0, c.current = V, w(), g(), Sh(e.current, Z, "smooth", H), d.current = Th(
      () => e.current,
      Z,
      {
        behavior: "auto",
        pane: H,
        delaysMs: _h,
        onDone: () => S(V)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(V);
    }, Lh);
  }, [e, S, g, w]), P = L(() => rt(i.current), []), N = L(() => l.current, []), x = L(() => {
    if (!l.current || !c.current)
      return;
    const R = rt(c.current);
    _t(
      e.current,
      R,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: M,
    beginModeSwitch: E,
    goToPage: I,
    getAnchor: P,
    isRestoring: N,
    repinIfRestoring: x
  };
}
function Fh(e, t) {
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
function Tc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Bh = [0, 80, 200, 400, 800], zh = 120, Hh = 400;
function Uh(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const m = A(i);
  m.current = i;
  const v = A(n);
  v.current = n, D(() => {
    var w, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = Md(), p = Fh(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const k = Tc(b, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (w = v.current) == null || w.call(v);
      return;
    }
    t.current = k, b && ((S = m.current) == null || S.call(m, b, p));
    const g = [];
    let y = 0;
    for (const M of Bh)
      y = Math.max(y, M), g.push(
        setTimeout(() => {
          d.current(p);
        }, M)
      );
    return g.push(
      setTimeout(() => {
        var M;
        (M = v.current) == null || M.call(v);
      }, y + zh)
    ), () => {
      for (const M of g) clearTimeout(M);
    };
  }, [r, o, c, l, t, u]);
}
function jh(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Wh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Hh,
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
      const v = ((k = globalThis.location) == null ? void 0 : k.search) || "", b = Au(v, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = Tc(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || jh)(b);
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
function qh(e) {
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
  Uh(a, t, o), Wh(e, t, n);
}
const mn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Kh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ts(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Ec(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ts(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ts(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Vh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Ec(r, t, n);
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
function Xh(e) {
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
function Yh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Jh(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Gh(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Zh(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const ns = [250, 500, 1e3, 2e3, 4e3], Cr = [80, 160, 320, 640, 1e3, 1500], rs = [250, 500, 1e3, 2e3, 4e3, 5e3];
function ho(e, t) {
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
function Yo(e) {
  return Du(e) ? `${e.code || ""}`.trim() : "";
}
function jn(e, t) {
  const n = Yo(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Qh(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Ec(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Fu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = Yo(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Cr[Math.min(s, Cr.length - 1)];
    if (await ho(i, r), s >= Cr.length + 2) throw a;
  }
}
function em({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = _(mn), s = A(o), i = A("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = An(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = mn, a(mn);
      return;
    }
    const d = r === void 0 ? Gi() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? s.current : mn,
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
      ...f ? s.current : mn,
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
            layoutByPage: Kh(w),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError") return;
          const S = Yo(w);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: jn(w, "实时译文暂不可用")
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
            error: jn(w, "正在等待 OCR 版面数据")
          })), await ho(ns[Math.min(y, ns.length - 1)], m.signal).catch(() => {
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
                S = await Qh(
                  c,
                  w,
                  s.current,
                  m.signal,
                  d
                );
              } catch (M) {
                if ((M == null ? void 0 : M.name) === "AbortError" || m.signal.aborted) throw M;
                p((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, w.seq),
                  error: jn(M, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((M) => {
                const E = Vh(M, w, S);
                return u ? {
                  ...E,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...E,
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
            error: jn(w, "实时译文连接已中断，正在重连")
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
        await ho(rs[Math.min(y, rs.length - 1)], m.signal).catch(() => {
        }), y += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function tm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function nm(e, t = !0) {
  const [n, r] = _(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ge().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(tm(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const rm = 4500;
function om(e) {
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
const am = /* @__PURE__ */ new Set(["book", "translate"]);
function xc(e) {
  return !!(e.jobId && e.sourceUrl && am.has(e.workflow));
}
function sm(e) {
  return !!(xc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function im() {
  const e = Mf(), t = xc({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = sm({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !An(o) && (r.current.running = !0);
  const a = em({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Af(), u = nm(e.jobId, !e.sourceOnly), d = Gf({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: v } = nh(e.mode, s, d);
  vh(i, m, v);
  const b = _f(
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
  ), p = A(null), { spread: k, toggleSpread: g } = rh(d, () => {
    var Q;
    return (Q = p.current) == null ? void 0 : Q.call(p);
  }), y = qf(k, b.compareMode, c), w = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: S,
    goToPage: M,
    repinIfRestoring: E
  } = Dh(s, {
    primaryPane: b.primaryPane,
    mode: w,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: b.primaryNumPages > 0
  });
  p.current = S, D(() => {
    E();
  }, [c, E]);
  const I = Ih(
    s,
    b.compareMode,
    b.rowSyncRevision,
    E
  ), P = Eh(
    s,
    b.primaryNumPages,
    !e.boot.loading,
    `${w}-${m}-${b.metricsTick}`,
    b.primaryPane
  ), N = L((Q, ke) => {
    var me, re;
    const be = Math.max(
      Number(b.hudNumPages) || 0,
      Number(b.primaryNumPages) || 0,
      Number((me = b.numPagesByPane) == null ? void 0 : me.source) || 0,
      Number((re = b.numPagesByPane) == null ? void 0 : re.translated) || 0
    );
    M(Q, be, ke);
  }, [M, b.hudNumPages, b.primaryNumPages, b.numPagesByPane]), [x, T] = _(null), R = A(null), C = L((Q) => {
    R.current && clearTimeout(R.current), T(Q), Q && (R.current = setTimeout(() => T(null), rm));
  }, []);
  D(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const F = L((Q) => {
    const ke = Nr(e.regions, Q);
    return ke ? Oa(ke, b.primaryPane).page : null;
  }, [e.regions, b.primaryPane]), H = L((Q, ke) => {
    const be = ke || b.primaryPane, me = typeof Q == "object" && Q ? `${Q.block_id || ""}`.trim() : "", re = typeof Q == "object" && Q ? `${Q.image_url || ""}`.trim() : "", Me = typeof Q == "object" && Q ? Q.page_idx != null ? Number(Q.page_idx) + 1 : Q.page != null ? Number(Q.page) : null : typeof Q == "number" ? Q + 1 : null, pe = _u(e.regions, re, Me) || Nr(e.regions, me) || (typeof Q == "object" ? Lu(e.regions, Q) : null);
    let ne = pe ? Oa(pe, be).page : null;
    ne == null && (ne = om(Q)), !(ne == null || ne < 1) && (C(pe), N(ne, be));
  }, [C, N, b.primaryPane, e.regions]);
  qh({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: b.hudNumPages || 0,
    currentPage: P,
    goToPage: N,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Q) => {
      C(Nr(e.regions, Q.blockId));
    }
  });
  const { setModeKeepingPage: Z } = kh({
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
    onZoomChange: v,
    spread: k,
    layoutSpread: y,
    toggleSpread: g,
    shell: Y,
    panes: b,
    sessionFiles: oe,
    rowHeights: I,
    goToPage: N,
    activeRegion: x,
    jumpToAnchor: H,
    setModeKeepingPage: Z,
    download: e.download,
    showHud: V,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Y, b, oe, I, N, x, H, Z, V, m, v, k, y, g, d, a, n, u]);
  return W(() => ({
    ...he,
    currentPage: P
  }), [he, P]);
}
const cm = [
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
], lm = [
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
function um(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of cm)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function dm(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const fm = ".reader-notes-panel";
function Mc(e) {
  return e instanceof Element ? !!e.closest(fm) : !1;
}
function hm(e) {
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
    const v = (b) => {
      var g, y;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || dm(b.target) || Mc(b.target))
        return;
      const p = b.key, k = um(p);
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
              a(_n(o, 1));
              return;
            case "zoom-out":
              a(_n(o, -1));
              return;
            case "zoom-reset":
              a(Xt(t, Jt()));
              return;
            case "next-page":
              c(Ja(s, 1, u, i));
              return;
            case "prev-page":
              c(Ja(s, -1, u, i));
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
const mm = "retainpdf:soft-reader-close";
function pm() {
  return new URL("./index.html", window.location.href).href;
}
function gm() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: mm },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function ym(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function bm() {
  if (!(typeof window > "u") && !gm()) {
    if (ym(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(pm());
  }
}
function wm({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function vm({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ O(wm, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), bm();
  }, children: [
    /* @__PURE__ */ h(Di, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const km = 3e3, Sm = 8;
async function Tm(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Em(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function xm(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = km;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Em(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, v = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < Sm && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Tm(e, i);
  })), a;
}
function Jo(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Mm(e, t) {
  let n = null;
  for (const r of Jo(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Mt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Pm = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Rm = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Im = {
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
}, os = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Am(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => os(o ?? a ?? "", Pm)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => os(o ?? a ?? "", Rm)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Im[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Nm(e) {
  return Mt(e.translatedBlockText) || Mt(e.translated.text) || Mt(e.source.text);
}
const _m = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Lm(e) {
  const t = [];
  for (const n of e) {
    if (!_m(n)) continue;
    const r = Am(Nm(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const $m = 24, Cm = 60;
function as(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - $m), o = Math.min(e.length, n + t.length + Cm), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Om(e, t, n = 200) {
  const r = Mt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = Mt(a.translatedBlockText) || Mt(a.translated.text), c = i ? as(i, r) : null, l = c ?? as(Mt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Wn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function vn(e, t) {
  const n = Mt(t).toLowerCase();
  if (!n || !e) return Wn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Wn(e.slice(a, s))}<mark class="reader-find-mark">${Wn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Wn(e.slice(a));
}
function Dm(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Fm = /^data-[a-z0-9-]+$/;
function ss(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Bm(e, t, n = "") {
  if (!t.length) return vn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += vn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Fm.test(c)).map(([c, l]) => ` ${c}="${ss(l)}"`).join("");
    o += `<mark class="${ss(s.className)}"${i}>${vn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + vn(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function zm(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Hm(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Um(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const jm = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Pc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Wm(e) {
  const t = Pc(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: jm[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function qm(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Km(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Vm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Pc(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const Xm = {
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
function Ym(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Xm[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Jm = /* @__PURE__ */ new Set(["text", "formula"]);
function Go(e) {
  return Jm.has(e);
}
function Rc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Go(Xe(n));
}
function Gm(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Go(Xe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Zm = 300, Qm = 72;
function ep(e, t) {
  if (e.width >= Zm && e.height >= Qm)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const tp = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function np(e, t, n) {
  return e.flatMap((r) => {
    if (!tp.has(Xe(r.region))) return [];
    const o = st(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function is(e, t, n) {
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
async function rp(e) {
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
const op = "reader-text-hover-copy", ap = "reader-text-hover-edit", sp = "reader-text-hover-zoom", ip = "reader-text-hover-id";
function cp(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Ic = "reader-text-hover-tools";
function qn({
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
const lp = 26, up = 220;
function dp(e, t = up) {
  return e.height < lp * 2 || e.width < t;
}
function fp({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Nn : e === "failed" ? ft : Oo, { ...Ie, "aria-hidden": !0 });
}
function hp({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = _("idle"), [u, d] = _("idle"), [f] = _(() => cp()), m = A([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((M) => window.clearTimeout(M)), m.current = [];
    };
  }, [v]), !e) return null;
  const b = $u(e.highlight.region, t), p = Xe(e.highlight.region), k = (S, M) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const I = await rp(S);
    M(I ? "copied" : "failed"), m.current.push(window.setTimeout(() => M("idle"), 1200));
  }, g = p === "formula" ? "复制 LaTeX" : "复制", y = a || e.rect, w = s || (dp(y) ? "outside" : "inside");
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
          className: Ic,
          "data-placement": w,
          style: w === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              qn,
              {
                className: ip,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Go(p) ? /* @__PURE__ */ h(
              qn,
              {
                className: ap,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Fi, { ...Ie, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              qn,
              {
                className: op,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : g,
                onClick: k(b, l),
                children: /* @__PURE__ */ h(fp, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              qn,
              {
                className: sp,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(zu, { ...Ie, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function mp(e, t) {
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
function pp(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = st(
      mp(e, a),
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
const gp = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', yp = 256, pn = /* @__PURE__ */ new Map();
function bp(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Ac(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Xi(t, { bareLatex: !0 }), o = bp(n), a = bd(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = pn.get(t);
  if (!s && (s = Yi(o, r), pn.set(t, s), pn.size > yp)) {
    const i = pn.keys().next().value;
    i !== void 0 && pn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Or(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function gt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function wp(e, t) {
  const n = e.typography, r = gt(t) || 1, o = gt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Or(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = gt(n == null ? void 0 : n.fit_min_font_size_pt), u = gt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, v = gt(n == null ? void 0 : n.leading_em), b = [
    gt(n == null ? void 0 : n.padding_top_pt) || 0,
    gt(n == null ? void 0 : n.padding_right_pt) || 0,
    gt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    gt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || gp,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Or(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Or(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function vp(e, t, n, r) {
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
const kp = 512, gn = /* @__PURE__ */ new Map();
let mo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  mo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  mo += 1;
}));
function Sp(e, t, n, r) {
  return [
    mo,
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
function Zo({ item: e, pageScale: t }) {
  const n = A(null), r = W(
    () => Ac(e.translatedText),
    [e.translatedText]
  ), [o, a] = _(r.fallbackHtml), s = W(
    () => wp(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), De(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, v, b] = s.padding, p = Math.max(1, e.rect.width - b - m), k = Math.max(1, e.rect.height - f - v), g = Sp(o, p, k, s);
    let y = gn.get(g);
    if (y === void 0 && (y = vp(
      (w) => (d.style.fontSize = `${w}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), gn.set(g, y), gn.size > kp)) {
      const w = gn.keys().next().value;
      w !== void 0 && gn.delete(w);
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
function Tp({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => pp(e, t, n, r),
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
        Zo,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Ep = cn(Tp);
function xp({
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
        Zo,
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
const Mp = cn(xp), Nc = 24, Et = Nc * 2 + 4, yt = 24, Pp = 4, Rp = 6, Lt = (e) => e.left + e.width, Rt = (e) => e.top + e.height;
function kn(e, t) {
  const n = Math.min(Lt(e), Lt(t)) - Math.max(e.left, t.left), r = Math.min(Rt(e), Rt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const cs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Lt(t) && r >= t.top && r <= Rt(t);
}, Ip = (e) => e.height > 40 && e.height > e.width * 2.5;
function Ap(e, t, n) {
  if (!t.length || e.height < yt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Rt)), o = Lt(e) - 4 - n;
  for (const a of [r, Rt(e) - 2]) {
    const s = Math.max(e.top, a - yt), i = { left: o, top: s, width: n, height: yt };
    if (!t.some((c) => kn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Np(e, t) {
  const n = [], r = (a) => {
    const s = Nc + Pp, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Lt(e), top: i, width: s, height: Et } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Et } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - yt - 3, width: Et, height: yt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Rt(e), width: Et, height: yt + 3 } }), r(!0);
  const o = Ap(e, t, Et);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Lt(e) - 4 - Et, top: e.top + o, width: Et, height: yt } }), n;
}
function _p(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((g) => g.width > 0 && g.height > 0 && !Ip(g)), i = s.filter((g) => cs(g, t)), c = s.filter((g) => !cs(g, t)), l = n.filter((g) => g !== t && kn(g, t) < t.width * t.height * 0.5), u = Np(t, i).filter(({ box: g, overhang: y }) => {
    const w = y ? Rp : 0;
    return g.left >= -w && Lt(g) <= r + w && g.top >= 0 && Rt(g) <= o;
  }), d = ({ placement: g, tailTop: y }) => y === void 0 ? { placement: g } : { placement: g, tailTop: y }, f = ({ box: g }) => !c.some((y) => kn(g, y) > 0), m = u.filter((g) => g.placement !== "tail"), v = m.find((g) => f(g) && !l.some((y) => kn(g.box, y) > 0));
  if (v) return d(v);
  const b = m.find(f) || u.find((g) => g.placement === "tail" && f(g));
  if (b) return d(b);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const g of u) {
    const y = c.reduce((w, S) => w + kn(g.box, S), 0);
    y < k && (p = g, k = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function Lp(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - yt - 3 : Rt(r);
  return t >= r.left - 4 && t <= r.left + Et + 4 && n >= a && n <= a + yt + 3;
}
const Dr = (e) => e.left + e.width, Fr = (e) => e.top + e.height;
function $p(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Dr(e) || d < e.top || d > Fr(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Dr(l)), i = Math.max(i, Fr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Dr(e) + r, s + n) - c.left, c.height = Math.min(Fr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Cp(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Op(e, t, n, r) {
  const [o, a] = _(null);
  return De(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Cp(s) : [], c = Xe(t.highlight.region) === "figure", l = i.length && !c ? $p(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ..._p({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function _c(e) {
  return e.isComposing || e.keyCode === 229;
}
function Dp({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = _(null), [i, c] = _(!1), [l, u] = _([]), [d, f] = _(""), [m, v] = _(""), [b, p] = _(!1), [k, g] = _(null), [y, w] = _([]), S = r.drafts, M = r.generation, E = L(async (x, T) => {
    if (e)
      try {
        u(Wm(await e.fetchRevisions(x, T)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), g(null), w([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((T) => {
      if (x) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(T == null ? void 0 : T.item_id) || n}`, { source: F, translated: H } = Um(R);
      s({ readerItemId: n, itemId: C, source: F, current: H }), f(S.get(n) ?? H);
    }).catch((T) => {
      x || g({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), E(t, n), () => {
      x = !0;
    };
  }, [e, t, n, E]);
  const I = L((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), P = L(async (x, T) => {
    if (!e || !a || b) return !1;
    const R = x ?? d;
    if (!R.trim()) return !1;
    p(!0), g(null), w([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? m).trim() || "在阅读页手动修改",
        ...M.current != null ? { expected_generation: M.current } : {}
      }), F = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(F) && (M.current = F), S.delete(a.readerItemId), s({ ...a, current: R }), f(R), v(""), (C == null ? void 0 : C.changed) === !1 ? g({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), g({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, a.readerItemId), !0;
    } catch (C) {
      const F = C;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (M.current = null), g({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), w(Ym(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, b, d, m, t, o, E, S, M]), N = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: m,
    setReason: v,
    saving: b,
    status: k,
    issues: y,
    save: P,
    discardDraft: N
  };
}
const Lc = "reader-inline-edit";
function Fp({ text: e }) {
  const [t, n] = _("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Ac(e);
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
function Bp({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var N;
  const s = e.itemId, i = Dp({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = _(!1), [u, d] = _(!1), f = A(null), m = ep(e.rect, t), v = W(() => Gm(o), [o]), b = v.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, g = n.blockedReason, y = !p || i.draft === p.current, { close: w, select: S } = n, M = L((x) => {
    const T = v[b + x];
    T && (S(T), a == null || a(T));
  }, [v, b, S, a]), E = L(() => {
    i.discardDraft(), w();
  }, [i, w]), I = L(async (x, T) => {
    await i.save(x, T) && w();
  }, [i, w]);
  D(() => {
    const x = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), M(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [M]), De(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const T = m.mode === "inline" ? m.minHeight : 0;
    x.style.height = `${Math.max(T, x.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ O(Ae, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ O(
      "div",
      {
        className: `${Lc} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((N = n.target) == null ? void 0 : N.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            G,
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
            zo,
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
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), y || I()) : x.key === "Escape" && (x.preventDefault(), E());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Fp, { text: i.draft }) : null,
          /* @__PURE__ */ O("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => M(-1), children: /* @__PURE__ */ h(Hu, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= v.length - 1, onClick: () => M(1), children: /* @__PURE__ */ h(Uu, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ho,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!g || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  _c(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), y || I()) : x.key === "Escape" && (x.preventDefault(), E()));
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
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(ju, { ...Ie, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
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
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, T) => {
            const R = x.text === p.current, C = [qm(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ O("li", { "data-block-edit-history": x.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ O("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ O("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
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
                      I(x.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ls = 6e3;
function $c(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Cc(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > ls && (s *= ls / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Hn({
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
        const m = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = Cc(n, m, r, v), p = s.current, k = p == null ? void 0 : p.getContext("2d");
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
const zp = 1600, Er = { left: 0, top: 0, width: 1, height: 1 };
function Oc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Hp(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Up(e, t, n = Er, r = zp) {
  const o = await e.getPage(t), a = Cc(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Oc(s);
}
async function jp(e, t = Er) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Oc(s);
}
function Wp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Dc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const yn = /* @__PURE__ */ new Map(), qp = 512;
function us(e) {
  let t = yn.get(e);
  if (!t && (t = wd(e, !1).then(Dc), yn.set(e, t), yn.size > qp)) {
    const n = yn.keys().next().value;
    n !== void 0 && yn.delete(n);
  }
  return t;
}
function Kp(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ds = "rgb(40, 110, 215)", Vp = 70, Xp = 1400, Yp = 520, Jp = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Gp(e) {
  if (Jp() || typeof e.animate != "function") return;
  const t = Kp(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ds }, { color: ds, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Zp(e, t, n) {
  return !t || !n ? us(e) : n(t).then((r) => Dc(r) ?? us(e));
}
function Qp({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((g) => g.blocks)];
    for (const g of k) for (const y of g.lines) for (const w of y.items) "tex" in w && p.set(w.tex, w.svg);
    return [...p];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, g]) => [k, await Zp(k, g, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, v = A(null);
  D(() => {
    const p = v.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const w of k) w.removeAttribute("data-risen");
    const g = /* @__PURE__ */ new Set(), y = new IntersectionObserver((w) => {
      for (const S of w) {
        if (!S.isIntersecting) continue;
        const M = S.target;
        M.setAttribute("data-risen", "run"), y.unobserve(M);
        const E = M.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          g.delete(I), M.setAttribute("data-risen", "done");
        }, Math.min(E * Vp, Xp) + Yp + 100);
        g.add(I);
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
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || Gp(p.currentTarget);
  };
  return /* @__PURE__ */ O(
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
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: fn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: fn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: fn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, g) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: fn(k.fill) }, `${p.id}:rule:${g}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const g = fn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: g,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: g },
              children: p.lines.map((y, w) => /* @__PURE__ */ O("g", { className: "reader-layout-line", style: { "--l": w }, children: [
                c ? eg(y, c).map(([S, M], E) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: y.baseline - p.fontSize * 0.9,
                    width: M - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                y.items.map((S, M) => {
                  const E = `${w}:${M}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const P = sf(S, y.baseline, p.fontSize);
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
                        "data-baseline": y.baseline,
                        onClick: b,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      E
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
                    E
                  );
                }),
                l ? tg(y, l).map(({ mark: S, x0: M, x1: E }, I) => /* @__PURE__ */ O(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: M, y: y.baseline - p.fontSize * 0.9, width: E - M, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: M, x2: E, y1: y.baseline + p.fontSize * 0.18, y2: y.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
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
function eg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Qo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Fc(e, s, s + n.length));
  return a;
}
function Qo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Fc(e, t, n) {
  const { starts: r } = Qo(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function tg(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Qo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Fc(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function ea({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = _(null), m = e.pages.has(t);
  D(() => {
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
  return /* @__PURE__ */ O(Ae, { children: [
    i && g ? /* @__PURE__ */ h(Hn, { pdf: i, page: g, region: Er, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Qp,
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
const Bc = Dt(null), zc = Dt(null);
function ng({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Bc.Provider, { value: e, children: /* @__PURE__ */ h(zc.Provider, { value: t, children: n }) });
}
function et() {
  return wt(Bc);
}
function xr() {
  return wt(zc);
}
const Hc = 1.414;
function rg({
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
  var ge, le;
  const y = et(), w = y == null ? void 0 : y.revisedBlocks, S = y == null ? void 0 : y.blockEdit, M = S == null ? void 0 : S.pendingEdits, E = y == null ? void 0 : y.editBlock, I = (y == null ? void 0 : y.findTerm) || "", P = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", N = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, x = !!(N != null && N.source.pages.has(e)), T = y == null ? void 0 : y.textMarks, R = W(
    () => T ? ({ str: j }) => Bm(j, T(j), I) : I ? ({ str: j }) => vn(j, I) : void 0,
    [I, T]
  ), C = A(c ?? Hc), [F, H] = _(C.current);
  D(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, H(c));
  }, [c]);
  const Z = A(u);
  Z.current = u;
  const V = A(null), Y = A((j) => {
    var te;
    V.current = j, (te = Z.current) == null || te.call(Z, j);
  }).current, oe = A(null), he = A(`${t}@${n}`);
  De(() => {
    const j = `${t}@${n}`;
    he.current !== j && (he.current = j, o && ag(V.current, oe.current));
  }, [o, n, t]), D(() => {
    o || Br(oe.current);
  }, [o]), D(() => () => Br(oe.current), []);
  const Q = Math.max(120, Math.floor(t * F)), ke = Math.max(Q, Math.ceil(s || 0)), be = st(d, t, Q), me = W(
    () => np(f, t, Q),
    [Q, f, t]
  ), [re, Me] = _(null), pe = typeof v == "function", ne = pe ? m ?? null : re, fe = (j) => {
    pe ? j !== (m ?? null) && (v == null || v(j)) : Me((te) => te === j ? te : j);
  }, U = W(
    () => me.find((j) => j.itemId === ne) || null,
    [ne, me]
  ), z = r === "translated" && ((ge = S == null ? void 0 : S.target) == null ? void 0 : ge.itemId) || "", $ = W(
    () => z && me.find((j) => j.itemId === z) || null,
    [z, me]
  ), K = Op(V, o ? U : null, me, t), J = (j) => {
    var we, _e, xe, He;
    if (j.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      fe(null);
      return;
    }
    if (j.buttons !== 0) {
      fe(null);
      return;
    }
    if ((_e = (we = j.target) == null ? void 0 : we.closest) != null && _e.call(we, `.${Ic}`) || (He = (xe = j.target) == null ? void 0 : xe.closest) != null && He.call(xe, `.${Lc}`)) return;
    const te = j.currentTarget.getBoundingClientRect(), de = j.clientX - te.left, Ee = j.clientY - te.top;
    if (Lp(K, de, Ee)) return;
    const ce = is(me, de, Ee);
    fe((ce == null ? void 0 : ce.itemId) || null);
  }, ie = (j) => {
    if (j.pointerType === "mouse") return;
    const te = j.currentTarget.getBoundingClientRect(), de = is(
      me,
      j.clientX - te.left,
      j.clientY - te.top
    );
    fe((de == null ? void 0 : de.itemId) || null);
  }, ae = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs(C.current - j) < 1e-3 || (C.current = j, H(j), l == null || l(e, j));
  };
  return /* @__PURE__ */ O(
    "div",
    {
      ref: Y,
      [$e]: e,
      [Le]: r,
      [Sr]: Q,
      className: Ko,
      onPointerMoveCapture: J,
      onPointerDown: ie,
      onDoubleClick: (j) => {
        const te = y == null ? void 0 : y.zoomBlock;
        !te || y != null && y.pointerTaken || !U || Xe(U.highlight.region) === "figure" && (j.preventDefault(), te(U.itemId));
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
          Tu,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: lc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: mr,
                style: { width: t, height: Q }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const te = j.getViewport({ scale: 1 });
                if (te.width > 0) {
                  const de = te.height / te.width;
                  ae(de);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Br(oe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: mr,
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
          Ep,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: Q
          }
        ) : null,
        o && k && g ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (M != null && M.size) ? /* @__PURE__ */ h(Mp, { targets: me, edits: M, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ h(
          Bp,
          {
            target: $,
            page: { width: t, height: Q },
            edit: S,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (w != null && w.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: me.filter((j) => w.has(j.itemId)).map((j) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && N && x ? /* @__PURE__ */ h(
          ea,
          {
            source: N.source,
            page: e,
            width: t,
            height: Q,
            fontFamily: N.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (le = y == null ? void 0 : y.pageLayers) == null ? void 0 : le.map((j) => /* @__PURE__ */ h(br, { children: j.render({ page: e, width: t, height: Q, pane: P, active: o }) }, j.id)),
        /* @__PURE__ */ h(
          hp,
          {
            target: o && !(y != null && y.pointerTaken) && (U == null ? void 0 : U.itemId) !== ($ == null ? void 0 : $.itemId) ? U : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: U && (w == null ? void 0 : w.get(U.itemId)) || 0,
            onEdit: E,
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
const og = cn(rg);
function ag(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Br(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const zr = 5, sg = "120% 0px", ig = 120, cg = "25% 0px";
let fs = 1;
const hs = /* @__PURE__ */ new WeakMap();
function lg(e) {
  if (!e) return 0;
  const t = hs.get(e);
  if (t) return t;
  const n = fs;
  return fs += 1, hs.set(e, n), n;
}
function ug() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const dg = ku(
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
    onHoverRegion: M,
    liveTranslation: E,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: N
  }, x) {
    ec();
    const { file: T, loading: R, error: C } = Hd(n, r), F = `${n}\0${lg(T)}`, H = A(F);
    H.current = F;
    const [Z, V] = _(null), Y = W(() => {
      const B = Cd(T);
      if (!B) return null;
      if ("ranged" in B) {
        const X = Qi(B.ranged, {
          onFailure: () => V({ identity: F, retry: X.retry })
        });
        return { range: X };
      }
      return B;
    }, [T, n]), oe = (Z == null ? void 0 : Z.identity) === F ? Z : null, [he, Q] = _(0), ke = he > 0;
    D(() => {
      if (!(!oe || !b))
        return b(t, { opened: ke, retry: () => {
          V(null), oe.retry();
        } }), () => b(t, null);
    }, [oe, b, ke, t]);
    const [be, me] = _(""), [re, Me] = _(null), [pe, ne] = _(480), fe = A(null), U = A(0), z = W(() => ug(), []), $ = W(() => ({
      cMapUrl: rn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: rn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Zi,
      disableAutoFetch: !0
    }), []);
    Co(x, () => re, [re]), D(() => {
      const B = (se) => {
        U.current = se, ne(se);
      }, X = (se) => {
        const Re = Hf(se, U.current);
        if (Re !== "ignore") {
          if (fe.current && clearTimeout(fe.current), Re === "immediate") {
            B(se);
            return;
          }
          fe.current = setTimeout(() => B(se), mc);
        }
      }, ee = !!(c && c >= 80);
      X(ee ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Te = !ee && i && typeof ResizeObserver < "u" ? new ResizeObserver((se) => {
        var Re, Fe;
        X(((Fe = (Re = se[0]) == null ? void 0 : Re.contentRect) == null ? void 0 : Fe.width) ?? i.clientWidth);
      }) : null;
      return Te && i && Te.observe(i), () => {
        Te == null || Te.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [c, i, a]);
    const K = W(
      () => Ff(pe, o),
      [pe, o]
    ), [J, ie] = _(() => /* @__PURE__ */ new Map()), [ae, ge] = _(() => /* @__PURE__ */ new Set()), [le, j] = _(() => /* @__PURE__ */ new Set()), te = A(/* @__PURE__ */ new Map()), de = A(null), Ee = A(null), [ce, we] = _(() => /* @__PURE__ */ new Set()), _e = A(/* @__PURE__ */ new Map()), xe = L((B, X) => {
      ie((ee) => {
        if (ee.get(B) === X) return ee;
        const ue = new Map(ee);
        return ue.set(B, X), ue;
      });
    }, []), He = L((B, X) => {
      const ee = te.current, ue = ee.get(B), Te = [de.current, Ee.current];
      if (ue)
        for (const se of Te)
          try {
            se == null || se.unobserve(ue);
          } catch {
          }
      if (X) {
        ee.set(B, X);
        for (const se of Te)
          try {
            se == null || se.observe(X);
          } catch {
          }
      } else
        ee.delete(B);
    }, []), Pe = A(/* @__PURE__ */ new Map()), Ye = L((B) => {
      const X = Pe.current;
      let ee = X.get(B);
      return ee || (ee = (ue) => He(B, ue), X.set(B, ee)), ee;
    }, [He]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = _e.current, X = new IntersectionObserver(
        (ee) => {
          const ue = [], Te = [];
          for (const se of ee) {
            const Re = se.target, Fe = pr(Re);
            Number.isFinite(Fe) && (se.isIntersecting ? ue : Te).push(Fe);
          }
          if ((ue.length || Te.length) && ge((se) => {
            let Re = null;
            for (const Fe of ue)
              se.has(Fe) || (Re = Re || new Set(se), Re.add(Fe));
            for (const Fe of Te)
              se.has(Fe) && (Re = Re || new Set(se), Re.delete(Fe));
            return Re || se;
          }), ue.length) {
            for (const se of ue) {
              const Re = B.get(se);
              Re && (clearTimeout(Re), B.delete(se));
            }
            j((se) => {
              let Re = null;
              for (const Fe of ue)
                se.has(Fe) || (Re = Re || new Set(se), Re.add(Fe));
              return Re || se;
            });
          }
          for (const se of Te)
            B.has(se) || B.set(se, setTimeout(() => {
              B.delete(se), j((Re) => {
                if (!Re.has(se)) return Re;
                const Fe = new Set(Re);
                return Fe.delete(se), Fe;
              });
            }, ig));
        },
        { root: i, rootMargin: sg, threshold: 0 }
      );
      de.current = X;
      for (const ee of te.current.values())
        try {
          X.observe(ee);
        } catch {
        }
      return () => {
        X.disconnect(), de.current === X && (de.current = null);
        for (const ee of B.values()) clearTimeout(ee);
        B.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (X) => {
          we((ee) => {
            let ue = null;
            for (const Te of X) {
              const se = pr(Te.target);
              !Number.isFinite(se) || Te.isIntersecting === ee.has(se) || (ue = ue || new Set(ee), Te.isIntersecting ? ue.add(se) : ue.delete(se));
            }
            return ue || ee;
          });
        },
        { root: i, rootMargin: cg, threshold: 0 }
      );
      Ee.current = B;
      for (const X of te.current.values())
        try {
          B.observe(X);
        } catch {
        }
      return () => {
        B.disconnect(), Ee.current === B && (Ee.current = null);
      };
    }, [i]);
    const it = !!i && typeof IntersectionObserver < "u";
    De(() => {
      Q(0), me(""), ge(/* @__PURE__ */ new Set()), j(/* @__PURE__ */ new Set()), ie(/* @__PURE__ */ new Map()), te.current.clear();
      const B = _e.current;
      for (const X of B.values()) clearTimeout(X);
      B.clear(), k == null || k(0, t);
    }, [F, k, t]);
    const nt = L(
      (B) => {
        if (H.current !== F) return;
        const X = B.numPages;
        Q(X), me(""), k == null || k(X, t), f == null || f({ numPages: X, pane: t }), v && typeof B.getPage == "function" && v(B, t), m && typeof B.getOutline == "function" && xm(B).then((ee) => {
          H.current === F && m(ee, t);
        }, () => {
        });
      },
      [F, f, m, v, k, t]
    ), ht = L(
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
    const qe = W(
      () => at(g, w, t),
      [g, w, t]
    ), Ke = W(() => {
      const B = /* @__PURE__ */ new Map();
      for (const X of y) {
        const ee = at(X, w, t);
        if (!ee) continue;
        const ue = B.get(ee.box.page) || [];
        ue.push(ee), B.set(ee.box.page, ue);
      }
      return B;
    }, [t, w, y]), Je = W(() => {
      const B = /* @__PURE__ */ new Set();
      if (!S) return B;
      for (const [X, ee] of Ke)
        ee.some((ue) => ue.itemId === S) && B.add(X);
      return B;
    }, [S, Ke]), ye = W(() => {
      if (he === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (ae.size === 0) {
        const ue = Math.min(he, zr * 2 + 1);
        return new Set(Array.from({ length: ue }, (Te, se) => se + 1));
      }
      const X = /* @__PURE__ */ new Set(), ee = l === "off" ? zr : zr * 2;
      for (const ue of ae)
        for (let Te = -ee; Te <= ee; Te++) {
          const se = ue + Te;
          se >= 1 && se <= he && X.add(se);
        }
      return X;
    }, [he, Be, i, a, ae, l]), Ut = !n || !!C || !!be, q = n && (C || be) || s;
    return /* @__PURE__ */ O(
      "section",
      {
        ref: Me,
        className: `reader-panel ${Bt}${a ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          N ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: N }) : null,
          P ? /* @__PURE__ */ O("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Ut && !R ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: q }) : null,
          R ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Y && !C ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${K}px` },
              children: /* @__PURE__ */ h(
                Eu,
                {
                  file: Y,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: nt,
                  onLoadError: ht,
                  className: "reader-react-pdf-document",
                  children: Be.map((B) => {
                    if (ye.has(B))
                      return /* @__PURE__ */ h(
                        og,
                        {
                          pane: t,
                          pageNumber: B,
                          width: K,
                          devicePixelRatio: z,
                          active: le.has(B),
                          textLayer: !it || ce.has(B),
                          syncedMinHeight: (u == null ? void 0 : u.get(B)) || 0,
                          onMetrics: d,
                          cachedAspect: J.get(B),
                          onAspectChange: xe,
                          sentinelRef: Ye(B),
                          regionHighlight: (qe == null ? void 0 : qe.box.page) === B ? qe : null,
                          regionTargets: Ke.get(B),
                          hoveredRegionId: S && Je.has(B) ? S : null,
                          onHoverRegion: M,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(B - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(B - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: Jh(E, B - 1)
                        },
                        `${t}-${B}`
                      );
                    const ee = J.get(B) ?? Hc, ue = Math.max(120, Math.floor(K * ee)), Te = Math.max(ue, Math.ceil((u == null ? void 0 : u.get(B)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ye(B),
                        [$e]: B,
                        [Le]: t,
                        [Sr]: ue,
                        className: `${Ko} is-placeholder`,
                        style: {
                          width: K,
                          height: Te,
                          minHeight: Te
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: mr,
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
), ms = cn(dg), fg = 2e3, hg = 6, mg = 500, ps = "reader-react-resizing";
function pg(e, t) {
  const n = A(null), r = A(null);
  De(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const w = gg(e), S = Gt(e, w);
      if (!S) return;
      s = { pane: w, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, v = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((w) => {
      let S = !1;
      for (const M of w) {
        const E = Math.round(M.contentRect.height);
        p.has(M.target) && p.get(M.target) !== E && (S = !0), p.set(M.target, E);
      }
      S && _t(e, c, "auto", i);
    }), g = () => {
      var w;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(ps);
      for (const S of gs) e.removeEventListener(S, g);
      ((w = r.current) == null ? void 0 : w.stop) === g && (r.current = null);
    }, y = () => {
      _t(e, c, "auto", i);
      const w = e.scrollHeight;
      v = w === m ? v + 1 : 0, m = w;
      const S = performance.now() - b;
      v >= hg && (w !== f || S > mg) || S > fg ? g() : u = requestAnimationFrame(y);
    };
    for (const w of gs) e.addEventListener(w, g, { passive: !0 });
    for (const w of Array.from(e.children)) k == null || k.observe(w);
    e.classList.add(ps), r.current = { ...s, stop: g }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, v = 0, u = requestAnimationFrame(y);
    }, mc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function gg(e) {
  for (const t of Array.from(e.querySelectorAll(`[${$e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const gs = ["wheel", "touchstart", "keydown", "pointerdown"], yg = 3;
function Uc(e, t) {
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
      if (Math.hypot(l, u) < yg) return;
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
function bg(e) {
  D(() => {
    if (e)
      return Uc(e, (t) => {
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
function wg(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function vg(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Bt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function kg(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!vg(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Bt}[${Le}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = wg(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Sg(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Tg(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ys = 12;
function ta(e) {
  return Array.from(e.querySelectorAll(`.${Bt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Eg(e) {
  const t = e.getBoundingClientRect();
  return ta(e).map((n) => {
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
function xg(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Mg(e, t) {
  return e ? ta(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function Pg({ shellEl: e }) {
  const [t, n] = _([]), r = A(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Eg(e);
      n((i) => xg(i, s) ? i : s);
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
        for (const d of ta(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(Rg, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Rg({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ys * 2), r = Sg(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const m = Mg(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (m = f.currentTarget).setPointerCapture) == null || v.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Tg(e, n, r.size, f.clientX - m.startX));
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
      style: { left: e.left + ys, width: n },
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
function jc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ig(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Ag({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: jc(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Nn, { ...Ie, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Wu, { ...Ie, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(Nn, { ...Ie, "aria-hidden": !0 }),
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
function bs({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Ig(t), a = [e === "compare" ? "对比" : "正在读", r, jc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ O("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Ng({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = _({ source: null, translated: null });
  return De(() => {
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
  }, [e]), /* @__PURE__ */ O("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(bs, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(bs, { role: "reading", ...n }) }) : null
  ] });
}
const _g = () => () => {
}, ws = () => null;
function Lg({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function $g(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Cg(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Og(e) {
  const t = et(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? zn, b = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, M = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, I = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, N = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), T = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), R = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), H = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), V = (t == null ? void 0 : t.regionHover) ?? null, [Y, oe] = _(null), he = Ft(
    V ? V.subscribe : _g,
    V ? () => V.get().itemId : ws,
    V ? () => V.get().itemId : ws
  ), Q = V ? he : Y, ke = L((U) => {
    V ? V.set(U, "pdf") : oe(U);
  }, [V]), be = Lg({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), re = Number.isFinite(p) && p > 0 ? $g(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !be.compareMode && b === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  pg(m, re), kg(m, be.compareMode), bg(m);
  const [Me, pe] = _({}), ne = L((U, z) => {
    pe(($) => ({ ...$, [U]: z }));
  }, []), fe = [be.showSource && Me.source, be.showTranslated && Me.translated].filter((U) => !!U);
  return /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ O(
      "div",
      {
        ref: f,
        className: cc,
        "data-reader-region-count": H.length,
        "data-reader-structured-region-count": H.filter(Oi).length,
        "data-reader-metadata-ready": Z ? "true" : "false",
        children: [
          /* @__PURE__ */ O(
            "main",
            {
              className: `${qo} reader-mode-${be.mode}`,
              "data-reader-mode": be.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                g ? /* @__PURE__ */ h(
                  ms,
                  {
                    pane: "source",
                    url: M,
                    preloadedFile: P,
                    userZoom: v,
                    visible: be.showSource,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: T,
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
                    liveTranslationPendingLabel: d ? Cg(a) : "",
                    paneAction: d && be.showTranslated ? /* @__PURE__ */ O(Ae, { children: [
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
                  ms,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: N,
                    userZoom: v,
                    visible: be.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: T,
                    onOutline: E ? void 0 : R,
                    onDocument: E ? void 0 : C,
                    onMissingPart: ne,
                    activeRegion: F,
                    regions: H,
                    readerMetadata: Z,
                    hoveredRegionId: Q,
                    onHoverRegion: ke,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Pg, { shellEl: m }),
          S ? /* @__PURE__ */ h(Ng, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    fe.length ? /* @__PURE__ */ O("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: fe.every((U) => U.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => fe.forEach((U) => U.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Dg = 72, Kn = 1500, Fg = 2e3, Bg = 1200;
function zg(e, t) {
  return e - t < Dg;
}
function Hg(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Ug(e, t) {
  const [n, r] = _(!0), o = A(null), a = A(!1), s = A(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var w;
    const u = (w = e.current) == null ? void 0 : w.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (zg(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(Kn)));
    }, v = () => {
      a.current && (a.current = !1, c(Kn));
    }, b = (S) => {
      s.current = S.target instanceof Element && Hg(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const M = S.relatedTarget;
      if (M instanceof Node && ((I = e.current) != null && I.contains(M))) return;
      const E = s.current;
      s.current = !1, E && !a.current && c(Kn);
    }, k = () => {
      a.current || (r(!0), c(Kn));
    }, g = () => {
      s.current = !1;
    }, y = e.current;
    return c(Fg), y == null || y.addEventListener("focusin", b), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", g), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", b), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", g), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Bg)));
  }, [t, c]), n;
}
const jg = [
  { id: "source", label: "原文", Icon: Bi },
  { id: "compare", label: "对照", Icon: zi },
  { id: "translated", label: "译文", Icon: Hi }
];
function Wg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function qg(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Kg(e) {
  const t = et(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? Wg(a.state) : "", l = A(null), u = Ug(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ O("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ O("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: jg.map(({ id: d, label: f, Icon: m }) => {
          const v = n === d, b = qg({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ O(br, { children: [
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
                /* @__PURE__ */ h(qu, { ...ve, "aria-hidden": !0 }),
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
                /* @__PURE__ */ h(Ku, { ...ve, "aria-hidden": !0 }),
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
              /* @__PURE__ */ h(Vu, { ...ve, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Wc = [];
function Vg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Wc;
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
function vs(e, t) {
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
function Xg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Yg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Jg(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Gg(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Zg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Qg(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function ey(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Mr = Dt(null), qc = Dt(null);
function ty({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Mr.Provider, { value: r, children: n });
}
function tt() {
  const e = wt(Mr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const ny = () => () => {
}, ks = () => Wc;
function ry(e) {
  return Ft(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function na() {
  var t;
  const e = (t = wt(Mr)) == null ? void 0 : t.store;
  return Ft((e == null ? void 0 : e.subscribe) ?? ny, (e == null ? void 0 : e.getSnapshot) ?? ks, (e == null ? void 0 : e.getSnapshot) ?? ks);
}
function kt(e) {
  var a;
  const t = (a = wt(Mr)) == null ? void 0 : a.store, n = wt(qc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class oy extends Su {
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
const ay = cn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ae, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(oy, { id: n, children: /* @__PURE__ */ h(sy, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function sy({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(qc.Provider, { value: r, children: n });
}
function iy({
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
const Zt = "draft";
function Vn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function po(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function cy({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [a, s] = _(null), [i, c] = _(null), [l, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [m, v] = _(0), b = L(() => v((N) => N + 1), []), p = A(t);
  p.current = t;
  const k = A(r);
  k.current = r, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let N = !0;
    return e.list(t).then(
      (x) => {
        N && (o(Vn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!N) return;
        const T = x instanceof Error ? x.message : String(x);
        u(T), f({ status: "failed", message: T });
      }
    ), () => {
      N = !1;
    };
  }, [e, t, n, m]);
  const g = (N) => {
    throw u(N instanceof Error ? N.message : String(N)), N;
  }, y = L(async (N, x, T) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const R = await e.create({ documentId: t, anchor: N, body: x, ...T ? { source: T } : {} }).catch(g);
    return p.current === t && o((C) => Vn([...C.filter((F) => F.id !== R.id), R])), R;
  }, [e, t]), w = L(async (N, x) => {
    if (!e) return null;
    u("");
    const T = await e.update(t, N, { body: x }).catch(g);
    return p.current === t && o((R) => Vn(R.map((C) => C.id === T.id ? T : C))), T;
  }, [e, t]), S = L(async (N, x) => {
    if (e) {
      if (N === Zt) {
        if (!i) return;
        const T = await y(i, x);
        c(null), s({ id: T.id, editing: !1 });
        return;
      }
      await w(N, x), s({ id: N, editing: !1 });
    }
  }, [e, i, y, w]), M = L(async (N) => {
    if (N === Zt) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, N).catch(g), o((x) => x.filter((T) => T.id !== N)), s((x) => (x == null ? void 0 : x.id) === N ? null : x));
  }, [e, t]), E = L(async (N, x) => {
    const T = k.current.find((C) => C.id === N);
    if (!e || !T) return;
    const R = (C) => o((F) => Vn(F.map((H) => H.id === N ? { ...H, anchor: C } : H)));
    u(""), R(x);
    try {
      await e.update(t, N, { anchor: x });
    } catch (C) {
      if (p.current !== t) return;
      R(T.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), I = L((N) => {
    c(N), s({ id: Zt, editing: !0 });
  }, []), P = L(() => {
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
      move: E,
      remove: M,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: M,
      startDraft: I,
      close: P
    }),
    [e, r, a, i, l, d, b, y, S, w, E, M, I, P]
  );
}
const ly = "retainpdf:reader:favorites:v1:", uy = 500, ra = 2e3;
function oa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Kc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ly}${t}` : "";
}
function dy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ra), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function xn(e, t = oa()) {
  const n = Kc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = dy(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const go = /* @__PURE__ */ new Set();
function fy(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return go.add(n), () => {
    go.delete(n);
  };
}
function Vc(e, t, n) {
  const r = Kc(e), o = t.slice(0, uy);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...go]) a(e);
  return o;
}
function hy(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, ra);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function my(e, t, { storage: n = oa(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = gy } = {}) {
  const a = xn(e, n), s = `${t.text || ""}`.trim().slice(0, ra), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || hy(a, s, i) ? a : Vc(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function py(e, t, n = oa()) {
  return Vc(e, xn(e, n).filter((r) => r.id !== t), n);
}
function gy() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function yy(e) {
  const [t, n] = _(() => xn(e));
  D(() => (n(xn(e)), fy(e, () => n(xn(e)))), [e]);
  const r = L(
    (a) => n(my(e, a)),
    [e]
  ), o = L((a) => n(py(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Xn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function by(e, t) {
  const [n, r] = _([]), [o, a] = _(""), [s, i] = _({ status: "loading", message: "" }), [c, l] = _(0), u = L(() => l((v) => v + 1), []), d = A(0);
  D(() => {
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
        i(p ? { status: "ready", message: "" } : { status: "failed", message: Xn(b) }), p || a(`高亮没读出来：${Xn(b)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const v = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = L(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const b = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, b]);
    try {
      const p = await e.create(t, v);
      return r((k) => k.map((g) => g.id === b.id ? p : g)), p;
    } catch (p) {
      return r((k) => k.filter((g) => g.id !== b.id)), a(Xn(p)), null;
    }
  }, [e, t]), m = L(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let b;
    r((p) => (b = p.find((k) => k.id === v), p.filter((k) => k.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (b && r((k) => [...k, b]), a(Xn(p)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const Mn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Xc(e, t) {
  const n = Mn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Mn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Yc(e) {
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
function wy({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Xc(u, i)) ?? null;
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
function RE(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function vy(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function ky(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function IE(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of vy(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(ky(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const AE = "page", Sy = "retainpdf:reader:annotation-draft:v1:", Ss = /* @__PURE__ */ new Map();
function Ty(e) {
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
function Ey(e) {
  const t = Ss.get(e);
  if (t) return t;
  const n = `${Sy}${e}:`, r = e ? Ty(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ss.set(e, o), o;
}
const Hr = (e, t) => e.trim() === t.trim();
function xy({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = _({}), [u, d] = _({}), f = Ey(e), m = A({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const v = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), k = A(/* @__PURE__ */ new Set()), g = L((M) => {
    const { key: E } = M, I = () => b.current.has(E) ? b.current.get(E) : (m.current.annotations.find((T) => T.key === E) ?? M).note, P = async () => {
      const T = f.get(E);
      if (!T || k.current.has(E)) return;
      const R = I(), C = (R == null ? void 0 : R.body) ?? "";
      let F = T.text.trim(), H = !1;
      if (!(Hr(F, T.base) && !p.current.has(E)) && !Hr(F, C)) {
        if (C.trim() && !Hr(C, T.base) && C.trim() !== p.current.get(E) && (F = F ? `${C.trim()}

${F}` : C.trim(), H = !0), R)
          F ? b.current.set(E, await s(R.id, F)) : M.highlight && (await i(R), b.current.set(E, null));
        else if (F && M.highlight) {
          const { status: Y } = m.current.notesLoad;
          if (m.current.documentId === e && Y !== "ready") throw new Error(Y === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(E, await a(Yc(M.highlight), F));
        }
        p.current.set(E, F);
      }
      const V = f.get(E);
      V && V.text !== T.text ? f.set(E, { text: H ? `${F}

${V.text}` : V.text, base: F }) : f.set(E, null), H && d((Y) => ({ ...Y, [E]: (Y[E] ?? 0) + 1 }));
    }, N = (v.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((T) => {
        if (!(E in T)) return T;
        const { [E]: R, ...C } = T;
        return C;
      }),
      (T) => {
        throw l((R) => ({ ...R, [E]: T instanceof Error ? T.message : String(T) })), T;
      }
    );
    v.current.set(E, N);
    const x = () => {
      v.current.get(E) === N && (v.current.delete(E), b.current.delete(E));
    };
    return N.then(x, x), N;
  }, [e, f, a, s, i]), y = L(async (M) => {
    k.current.add(M.key);
    const E = v.current.get(M.key);
    if (!E) return M.note;
    let I = M.note;
    return await E.catch(() => {
    }).then(() => {
      b.current.has(M.key) && (I = b.current.get(M.key));
    }), I;
  }, []), w = L((M, E) => {
    if (!E) {
      k.current.delete(M);
      return;
    }
    f.set(M, null), l(({ [M]: I, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const M of f.keys()) {
        const E = m.current.annotations.find((I) => I.key === M);
        E && g(E).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: g, close: y, closed: w }), [f, c, u, g, y, w]);
}
const My = 6e3;
function Py(e) {
  const [t, n] = _(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), My);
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
const aa = "annotations", Jc = Dt(null);
function Pr() {
  const e = wt(Jc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Ry() {
  var e;
  try {
    const t = Ge();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Iy({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = W(Ry, []), a = by(o.highlights, t), s = cy({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = yy(n), u = W(
    () => wy({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = A(0), f = A({}), [m, v] = _(null), [b, p] = _(null), { removed: k, offerUndo: g, undo: y } = Py(n), [w, S] = _(""), [M, E] = _(null), [I, P] = _(!1), N = W(() => ({ host: M, setHost: E, taken: I, setTaken: P }), [M, I]);
  D(() => {
    v(null), p(null), S("");
  }, [n]), D(() => {
    if (!w) return;
    const ne = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(ne);
  }, [w]);
  const x = L((ne, fe) => {
    d.current += 1, v({ key: ne, from: fe, serial: d.current });
  }, []), T = L((ne) => {
    const fe = `highlight:${ne.id}`;
    p(fe), x(fe, "page"), r(aa);
  }, [r, x]), R = !!(o.notes && t), { create: C, updateBody: F, remove: H } = s, Z = L(async (ne) => {
    await H(ne.id);
    const fe = a.highlights.some((U) => Xc(ne, U)) ? "批注" : "笔记";
    g(fe, async () => {
      await C(ne.anchor, ne.body, ne.source);
    });
  }, [a.highlights, H, C, g]), V = xy({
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
      const ie = ((K = he.get(fe)) == null ? void 0 : K.text.trim()) || (J == null ? void 0 : J.body) || "";
      J && await H(J.id);
      const ae = (J == null ? void 0 : J.anchor) ?? Yc(U);
      $ = await oe(U.id);
      let ge = !$;
      if (!$ && !J) return;
      g($ ? "高亮" : "批注", async () => {
        const { id: le, createdAt: j, ...te } = U;
        if (!ge && !await Y(te)) throw new Error("高亮没存成");
        ge = !0, ie && await C(ae, ie, J == null ? void 0 : J.source);
      });
    } catch (J) {
      throw S(`没删成：${J instanceof Error ? J.message : String(J)}`), J;
    } finally {
      ke(fe, $);
    }
  }, [l, c, Z, oe, H, Y, C, g, he, Q, ke]), me = L(async (ne) => {
    const fe = u.find(({ note: U }) => (U == null ? void 0 : U.id) === ne);
    fe != null && fe.note ? fe.highlight ? await Z(fe.note) : await be(fe) : await H(ne);
  }, [u, H, Z, be]), re = W(() => ({ ...s, remove: me }), [s, me]), Me = !!(o.highlights && t), pe = W(
    () => ({ canHighlight: Me, canWrite: R, highlights: a, notes: re, annotations: u, focus: m, point: x, editing: b, setEditing: p, annotate: T, saver: V, remove: be, removed: k, undo: y, offerUndo: g, top: N, problem: w, bridge: f }),
    [Me, R, a, re, u, m, x, b, T, V, be, k, y, g, N, w]
  );
  return /* @__PURE__ */ h(Jc.Provider, { value: pe, children: e });
}
const Ay = cn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Iy, { children: /* @__PURE__ */ h(ay, { extensions: t }) });
});
let Yn = null;
function Ny() {
  return Yn || (Yn = import("marked").catch((e) => {
    throw Yn = null, e;
  })), Yn;
}
function _y(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Ly(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, _y(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function $y(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await Ny(), { text: s, slots: i } = Xi(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await Yi(c, i) : c;
        o && Ly(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Cy = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Oy(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Cy, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Dy({ body: e, onCite: t }) {
  const n = A(null);
  return $y(n, W(() => Oy(e), [e])), /* @__PURE__ */ h(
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
function Gc({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? Zt, [i, c] = _((e == null ? void 0 : e.body) ?? ""), [l, u] = _(!1);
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
      "aria-label": e ? `笔记：${po(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Do, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ft, { ...Ie, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ O("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            zo,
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
        ] }) : e ? /* @__PURE__ */ O(Ae, { children: [
          /* @__PURE__ */ h(Dy, { body: e.body, onCite: a }),
          /* @__PURE__ */ O("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ O(G, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Fo, { ...Ie, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(vr, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Fi, { ...Ie, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Fy({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var m;
    return Math.round((((m = f.point) == null ? void 0 : m.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: Zt }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: m, id: v }) => {
    var p, k;
    const b = ((p = e.open) == null ? void 0 : p.id) === v;
    return /* @__PURE__ */ O("div", { className: "reader-note-pin-slot", style: { top: u(m) }, "data-open": b ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        G,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": b,
          "aria-label": f ? `笔记：${po(f.body)}` : "正在记的这一笔",
          title: f ? po(f.body, 80) : "正在记的这一笔",
          onPointerDown: (g) => g.stopPropagation(),
          onClick: () => b ? e.close() : e.setOpen({ id: v, editing: !f }),
          children: /* @__PURE__ */ h(Do, { ...Fn, "aria-hidden": !0 })
        }
      ),
      b ? /* @__PURE__ */ h(Gc, { note: f, anchor: m, editing: ((k = e.open) == null ? void 0 : k.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, v);
  }) });
}
function Zc([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function By(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Qc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Zc(o, t));
}
function zy(e, t, n = 0.06) {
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
function Hy(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Uy = 4200, jy = 314, Wy = 1.1;
function qy(e) {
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
function Ky({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? zy(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(jy, Math.round(a.width * r.width * Wy));
  return /* @__PURE__ */ O("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Hn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Qc(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Hy(i, a) }, c))
  ] });
}
function Vy({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function Xy({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (g) => {
    var w, S;
    const y = g.itemId ? n.find((M) => M.itemId === g.itemId) : null;
    return ((w = at(y, r, "source")) == null ? void 0 : w.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((M) => M.page === g.page)) ?? null;
  };
  const m = A(() => null);
  m.current = (g, y) => {
    const w = g.itemId ? n.find((E) => E.itemId === g.itemId) : null, S = at(w, r, "translated"), M = S && S.box.page === y ? st(S, 1, 1) : null;
    return M ? [M] : null;
  };
  const v = L(async (g) => {
    const y = f.current(g);
    if (y || !g.page || !a) return y;
    const w = g.page;
    return d.current.has(w) || d.current.set(w, a.getPage(w).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(w);
  }, [a]);
  D(() => {
    if (!c) return;
    const g = setTimeout(() => l(null), Uy);
    return () => clearTimeout(g);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const b = L((g) => {
    const y = By(g, s);
    if (!y) return;
    const { pane: w, page: S } = y;
    o(S, w, "出处");
    const M = Date.now();
    if (w === "translated") {
      const E = m.current(g, S);
      E ? l({ pane: w, page: S, boxes: E, serial: M }) : v(g).then((I) => l({ pane: w, page: S, boxes: I && g.blockBox ? [Zc(g.blockBox, I)] : [], serial: M }));
      return;
    }
    v(g).then((E) => l({ pane: w, page: S, boxes: Qc(g, E), serial: M }));
  }, [o, v, s]), p = L(async (g) => {
    let y = i.current.get(g);
    !y && u && t && ([y] = await u(t, [g]).catch(() => []), y && i.current.set(g, y)), y && b(y);
  }, [u, t, b]);
  return { citations: W(() => u && t ? {
    resolve: async (g) => {
      const y = await u(t, g);
      for (const w of y) i.current.set(w.ref, w);
      return y.map(qy);
    },
    open: (g) => {
      const y = i.current.get(g.ref);
      y && b(y);
    },
    preview: a ? (g) => {
      const y = i.current.get(g.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Ky, { pdf: a, citation: y, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, b, a, v]), flash: c, openRef: u && t ? p : null };
}
const Yy = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ts = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Jy(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Yy, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Gy(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Gy(e) {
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
    t += Ts.test(o) || Ts.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Zy = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Es(e) {
  return Zy.test(e);
}
function Qy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function eb(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Es(c.text) || Qy(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Es(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function tb(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? xs(s) : null;
    i && nb(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = xs(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function xs(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function nb(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const yo = ".textLayer, .reader-layout-page, .reader-html-page", Jn = ".reader-layout-page", Ms = "svg.reader-layout-math";
function bo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function rb(e) {
  var t, n;
  return ((t = bo(e.startContainer)) == null ? void 0 : t.closest(yo)) ?? ((n = bo(e.endContainer)) == null ? void 0 : n.closest(yo)) ?? null;
}
const ob = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, ab = /^[\p{Script=Latin}\p{N}(\[$]/u;
function sb(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ms}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Ms))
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
      d - a > b * 0.2 && ob.test(n) && ab.test(u) && (n += " ");
    }
    n += u, r = m, o = v, a = f;
  }
  return n;
}
function ib(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = bo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Jn)) ?? (n != null && n.querySelector(Jn) ? n : null);
  if (r) {
    const o = r.matches(Jn) ? [r] : [...r.querySelectorAll(Jn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => sb(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function el(e) {
  return Jy(ib(e));
}
const cb = 4e3;
function lb(e, t, n) {
  if (e.length) {
    const o = Mm(e, n), a = o ? Jo(e).find((s) => s.id === o) : null;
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
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${$e}]`)) ?? null;
  return r ? { text: el(e).slice(0, cb), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function sa(e, t, n, r, o) {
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
function ub({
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
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((v) => v.itemId === r) ?? null : null) ?? (d ? sa(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: lb(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const db = 50, wo = 1, fb = 200;
function hb(e, t) {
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
function Rs(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Is(e, t, n) {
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
const mb = 8;
function As(e, t) {
  const n = Rs(e), r = Rs(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Is(n.chars, r, !1), s = Is(n.chars, r, !0), i = Math.min(mb, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function Ns(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function pb(e, t, n, r, o, a = 0) {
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
function gb(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - wo), a = Math.min(r, n[1] + wo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function yb(e, t, n) {
  if (e.selection) {
    const s = As(e.sourceText, e.selection);
    if (s) return Ns(t, s, "source");
    const i = t.every((c) => c.translated) ? As(e.translatedText, e.selection) : null;
    return i ? Ns(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = pb(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const bb = 1200;
function wb(e, t, n = bb) {
  return Promise.race([vb(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function vb(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < fb) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Oi(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + wo || i > db || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, b) => `${e.itemId}#${b + 1}`), l = hb(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = at(a, o, e.pane), f = d ? st(d, 1, 1) : null, m = yb(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? gb(e, u, m) : e;
  } catch {
    return e;
  }
}
function kb(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${$e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute($e)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Sb({ onDone: e, onCancel: t }) {
  const [n, r] = _(null), o = A(null), a = A(null);
  D(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const s = (c, l) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return kb(c, l);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ O(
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
        const d = Hp(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const _s = 5e4, Tb = 2e4;
function Ur(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function NE(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Eb(e, t = null) {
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
function xb(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function tl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function _E(e, t) {
  var r;
  const n = tl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function LE(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Mb(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Pb(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Pb(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Rb(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Mb(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: xb(o.selection, n),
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
function Ib(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Ur(e.question.text, _s), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Ur(e.answer.text, _s),
      thought: e.answer.thought ? Ur(e.answer.thought, Tb) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Ab(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Nb(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function _b(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Lb(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const $b = 50, nl = 2, jr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Cb() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ls(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Ob({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = _(!1), [i, c] = _(jr), [l, u] = _(!1), [d, f] = _(""), [m, v] = _("idle"), [b, p] = _(null), [k, g] = _(0), [y, w] = _([]), S = L((U) => {
    p(U), w([]);
  }, []), M = L((U) => w((z) => [...z, U].slice(-nl)), []), [E, I] = _(() => /* @__PURE__ */ new Map()), P = A(/* @__PURE__ */ new Set()), N = A(/* @__PURE__ */ new Map()), x = (U) => {
    if (!U) return null;
    const z = N.current.get(U);
    return z || (T.current.records.some(($) => $.message_id === U) ? U : null);
  }, T = A(i);
  T.current = i;
  const R = A(t);
  R.current = t;
  const C = A(0), F = L(async (U, z, $, K = []) => {
    if (!r) return;
    const J = await r.messages(U.conversation_id, { limit: $b, ...$ ? { beforeSeq: $ } : {} }), ie = [...J.messages, ...K];
    C.current += 1;
    const ae = {
      conversation: U,
      main: z ?? U,
      records: ie,
      compactions: J.compactions || [],
      hasMore: J.has_more,
      key: `${U.conversation_id}:${C.current}`,
      initial: Rb(ie, J.compactions || [], R.current.documentId)
    };
    T.current = ae, c(ae);
  }, [r]), H = L(async () => {
    s(!0);
    const U = T.current.conversation;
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
    V.current !== t.documentId && (V.current = t.documentId, T.current = jr, c(jr), S(null), I(/* @__PURE__ */ new Map()), N.current.clear(), a && H());
  }, [t.documentId, a, H]);
  const Y = L(async () => {
    const U = T.current, z = U.records[0];
    if (!(!U.conversation || !z || !U.hasMore)) {
      u(!0);
      try {
        await F(U.conversation, U.main, z.seq, U.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), oe = L(async (U) => {
    const z = () => T.current.records.some(($) => $.message_id === U);
    for (let $ = 0; $ < 20 && !z() && T.current.hasMore; $ += 1) await Y();
    for (const [$, K] of N.current) if (K === U) return $;
    return z() ? U : null;
  }, [Y]), he = L(async (U) => {
    const $ = T.current.conversation;
    if (!r || !$) return;
    for (const le of U.memoryIds) P.current.add(le);
    let K = U.memoryIds;
    if (!K.length && o && U.startedAt) {
      const le = Nb(
        await o.list({ source_conversation_id: $.conversation_id, created_after: Ab(U.startedAt) }).catch(() => []),
        P.current
      );
      for (const te of le) P.current.add(te.id);
      K = le.map((te) => te.id);
      const j = U.answerId;
      le.length && j && I((te) => new Map(te).set(j, le));
    }
    const J = Ib({ ...U, memoryIds: K }, R.current.documentId, Cb(), x(U.editedFrom));
    let ie;
    try {
      ie = await r.append($.conversation_id, J);
    } catch (le) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(Ls(le))) throw le;
      await r.reopen($.conversation_id), ie = await r.append($.conversation_id, J);
    }
    const [ae, ge] = ie.messages;
    U.questionId && ae && N.current.set(U.questionId, ae.message_id), U.answerId && ge && N.current.set(U.answerId, ge.message_id), c((le) => {
      var j;
      return ((j = le.conversation) == null ? void 0 : j.conversation_id) === $.conversation_id ? { ...le, conversation: ie.conversation, records: [...le.records, ...ie.messages] } : le;
    }), n == null || n(ie.messages), ie.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => g((le) => le + 1), () => {
    });
  }, [r, o, n]), Q = L(async (U) => {
    const z = T.current.conversation, $ = x(U);
    if (!r || !z || !$) return null;
    try {
      await r.supersede(z.conversation_id, $);
    } catch (ie) {
      if (!/ask_message_superseded/.test(Ls(ie))) throw ie;
    }
    const K = T.current.records.find((ie) => ie.message_id === $), J = T.current.records.findIndex((ie) => ie.message_id === $);
    return c((ie) => ({ ...ie, records: ie.records.map((ae, ge) => ge >= J && J >= 0 && !ae.superseded_at ? { ...ae, superseded_at: "now" } : ae) })), (K == null ? void 0 : K.selection) ?? null;
  }, [r]), ke = L((U) => {
    he(U).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [he]), be = L(async (U) => {
    var K;
    const z = T.current, $ = z.main;
    if (!(!r || !$ || ((K = z.conversation) == null ? void 0 : K.kind) !== "main")) {
      f("");
      try {
        const J = _b(z.records, U), ie = await r.fork({
          parent_id: $.conversation_id,
          ...J ? { forked_from_message_id: J } : {},
          title: Lb(U.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await F(ie, $);
      } catch (J) {
        f(`开不了副对话：${J instanceof Error ? J.message : String(J)}`);
      }
    }
  }, [r, F]), me = L(async (U) => {
    const z = T.current.main;
    if (r)
      try {
        await F(await r.get(U), z);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, F]), re = L(async () => {
    const U = T.current.main;
    U && await F(U, U).catch(() => {
    });
  }, [F]), Me = L(async () => {
    const U = T.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) !== "side")) {
      v("busy");
      try {
        await r.close(U.conversation_id), v("idle"), await re();
      } catch {
        v("failed");
      }
    }
  }, [r, re]), pe = L(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), ne = L(async (U) => {
    f(""), S(null);
    try {
      await F(U, T.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [F, S]), fe = L(async () => {
    const U = T.current.main;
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
    addExtra: M,
    closingSide: m,
    notices: E,
    persistent: !!r,
    openMain: H,
    ask: Z,
    close: L(() => s(!1), []),
    loadEarlier: Y,
    locate: oe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ke,
    rewrite: Q,
    fork: be,
    openSide: me,
    backToMain: re,
    closeSide: Me,
    archiveMain: fe,
    listArchived: pe,
    viewArchived: ne,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function $s(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Eb({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Db({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = _([]), s = A(0), i = A(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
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
      (b) => f(b.map((p) => $s(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => $s(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((v) => !f.some((b) => b.messageId === v.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Fb(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Bb(e, t, n) {
  var o;
  const r = tl(e);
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
function zb({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Bn, { ...Ie, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Hb({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h(Bn, { ...Ie, "aria-hidden": !0 }),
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
const Ub = Dn(() => import("./ReaderAskPanel-DPDYJ7Mg.js"));
function jb({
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
  const w = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((q, B, X) => {
    const ee = q ? a.find((se) => se.itemId === q) : null, ue = ee ? at(ee, s, B) : null, Te = ue && ue.box.page === X ? st(ue, 1, 1) : null;
    return Te ? { x: Te.left, y: Te.top } : null;
  }, [a, s]), M = Db({ port: e, documentId: n, resetKey: l, pointOf: S }), E = Ob({ port: e, book: w, onAppended: M.addRecords }), I = Xy({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: v.source, visibleMode: k }), [P, N] = _(null), [x, T] = _(null), R = L(
    (q, B, X, ee) => ub({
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
    const q = Ps(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !q.text || !q.element || !q.rect ? null : R(q.element, q.rect.left + q.rect.width / 2, q.rect.top + q.rect.height / 2, q.text);
  }, [R]), [F, H] = _(null), [Z, V] = _(null), Y = A({ visible: E.visible, pending: E.pending, legacy: x });
  Y.current = { visible: E.visible, pending: E.pending, legacy: x };
  const oe = A(0), he = L((q) => {
    const B = ++oe.current;
    wb(q, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((X) => {
      B === oe.current && Q(X);
    });
  }, [e, r, a, s, E.ask]), Q = (q) => {
    const { visible: B, pending: X, legacy: ee } = Y.current;
    if (B && !ee && X && !Wb(X, q)) {
      H(q);
      return;
    }
    H(null), T(null), E.ask(q);
  };
  D(() => {
    (!E.pending || !E.visible) && H(null);
  }, [E.pending, E.visible]);
  const ke = W(() => F ? {
    label: qb(F),
    replace: () => {
      H(null), E.setPending(F);
    },
    ...E.extras.length < nl ? {
      add: () => {
        H(null), E.addExtra(F);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [F, E.extras.length, E.setPending, E.addExtra]);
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
  const be = A(v);
  be.current = v;
  const me = A(b);
  me.current = b;
  const re = L(async ({ page: q, pane: B, region: X, canvas: ee }) => {
    var se;
    const ue = be.current[B] ?? (B === "translated" ? await ((se = me.current) == null ? void 0 : se.call(me)) ?? null : null);
    let Te;
    if (ue)
      Te = await Up(ue, q, X);
    else {
      const Re = ee ?? document.querySelector(`[${Le}="${B}"] [${$e}="${q}"] canvas`);
      if (!Re) throw new Error(`第 ${q} 页还没画出来，翻到那一页再试`);
      Te = await jp(Re, X);
    }
    return new File([Te], Wp(q, X), { type: "image/png" });
  }, []), [Me, pe] = _(null), ne = A(E.pending);
  ne.current = E.pending;
  const fe = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Xu, { ...Ie, "aria-hidden": !0 }),
    run: () => {
      const q = ne.current, B = (q == null ? void 0 : q.pane) || (k === "translated" ? "translated" : "source");
      return re({ page: (q == null ? void 0 : q.page) || p() || 1, pane: B, region: Er });
    }
  }], [re, p, k]), [U, z] = _(!1), [$, K] = _(""), J = L(async (q) => {
    z(!1), K("");
    try {
      const B = await re(q), X = R(q.point.target, q.point.x, q.point.y, "");
      pe((ee) => ({ id: ((ee == null ? void 0 : ee.id) || 0) + 1, files: [B] })), X ? he({ ...X, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (B) {
      K(B instanceof Error ? B.message : String(B));
    }
  }, [re, R, he]), ie = L(() => z(!1), []), ae = L(() => {
    K(""), z((q) => !q);
  }, []), ge = L(async (q) => {
    if (q.threadId && (e != null && e.threads) && n) {
      try {
        const B = await e.threads.get(n, q.threadId);
        T({ anchor: B.anchor || q.anchor, messages: B.messages || [], mark: q });
      } catch {
        T({ anchor: q.anchor, messages: [], mark: q });
      }
      return;
    }
    await le(q.messageId);
  }, [e, n]), le = async (q) => {
    T(null), await E.openMain();
    const B = q ? await E.locate(q) : null;
    B && V((X) => ({ id: B, serial: ((X == null ? void 0 : X.serial) || 0) + 1 }));
  }, j = A(le);
  j.current = le;
  const te = L((q) => {
    var B;
    return void j.current((B = q.source) == null ? void 0 : B.messageId);
  }, []), de = W(() => t.enabled ? zb({
    anchorOf: (q) => Bb(q, S, k === "translated" ? "translated" : "source"),
    sourceOf: (q) => {
      var ee;
      const B = (ee = E.view.conversation) == null ? void 0 : ee.conversation_id, X = q ? E.storedIdOf(q) : null;
      return B && X ? { conversationId: B, messageId: X } : null;
    },
    save: (q, B, X) => {
      t.create(q, B, X).then(
        (ee) => N((ue) => ({ note: ee, error: "", serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 })),
        (ee) => N((ue) => ({ note: null, error: ee instanceof Error ? ee.message : String(ee), serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, E.view.conversation, E.storedIdOf]), Ee = L((q) => {
    u(q.anchor.page, q.anchor.pane, "笔记"), t.setOpen({ id: q.id, editing: !1 }), N(null);
  }, [u, t.setOpen]), ce = L((q) => {
    var ee;
    if (!e) return [];
    const B = Ps(((ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) ?? null), X = R(q.target, q.clientX, q.clientY, B.element ? B.text : "");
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
      onSelect: () => t.startDraft(Fb(X, o))
    }] : []] : [];
  }, [e, R, he, t.enabled, t.startDraft, o]), we = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), M.removeMark(x.mark.key), T(null);
    } : void 0
  } : null, _e = W(() => f ? (q, B) => {
    f(q, B ?? void 0), requestAnimationFrame(() => m(q, "translated"));
  } : null, [f, m]), xe = L((q) => Rc(a, q), [a]), [He, Pe] = _(0), Ye = L(({ mode: q, width: B }) => {
    Pe(q === "dock" ? Math.round(B) : 0);
  }, []), it = !E.persistent || !!E.view.conversation || !!E.error, [nt, ht] = _(0);
  D(() => {
    if (!E.visible) return;
    ht(p());
    let q = 0;
    const B = () => {
      window.clearTimeout(q), q = window.setTimeout(() => ht(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(q);
    };
  }, [E.visible, p]);
  const Be = e && (E.visible && it || x) ? /* @__PURE__ */ h(wr, { fallback: null, children: /* @__PURE__ */ h(
    Ub,
    {
      port: e,
      jobId: r,
      book: w,
      ask: E,
      legacy: we,
      onShowSelection: ({ page: q, pane: B }) => u(q, B, "提问"),
      onJumpToPage: (q) => u(q, void 0, "提问"),
      pageCount: d,
      onLayout: Ye,
      dockTaken: g !== null,
      dockHost: y,
      onEditBlock: _e,
      canEditBlock: xe,
      attachTools: fe,
      attachRequest: Me,
      reading: nt > 0 ? { page: nt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: ke,
      focusMessage: Z,
      extraAnswerActions: de ? [de] : void 0,
      citations: I.citations
    }
  ) }) : null, qe = L(() => N(null), []), Ke = U || $ || P ? /* @__PURE__ */ O(Ae, { children: [
    U ? /* @__PURE__ */ h(Sb, { onDone: (q) => void J(q), onCancel: ie }) : null,
    $ ? /* @__PURE__ */ O("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => K(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ h(Hb, { saved: P, onShow: Ee, onDone: qe })
  ] }) : null, Je = E.visible && it || !!x, ye = E.close, Ut = L(() => {
    if (Je) {
      T(null), ye();
      return;
    }
    E.openMain();
  }, [Je, ye, E.openMain]);
  return { marks: M.marks, onMark: ge, menuItems: ce, panel: Be, overlay: Ke, cropping: U, toggleCrop: ae, open: E.openMain, toggle: Ut, showing: Je, reserveRight: Je ? He : 0, enabled: !!e, backToConversation: te, citationFlash: I.flash, openCitation: I.openRef };
}
function Wb(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function qb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Kb = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Vb() {
  const e = tt(), t = W(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Pr(), o = jb({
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
  D(() => (r.current = f ? { backToConversation: p, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, f, p, g]);
  const w = W(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Fo,
      pressed: v,
      onClick: m
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Yu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || k ? ({ page: S, width: M, height: E, pane: I }) => /* @__PURE__ */ O(Ae, { children: [
      /* @__PURE__ */ h(Vy, { flash: k, page: S, pane: I, width: M, height: E }),
      a.length ? /* @__PURE__ */ h(iy, { marks: a, page: S, height: E, onOpen: s }) : null,
      y ? /* @__PURE__ */ h(Fy, { notes: n, page: S, height: E, onBack: p, onCite: g, pane: I, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Kb,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, m, v, b, u, d, y, n, p, e.visibleMode, k, g]);
  return kt(w), /* @__PURE__ */ O(Ae, { children: [
    c,
    l
  ] });
}
const Xb = { id: "ask", title: "提问", Component: Vb };
function Yb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function rl(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Jb = Dn(() => import("./AnnotationsPanel-Cwj3Oewl.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), ol = { id: aa, label: "批注", short: "批注", Icon: Bn, needsJob: !1, width: 340 };
function Gb() {
  const e = tt(), t = e.activePanel === ol.id;
  if (!rl(t)) return null;
  const r = /* @__PURE__ */ h(wr, { fallback: null, children: /* @__PURE__ */ h(Jb, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? kr(r, e.panelHost) : r;
}
function Zb() {
  const { activePanel: e, versionId: t } = tt(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Pr(), l = W(() => a ? {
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
  return kt(l), /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h(Gb, {}),
    /* @__PURE__ */ h(Yb, { removed: n, onUndo: r }),
    o && e !== aa ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Qb = {
  id: "annotations",
  title: "批注",
  Component: Zb,
  panels: [ol]
};
function vo() {
  try {
    return Ge().translationVersions ?? null;
  } catch {
    return null;
  }
}
function ew(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function tw(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function nw(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function rw({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, a] = _(null);
  D(() => {
    r([]);
    const i = vo();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = tw(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function ow({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = _(null), [s, i] = _(""), [c, l] = _(""), u = A(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = L((v) => {
    const b = vo(), p = n.find((g) => g.versionId === v);
    if (!b || !p || !e) return;
    const k = ++u.current;
    i(v), l(""), (async () => {
      const g = Ge(), y = await b.resolveJob(e, v);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const w = await g.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), S = g.resolveReaderTranslatedPdfUrl(w.jobPayload, w.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: p.name, jobId: y, url: S, regions: ew(Ci(w.regionsPayload)) };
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
    const v = vo();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (g) {
      l((g == null ? void 0 : g.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", nw(b, o.jobId))), a(null);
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
function aw(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Ju,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Ag, { compare: e, onDone: t })
  } : null;
}
function sw(e) {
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
function iw() {
  var i;
  const e = tt(), t = ow({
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
    const c = aw(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: sw(t) };
  }, [t]);
  return kt(s), null;
}
const cw = { id: "compare", title: "对比版本", Component: iw }, ko = "data-page-surface", So = /* @__PURE__ */ new WeakMap();
function lw(e, t) {
  return So.set(e, t), e.setAttribute(ko, ""), () => {
    So.delete(e), e.removeAttribute(ko);
  };
}
function an(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ko}]`);
  return t ? So.get(t) ?? null : null;
}
function ia(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = an(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function al(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : sl(e.getRangeAt(0));
}
function sl(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(yo);
    if (!c) continue;
    const l = c.closest(`.${Bt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), v = Math.min(f.right, u.right);
        v - m > 0.5 && r.push({ left: m, top: f.top, right: v, bottom: f.bottom });
      }
  }
  const a = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return tb(r);
}
const Gn = (e) => Math.min(1, Math.max(0, e));
function il(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Gn((r.left - s.left) / s.width), c = Gn((r.top - s.top) / s.height), l = { x: i, y: c, w: Gn((r.right - s.left) / s.width) - i, h: Gn((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function un(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Sr)) || 0;
  return {
    page: Number(e.getAttribute($e)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function ca(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = al(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${$e}][${Le}]`)) {
    const a = un(o);
    a && r.push(a);
  }
  return il(n, r);
}
const uw = ".textLayer", Cs = 8, dw = 34, fw = 56;
function cl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Qt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = rb(n);
  if (!r) return null;
  const o = el(e);
  if (!o) return null;
  const a = r.closest(`[${$e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute($e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function la(e) {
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
const ll = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function hw() {
  const e = Qt();
  return e ? [{ key: "copy", label: "复制", hint: ll ? "⌘C" : "Ctrl+C", onSelect: () => {
    la(e.text);
  } }] : [];
}
function mw(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function pw(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function gw(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Os(e, t) {
  const n = cl(e), r = n == null ? void 0 : n.closest(uw), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = mw(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = eb(pw(c), s - i);
  if (!l) return null;
  const u = gw(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function yw(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Os(t.startContainer, "start"), r = Os(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function bw({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), a = A(e);
  a.current = e;
  const [s, i] = _(null), c = A(null), l = L(() => {
    var I;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null, m = al(f), v = m.length && f ? an(cl(f.getRangeAt(0).startContainer)) : null, b = v ? m.flatMap((P) => v.project(P) ?? []) : m, p = v ? [] : b, k = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((P, N) => {
      const x = d.children[N] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${P.left - k.left}px`, x.style.top = `${P.top - k.top}px`, x.style.width = `${P.right - P.left}px`, x.style.height = `${P.bottom - P.top}px`;
    }), !n.current) return;
    const g = Qt(f);
    if (!g || !b.length) {
      n.current = !1, i(null);
      return;
    }
    const y = b[0], w = b[b.length - 1], S = (Math.min(...b.map((P) => P.left)) + Math.max(...b.map((P) => P.right))) / 2 - k.left, M = y.top - k.top - Cs - dw, E = M >= fw ? M : w.bottom - k.top + Cs;
    i((P) => {
      var R;
      const N = P && P.text === g.text ? P.actions : a.current({
        target: g.layer,
        clientX: (m[0].left + m[0].right) / 2,
        clientY: (m[0].top + m[0].bottom) / 2,
        page: g.page
      }).filter((C) => C.inSelectionBar), x = ((R = c.current) == null ? void 0 : R.offsetWidth) || 220, T = Math.min(Math.max(S, x / 2 + 8), k.width - x / 2 - 8);
      return P && P.text === g.text && Math.abs(P.left - T) < 0.5 && Math.abs(P.top - E) < 0.5 ? P : { left: T, top: E, text: g.text, page: g.page, pane: g.pane, actions: N };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, m = d == null ? void 0 : d.closest(`.${ic}`);
    if (!d || !f) return;
    const v = () => {
      m && delete m.dataset.selectPane;
    }, b = (y) => {
      var M, E, I;
      const w = y.target;
      if (w && ((M = c.current) != null && M.contains(w))) return;
      n.current = !1, i(null);
      const S = (I = (E = w == null ? void 0 : w.closest) == null ? void 0 : E.call(w, `[${$e}][${Le}]`)) == null ? void 0 : I.getAttribute(Le);
      r.current = !!(S || an(w)) && y.button === 0, m && S && y.button === 0 && (m.dataset.selectPane = S);
    }, p = (y) => {
      var M;
      v();
      const w = r.current;
      if (r.current = !1, y.button !== 0 || !w) return;
      const S = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      Qt(S) && (yw(S), n.current = !0, u());
    }, k = (y) => {
      const w = Qt();
      !w || !y.clipboardData || (y.clipboardData.setData("text/plain", w.text), y.preventDefault());
    }, g = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", b, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", u), document.addEventListener("copy", k), document.addEventListener("keydown", g), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      v(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", b, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", k), document.removeEventListener("keydown", g), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      ww,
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
function ww({ bar: e, onDone: t, ref: n }) {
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
            title: ll ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              la(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(Nn, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(Oo, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Fo;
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
function Zn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Ds(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function vw(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const kw = 4e3, Sw = 104;
function ul(e, t) {
  const n = Qt();
  if (!n) return null;
  const r = ca().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, kw), a = r.map((i) => vw(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], v = sa(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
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
function Tw(e, t, n = null) {
  const r = ul(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Gu,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Bn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function Ew({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = A(null), s = A(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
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
function xw({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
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
          /* @__PURE__ */ h(Bn, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ O(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          la(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Oo, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ O(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(vr, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Mw() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Pr(), [l, u] = _(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: m, versionId: v } = e;
  D(() => {
    if (!m || !r) return;
    const E = m.closest(".reader-stage") ?? m, I = (x) => {
      var Z, V, Y, oe;
      if (x.button !== 0 || ((V = (Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) == null ? void 0 : V.isCollapsed) === !1) return;
      const T = ia(x), R = (oe = (Y = T.target) == null ? void 0 : Y.closest) == null ? void 0 : oe.call(Y, `[${$e}][${Le}]`), C = R ? un(R) : null;
      if (!C) {
        an(T.target) && u(null);
        return;
      }
      const F = Zn(t.highlights, C.page, C.pane, v), H = Ds(F, (T.clientX - C.left) / C.width, (T.clientY - C.top) / C.height);
      u(H ? { highlight: H, left: Math.max(Sw, x.clientX), top: Math.max(8, x.clientY - 42) } : null), H && s(`highlight:${H.id}`, "page");
    }, P = () => u(null), N = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), P());
    };
    return E.addEventListener("click", I), E.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", N), () => {
      E.removeEventListener("click", I), E.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", N);
    };
  }, [m, r, t.highlights, v, s]);
  const { highlights: b, add: p, remove: k } = t, { regions: g, metadata: y } = e, w = L(() => Tw({ regions: g, metadata: y, versionId: v }, { highlights: b, add: p }, o ? i : null), [g, y, v, b, p, o, i]), S = W(() => ({
    mark: async () => {
      const E = ul({ regions: g, metadata: y, versionId: v }, { highlights: b, add: p });
      return E ? (await Promise.all(E.mark())).filter((P, N) => !!P && !E.sames[N]) : [];
    },
    at: (E, I, P, N) => Ds(Zn(b, E, I, v), P, N),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: I, note: P }) => (I == null ? void 0 : I.id) === E && P),
    remove: ({ id: E }) => k(E),
    restore: ({ id: E, createdAt: I, ...P }) => p(P)
  }), [g, y, v, b, p, k, n]), M = W(() => r ? {
    menuItems: w,
    pageLayer: ({ page: E, pane: I, width: P, height: N, active: x }) => x && I !== "compare" ? /* @__PURE__ */ h(Ew, { highlights: Zn(b, E, I, v), width: P, height: N, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (E, I) => Zn(b, E, I, v).map(({ id: P, rects: N }) => ({
        kind: "highlight",
        id: P,
        rects: N,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${P}` ? a.serial : void 0
      }))
    }
  } : {}, [r, w, b, v, a, S]);
  return kt(M), /* @__PURE__ */ O(Ae, { children: [
    l ? /* @__PURE__ */ h(
      xw,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const E = n.find(({ highlight: I }) => (I == null ? void 0 : I.id) === l.highlight.id);
          E && c(E).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Pw = { id: "highlights", title: "高亮", Component: Mw }, Rw = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Qn = 1.5;
function Iw(e, t) {
  const n = Xe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Aw(e) {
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
function Nw({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, v) => (m.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const m of d) {
      const v = Iw(m, a);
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
          typography: a === "source" && v.kind !== "display_formula" ? { font_family: Rw } : void 0,
          rect: {
            left: p.left - Qn,
            top: p.top - Qn,
            width: p.width + Qn * 2,
            height: p.height + Qn * 2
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
      children: /* @__PURE__ */ h(Zo, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const _w = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Fs = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Lw() {
  var M;
  const e = tt(), [t, n] = _(null), [r, o] = _(0), [a, s] = _(!1), i = W(() => Aw(e.regions), [e.regions]), c = wf(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((M = l == null ? void 0 : l.source.background) == null ? void 0 : M.url) || "", [v, b] = _(null);
  D(() => {
    if (b(null), !m) return;
    const E = new AbortController();
    return tc(m, E.signal).then((I) => {
      !E.signal.aborted && I && b(I);
    }).catch((I) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => E.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: g, setWorkspace: y, translatedPane: w } = e, S = W(() => {
    const E = (I) => {
      n(I), o(Date.now()), I && g === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Zu,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ O("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          _w.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                E(P.value), I();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ O(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ O("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Fs[d.reason] || Fs.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ O(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          w.canHtml ? /* @__PURE__ */ O(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": w.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  w.setUsePdf(!w.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ O(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((P) => !P), t || E("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: P, height: N, pane: x, active: T }) => !T || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        ea,
        {
          source: l.source,
          page: I,
          width: P,
          height: N,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ h(
        Nw,
        {
          page: I,
          width: P,
          height: N,
          regions: i.get(I) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, g, y, l, a, d, f, u, v, w]);
  return kt(S), null;
}
const $w = { id: "html-page", title: "HTML 页", Component: Lw };
function dl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function To(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = dl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const Rr = ["danger", "accent", "ok"], fl = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Ir(e) {
  return e != null && e.tool ? e.tool === "pen" ? Rr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function hl(e, t) {
  !t || t === Ir(e) ? e.setTool(null) : Rr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const ml = (e, t) => Rr.includes(e) ? To(`var(--${e})`, t) : [0, 0, 0];
function Cw({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", ml(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function pl({ ink: e, titles: t, onPick: n }) {
  const r = Ir(e);
  return /* @__PURE__ */ h(Ae, { children: fl.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        hl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Cw, { tool: o, picture: a })
    },
    o
  )) });
}
function Ow(e) {
  const t = Ir(e), [n, r] = _(null);
  return D(() => {
    var s;
    const o = (s = fl.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, ml(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Dw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Fw({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h(pl, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Ui, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(vr, { ...ve, "aria-hidden": !0 })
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
function Bs({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Fw, { ink: e, page: t, onPick: n }) });
}
function Bw(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Dw(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const zw = "danger", Eo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function gl(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const zs = 0.015, xo = "retainpdf.reader.ink.v1:";
function Hs(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(xo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Hw(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(xo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(xo + e);
    } catch {
    }
}
function yl(e, t, n, r, o, a) {
  const s = zs * zs;
  return e.filter((i) => ua(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function ua(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function bl(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Uw(e) {
  const [t, n] = _(null), [r, o] = _(zw), [a, s] = _(() => Hs(e)), i = A(a), c = A([]);
  D(() => {
    const p = Hs(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, s(p), Hw(e, p);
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
  }, [u]), v = L((p) => {
    u((k) => k.some((g) => g.page === p) ? k.filter((g) => g.page !== p) : k);
  }, [u]), b = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: v }),
    [t, r, a, d, f, m, b, v]
  );
}
const jw = "reader-ink-layer";
function Ww(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Us({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Ww(e.points, t, n),
      style: { stroke: gl(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function qw({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = _(null), c = A(!1), l = o.strokes.filter((k) => ua(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const g = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (k.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, m = (k, g) => o.erase(yl(o.strokes, e, t, k, g, r / Math.max(1, n))), v = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i([[g, y]]);
  }, b = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i((w) => w ? bl(w, g, y) : [[g, y]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Eo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ O(
    "svg",
    {
      className: jw,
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
        l.map((k) => /* @__PURE__ */ h(Us, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Us, { stroke: { tool: o.tool, color: d, width: Eo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Kw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Vw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Da,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ O("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Da, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: gl(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Bs, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Bs, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(qw, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => ua(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Kw
  };
}
function Xw() {
  const e = tt(), t = Uw(e.resetKey);
  Bw(t);
  const n = Ow(t), r = W(() => Vw(t, n), [t, n]);
  return kt(r), null;
}
const Yw = { id: "ink", title: "画笔", Component: Xw }, Jw = Dn(() => import("./ReaderMarkdownPanel-BFISe5HT.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), wl = { id: "markdown", label: "Markdown", short: "MD", Icon: Qu, needsJob: !0 };
function Gw() {
  const e = tt(), t = e.activePanel === wl.id;
  if (!rl(t)) return null;
  const r = /* @__PURE__ */ h(wr, { fallback: null, children: /* @__PURE__ */ h(Jw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? kr(r, e.panelHost) : r;
}
const Zw = {
  id: "markdown",
  title: "Markdown",
  Component: Gw,
  panels: [wl]
}, Qw = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), ev = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), vl = (e) => `${e.subType || ""}`.toLowerCase();
function kl(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Xe(e) === "formula" && r ? `$$${Cu(r)}$$` : r;
}
function tv(e, t) {
  return e.flatMap((n) => {
    const r = vl(n);
    if (Qw.has(r) || Xe(n) === "figure" && !n.source.text.trim()) return [];
    const o = kl(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...ev.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function $E(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: vl(t) || (t.headingLevel ? "heading" : t.regionType), text: kl(t, "source") }));
}
function Sl(e, t, n) {
  const r = at(e, t, n), o = r ? st(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function nv(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = Sl(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function da(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = Sl(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function rv(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = da(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function CE(e, t, n) {
  const r = e.length ? Jo(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function ov({ marks: e, dots: t, width: n, height: r, onOpen: o }) {
  return !e.length && !t.length ? null : /* @__PURE__ */ O(Ae, { children: [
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
          children: a.left || /* @__PURE__ */ h(Nn, { ...Fn, "aria-hidden": !0 })
        },
        a.key
      );
    })
  ] });
}
const er = { questions: [], attempts: [] }, Wr = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function jt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function av(e, t, n) {
  const [r, o] = _(er), [a, s] = _("loading"), [i, c] = _(""), l = A(er), u = A(null), d = A(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((M) => jt(S, M)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${Wr(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(er), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = er, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (M) => {
      u.current = null, l.current = jt(S, l.current), c(`没存下来：${Wr(M)}`);
    }));
  }, [e]), v = L((S) => {
    o((M) => jt(M, S)), l.current = jt(l.current, S), m();
  }, [m]), b = A(r);
  b.current = r;
  const p = L((S) => {
    const M = new Set(S), E = (N) => ({ questions: N.questions.filter(({ id: x }) => !M.has(x)), attempts: N.attempts.filter(({ questionId: x }) => !M.has(x)) }), I = { questions: b.current.questions.filter(({ id: N }) => M.has(N)), attempts: b.current.attempts.filter(({ questionId: N }) => M.has(N)) };
    if (!e || !I.questions.length) return;
    const P = t;
    l.current = E(l.current), o(E), (async () => {
      try {
        await u.current;
        for (const N of S) await e.remove(N);
      } catch (N) {
        if (d.current !== P) return;
        o((x) => jt(x, I)), c(`没删成：${Wr(N)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === P && o((N) => jt(I, N));
      });
    })();
  }, [e, t, n]), k = L(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), g = L((S) => v({ questions: [...S] }), [v]), y = L((S) => v({ attempts: [S] }), [v]), w = W(() => vd(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: a, records: w, problem: i, retry: k, add: g, record: y, remove: p }), [r, a, w, i, k, g, y, p]);
}
const js = 12, sv = (e, t, n) => Math.max(t, Math.min(e, n));
function OE({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = sv(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + js;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - js - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function iv({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const cv = /[\p{L}\p{N}]/u;
function Tl(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) cv.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function lv(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of Tl(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function uv(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Tl(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const tr = 12;
function qr(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < tr * 2) return null;
  const o = e.indexOf(t.slice(0, tr), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-tr), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + tr] : null;
}
function dv(e, t, n = () => !0) {
  const r = uv(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = lv(e), [s, ...i] = r;
  for (let c = 0, l = qr(o, s, c); l; c = l[0] + 1, l = qr(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = qr(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const Ws = 30, fv = 120, El = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function hv(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function xl(e, t) {
  var r;
  const n = El(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${on(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(on(t.page, t.pane))) ?? null;
}
const qs = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = an(e);
  return o ? o.project(r) : r;
};
function Ks(e, t, n = []) {
  const r = t && xl(e, t), o = r && un(r), a = o && qs(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => qs(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function mv(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && un(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = il(sl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = dv(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function pv(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = _([]), o = A(0), a = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((v) => da(v, t.current)), [d] = u;
    if (!d) return;
    Ks(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (v) => {
      var y, w, S;
      const { shellEl: b } = t.current, p = El(t.current), k = (y = Ks(t.current, d, v)) == null ? void 0 : y.source;
      if (!b || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const g = iv({ room: hv(p), source: k, card: ((w = c()) == null ? void 0 : w.getBoundingClientRect()) ?? null });
      g && ((S = b.scrollTo) == null || S.call(b, { top: b.scrollTop + g, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let v = 0; v <= Ws; v += 1) {
      const b = v === Ws;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const g = xl(t.current, p), y = p.quote && g ? mv(g, p) : p.quote ? null : [];
        if (y === null && !b) return;
        const w = y != null && y.length ? y : p.box ? [p.box] : [], S = g != null && g.closest(".reader-book") ? g.getAttribute(Le) : p.pane;
        m[k] = { page: p.page, pane: S, rects: w }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(w);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (v === 0 && f([]), await new Promise((p) => setTimeout(p, fv)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const gv = Dn(() => import("./QuizCard-w5s_X0uD.js")), yv = Dn(() => import("./QuizReview-BBJu0GGT.js")), bv = "(max-width: 899px)";
function wv() {
  try {
    const e = Ge();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Sd() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function vv() {
  const e = tt(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c } = Pr(), l = W(wv, []), u = av(l.learning, t, i), d = pv(e), [f, m] = _(null), v = A(0);
  D(() => m(null), [n]);
  const b = L((T) => {
    v.current += 1, m({ ...T, serial: v.current });
  }, []), p = L(() => m(null), []), k = L((T) => {
    const R = Qt(), C = R ? ca() : [], F = T.target.closest(`[${$e}]`), H = F && un(F), Z = (R == null ? void 0 : R.pane) ?? ((H == null ? void 0 : H.pane) === "translated" ? "translated" : "source");
    let V = R ? nv(r, o, C) : [];
    if (!V.length && H) {
      const Y = sa(r, o, Z, H.page, { x: (T.clientX - H.left) / H.width, y: (T.clientY - H.top) / H.height });
      V = Y ? [Y.itemId] : [];
    }
    return kd(tv(r, Z), V, { pane: Z, selection: R == null ? void 0 : R.text });
  }, [r, o]), { questions: g, records: y, status: w } = u, S = !!l.learning, M = L((T) => {
    if (!S || !T.target.closest(`[${$e}]`)) return [];
    const R = r.length ? k(T) : null, C = new Set(R == null ? void 0 : R.focus), F = g.filter((V) => V.focus.some((Y) => C.has(Y))), H = [...F.filter(({ id: V }) => {
      var Y;
      return ((Y = y.get(V)) == null ? void 0 : Y.last) !== "right";
    }), ...F.filter(({ id: V }) => {
      var Y;
      return ((Y = y.get(V)) == null ? void 0 : Y.last) === "right";
    })].map(({ id: V }) => V), Z = t ? r.length ? R ? w === "loading" ? "题库还没读好，等一下" : !H.length && !l.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: ed,
      disabled: Z || void 0,
      onSelect: () => {
        var Y, oe;
        if (!R) return;
        const V = R.blocks.find((he) => he.ref === R.focus[0]);
        (oe = (Y = globalThis.getSelection) == null ? void 0 : Y.call(globalThis)) == null || oe.removeAllRanges(), b({ kind: "ask", ids: H, material: R, spot: V ? da({ ref: V.ref, page: V.page, quote: "", pane: R.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [S, t, r, o, a, k, g, y, w, l, b]), E = W(() => rv(g, (T) => {
    const R = y.get(T);
    return R ? R.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [g, y, r, o, a]), I = L((T) => b({ kind: "review", ids: T.ids, material: null, spot: null }), [b]), { marks: P } = d, N = W(() => ({
    menuItems: M,
    ...P.length || E.length ? {
      pageLayer: ({ page: T, pane: R, width: C, height: F, active: H }) => {
        const Z = (V) => V.filter((Y) => Y.page === T && Y.pane === R);
        return H ? /* @__PURE__ */ h(ov, { marks: Z(P), dots: Z(E), width: C, height: F, onOpen: I }) : null;
      }
    } : {},
    ...P.length ? {
      book: { paint: (T, R) => P.filter((C) => C.page === T && C.pane === R).map(({ rects: C }, F) => ({ kind: "highlight", id: `quiz-${F}`, rects: C })) }
    } : {}
  }), [M, P, E, I]);
  kt(N);
  const x = L((T) => {
    var R;
    (R = globalThis.matchMedia) != null && R.call(globalThis, bv).matches && s(), b({ kind: "review", ids: T, material: null, spot: null });
  }, [b, s]);
  return /* @__PURE__ */ O(wr, { fallback: null, children: [
    f ? /* @__PURE__ */ h(gv, { session: f, book: u, port: l.ask, source: d, onClose: p }, f.serial) : null,
    c.host && S && t ? kr(/* @__PURE__ */ h(yv, { book: u, onStart: x, onTaken: c.setTaken }), c.host) : null
  ] });
}
const kv = { id: "quiz", title: "考考我", Component: vv }, Ml = "reader-xref", Mo = "data-xref", Sn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Sv = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Sn})`), Tv = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Po(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ev(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function xv(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Mv(e, t, n) {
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
function Pv(e, t, n) {
  return (e.find((o) => Xe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Rv(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Xe(r), s = xv(r);
    if (a === "formula") {
      for (const v of s.matchAll(Tv)) {
        const b = Po(v[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Sv.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = Ev(i[1]), u = Po(i[2]), d = Mv(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], m = new Map(e.map((v, b) => [v.itemId, b]));
    f.sort((v, b) => (m.get(v) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Pv(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Iv = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Sn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Sn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Sn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Sn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Av(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Iv) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Po(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function Nv(e, t) {
  return Av(e, t).map((n) => ({ start: n.start, end: n.end, className: Ml, attrs: { [Mo]: n.key } }));
}
const _v = { figure: "图", table: "表", equation: "式" };
function Vs(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${_v[e.kind]} ${e.label}`;
}
const Xs = { figure: "图", table: "表", formula: "公式", text: "文字" }, Tt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Lv(e, t, n) {
  const r = at(e, t, n), o = r ? st(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = $c({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function $v(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = at(u, t, n), f = d ? st(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = $c({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Cv(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Ov(e, t) {
  const n = (o) => {
    const a = Xe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Dv({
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
  const c = t.find((x) => x.itemId === e) ?? null, l = W(() => c ? Ov(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = _(Tt.indexOf(1)), m = Tt[d], v = A(null), [b, p] = _(0);
  De(() => {
    const x = v.current;
    if (!x) return;
    const T = () => p(x.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(x), () => R == null ? void 0 : R.disconnect();
  }, []);
  const k = L((x) => {
    const T = l[u + x];
    T && s(T.itemId);
  }, [l, u, s]);
  D(() => {
    const x = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), k(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), k(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(Tt.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(Tt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, k]), D(() => {
    const x = v.current;
    if (!x) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(Tt.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", T, { passive: !1 }), () => x.removeEventListener("wheel", T);
  }, []);
  const g = A(null);
  if (!c) return null;
  const y = Xe(c), w = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: Lv(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, M = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, M * 0.9) - 56 - 32 - (w.length > 1 ? 26 : 0), I = w.length ? Cv(Math.max(120, (b - S * (w.length - 1) - 32) / w.length), E, w.map((x) => x.where.aspect)) : 0, P = ((N = w[0]) == null ? void 0 : N.where.page) ?? c.source.page;
  return /* @__PURE__ */ O("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Xs[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ O("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ O("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ O("span", { className: "reader-zoom-title", children: [
          Xs[y] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ O("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(Bo, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(ji, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Wi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ O(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Tt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Tt.length - 1, onClick: () => f((x) => Math.min(Tt.length - 1, x + 1)), children: /* @__PURE__ */ h(qi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const T = v.current;
            !T || x.button !== 0 || (g.current = { x: x.clientX, y: x.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const T = v.current, R = g.current;
            !T || !R || (T.scrollLeft = R.left - (x.clientX - R.x), T.scrollTop = R.top - (x.clientY - R.y));
          },
          onPointerUp: () => {
            g.current = null;
          },
          children: w.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: w.map(({ pane: x, pdf: T, where: R }) => /* @__PURE__ */ O("figure", { className: "reader-zoom-column", children: [
            w.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(Pl, { layout: a, pdf: T, where: R, cssWidth: I * m }) : /* @__PURE__ */ h(
              Hn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: I * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Pl({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ O("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Hn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          ea,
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
const Fv = 380, Bv = 320, Wt = 8;
function zv(e, t, n) {
  const r = Math.max(Wt, Math.min(e.left, n.width - t.width - Wt)), o = e.bottom + Wt, a = o + t.height <= n.height - Wt ? o : Math.max(Wt, e.top - Wt - t.height);
  return { left: r, top: a };
}
function Hv({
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
    const v = m === "translated" && !r.translated ? o : null, b = v ? r.source : r[m], p = b ? $v(a, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Fv, Bv / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = zv(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ O("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ O("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Vs(e.target) }),
      /* @__PURE__ */ O("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Pl, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Hn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Vs(e.target) })
  ] });
}
const Uv = 250;
function jv(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Wv(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function qv({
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
    const { shellEl: m, primaryPane: v } = u.current;
    return Gt(m, v);
  }, []);
  D(() => {
    if (!e) return;
    const m = (y) => {
      var w, S;
      return (S = (w = y.target) == null ? void 0 : w.closest) == null ? void 0 : S.call(w, `.${Ml}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (y) => {
      var E;
      const w = m(y);
      if (!w) return;
      const S = u.current.index.get(w.getAttribute(Mo) || "");
      if (!S) return;
      const M = ((E = w.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const I = w.getBoundingClientRect();
        a({ target: S, pane: M, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, Uv);
    }, p = (y) => {
      const w = m(y);
      !w || w.contains(y.relatedTarget) || (v(), a(null));
    }, k = (y) => {
      var I, P;
      const w = m(y);
      if (!w || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(w.getAttribute(Mo) || "");
      if (!S) return;
      y.preventDefault(), y.stopPropagation(), v(), a(null);
      const M = ((P = w.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((N) => jv(N, E)), u.current.follow(S, M);
    }, g = () => {
      v(), a(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", g, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", g);
    };
  }, [e, d]);
  const f = L((m) => {
    const v = d();
    if (!v) return !1;
    const b = Wv(c.current, v, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return _t(p, b.to, "auto", k) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const Kv = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Vv() {
  const e = tt(), t = W(() => Rv(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = qv({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Nv(s, t) : void 0,
    shortcuts: Kv
  }), [t]);
  return kt(a), /* @__PURE__ */ O(Ae, { children: [
    o.preview ? /* @__PURE__ */ h(Hv, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ O(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Di, { ...Ie, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Xv = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Vv }, Ys = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Rl = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Yv = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Jv(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Kr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ot(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Jv(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function lt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Js(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Gv(e) {
  return e.role === "reviewer" ? `审校${Kr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Kr(e.range)}` : `翻译${Kr(e.range)}`;
}
function Zv(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Rl[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return ot({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: Gv(l) }, r, o, (m) => lt(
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ot(a, r, o, (u) => lt(u, n, `${Yv[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ot(a, r, o.slice(0, 1), (l) => lt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Js(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ot(a, r, o.slice(0, 1), (l) => lt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Js(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function Qv(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function e0(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const t0 = Rl, n0 = 1800;
function r0() {
  let e = Ys, t = [];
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
      s && t.push(a), e = Zv(e, a), o();
    },
    finish() {
      e = Qv(e), o();
    },
    reset(a = !0) {
      e = Ys, a || (t = []), o();
    },
    recorded: () => t
  };
}
function o0(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), n0) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Il(e, t) {
  return Ft(e.subscribe, () => e.get().pages[t]);
}
function a0(e) {
  return Ft(e.subscribe, e.get);
}
function s0({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => r0(), [r]), a = Ft(o.subscribe, () => o.get().started), [s, i] = _(!0), [c, l] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = A(null), [m, v] = _("");
  D(() => {
    n && v(r);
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
    const k = Gi();
    if (!k) return;
    const g = new AbortController();
    return k.fetchLayout(t, { signal: g.signal }).then(
      (y) => l(new Map(y.pages.map((w) => [w.page_idx, w]))),
      () => {
      }
    ), () => g.abort();
  }, [a, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = L((k) => {
    var g;
    (g = f.current) == null || g.call(f), i(!0), d(!0), f.current = o0(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const i0 = 58;
function c0(e) {
  const [t, n] = _(null);
  return De(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + i0, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function l0({ trace: e, shellEl: t, total: n }) {
  const r = a0(e.store), o = c0(t), [a, s] = _(0);
  if (D(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const v of Object.values(m.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return kr(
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ O(Ae, { children: [
              /* @__PURE__ */ O(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(td, { ...Fn, "aria-hidden": !0 }),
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
const u0 = 45, d0 = 0.9;
function f0() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function h0(e, t = !0) {
  const n = [...e], r = !t || f0() || typeof requestAnimationFrame != "function", [o, a] = _(r ? n.length : 0), s = A(e), i = A(o);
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
      const v = c - i.current, b = Math.max(u0, v / d0);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Gs = {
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
function m0(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function p0({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = h0(e.draft, !n), o = { fontSize: `${t}px` };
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
function g0({ item: e, onClose: t }) {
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
function y0({ store: e, pageIdx: t }) {
  const n = Il(e, t);
  if (!n) return null;
  const { done: r, active: o } = e0(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${t0[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ O("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function b0({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ O("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && m0(t) ? /* @__PURE__ */ h(p0, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Gs.skipped} · ${t.note}` : Gs[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(g0, { item: t, onClose: () => o(null) }) : null
  ] });
}
function w0({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Il(e, o), [s, i] = _(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ O("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(b0, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(y0, { store: e, pageIdx: o })
  ] });
}
function v0() {
  const e = tt(), t = W(() => {
    try {
      return Ge().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = s0({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: nd,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(w0, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return kt(l), o && a ? /* @__PURE__ */ h(l0, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const k0 = { id: "translation-trace", title: "翻译过程", Component: v0 }, Ar = [Yw, Zw, Qb, cw, Xv, Pw, Xb, kv, k0, $w];
function fa(e = Ar) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function S0(e, t = Ar) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function T0(e) {
  const t = et(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ae, { children: (e.tabs ?? fa()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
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
function E0(e) {
  const t = et(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = fa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: v }) => /* @__PURE__ */ O(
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
function x0(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function M0(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function P0(e) {
  return e / 100 * window.innerHeight;
}
function R0(e) {
  return e / 100 * window.innerWidth;
}
function I0(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Tn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = I0(n);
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
      r = M0(t, o);
      break;
    }
    case "em": {
      r = x0(t, o);
      break;
    }
    case "vh": {
      r = P0(o);
      break;
    }
    case "vw": {
      r = R0(o);
      break;
    }
  }
  return r;
}
function Ve(e) {
  return parseFloat(e.toFixed(3));
}
function sn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Ro(e) {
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
      const u = Tn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ve(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Tn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ve(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = Tn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ve(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = Tn({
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
function Io(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? A0 : N0
  );
}
function A0(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function N0(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Al(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Nl(e, t) {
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
function _0({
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
    const { x: i, y: c } = Nl(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ne(o, "No rect found"), o;
}
let nr;
function L0() {
  return nr === void 0 && (typeof matchMedia == "function" ? nr = !!matchMedia("(pointer:coarse)").matches : nr = !1), nr;
}
function _l(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Io(
    n,
    Array.from(t.children).filter(Al).map((v) => ({ element: v }))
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
                  const M = m[0], E = _0({
                    orientation: n,
                    rects: [k, g],
                    targetRect: M.element.getBoundingClientRect()
                  });
                  y = [
                    M,
                    E === k ? S : w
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
              const M = L0() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < M) {
                const I = M - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < M) {
                const I = M - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const E = v <= l || v > u;
              !i && !E && s.push({
                group: e,
                groupSize: sn({ group: e }),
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
class Ll {
  constructor() {
    $a(this, xt, {});
  }
  addListener(t, n) {
    const r = dn(this, xt)[t];
    return r === void 0 ? dn(this, xt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = dn(this, xt)[t];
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
    const r = dn(this, xt)[t];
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
const ha = new Ll();
function $t() {
  return en;
}
function $0(e) {
  return ha.addListener("change", e);
}
function C0(e) {
  const t = en, n = { ...en };
  n.cursorFlags = e, en = n, ha.emit("change", {
    prev: t,
    next: n
  });
}
function tn(e) {
  const t = en;
  en = e, ha.emit("change", {
    prev: t,
    next: e
  });
}
const O0 = (e) => e, Vr = () => {
}, $l = 1, Cl = 2, Ol = 4, Dl = 8, Zs = 3, Qs = 12;
let rr;
function ei() {
  return rr === void 0 && (rr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (rr = !0)), rr;
}
function D0({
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
        if (e && ei()) {
          const a = (e & $l) !== 0, s = (e & Cl) !== 0, i = (e & Ol) !== 0, c = (e & Dl) !== 0;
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
    return ei() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ti = /* @__PURE__ */ new WeakMap();
function ma(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ti.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = $t();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = D0({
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
  ti.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let dt = /* @__PURE__ */ new Map();
const Fl = new Ll();
function F0(e) {
  dt = new Map(dt), dt.delete(e);
}
function ni(e, t) {
  for (const [n] of dt)
    if (n.id === e)
      return n;
}
function Pt(e, t) {
  for (const [n, r] of dt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function zt() {
  return dt;
}
function pa(e, t) {
  return Fl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function vt(e, t, n) {
  const r = dt.get(e);
  dt = new Map(dt), dt.set(e, t), Fl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Bl(e) {
  const t = $t();
  let n = !1;
  switch (t.state) {
    case "active":
      tn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ma(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Pt(r.group.id, !0);
        vt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function ri(e) {
  e.defaultPrevented || Bl(e.currentTarget);
}
function B0(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Nl(n, a.rect);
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
function z0(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function H0(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: si(e),
    b: si(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ne(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: ai(oi(n.a)),
    b: ai(oi(n.b))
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
const U0 = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function j0(e) {
  const t = getComputedStyle(zl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function W0(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || j0(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || U0.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function oi(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ne(n, "Missing node"), W0(n)) return n;
  }
  return null;
}
function ai(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function si(e) {
  const t = [];
  for (; e; )
    t.push(e), e = zl(e);
  return t;
}
function zl(e) {
  const { parentNode: t } = e;
  return z0(t) ? t.host : t;
}
function q0(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function K0({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Al(n) || n.contains(e) || e.contains(n))
    return !0;
  if (H0(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (q0(r.getBoundingClientRect(), t))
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
    const a = _l(o), s = B0(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && K0({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function V0(e, t) {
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
function Yt({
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
function Ln({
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
          const S = w - y, M = S / 2, E = k + e;
          ut(E, w) < 0 && (e = ut(e, M) <= 0 ? 0 : S);
        } else {
          const S = w - y, M = 100 - S / 2, E = k - e;
          ut(E, w) < 0 && (e = ut(100 + e, M) > 0 ? 0 : -S);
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
      const w = Yt({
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
      const g = k - p, y = Yt({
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
  if (V0(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    Ne(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const k = p + f, g = Yt({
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
        const M = S + y, E = Yt({
          overrideDisabledPanels: s,
          panelConstraints: n[w],
          prevSize: S,
          size: M
        });
        if (Ue(S, E) || (y -= E - S, l[w] = E), Ue(y, 0))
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
function Ct(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ut(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Ot({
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
    const u = Yt({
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
      const l = c + a, u = Yt({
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
function Hl({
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
    return Ln({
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
    }), k = Ot({
      layout: p,
      panelConstraints: d
    });
    Ct(v, k) || vt(f, {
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
      const { group: l } = n(), { element: u } = o(), d = sn({ group: l }), f = Tn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ve(f / d * 100);
      i(m);
    }
  };
}
function ii(e) {
  if (e.defaultPrevented)
    return;
  const t = zt();
  ga(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Hl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function lr(e) {
  const t = zt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Ul({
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
      } = t(), l = Ot({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ct(i, l) || vt(a, {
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
  const n = lr(e), r = Pt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ne(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ne(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Ul({ groupId: n.id }).getLayout(), c = Ln({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Ot({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ct(i, l) || vt(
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
function ci(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = lr(t);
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
        const r = lr(t), o = Pt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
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
        const r = lr(t).separators.map(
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
function li(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = zt(), n = ga(e, t), r = /* @__PURE__ */ new Map();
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
function jl({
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
      separatorToPanels: M
    } = k;
    if (y && S && M) {
      const E = Ln({
        delta: b,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ct(E, S)) {
        if (b !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? $l : Cl;
              break;
            }
            case "vertical": {
              i |= b < 0 ? Ol : Dl;
              break;
            }
          }
      } else
        vt(l.group, {
          defaultLayoutDeferred: g,
          derivedPanelConstraints: y,
          groupSize: w,
          layout: E,
          separatorToPanels: M
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Zs : c |= i & Zs, t.movementY === 0 ? c |= s & Qs : c |= i & Qs, C0(c), ma(e);
}
function ui(e) {
  const t = zt(), n = $t();
  switch (n.state) {
    case "active":
      jl({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function di(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = $t(), n = zt();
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
          const s = Pt(a.group.id, !0);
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
      jl({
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
      const a = ga(e, n);
      a.length === 0 ? t.state !== "inactive" && tn({
        cursorFlags: 0,
        state: "inactive"
      }) : tn({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), ma(e.currentTarget);
      break;
    }
  }
}
function fi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch ($t().state) {
      case "hover":
        tn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function hi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Bl(e.currentTarget) && e.preventDefault();
}
function mi(e) {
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
function X0(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = sn({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ve(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Y0(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function J0({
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
function G0(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const qt = /* @__PURE__ */ new Map();
function Z0(e) {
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
          const g = sn({ group: e });
          if (g === 0)
            return;
          const y = Pt(e.id);
          if (!y)
            return;
          const w = Ro(e), S = y.defaultLayoutDeferred ? mi(w) : y.layout, M = J0({
            group: e,
            nextGroupSize: g,
            prevGroupSize: y.groupSize,
            prevLayout: S
          }), E = Ot({
            layout: M,
            panelConstraints: w
          });
          if (!y.defaultLayoutDeferred && Ct(y.layout, E) && Y0(
            y.derivedPanelConstraints,
            w
          ) && y.groupSize === g)
            return;
          vt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: w,
            groupSize: g,
            layout: E,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        X0(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((v) => {
    Ne(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && a.observe(v.element);
  });
  const s = sn({ group: e }), i = Ro(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (G0(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? mi(i), d = Ot({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  qt.set(
    f,
    (qt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return _l(e).forEach((v) => {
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
    ), o.add(v.id), v.element.addEventListener("keydown", ci);
  }), qt.get(f) === 1 && (f.addEventListener("contextmenu", ri, !0), f.addEventListener("dblclick", ii, !0), f.addEventListener("pointerdown", li, !0), f.addEventListener("pointerleave", ui), f.addEventListener("pointermove", di), f.addEventListener("pointerout", fi), f.addEventListener("pointerup", hi, !0)), function() {
    t = !1, qt.set(
      f,
      Math.max(0, (qt.get(f) ?? 0) - 1)
    ), F0(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", ci);
    }), qt.get(f) || (f.removeEventListener(
      "contextmenu",
      ri,
      !0
    ), f.removeEventListener(
      "dblclick",
      ii,
      !0
    ), f.removeEventListener(
      "pointerdown",
      li,
      !0
    ), f.removeEventListener("pointerleave", ui), f.removeEventListener("pointermove", di), f.removeEventListener("pointerout", fi), f.removeEventListener("pointerup", hi, !0)), a.disconnect();
  };
}
function Q0() {
  const [e, t] = _({}), n = L(() => t({}), []);
  return [e, n];
}
function ya(e) {
  const t = $i();
  return `${e ?? t}`;
}
const Ht = typeof window < "u" ? De : D;
function Pn(e) {
  const t = A(e);
  return Ht(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ba(...e) {
  return Pn((t) => {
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
  return Ht(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Wl = Dt(null);
function ek(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: O0
  });
  Co(t, () => n.current, []), Ht(() => {
    Object.assign(
      n.current,
      Ul({ groupId: e })
    );
  });
}
function ql({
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
  const v = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), b = Pn((x) => {
    Ct(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), p = Pn(
    (x, T) => {
      Ct(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: T }));
    }
  ), k = ya(i), g = A(null), [y, w] = Q0(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), M = ba(g, a);
  ek(k, s);
  const E = Pn(
    (x, T) => {
      const R = $t(), C = ni(x), F = Pt(x);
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
          flexGrow: F.layout[T] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), I = wa({
    defaultLayout: n,
    disableCursor: r
  }), P = W(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: E,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const T = S.current;
        return T.panels = Io(u, [
          ...T.panels,
          x
        ]), w(), () => {
          T.panels = T.panels.filter(
            (R) => R !== x
          ), w();
        };
      },
      registerSeparator: (x) => {
        const T = S.current;
        return T.separators = Io(u, [
          ...T.separators,
          x
        ]), w(), () => {
          T.separators = T.separators.filter(
            (R) => R !== x
          ), w();
        };
      },
      updatePanelProps: (x, { disabled: T }) => {
        const R = S.current.panels.find(
          (H) => H.id === x
        );
        R && (R.panelConstraints.disabled = T);
        const C = ni(k), F = Pt(k);
        C && F && vt(C, {
          ...F,
          derivedPanelConstraints: Ro(C)
        });
      },
      updateSeparatorProps: (x, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const C = S.current.separators.find(
          (F) => F.id === x
        );
        C && (C.disabled = T, C.disableDoubleClick = R);
      }
    }),
    [E, k, w, u, I]
  ), N = A(null);
  return Ht(() => {
    const x = g.current;
    if (x === null)
      return;
    const T = S.current;
    let R;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === T.panels.length) {
      R = {};
      for (const oe of T.panels) {
        const he = I.defaultLayout[oe.id];
        he !== void 0 && (R[oe.id] = he);
      }
    }
    const C = {
      disabled: !!o,
      element: x,
      id: k,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    N.current = C;
    const F = Z0(C), { defaultLayoutDeferred: H, derivedPanelConstraints: Z, layout: V } = Pt(C.id, !0);
    !H && Z.length > 0 && (b(V), p(V, !1));
    const Y = pa(k, (oe) => {
      const { defaultLayoutDeferred: he, derivedPanelConstraints: Q, layout: ke } = oe.next;
      if (he || Q.length === 0)
        return;
      const be = C.panels.map(({ id: re }) => re).join(",");
      C.mutableState.layouts[be] = ke, Q.forEach((re) => {
        if (re.collapsible) {
          const { layout: Me } = oe.prev ?? {};
          if (Me) {
            const pe = Ue(
              re.collapsedSize,
              ke[re.panelId]
            ), ne = Ue(
              re.collapsedSize,
              Me[re.panelId]
            );
            pe && !ne && (C.mutableState.expandedPanelSizes[re.panelId] = Me[re.panelId]);
          }
        }
      });
      const me = $t().state !== "active";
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
    const x = N.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Wl.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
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
ql.displayName = "Group";
function va() {
  const e = wt(Wl);
  return Ne(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function tk(e, t) {
  const { id: n } = va(), r = A({
    collapse: Vr,
    expand: Vr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Vr
  });
  Co(t, () => r.current, []), Ht(() => {
    Object.assign(
      r.current,
      Hl({ groupId: n, panelId: e })
    );
  });
}
function Ao({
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
  const b = !!c, p = ya(c), k = wa({
    disabled: a
  }), g = A(null), y = ba(g, s), {
    getPanelStyles: w,
    id: S,
    orientation: M,
    registerPanel: E,
    updatePanelProps: I
  } = va(), P = d !== null, N = Pn(
    (C, F, H) => {
      d == null || d(C, c, H);
    }
  );
  Ht(() => {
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
        onResize: P ? N : void 0,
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
      return E(F);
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
    N,
    E,
    k
  ]), D(() => {
    I(p, { disabled: a });
  }, [a, p, I]), tk(p, f);
  const x = () => {
    const C = w(S, p);
    if (C)
      return JSON.stringify(C);
  }, T = Ft(
    (C) => pa(S, C),
    x,
    x
  );
  let R;
  return T ? R = JSON.parse(T) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...v,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...nk,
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
            touchAction: M === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Ao.displayName = "Panel";
const nk = {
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
function rk({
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
    a = Ot({
      layout: Ln({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Ot({
      layout: Ln({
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
function Kl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = ya(a), l = wa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, m] = _("inactive"), [v, b] = _(!1), p = A(null), k = ba(p, o), {
    disableCursor: g,
    id: y,
    orientation: w,
    registerSeparator: S,
    updateSeparatorProps: M
  } = va(), E = w === "horizontal" ? "vertical" : "horizontal";
  Ht(() => {
    const N = p.current;
    if (N !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: N,
        id: c
      }, T = S(x), R = $0(
        (F) => {
          m(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (H) => H.separator === x
            ) ? F.next.state : "inactive"
          );
        }
      ), C = pa(
        y,
        (F) => {
          const { derivedPanelConstraints: H, layout: Z, separatorToPanels: V } = F.next, Y = V.get(x);
          if (Y) {
            const oe = Y[0], he = Y.indexOf(oe);
            d(
              rk({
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
        R(), C(), T();
      };
    }
  }, [y, c, S, l]), D(() => {
    M(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, M]);
  let I;
  n && !g && (I = "not-allowed");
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
        v ? P = "focus" : P = f;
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
Kl.displayName = "Separator";
const ka = 30, Sa = 65, $n = 50, ok = 100 - Sa, ak = 100 - ka;
function sk(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Sa, Math.max(ka, t)) : $n;
}
function Ta(e) {
  return 100 - e;
}
function Kt(e) {
  return `${e}%`;
}
const Ea = "reader-document", Cn = "reader-assistant", Vl = "retainpdf.reader.ai-split-layout.v1", ik = {
  [Ea]: Ta($n),
  [Cn]: $n
};
function xa(e) {
  const t = sk(e == null ? void 0 : e[Cn]);
  return {
    [Ea]: Ta(t),
    [Cn]: t
  };
}
function ck() {
  try {
    const e = JSON.parse(localStorage.getItem(Vl) || "null");
    return xa(e);
  } catch {
    return ik;
  }
}
function lk(e) {
  try {
    localStorage.setItem(Vl, JSON.stringify(xa(e)));
  } catch {
  }
}
function Xr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = xa(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Cn]}vw`
  );
}
function uk() {
  const e = A(null), [t] = _(ck);
  De(() => {
    const o = e.current;
    return Xr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Xr(e.current, o);
  }, []), r = L((o, a) => {
    Xr(e.current, o), a.isUserInteraction && lk(o);
  }, []);
  return /* @__PURE__ */ O(
    ql,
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
          Ao,
          {
            id: Ea,
            defaultSize: Kt(Ta($n)),
            minSize: Kt(ok),
            maxSize: Kt(ak)
          }
        ),
        /* @__PURE__ */ h(
          Kl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ao,
          {
            id: Cn,
            defaultSize: Kt($n),
            minSize: Kt(ka),
            maxSize: Kt(Sa)
          }
        )
      ]
    }
  );
}
function dk({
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
function fk({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(dk, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ O(Ae, { children: [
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
function hk(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function mk(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function pk() {
  const [e, t] = _(!1), n = $i(), r = A(null), o = na(), a = W(() => [...lm, ...ey(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || hk(i.target)) return;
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
        children: /* @__PURE__ */ h(Ki, { ...ve, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: mk(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const gk = ["source", "sideBySide", "translated"], yk = { source: "", translated: "", sideBySide: "" };
function bk(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = dr(e.sourceUrl), n = dr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Ad({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function wk(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? bk(e) : yk,
    [e]
  ), o = W(
    () => gk.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = dr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Id(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Nd(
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
        _d(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const vk = {
  source: Bi,
  sideBySide: zi,
  translated: Hi
}, kk = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Sk(e) {
  const t = et(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = wk(n), i = A(null);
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
      /* @__PURE__ */ h(rd, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Pu[c], u = dr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : Ru(c, r), v = vk[c];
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
            /* @__PURE__ */ h(v, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ O("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ O("span", { className: "reader-download-action-label", children: [
                kk[c],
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
const Tk = "retainpdf:reader:bookmarks:v1:", Ek = 200;
function Ma() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Xl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Tk}${t}` : "";
}
function xk(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Rn(e, t = Ma()) {
  const n = Xl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = xk(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const No = /* @__PURE__ */ new Set();
function Mk(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return No.add(n), () => {
    No.delete(n);
  };
}
function _o(e, t, n) {
  const r = Xl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Ek);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...No]) a(e);
  return o;
}
function Pk(e, t, n = "", { storage: r = Ma(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = Rn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? _o(e, a.filter((i) => i.page !== s), r) : _o(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Rk(e, t, n = Ma()) {
  return _o(e, Rn(e, n).filter((r) => r.page !== t), n);
}
function Yl(e, t) {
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
  const [n, r] = _(() => Rn(e));
  D(() => (r(Rn(e)), Mk(e, () => r(Rn(e)))), [e]);
  const o = L((s) => {
    r(Pk(e, s, Yl(t, s)));
  }, [e, t]), a = L((s) => r(Rk(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Ik({ filled: e }) {
  return e ? /* @__PURE__ */ h(od, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(ad, { ...ve, "aria-hidden": !0 });
}
function Ak({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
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
      children: /* @__PURE__ */ h(Ik, { filled: l })
    }
  ) });
}
function Nk({ children: e }) {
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(sd, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function En({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ O(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ O("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const pi = ["ask"];
function _k(e) {
  const t = (n) => {
    const r = pi.indexOf(n.id);
    return r < 0 ? pi.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Lo = Dt(null), Lk = ["ink"];
function ur({
  place: e,
  active: t = null,
  extensions: n = Ar,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? _k(n) : n, [i, c] = _(null), l = na(), u = wt(Lo), d = e === "bottom" ? u == null ? void 0 : u.part : void 0, f = (g) => !d || Lk.includes(g) === (d === "bar"), m = (g) => {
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
  })(), p = A(null);
  D(() => {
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
    const y = m(g.id), w = e === "side" && !o ? fa([g]) : [];
    return !y.length && !w.length ? null : /* @__PURE__ */ O(br, { children: [
      y.map((S) => {
        var I;
        const M = `${g.id}:${S.key}`, E = S.Icon;
        return /* @__PURE__ */ O("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            En,
            {
              name: d === "more" ? S.label : void 0,
              note: (I = a == null ? void 0 : a[S.key]) == null ? void 0 : I.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
              disabled: !!(a != null && a[S.key]),
              "aria-pressed": !!S.pressed || i === `${M}:popup`,
              "aria-expanded": S.popup ? i === `${M}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var P, N;
                if (S.popup) {
                  c((x) => x === `${M}:popup` ? null : `${M}:popup`);
                  return;
                }
                (P = S.onClick) == null || P.call(S), v(), (N = u == null ? void 0 : u.close) == null || N.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(oo, { ...fr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(E, { ...ve, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${M}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((P) => P === `${M}:dropdown` ? null : `${M}:dropdown`),
              children: /* @__PURE__ */ h(oo, { ...fr, "aria-hidden": !0 })
            }
          ) : null
        ] }, M);
      }),
      w.length ? /* @__PURE__ */ h(T0, { active: t, tabs: w }) : null
    ] }, g.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ O("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
const $k = 14;
function Ck(e, t, n) {
  return t + 2 * (Math.max(e, n) + $k);
}
function Ok(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function Dk(e, t) {
  const [n, r] = _(0), o = A([]);
  De(() => {
    o.current = [], r(0);
  }, [t]);
  const a = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = Ck(c("start"), c("center"), c("end")), r(Ok(n, o.current, i.clientWidth));
  }, s = A(a);
  return s.current = a, De(() => {
    s.current();
  }), De(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => s.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function Fk(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Bk(e) {
  var T, R;
  const t = et(), n = xr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? zn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (T = e.book) != null && T.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : Df(a), f = u ? !u.shut && u.zoom > 0.86 : a > uc + 1e-3, m = u ? !u.shut && u.zoom < 3.99 : a < gr - 1e-3, v = Xt(r, Jt()), b = u ? "恢复整本刚好放下" : v >= gr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", p = A(null), k = A(null), g = Dk(p, u ? "book" : "pages"), [y, w] = _(!1), [S, M] = _(`${i}`);
  D(() => {
    y || M(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, y]);
  const E = () => {
    if (w(!1), !l || c <= 0)
      return;
    const C = Number(`${S}`.trim());
    l(Sc(C, c));
  }, I = e.spread && !e.spread.available ? "对照已经是两栏" : (R = e.spread) != null && R.on && !e.spread.fits && !u ? "这里太窄，先照单页排" : void 0, P = (C, F) => () => {
    C(), F == null || F();
  }, N = (C) => t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    e.spread ? /* @__PURE__ */ h(
      En,
      {
        name: C ? "双页" : void 0,
        note: I,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
        "aria-label": "双页",
        title: u ? "双页：换回上下滚，一行放两页（S）" : Fk(e.spread),
        disabled: !e.spread.available,
        onClick: P(e.spread.onToggle, C),
        children: /* @__PURE__ */ h(id, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.book ? /* @__PURE__ */ h(
      En,
      {
        name: C ? "书本" : void 0,
        note: e.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": u ? "true" : "false",
        "aria-label": "书本",
        title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !e.book.available,
        onClick: P(e.book.onToggle, C),
        children: /* @__PURE__ */ h(cd, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t != null && t.toggleDocDark ? /* @__PURE__ */ h(
      En,
      {
        name: C ? "深色文档" : void 0,
        note: u ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": t.docDark ? "true" : "false",
        "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!u,
        onClick: P(t.toggleDocDark, C),
        children: t.docDark ? /* @__PURE__ */ h(ld, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(ud, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] }) : null, x = /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !f,
        onClick: () => u ? u.onZoom(-1) : s(_n(a, -1)),
        children: /* @__PURE__ */ h(Wi, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ O(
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
        onClick: () => u ? u.onZoom(1) : s(_n(a, 1)),
        children: /* @__PURE__ */ h(qi, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
  return /* @__PURE__ */ O("footer", { className: "reader-bottombar", ref: p, "data-reader-hud": "true", "data-fit": g, "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ O("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Ak,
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
        u ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: i <= 1 ? "合上书（←）" : "往前翻（←）", disabled: u.shut, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ h(Bo, { ...ve, "aria-hidden": !0 }) }) : null,
        y ? /* @__PURE__ */ O(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (C) => {
              C.preventDefault(), E();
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
                  onChange: (C) => M(C.target.value.replace(/[^\d]/g, "")),
                  onBlur: E,
                  onKeyDown: (C) => {
                    C.key === "Escape" && (C.preventDefault(), w(!1), M(`${i}`));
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
              !l || c <= 0 || (M(`${i}`), w(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: u.shut ? "翻开（→）" : "往后翻（→）", disabled: !u.shut && u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ h(ji, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      g < 1 ? N() : null,
      g < 2 ? x : null
    ] }),
    /* @__PURE__ */ O("div", { className: "reader-bottombar-end", children: [
      g ? /* @__PURE__ */ h(Lo.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      g ? /* @__PURE__ */ h(Nk, { children: (C) => /* @__PURE__ */ O(Ae, { children: [
        g > 1 ? x : null,
        N(C),
        /* @__PURE__ */ h(Lo.Provider, { value: { part: "more", close: C }, children: e.toolsSlot }),
        /* @__PURE__ */ h(En, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var F, H;
          C(), (H = (F = k.current) == null ? void 0 : F.querySelector("button")) == null || H.click();
        }, children: /* @__PURE__ */ h(Ki, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: k, children: /* @__PURE__ */ h(pk, {}) })
    ] })
  ] });
}
function gi(e) {
  var t, n;
  return pc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function zk(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: gi(We(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: gi(We(e))
    });
  }, [e]), D(() => {
    t.scope === e && Nt(t.scope, {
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
const $o = "download-toast";
function Hk({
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
function Uk(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    ro.dismiss($o);
    return;
  }
  ro.custom(
    () => /* @__PURE__ */ h(Hk, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: $o, duration: 1 / 0 }
  );
}
function jk() {
  const e = L((t) => {
    t && (t.setState = Uk, t.hide = () => ro.dismiss($o));
  }, []);
  return /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h(Bu, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const yi = { itemId: null, origin: null };
function Wk() {
  let e = yi;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? yi : { itemId: n, origin: r };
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
const bi = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, qk = [];
function Kk({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ O("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ O(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Vi, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Vk({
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
  const m = ((I = et()) == null ? void 0 : I.regions) ?? qk, v = W(() => Om(m, s), [m, s]), [b, p] = _(-1);
  D(() => p(-1), [s]);
  const k = A(null), g = A(null), y = A(n);
  y.current = n, D(() => {
    if (c) return;
    const P = (x) => {
      var R, C;
      const T = x.target;
      !T || (R = g.current) != null && R.contains(T) || (C = T.closest) != null && C.call(T, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, N = (x) => {
      x.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", N), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", N);
    };
  }, [c]);
  const w = A(null);
  D(() => {
    var P;
    e === "search" && ((P = k.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, N, x;
    e === "search" && b >= 0 && ((x = (N = (P = w.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : N.scrollIntoView) == null || x.call(N, { block: "nearest" }));
  }, [e, b]);
  const S = (P) => {
    const N = v[P];
    N && (p(P), r(N.itemId));
  }, M = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = M.includes(e) ? e : "search";
  return /* @__PURE__ */ O("aside", { ref: g, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${bi[E]}`, children: [
    /* @__PURE__ */ O("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: M.map((P) => /* @__PURE__ */ O(G, { className: "reader-finder-tab", role: "tab", "aria-selected": E === P, onClick: () => t(P), children: [
        bi[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ O(Ae, { children: [
      /* @__PURE__ */ O("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Ho,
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
              _c(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(Dm(b, v.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: w, className: "reader-finder-list", children: v.map((P, N) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": N === b ? "true" : void 0, onClick: () => S(N), children: [
        /* @__PURE__ */ O("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
function Jl(e, t = []) {
  for (const n of e)
    t.push(n), Jl(n.children, t);
  return t;
}
const Xk = 24, bn = 28, wi = 15;
function Gl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Yk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Jl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Jk(e, t) {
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
function Gk(e, t) {
  const n = Gl(e) > Xk, r = Math.max(1, Math.ceil(e.length / bn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= bn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(bn / 2)), o.length - bn);
  return o.slice(s, s + bn);
}
function Zk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Qk = [];
function vi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var N, x;
  const s = ((N = et()) == null ? void 0 : N.regions) ?? Qk, i = ((x = xr()) == null ? void 0 : x.currentPage) ?? 1, c = W(() => Yk(e, Lm(s)), [e, s]), l = W(() => Jk(c, i), [c, i]), u = W(() => Gk(c, l), [c, l]), d = Gl(c), [f, m] = _(""), v = W(() => Zk(c, f), [c, f]), [b, p] = _(() => /* @__PURE__ */ new Set()), k = A(null), g = A(!1), y = () => {
    l.chapterId && !b.has(l.chapterId) && p((T) => new Set(T).add(l.chapterId)), g.current = !0;
  };
  if (D(() => {
    (r || o) && y();
  }, [r, o]), De(() => {
    var T, R, C;
    g.current && (g.current = !1, (C = (R = (T = k.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !c.length) return null;
  const w = (T) => p((R) => {
    const C = new Set(R);
    return C.has(T) ? C.delete(T) : C.add(T), C;
  }), S = (T, R) => {
    p((C) => C.has(R) ? C : new Set(C).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, M = !!f.trim(), E = (T, R) => /* @__PURE__ */ O(
    G,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === l.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => S(T, R),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ O("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), I = r ? "取消固定" : "固定在左边", P = /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ O("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-toc-pin", "aria-label": I, title: I, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(dd, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(fd, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    d > wi ? /* @__PURE__ */ O("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Vi, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Ho,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => m(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? m("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ h(ft, { ...Fn, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: k, children: v.length ? v.map((T) => {
      const R = M || b.has(T.id);
      return /* @__PURE__ */ O("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ O("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => w(T.id),
              children: R ? /* @__PURE__ */ h(oo, { ...fr, "aria-hidden": !0 }) : /* @__PURE__ */ h(hd, { ...fr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(T, T.id)
        ] }),
        R ? T.children.map((C) => /* @__PURE__ */ h("div", { children: E(C, T.id) }, C.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: P }) : /* @__PURE__ */ O(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : y,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && y();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= wi ? "true" : void 0, children: P })
      ]
    }
  );
}
const eS = 0.06, tS = 600;
function nS(e, t, n) {
  return t > 0 && e + t * eS < n;
}
function rS(e, t) {
  const [n, r] = _(!1), o = A(0);
  return De(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= tS);
        return;
      }
      const u = [...s.querySelectorAll(Tr())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(nS(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${qo}, .${Bt}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const oS = 300;
function aS({ active: e }) {
  const t = et(), n = A(null), r = rS(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = _(!1), s = A(void 0), i = A(!1), c = r && !o;
  return D(() => {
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
        }, oS));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(Bo, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ O("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(ur, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Sk, {})
        ] })
      ]
    }
  );
}
function sS(e) {
  const [t, n] = _([]);
  return D(() => {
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
function iS(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const cS = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, lS = ["failed", "content", "layout"];
function uS(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dS(e, t, n) {
  const r = sS(e), [o, a] = _(-1);
  D(() => a(-1), [r]);
  const s = L((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || uS(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, v = iS(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), m(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function fS(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function hS(e) {
  var r, o;
  if (e.shiftKey || fS(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${cc}`)) && !an(t)) return null;
  const n = Number((o = (r = ia(e).target) == null ? void 0 : r.closest(`[${$e}]`)) == null ? void 0 : o.getAttribute($e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function mS({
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
  }, [e, t]), !e) return null;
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
    r.map((c) => /* @__PURE__ */ h(br, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function pS({ edit: e }) {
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
const Zl = "retainpdf:reader:doc-theme:v1", ki = "data-reader-doc";
function Ql() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gS(e = Ql()) {
  try {
    return (e == null ? void 0 : e.getItem(Zl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function yS(e, t = Ql()) {
  try {
    t == null || t.setItem(Zl, e);
  } catch {
  }
}
function Si(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ki, "dark") : t.removeAttribute(ki));
}
function bS() {
  const [e, t] = _(() => gS());
  D(() => {
    Si(e);
  }, [e]), D(() => () => Si("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return yS(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function wS({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Pa(e, t);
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
function vS({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ O("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    lS.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ O("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ O("h4", { children: [
          cS[o],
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
function kS(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function SS(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function TS({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ O("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = kS(t, a.page);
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
                SS(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function ES({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, v = et(), b = xr(), p = (b == null ? void 0 : b.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ae, { children: a ? /* @__PURE__ */ h(
    Vk,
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
        wS,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        TS,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(vS, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function xS({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ae, { children: n ? /* @__PURE__ */ h(
    Dv,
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
function MS(e) {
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
const PS = 720;
function RS(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= PS;
}
function IS(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function AS(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = _(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = MS({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Xh({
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
    d.current !== e.viewStateKey && Gh({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function NS(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Yh(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = _(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && Zh({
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
function _S() {
  const [e] = _(Vg), t = ry(e), n = Zg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function LS(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function $S(e, t, {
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
  const { session: p, panes: k } = e, g = A(e.currentPage);
  g.current = e.currentPage;
  const y = L(() => g.current, []), w = W(() => ({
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
  ]), { contributionStore: S, contributions: M, reserveRight: E } = t, I = W(() => Xg(M), [M]), P = W(() => Qg(M), [M]), N = W(() => Gg(M), [M]), x = W(() => Yg(M), [M]), T = Jg(M);
  return { readerApi: w, contributionStore: S, contributions: M, pageLayers: I, compareVersion: P, textMarks: N, menuSections: x, pointerTakenId: T, reserveRight: E };
}
function CS() {
  try {
    return Ge().translationEdit ?? null;
  } catch {
    return null;
  }
}
const OS = "这本书正在处理（翻译或排版），处理完才能改。", DS = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function FS({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = CS(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = zm(s), l = !t || An(t), u = Km(n), [d, f] = _(""), [m, v] = _(null), [b, p] = _(() => /* @__PURE__ */ new Map()), [k, g] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, w] = _(() => /* @__PURE__ */ new Map()), [S, M] = _({ phase: "idle" }), E = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), E.drafts.clear(), E.generation.current = null, w(/* @__PURE__ */ new Map()), M({ phase: "idle" });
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
      F || p(Vm(H, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        I || M({ phase: "running", seenActive: !0 });
        return;
      }
      I && M(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const P = W(() => {
    const F = new Map(b);
    if (k.renderedAt === u)
      for (const [H, Z] of k.edits) F.set(H, Z);
    return F;
  }, [b, k, u]), N = L((F) => {
    const H = `${F || ""}`.trim();
    H && v({ itemId: H, page: Hm(H) });
  }, []), x = L(() => v(null), []), T = L((F, H) => {
    g((Z) => {
      const V = new Map(Z.renderedAt === u ? Z.edits : []);
      return V.set(F, H), { renderedAt: u, edits: V };
    }), w((Z) => new Map(Z).set(F, (Z.get(F) || 0) + 1));
  }, [u]), R = L(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      M({ phase: "submitting" });
      try {
        await a.rerender(s), M({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        M({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), C = c ? DS : !l || S.phase === "running" || S.phase === "submitting" ? OS : "";
  return W(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: m,
    select: N,
    close: x,
    memory: E,
    pendingEdits: P,
    savedCounts: y,
    markSaved: T,
    rerender: S,
    startRerender: R
  }), [i, C, a, d, m, N, x, E, P, y, T, S, R]);
}
function BS(e, t) {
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
function zS(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = FS({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = L((f, m) => {
    Rc(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  BS(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, v] of a.savedCounts) f.set(m, (f.get(m) || 0) + v);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const HS = "reader-finder-input";
function US(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function jS(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!US(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(HS) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const eu = "retainpdf.reader.sidebar.v1", WS = ["search", "bookmarks", "visited", "issues"], qS = 900;
function KS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(eu)) || "{}");
    return { tab: WS.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function VS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(eu, JSON.stringify(e));
  } catch {
  }
}
function XS() {
  const e = `(min-width: ${qS}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function YS(e, t) {
  const [n] = _(KS), [r, o] = _(null), [a, s] = _(n.tab), c = XS(), l = L((M) => {
    o(M), M && s(M);
  }, []);
  D(() => {
    VS({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((M) => M ? null : a), [a]), d = L((M) => {
    o((E) => E === M ? null : M), s(M);
  }, []), [f, m] = _(""), [v, b] = _("");
  D(() => {
    const M = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => b(M), M ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [p, k] = _(0), g = L(() => {
    l("search"), k((M) => M + 1);
  }, [l]);
  jS(g);
  const y = L(() => {
    c || o(null);
  }, [c]), w = L((M) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: M }), y();
  }, [e.jumpToAnchor, y, t]), S = L((M) => {
    t == null || t("书签"), e.goToPage(M), y();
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
const JS = 1500, GS = 30, ZS = 450, Ti = { back: [], forward: [], visited: [] };
function tu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, GS);
}
function QS(e, t, n) {
  const r = tu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function eT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function tT(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function nT({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(Ti), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), c = A(null);
  D(() => {
    o(Ti), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => Gt(a.current.shellEl, a.current.pane), []), u = L((b) => _t(a.current.shellEl, b, "auto", a.current.pane), []), d = L((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), g = k - s.current < JS;
    s.current = k, o((y) => QS(y, { ...p, at: k, source: "跳走前" }, g)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((w) => ({ ...w, visited: tu(w.visited, { ...y, at: Date.now(), source: b }) }));
    }, ZS);
  }, [l]), f = L((b, p) => (...k) => {
    d(b), p(...k);
  }, [d]), m = L((b) => {
    const p = l();
    if (!p) return !1;
    const k = eT(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || tT(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const v = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: v };
}
const rT = 250, oT = 6, aT = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function sT(e) {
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
      const k = (y = (g = p.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, aT);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var M, E;
        o = null;
        const w = r.current.here();
        if (!a || !w) return;
        const S = r.current.pause();
        s = { from: w, release: S }, n(w.page), (E = (M = window.getSelection) == null ? void 0 : M.call(window)) == null || E.removeAllRanges(), a.target.click();
      }, rT));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > oT && (l(), a = null);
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
function iT({ page: e }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function cT(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : fc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function lT(e, t) {
  return t === null || e !== t;
}
function uT(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = We(e.viewStateKey), s = cT({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Jt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      lT(e.mode, o.current) && (o.current = null, Nt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const dT = [];
function fT(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((p, k) => {
    r((g) => ({ ...g, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : dT;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = _(0), u = L((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((g) => g + 1);
  }, []), [d, f] = _(null), m = L((p) => f(p), []), v = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const b = W(() => {
    const p = (k, g) => {
      const y = i.current[k];
      return y && y.url === g ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: v, zoomDocuments: b };
}
const nu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ra = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], DE = (e) => {
  var t;
  return ((t = nu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, FE = (e) => {
  var t;
  return ((t = Ra.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, hT = Vo.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ O(Ae, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Ei = nu.map(({ key: e, label: t }) => ({ value: e, label: t })), xi = Ra.map(({ key: e, label: t }) => ({ value: e, label: t }));
function mT({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(md, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ O("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(_r, { label: "纸", value: e, options: hT, columns: Vo.length, onChange: t }),
      /* @__PURE__ */ O("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(_r, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Ei, columns: Ei.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(_r, { label: "灯", value: r ? n.lamp : "", options: xi, columns: xi.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function ru() {
  const e = na();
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
const pT = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function gT({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = ru();
  return f ? /* @__PURE__ */ O("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(pl, { ink: f, titles: pT }),
    t || !m ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(Do, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Ui, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(pd, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(gd, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(mT, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(yd, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const yT = 120, Mi = 12, bT = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function or(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function wT(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Mi && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Mi) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (or(t, o, e.top) || or(t, o, e.bottom) || or(t, e.left, a) || or(t, e.right, a)) return !0;
  }
  return !1;
}
function vT(e, t, n) {
  const r = () => e.querySelectorAll(bT);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, wT(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, yT));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const kT = 5, Yr = [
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
], Pi = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function ST({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = s ? "pad" : Ir(t);
  D(() => {
    const w = () => {
      var M, E;
      const S = new Map((((M = e.current) == null ? void 0 : M.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((E = l.current) == null ? void 0 : E.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(I.dataset.desk ?? "");
        if (I.hidden = !P, !P) continue;
        const N = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        I.style.transform !== N && Object.assign(I.style, { transform: N, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return w(), c(w);
  }, [c, e, a]), D(() => {
    var w;
    return (w = e.current) == null ? void 0 : w.desk.lay(a);
  }, [e, a]), D(() => {
    var w, S;
    (w = e.current) == null || w.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const w = () => {
      var N;
      const M = l.current;
      if (!M) return;
      const [E, I, P] = To("var(--bg)", M);
      (N = e.current) == null || N.desk.dress(Object.fromEntries(Rr.map((x) => [x, To(`var(--${x})`, M)])), E + I + P < 300);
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
    i(!1), t && hl(t, w === "cup" ? null : w);
  }, m = (w) => {
    const S = l.current.getBoundingClientRect();
    return [w.clientX - S.left, w.clientY - S.top];
  }, v = (w) => (S) => {
    var N;
    const M = (N = e.current) == null ? void 0 : N.desk;
    if (S.button > 0 || !M) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [E, I] = m(S), P = M.footOf(w);
    u.current = { thing: w, x: E, y: I, dx: P[0] - E, dy: P[1] - I, moved: !1 };
  }, b = (w) => {
    var I, P, N;
    const S = u.current, [M, E] = m(w);
    if (!S || !w.buttons) {
      const x = g(w.currentTarget.dataset.desk ?? "", [M, E]);
      w.currentTarget.title = y(x), (I = e.current) == null || I.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(M - S.x, E - S.y) < kT || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (N = e.current) == null || N.desk.drag(S.thing, M + S.dx, E + S.dy));
  }, p = () => {
    var w, S, M;
    (w = l.current) == null || w.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((M = e.current) == null || M.desk.settle(u.current.thing));
  }, k = (w) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? g(w, [S.x, S.y]) : w);
  }, g = (w, [S, M]) => {
    var E, I;
    return ((E = Yr.find((P) => P.key === w)) == null ? void 0 : E.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, M)) ?? w : w;
  }, y = (w) => {
    var S;
    return w === "lamp" || w === "shade" ? `${n ? Pi[r][1] : Pi[r][0]}（按住能挪）` : d && (w === d || w === "cup") ? "放回去（Esc）" : ((S = Yr.find((M) => M.key === w)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Yr.filter(({ thing: w }) => w === "pad" ? a : t || w === "lamp").map(({ key: w, thing: S, label: M }) => {
    var I;
    const E = S === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": w,
        "aria-label": w === "lamp" ? (I = Ra.find((P) => P.key === r)) == null ? void 0 : I.label : M || void 0,
        "aria-hidden": M ? void 0 : !0,
        tabIndex: M ? void 0 : -1,
        "aria-pressed": E ? n : w === "cup" ? void 0 : d === w,
        title: y(w),
        onPointerDown: v(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: k(w)
      },
      w
    );
  }) });
}
function TT({ stage: e, onFrame: t }) {
  var u;
  const n = (u = et()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = Yl(n, r.page);
  return /* @__PURE__ */ O("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ O("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function ET({ stage: e, bookmarks: t, onFrame: n }) {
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
const je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, ar = 0.03, xT = 5e-3, Jr = { wide: 0.03, high: 0.034 }, ou = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ia = (e) => !e.source && !e.anchor.selectedText, MT = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function au(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const PT = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function su(e, t, n = (je.wide - 2 * je.pad) / je.font, r = je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(PT) ?? []) {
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
const On = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function iu(e, t, n) {
  const r = (2 * je.pad + Math.max(je.minLines, t) * je.font * je.line) / n, o = e ?? { x: 1 - je.wide / 2 - 0.02, y: 0.04 };
  return { x: On(o.x - je.wide / 2, 0, 1 - je.wide), y: On(o.y, 0, 1 - r), w: je.wide, h: r };
}
function cu(e, t, n) {
  const r = Jr.high / t;
  return { x: n ? 1 - Jr.wide : 0, y: On(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Jr.wide, h: r };
}
function RT({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ia(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: cu(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = su(au(u.body), o), v = iu(d ? s : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...v, h: Math.max(xT / n, v.h * Math.cos(b * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - ar, y: v.y + v.h - ar / n, w: ar, h: ar / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function IT(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function AT({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function NT(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: On(e.x, 0, 1), y: On(e.y, 0, 1) },
    selectedText: ""
  };
}
let sr;
const ir = /* @__PURE__ */ new Map();
function lu(e) {
  const t = ir.get(e);
  if (t !== void 0) return t;
  if (sr ?? (sr = document.createElement("canvas").getContext("2d")), !sr) return [...e].length;
  sr.font = `100px ${ou}`;
  const n = sr.measureText(e).width / 100;
  return ir.size > 5e3 && ir.clear(), ir.set(e, n), n;
}
const Ri = 900;
class _T {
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Ri + 40)}px`, a.pieces = $T(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Ri / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute($e, `${t}`), a.setAttribute(Le, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new In.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: CT(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = LT(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function LT(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Ii(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function $T(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function CT(e, t) {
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
const OT = 420, Gr = 3, Zr = 9, uu = 5, DT = 16, FT = 28, BT = 34, Ai = (e) => e.pointerType === "mouse" ? uu : DT;
class zT {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Ai(t))) {
      Vt(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Vt(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Vt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || AT(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (Vt(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, Qr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Eo[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Vt(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), OT)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Gr && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Gr : Zr)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Ai(t), FT) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? Gr : Zr;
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
        a.points = bl(a.points, Ni(r.x), Ni(r.y)), this.changed();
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
      !r && o <= Zr && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Vt();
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
    if (n.pointEdge([t.clientX, t.clientY], uu)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Qr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Ii(a.start, n.from.start) ? a.start : n.from.start, i = Ii(n.from.end, a.end) ? a.end : n.from.end;
    Qr(s, i);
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
      if (k && Math.hypot(k[0] - t, k[1] - n) < BT) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = yl(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const Ni = (e) => Math.min(1, Math.max(0, e));
function Qr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Vt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const HT = 206, nn = 10, du = 60;
function UT({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === Zt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(WT, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(jT, { ...f, sheet: Ia(u), children: /* @__PURE__ */ h(Gc, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function fu(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? iu(t.point, n, o) : cu(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const yr = (e, t, n) => Math.max(t, Math.min(e, n));
function jT({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = A(null);
  return De(() => {
    const s = () => {
      const l = a.current, u = fu(e.current, t, je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${yr(m, nn, d.clientWidth - l.offsetWidth - nn)}px`, l.style.top = `${yr(u.y, nn, d.clientHeight - l.offsetHeight - du)}px`;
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
function WT({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = A(!1), m = A(!1), v = A(r);
  v.current = r;
  const b = A({ text: u, state: i, shown: s });
  b.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: w } = b.current, S = y.trim();
    try {
      if (!r && S) {
        let { id: M } = await w.create(t, S);
        a.push({ undo: () => w.drop(M), redo: async () => {
          ({ id: M } = await w.create(t, S));
        } });
      } else r && !S ? await w.remove(r.id) : r && S !== r.body && await w.updateBody(r.id, S);
      m.current || w.close();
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
    m.current = !0, b.current.text.trim() !== (((y = v.current) == null ? void 0 : y.body) ?? "") && k.current();
  }), []), De(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), De(() => {
    const y = su(au((r == null ? void 0 : r.body) ?? ""), lu).length;
    let w = !0;
    const S = () => {
      var R, C, F;
      const I = c.current, P = I == null ? void 0 : I.parentElement, N = fu(e.current, t, y, !0);
      if (!I || !P || (I.style.visibility = N ? "" : "hidden", !N)) return;
      const x = Math.max(N.w, HT);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / je.wide * je.font}px`, I.style.left = `${yr(N.x + (N.w - x) / 2, nn, P.clientWidth - x - nn)}px`, I.style.top = `${yr(N.y, nn, P.clientHeight - I.offsetHeight - du)}px`, !w) return;
      w = !1, I.style.setProperty("--from", `${N.w / x}`), (R = l.current) == null || R.focus({ preventScroll: !0 });
      const T = ((C = l.current) == null ? void 0 : C.value.length) ?? 0;
      (F = l.current) == null || F.setSelectionRange(T, T);
    };
    S();
    const M = new ResizeObserver(S);
    c.current && M.observe(c.current);
    const E = n(S);
    return () => {
      M.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ O(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: ou },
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
          zo,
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
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(vr, { ...Fn, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const hu = "retainpdf.reader.notes-up.v1", qT = 260;
function KT() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(hu)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function VT(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(hu, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function XT(e) {
  var p, k;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = A(null), [s] = _(KT), i = A(/* @__PURE__ */ new Map()), c = L((g, y) => {
    if ((s.get(g) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(g) ?? 0);
    const w = s.get(g) ?? 0, S = performance.now(), M = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : qT, E = () => {
      const I = M ? Math.min(1, (performance.now() - S) / M) : 1, P = w + (y - w) * I * I * (3 - 2 * I);
      P > 0 ? s.set(g, P) : s.delete(g), I < 1 ? i.current.set(g, requestAnimationFrame(E)) : (i.current.delete(g), VT([...s.keys()])), t.current.refresh();
    };
    E();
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
      y.key === "Escape" && (y.stopImmediatePropagation(), o(!1));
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
    const g = (w) => {
      var S;
      w.key !== "Escape" || w.defaultPrevented || (w.preventDefault(), w.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [f, r]);
  const m = L((g, y = () => !1) => {
    var I;
    const { notes: w, stage: S } = t.current, M = (I = S.current) == null ? void 0 : I.aspectOf(g);
    if (!w || !M) return [];
    const { open: E } = w.state;
    return RT({
      notes: w.state.notes,
      page: g,
      aspect: M,
      right: S.current.onRightHand(g),
      measure: lu,
      hidden: E != null && E.editing ? E.id : null,
      moved: a.current,
      up: (P) => s.get(P) ?? 0,
      pointed: w.pointed && y(w.pointed.serial) ? w.pointed : null
    });
  }, [s]), v = W(() => ({
    at: (g) => IT(m(g.page), g.x, g.y),
    leave: () => {
      var y, w, S;
      const g = (y = t.current.notes) == null ? void 0 : y.state;
      return g != null && g.open ? (g.open.editing ? (S = (w = document.activeElement) == null ? void 0 : w.blur) == null || S.call(w) : g.close(), !0) : !1;
    },
    open: (g) => {
      var S;
      const y = (S = t.current.notes) == null ? void 0 : S.state, w = y == null ? void 0 : y.notes.find((M) => M.id === g);
      w && y.setOpen({ id: g, editing: Ia(w) && !MT(w.body) });
    },
    flip: (g) => c(g, s.get(g) ? 0 : 1),
    stick: (g) => {
      const { notes: y, pane: w, setSheet: S } = t.current;
      S(!1), y == null || y.state.startDraft(NT(g, w, y.versionId));
    },
    drag: (g) => {
      a.current = g, t.current.refresh();
    },
    drop: () => {
      var P, N;
      const g = a.current, { notes: y, history: w } = t.current, S = g && ((P = y == null ? void 0 : y.state.notes.find((x) => x.id === g.id)) == null ? void 0 : P.anchor), M = g && ((N = m(g.page).find((x) => x.id === g.id)) == null ? void 0 : N.box);
      if (a.current = null, !g || !S || !M) {
        t.current.refresh();
        return;
      }
      const E = { ...S, page: g.page, itemId: null, point: { x: M.x + M.w / 2, y: M.y } }, I = (x) => {
        var T;
        return (T = t.current.notes) == null ? void 0 : T.state.move(g.id, x);
      };
      I(E), w.push({ undo: () => I(S), redo: () => I(E) });
    }
  }), [m, c, s]), b = L(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: m, forHand: b };
}
const _i = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Li = 1600;
function eo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function YT(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function JT({ book: e }) {
  var fe, U;
  const t = ((fe = xr()) == null ? void 0 : fe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: v, page: b, pageTo: p, paper: k, title: g, shut: y, onShut: w } = e, { bookmarks: S } = Pa(e.scope), M = A(null), E = A(null), I = A(null), P = A(null), N = ru(), x = A({ tools: N, history: a, pane: r });
  x.current = { tools: N, history: a, pane: r };
  const T = A(/* @__PURE__ */ new Set()), R = L((z) => (T.current.add(z), () => {
    T.current.delete(z);
  }), []), C = A({ serial: 0, over: 0 }), F = A(null), H = A(null), Z = A(e.page);
  Z.current = e.page;
  const V = A(k);
  V.current = k;
  const Y = A(g);
  Y.current = g;
  const [oe, he] = _("loading"), Q = L((z) => (z !== C.current.serial && (C.current = { serial: z, over: performance.now() + Li }, setTimeout(() => ke.current(), Li + 20)), performance.now() < C.current.over), []), ke = A(() => {
  }), { on: be, forHand: me } = XT({ notes: N.notes, ink: N.ink, pane: r, history: a, sheet: i, setSheet: c, stage: H, refresh: () => ke.current() }), re = L(() => {
    var j;
    const z = H.current, $ = F.current;
    if (!z || !$) return;
    const K = P.current, J = E.current, ie = ((j = globalThis.getSelection) == null ? void 0 : j.call(globalThis)) ?? null, ge = !!(J && (ie != null && ie.rangeCount) && !ie.isCollapsed && J.contains(ie.getRangeAt(0).startContainer)) ? ca(ie) : [], le = K != null && K.marking ? "mark" : "pick";
    z.setMarks((te) => {
      var xe, He;
      const de = be(te, Q), Ee = x.current.tools.paint(te, x.current.pane).map((Pe) => Pe.kind === "highlight" && Pe.pointed && !Q(Pe.pointed) ? { ...Pe, pointed: void 0 } : Pe);
      ((xe = K == null ? void 0 : K.live) == null ? void 0 : xe.page) === te && Ee.push({ kind: "stroke", id: `live-${K.live.stroke.points.length}`, ...K.live.stroke });
      const ce = (He = ge.find((Pe) => Pe.page === te)) == null ? void 0 : He.rects;
      if (!Ee.length && !ce && !de.length) return null;
      const we = !!(K != null && K.touch && !K.marking && ge.length === 1), _e = JSON.stringify([
        Ee.map((Pe) => Pe.kind === "highlight" ? [Pe.id, Pe.pointed ?? 0, Pe.rects.length] : [Pe.id, Pe.color, Pe.points.length]),
        (ce == null ? void 0 : ce.map((Pe) => [Pe.x, Pe.y, Pe.w, Pe.h].map((Ye) => +Ye.toFixed(5)))) ?? null,
        le,
        we,
        de
      ]);
      return { paints: Ee, notes: de, selection: ce ? { rects: ce, tone: le, ends: we } : null, key: _e };
    }, (te) => dl(`var(--${te})`, $));
  }, [be, Q]);
  ke.current = re, D(() => {
    const z = F.current;
    if (!z || !n || t < 1) return;
    let $ = null, K = !1;
    he("loading");
    const J = _i(z.clientWidth), ie = new ResizeObserver(() => {
      Object.assign(J, _i(z.clientWidth)), $ == null || $.resize();
    }), ae = vT(M.current.parentElement, z, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: ce, y: we, w: _e, h: xe }) => ({ left: ce - _e / 2, right: ce + _e / 2, top: we - xe / 2, bottom: we + xe / 2 }))
    }), ge = () => $ == null ? void 0 : $.setBackground(getComputedStyle(z).backgroundColor), le = new MutationObserver(ge);
    (async () => {
      const [{ BookStage: ce }, we] = await Promise.all([import("./book-stage-24jNjyiL.js"), YT(n, t)]);
      if (K) return;
      $ = H.current = new ce({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: we,
        room: J,
        onPage: m,
        onZoom: v,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var xe;
          return (xe = M.current) == null ? void 0 : xe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const xe of T.current) xe();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), ae.check();
        },
        page: Z.current,
        onShut: w,
        paper: V.current,
        title: Y.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const _e = I.current = new _T(E.current, x.current.pane, n);
      P.current = new zT($, _e, () => ({
        notes: me(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), re), o.current = {
        goToPage: (xe) => $ == null ? void 0 : $.goToPage(xe),
        turn: (xe) => $ == null ? void 0 : $.turn(xe),
        zoomBy: (xe) => $ == null ? void 0 : $.zoomBy(xe),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (xe) => $ == null ? void 0 : $.desk.setLight(xe),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), re(), ie.observe(z), le.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), he("ready");
    })().catch((ce) => {
      K || (console.warn("[reader] 书本没打开：", ce), he("failed"));
    });
    const j = (ce) => {
      ce.preventDefault();
      const { deltaX: we, deltaY: _e, deltaMode: xe, ctrlKey: He, metaKey: Pe } = ce;
      $ == null || $.wheel({ ...eo(ce, z), deltaX: we, deltaY: _e, deltaMode: xe, ctrlKey: He, metaKey: Pe });
    }, te = (ce) => {
      var _e;
      if (ce.defaultPrevented || ce.metaKey || ce.ctrlKey || ce.altKey || ce.shiftKey || ce.key !== "ArrowLeft" && ce.key !== "ArrowRight") return;
      const we = ce.target;
      (_e = we == null ? void 0 : we.closest) != null && _e.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Mc(we) || (ce.preventDefault(), $ == null || $.turn(ce.key === "ArrowRight" ? 1 : -1));
    }, de = M.current;
    de == null || de.addEventListener("wheel", j, { passive: !1 });
    const Ee = de ? Uc(de, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const ce = $.takeHold();
      return { move: (we, _e) => $ == null ? void 0 : $.carry(ce, we, _e), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", te), () => {
      var ce, we;
      K = !0, ie.disconnect(), le.disconnect(), ae.stop(), de == null || de.removeEventListener("wheel", j), Ee == null || Ee(), window.removeEventListener("keydown", te), o.current = null, w(!1), (ce = P.current) == null || ce.drop(), P.current = null, (we = I.current) == null || we.clear(), I.current = null, H.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, m, w, v, re, me, e.scope]), D(() => {
    var z;
    oe === "ready" && ((z = H.current) == null || z.setPaper(k));
  }, [oe, k]), D(() => {
    var z;
    oe === "ready" && ((z = H.current) == null || z.setTitle(g));
  }, [oe, g]);
  const Me = (U = N.ink) == null ? void 0 : U.setTool;
  D(() => {
    var z, $, K;
    y && ((z = P.current) == null || z.drop(), Me == null || Me(null), c(!1), I.current && ((K = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || K.removeAllRanges()));
  }, [y, Me, c]), D(() => {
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
    const z = M.current;
    if (z)
      return lw(z, {
        flatten: ($, K) => {
          var j, te;
          const J = F.current, ie = J == null ? void 0 : J.getBoundingClientRect(), ae = ie && ((j = H.current) == null ? void 0 : j.spotAt($ - ie.left, K - ie.top)), ge = ae && ((te = I.current) == null ? void 0 : te.slotOf(ae.page));
          if (!ge) return null;
          const le = ge.slot.getBoundingClientRect();
          return { target: ge.slot, clientX: le.left + ae.x * le.width, clientY: le.top + ae.y * le.height };
        },
        project: ($) => {
          var j, te, de;
          const K = [...((j = E.current) == null ? void 0 : j.children) ?? []].find((Ee) => {
            const ce = Ee.getBoundingClientRect();
            return $.left < ce.right && $.right > ce.left;
          }), J = K && un(K), ie = (te = F.current) == null ? void 0 : te.getBoundingClientRect();
          if (!J || !ie) return null;
          const ae = [];
          for (const Ee of [$.left, $.right])
            for (const ce of [$.top, $.bottom]) {
              const we = (de = H.current) == null ? void 0 : de.pointOf(J.page, (Ee - J.left) / J.width, (ce - J.top) / J.height);
              if (!we) return null;
              ae.push(we);
            }
          const ge = ae.map((Ee) => Ee[0] + ie.left), le = ae.map((Ee) => Ee[1] + ie.top);
          return { left: Math.min(...ge), right: Math.max(...ge), top: Math.min(...le), bottom: Math.max(...le) };
        }
      });
  }, []), D(() => {
    const z = F.current, $ = (K) => {
      var J;
      (J = P.current) != null && J.dragged && K.stopPropagation();
    };
    return z == null || z.addEventListener("click", $), () => z == null ? void 0 : z.removeEventListener("click", $);
  }, [n]);
  const pe = (z) => ($) => {
    var de;
    const K = P.current;
    if (!K || $.button > 0) return;
    if (z === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: Ee, clientY: ce } = eo($, $.currentTarget);
      (de = H.current) == null || de.desk.point(z === "up" ? null : [Ee, ce]);
    }
    const { pointerId: J, pointerType: ie, buttons: ae, width: ge, height: le, timeStamp: j, type: te } = $;
    K[z]({ pointerId: J, pointerType: ie, buttons: ae, width: ge, height: le, timeStamp: j, type: te, ...eo($, $.currentTarget) });
  };
  return /* @__PURE__ */ O("div", { ref: M, className: "reader-book", "data-reader-book": oe, onPointerMoveCapture: (z) => {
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
          ($ = P.current) != null && $.dragged && z.preventDefault();
        },
        onPointerMove: pe("move"),
        onPointerUp: pe("up"),
        onPointerCancel: pe("up"),
        onPointerLeave: () => {
          var z;
          return (z = P.current) == null ? void 0 : z.leave();
        }
      },
      cr(n)
    ),
    oe === "ready" ? /* @__PURE__ */ h(ET, { stage: H, bookmarks: S, onFrame: R }, `flags-${cr(n)}`) : null,
    oe === "ready" ? /* @__PURE__ */ h(ST, { stage: H, ink: N.ink, lit: s, lamp: u, onLamp: l, pad: !!N.notes, sheet: i, onSheet: c, onFrame: R }, `desk-${cr(n)}`) : null,
    oe === "ready" ? /* @__PURE__ */ h(TT, { stage: H, onFrame: R }, `edge-${cr(n)}`) : null,
    oe === "ready" && N.notes ? /* @__PURE__ */ h(UT, { stage: H, notes: N.notes, history: a, pages: [b, p], onFrame: R }) : null,
    /* @__PURE__ */ h("div", { ref: E, className: "reader-book-flat" }),
    oe === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: oe === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const to = /* @__PURE__ */ new WeakMap();
let GT = 1;
function cr(e) {
  return e ? (to.has(e) || to.set(e, GT++), to.get(e)) : 0;
}
function ZT(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  D(() => {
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
  return (nc(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function QT(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, a] = _(0), s = L(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = L((m, v, b) => {
    const p = m.current.pop();
    p && (v.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), s());
  }, [s]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const m = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const eE = 350, tE = 300, nE = 1200;
function rE({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = _(() => {
    var $;
    return (($ = We(n)) == null ? void 0 : $.book) === !0;
  });
  D(() => {
    var $;
    return d((($ = We(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, m = ZT(f, e, t), [v, b] = _(() => {
    var $;
    return (($ = We(n)) == null ? void 0 : $.bookPaper) ?? Ya;
  });
  D(() => {
    var $;
    return b((($ = We(n)) == null ? void 0 : $.bookPaper) ?? Ya);
  }, [n]);
  const p = L(($) => {
    Nt(n, { bookPaper: $ }), b($);
  }, [n]), [k, g] = _(i), y = A(k);
  y.current = k;
  const [w, S] = _(i), [M, E] = _(1), [I, P] = _(!1), [N, x] = _(!1), [T, R] = _("desk"), [C, F] = _("day"), [H, Z] = _(!1);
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
    x($.lit), R($.lamp), F($.window);
  }, []), be = QT(f, `${n}:${o}`), me = A({ page: i, goToPage: c, syncedAt: -1 / 0 });
  me.current.page = i, me.current.goToPage = c;
  const re = A(void 0), Me = L(($) => {
    $ ? (g(me.current.page), E(1)) : re.current && (clearTimeout(re.current), re.current = void 0, g((K) => (queueMicrotask(() => me.current.goToPage(K)), K))), Nt(n, { book: $ }), d($);
  }, [n]), pe = L(() => Me(!u), [Me, u]), ne = L(($, K) => {
    g($), S(K);
    const J = wn($, "cover") === wn(y.current, "cover");
    y.current = $, !J && (clearTimeout(re.current), re.current = setTimeout(() => {
      re.current = void 0, wn($, "cover") !== wn(me.current.page, "cover") && (me.current.syncedAt = performance.now(), me.current.goToPage($));
    }, eE));
  }, []);
  D(() => () => clearTimeout(re.current), []), D(() => {
    if (!f) return;
    l.current || g(i);
    const $ = setTimeout(() => {
      var K;
      re.current || performance.now() - me.current.syncedAt < nE || (K = l.current) == null || K.goToPage(i);
    }, tE);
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
    () => ({ on: f, title: m, pane: o, pdf: fe ?? U, page: k, pageTo: Math.max(k, w), zoom: M, desk: I, lit: N, sheet: H, setSheet: Z, shut: V, onShut: Y, toggleShut: oe, scope: n, paper: v, setPaper: p, history: be, handle: l, setOn: Me, toggle: pe, toggleLamp: he, onPage: ne, onZoom: E, onDesk: P, lamp: T, window: C, setLight: Q, onLight: ke }),
    [f, m, o, fe, U, k, w, M, I, N, H, V, oe, n, v, p, be, l, Me, pe, he, ne, T, C, Q, ke]
  );
}
const oE = ["ask"], aE = ["ink"], sE = { crop: "截图：书本里还不能用" };
function iE() {
  const e = im(), { boot: t, panes: n, session: r } = e, o = nT({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = sT(o), i = A(null), c = L((Se, ze, St = "跳转") => {
    var Na;
    a(St), (Na = i.current) == null || Na.goToPage(Se), e.goToPage(Se, ze);
  }, [a, e.goToPage]), l = L((Se, ze, St = "跳转") => {
    a(St), e.jumpToAnchor({ block_id: Se }, ze);
  }, [a, e.jumpToAnchor]), u = L((Se) => c(Se, void 0, "目录"), [c]), d = L((Se) => l(Se, void 0, "目录"), [l]), f = L((Se) => c(Se, void 0, "页码"), [c]), m = zk(e.viewStateKey), v = m.panel, b = m.setPanel, p = v !== null, k = _S(), { reserveRight: g } = k, y = p || g > 0, w = v ? S0(v) : 0, S = p ? w : g, M = YS(e, a), { finder: E, findTerm: I } = M, P = !!E && M.pinned, [N, x] = _(!1), T = N && M.pinned, R = L(() => {
    b(null);
  }, []);
  LS(g, v, R);
  const { liveTranslationVisible: C, setLiveTranslationVisible: F, paneComposition: H, liveToggles: Z, sourceViewOnly: V, visiblePdfMode: Y } = AS(
    e,
    p,
    RS(e.shell.shellWidth, y || P || T)
  );
  uT(e, V);
  const oe = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: he, toggleDocDark: Q } = bS(), { latestLivePage: ke, jumpToLatestLivePage: be, offerCompletion: me, setCompletionDismissedKey: re, sourcePaneAction: Me } = NS(e, {
    liveTranslationVisible: C,
    setLiveTranslationVisible: F,
    liveToggles: Z,
    sourceViewOnly: V,
    visiblePdfMode: Y
  }), pe = L((Se) => {
    const ze = IS(Se, e.liveTranslationAvailable);
    ze !== null && F(ze), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ne = L((Se) => {
    b(Se);
  }, []), [fe] = _(Wk), U = L((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), z = L((Se) => l(Se, void 0, "待改"), [l]), $ = dS(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [K, J] = _(null), ie = l, { bookmarks: ae, onPdfOutline: ge, onPdfDocument: le, zoomItem: j, setZoomItem: te, zoomBlock: de, closeZoom: Ee, zoomDocuments: ce } = fT(e), { blockEdit: we, editBlock: _e, revisedBlocks: xe } = zS(e, Y, fe), [He, Pe] = _(null), Ye = L(() => Pe(null), []), it = rw({ documentId: r.documentId, jobId: r.jobId }), [nt, ht] = _(!1), Be = nt ? null : r.translatedLayout, qe = e.sessionFiles.translatedUrl, Ke = A(null), Je = L(() => {
    var Se;
    if (!qe) return Promise.resolve(null);
    if (((Se = Ke.current) == null ? void 0 : Se.url) !== qe) {
      const ze = tc(qe).catch((St) => (console.warn("[reader] 译文 PDF 没读到：", St), Ke.current = null, null));
      Ke.current = { url: qe, promise: ze };
    }
    return Ke.current.promise;
  }, [qe]), ye = rE({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: Y !== "compare" && e.showHud,
    pane: Y === "translated" ? "translated" : "source",
    documents: ce,
    loadTranslatedPdf: Je,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ut = L(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  hm({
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
    toggleSpread: Ut,
    enabled: e.showHud
  });
  const q = W(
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
    contributionStore: X,
    contributions: ee,
    pageLayers: ue,
    compareVersion: Te,
    textMarks: se,
    menuSections: Re,
    pointerTakenId: Fe
  } = $S(e, k, {
    translationVersions: it,
    bookmarks: ae,
    regionHover: fe,
    assistantPanel: v,
    closeAssistant: R,
    openAssistant: ne,
    visiblePdfMode: Y,
    changeWorkspace: pe,
    jumpToBlockIn: ie,
    zoomDocuments: ce,
    editBlock: we.available && !we.blockedReason ? _e : null,
    translatedPane: q,
    panelHost: K,
    goToPage: c
  }), Aa = !!Fe, [mu, pu] = _([]), gu = W(() => ({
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
    onPdfDocument: le,
    zoomBlock: de,
    textMarks: se,
    pageLayers: ue,
    editBlock: we.available ? _e : void 0,
    blockEdit: we,
    editShowsSource: Y !== "compare",
    findTerm: E === "search" ? I : "",
    compareVersion: Te,
    translatedLayout: Be,
    pointerTaken: Aa,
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
    le,
    de,
    se,
    ue,
    we,
    _e,
    Y,
    E,
    I,
    Te,
    Be,
    Aa,
    e.sourceOnly,
    V,
    e.download,
    f,
    ne,
    R,
    he,
    Q
  ]), yu = W(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), bu = [
    ic,
    `is-workspace-${oe}`,
    p ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    T ? "is-toc-docked" : "",
    H.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(ty, { api: B, store: X, children: /* @__PURE__ */ h(ng, { value: gu, hud: yu, children: /* @__PURE__ */ O(
    "div",
    {
      className: bu,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": oe,
      "data-pointer-taken": Fe || void 0,
      onContextMenu: (Se) => {
        const ze = hS(Se);
        if (!ze) return;
        const St = [
          ...hw(),
          ...vs(ee, { ...ia(Se), page: ze.page })
        ];
        !St.length && !Re.length || (Se.preventDefault(), pu(St), Pe(ze));
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-workspace", children: [
          T ? /* @__PURE__ */ h(vi, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(ES, { state: M, bookmarkScope: e.viewStateKey, issues: $, journal: o, outline: ae }),
          /* @__PURE__ */ O("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              Kg,
              {
                mode: Y,
                documentReady: !!r.jobId,
                sourceViewOnly: V,
                onModeChange: pe,
                compareExtra: /* @__PURE__ */ h(ur, { place: "compare" }),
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
                start: /* @__PURE__ */ h(vm, { onBeforeClose: r.prepareClose })
              }
            ),
            T ? null : /* @__PURE__ */ h(vi, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: N, onPinChange: x }),
            /* @__PURE__ */ h(aS, { active: v }),
            /* @__PURE__ */ h(bw, { menuItemsAt: (Se) => vs(ee, Se) }),
            /* @__PURE__ */ h(
              Og,
              {
                paneComposition: H,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: w,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Me
              }
            ),
            ye.on ? /* @__PURE__ */ h(JT, { book: ye }) : null,
            /* @__PURE__ */ h(fk, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              Bk,
              {
                mode: Y,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Kk, { open: E, onToggle: M.toggleSidebar, issueCount: $.issues.length }),
                leftSlot: /* @__PURE__ */ h(pS, { edit: we }),
                askSlot: /* @__PURE__ */ h(ur, { place: "side", only: oE }),
                toolsSlot: /* @__PURE__ */ h(ur, { place: "bottom", without: ye.on ? aE : void 0, off: ye.on ? sE : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Y !== "compare", onToggle: Ut },
                book: {
                  on: ye.on,
                  available: Y !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  shut: ye.shut,
                  tray: /* @__PURE__ */ h(gT, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, light: { lamp: ye.lamp, window: ye.window }, onLight: ye.setLight, paper: ye.paper, onPaper: ye.setPaper, shut: ye.shut, onShut: ye.toggleShut }),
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
                /* @__PURE__ */ h(E0, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: J })
              ]
            }
          )
        ] }),
        p && !w ? /* @__PURE__ */ h(uk, {}) : null,
        /* @__PURE__ */ h(
          xS,
          {
            session: r,
            zoomDocuments: ce,
            translatedLayout: Be,
            zoomItem: j,
            setZoomItem: te,
            closeZoom: Ee,
            visiblePdfMode: Y
          }
        ),
        /* @__PURE__ */ h(mS, { menu: He, onClose: Ye, actions: mu, sections: Re }),
        /* @__PURE__ */ h(Ay, { extensions: Ar }),
        /* @__PURE__ */ h(jk, {}),
        /* @__PURE__ */ h(iT, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function BE() {
  return /* @__PURE__ */ h(iE, {});
}
export {
  PE as A,
  xE as B,
  et as C,
  Am as D,
  FE as E,
  DE as F,
  je as G,
  ou as H,
  Eo as I,
  Dy as N,
  AE as P,
  BE as R,
  iE as a,
  kl as b,
  $y as c,
  da as d,
  $E as e,
  El as f,
  Ks as g,
  NE as h,
  _E as i,
  LE as j,
  ME as k,
  Eb as l,
  tl as m,
  _c as n,
  ky as o,
  OE as p,
  vy as q,
  hv as r,
  CE as s,
  Pr as t,
  tt as u,
  RE as v,
  IE as w,
  Ba as x,
  Ny as y,
  Ly as z
};
//# sourceMappingURL=ReaderApp-DBj7X9Xt.js.map

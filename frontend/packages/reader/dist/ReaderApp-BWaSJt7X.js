var Df = Object.defineProperty;
var Fa = (e) => {
  throw TypeError(e);
};
var Bf = (e, t, n) => t in e ? Df(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var dt = (e, t, n) => Bf(e, typeof t != "symbol" ? t + "" : t, n), za = (e, t, n) => t.has(e) || Fa("Cannot " + n);
var Sn = (e, t, n) => (za(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ha = (e, t, n) => t.has(e) ? Fa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ua = (e, t, n, r) => (za(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Ie } from "react/jsx-runtime";
import { useMemo as W, useState as N, useEffect as C, useCallback as $, useRef as _, useLayoutEffect as Ae, createContext as Kt, useContext as Mt, memo as mn, Fragment as Vr, forwardRef as Ff, useImperativeHandle as Cs, useSyncExternalStore as Xt, Component as zf, Suspense as or, lazy as pn, useId as hl } from "react";
import { requireAdapter as gn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as Hf, resolveReaderDownloadUrls as Uf, READER_PROGRESS_COPY as vt, trimString as Or, READER_DOWNLOAD_ACTIONS as jf, disabledReason as Wf } from "./runtime/state.js";
import { r as qf, b as Kf } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Wo, isFinishedJobStatus as Kn } from "@retainpdf/domain/job";
import { n as ml, d as Xf, f as mo, k as ja, b as Vf, c as Yf, j as We, p as Qe, g as Os, l as et, i as Yr, e as pl, r as Jf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Gf } from "@retainpdf/api/documents";
import { isReaderTransportError as Zf, createReaderTransportError as Qf, versionBeforeStudy as eh, rememberBeforeStudy as th } from "./contracts.js";
import { toast as qo, Toaster as nh } from "sonner";
import { BackIcon as rh, BAR_ICON as xe, UpIcon as oh, ITEM_ICON as Ce, DownIcon as sh, HistoryIcon as ah, DoneIcon as Ko, LoadingIcon as ih, CloseIcon as Pt, SourceIcon as ch, CompareIcon as lh, TranslatedIcon as uh, StudyIcon as Xo, LiveIcon as dh, ArrowDownIcon as fh, FinishedIcon as hh, MoreIcon as gl, StickyIcon as yl, AskIcon as Ds, ImportantOnIcon as sr, ImportantIcon as Xn, DeleteIcon as Jr, EditIcon as bl, AttachPageIcon as mh, AnnotateIcon as ar, CropIcon as ph, VersionsIcon as gh, HighlightIcon as yh, CopyIcon as wl, HtmlPageIcon as bh, UndoIcon as vl, InkIcon as Wa, MarkdownIcon as wh, QuizIcon as vh, PrevIcon as Bs, NextIcon as kl, ZoomOutIcon as Sl, PlusIcon as Tl, PinnedIcon as Fs, PinIcon as kh, SearchIcon as El, SMALL_ICON as Gr, CaretIcon as Vo, CARET_ICON as Dr, CaretRightIcon as Sh, BoardIcon as Ml, PlayIcon as Th, TraceIcon as Eh, HelpIcon as xl, DownloadIcon as Mh, BookmarkedIcon as xh, BookmarkIcon as Rh, SpreadIcon as Ph, BookIcon as Ih, DocDarkIcon as Nh, StackIcon as Ah, RedoIcon as _h, LampIcon as $h, ClosedBookIcon as Lh } from "@retainpdf/icons";
import { Button as Q, Textarea as Rl, IconButton as Ft, Input as Zr, SegmentedControl as po } from "@retainpdf/ui";
import { NoteEditor as Ch, NoteView as Oh, preloadNoteEditor as Dh } from "@retainpdf/notes";
import { createPortal as yn, flushSync as Bh } from "react-dom";
import { e as Pl, m as Fh, a as Il, c as zh } from "./markdown-math-B8jhIfTG.js";
import { pdfjs as Vn, Page as Hh, Document as Uh } from "react-pdf";
import { recordsOf as jh, buildMaterial as qa, createIndexedDbStore as Wh } from "@retainpdf/quiz";
const qh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Kh = "", Xh = Object.freeze({
  progress: "retainpdf-reader-progress"
}), zs = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, CI = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Nl = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, kt = () => gn("defaultReaderDataPort"), Ka = () => gn("defaultReaderPageConfigPort"), Xa = {
  get apiPrefix() {
    return kt().apiPrefix;
  },
  fetchProtected: (...e) => kt().fetchProtected(...e),
  loadMarkdownPayload: (e) => kt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => kt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => kt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => kt().loadJobPayload(e),
  loadReaderPayload: (e, t) => kt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => kt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return kt().liveTranslation;
  }
}, Al = {
  messageTargetOrigin: () => Ka().messageTargetOrigin(),
  readerJobId: () => Ka().readerJobId()
}, _l = () => {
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
}, tt = () => {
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
}, Vh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Yh = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Jh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Gh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Hf(...e);
}, Zh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Uf(...e);
}, Qh = (...e) => gn("downloadProtectedResource")(...e), em = (...e) => gn("failDownloadToast")(...e), OI = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), Va = "/api/v1";
function tm() {
  const e = () => {
    var r;
    return qf(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return C(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...b) {
          const S = f.apply(this, b);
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
function nm() {
  const e = tm(), t = W(() => Jh(Al), [e]), n = W(() => Yh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function rm(e) {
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
  }), f = c.documentId === t ? c.jobId : "", b = u.documentId === t ? u.jobId : "", S = n || f, [g, m] = N({
    jobId: "",
    documentId: ""
  }), v = g.jobId === S ? g.documentId : "", w = t || v, y = !!t && !S, [p, k] = N(null), E = (p == null ? void 0 : p.sessionIdentity) === r && p.documentId === w ? p : null, x = y || !!E, R = $((P) => {
    const T = `${P.documentId || ""}`.trim();
    if (!T || s.current && s.current !== T) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: T
      });
    else if (!s.current)
      return;
    const M = `${P.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: T,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  C(() => {
    k((P) => P && P.sessionIdentity !== r ? null : P);
  }, [r]);
  const A = $((P) => {
    switch (P.type) {
      case "resolved-document-job":
        l({ documentId: P.documentId, jobId: P.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: P.documentId, jobId: P.jobId });
        break;
      case "resolved-job-document":
        m((T) => T.jobId === P.jobId && T.documentId === P.documentId ? T : { jobId: P.jobId, documentId: P.documentId });
        break;
      case "committed-source":
        k({
          documentId: P.documentId,
          revision: P.revision,
          sessionIdentity: P.sessionIdentity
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
    rejectedDocumentJobId: b,
    sessionJobId: S,
    resolvedJobDocument: g,
    setResolvedJobDocument: m,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: y,
    committedDocumentSource: p,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: x,
    refreshCommittedDocument: R,
    applyIdentityEvent: A
  };
}
function Ya(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function om(e) {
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
function Ja(e, t) {
  return zs(Wo(e, t));
}
function $l(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function sm(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !$l(s, t))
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
        type: Xh.progress,
        stage: n,
        percent: e,
        text: t
      },
      Al.messageTargetOrigin()
    );
  } catch {
  }
}
function Br(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Yo({ percent: t, text: n, stage: r });
}
function am(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [b, S] = N(0), g = d === n ? i : null, m = d === n ? l : null, v = Ya(g), w = Kn(v), y = $(() => {
    S((A) => A + 1);
  }, []), p = $((A) => {
    c(A.jobPayload), u(A.manifestPayload), f(A.sessionIdentity);
  }, []), k = $((A) => {
    c(null), u(null), f(A);
  }, []), E = _(""), x = _(""), R = $(async () => {
    const A = o.current;
    if (!A || E.current === A) return;
    const P = tt().loadJobPayload;
    if (typeof P != "function") return;
    const T = s.current.value;
    E.current = A;
    try {
      const M = await P(A);
      if (a.current || s.current.value !== T || o.current !== A || !M || typeof M != "object")
        return;
      const I = Ya(M);
      c(M), f(r.current), !Kn(I) && x.current === A && (x.current = ""), I === "succeeded" && x.current !== A && (x.current = A, S((O) => O + 1));
    } catch {
    } finally {
      E.current === A && (E.current = "");
    }
  }, []);
  return C(() => {
    x.current = "";
  }, [n]), C(() => {
    if (!t || w || !g) return;
    const A = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(A);
  }, [w, R, g, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: m,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: b,
    refreshJobArtifacts: y,
    refreshJobStatus: R,
    publishPayload: p,
    clearPayload: k
  };
}
function Jo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function im(e, t) {
  e(t), Jo(t);
}
function cm(e) {
  const [t, n] = N(e ? "source" : "compare"), r = $((s) => {
    e && s !== "source" || (n(s), Jo(s));
  }, [e]), o = $((s) => {
    im(n, s);
  }, []);
  return C(() => (e && document.documentElement.classList.add("reader-source-only"), Jo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ga(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function lm(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ga(n.active_job_id),
    activeVersionId: Ga(n.active_version_id)
  };
}
function um(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function dm(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function fm(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const hm = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function mm(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = hm.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
const pm = 48 * 1024 * 1024;
function gm(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const ym = 2, st = /* @__PURE__ */ new Map();
function Go(e, t) {
  st.delete(e), st.set(e, t);
}
function Za(e) {
  if (st.size < ym) return;
  const t = st.keys().next().value;
  t && st.delete(t);
}
async function bm(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Hs(e, t = dn().fetchProtected, n = {}) {
  var u, d, f, b, S, g, m, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (st.has(r)) {
    const y = st.get(r);
    return Go(r, y), y;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (S = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || S.call(b, "abort", s);
  }
  if (!a.ok) {
    const y = new Error(`读取 PDF 失败 (${a.status})`);
    y.status = a.status;
    const p = await bm(a);
    throw p && (y.reason = p), y;
  }
  const i = wm(r, a, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return Za(), st.set(r, y), y;
  }
  (m = (g = n.signal) == null ? void 0 : g.addEventListener) == null || m.call(g, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return st.has(r) ? Go(r, l) : (Za(), st.set(r, l)), l;
}
function wm(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < pm ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const vm = { file: null, loading: !1, error: "" }, km = { file: null, loading: !0, error: "" };
function Sm(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (C(() => {
    if (t || !n) return;
    const a = st.get(n);
    if (a) {
      Go(n, a);
      return;
    }
    const i = new AbortController();
    return Hs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return vm;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = st.get(n);
  return s ? { file: s, loading: !1, error: "" } : km;
}
function Tm(e) {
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
async function Zo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Br(a, r, n, "download");
  const i = await Hs(t, dn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Br(a, o, n, "download"), i);
}
async function Em(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Br(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Zo({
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
    Zo({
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
function Mm(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function xm({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Gf,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(Mm(o.href, t, s)), !0);
}
function Rm(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Us = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function Tn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ll(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Fe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Us(c.fill) }] : [];
  }), o = Qa(t.blocks), s = go(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: go([c.cover])[0] ?? null, rules: go(c.rules), blocks: Qa(c.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function go(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Us(n.fill) }] : [];
  });
}
function Qa(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Us(n.color), lines: o }];
  });
}
function Pm(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Ll(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Im(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Pm(s, o);
}
const Nm = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Am = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function _m(e) {
  const t = `${e || ""}`.trim();
  return Nm.has(t) ? t : "not_kept";
}
const ei = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, $m = (e) => `RPR ${e}`;
async function Qo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = ei(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: _m(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(s.pages) ? s.pages : []) {
    const w = v, y = Math.floor(Fe(w.index));
    y >= 0 && c.set(y + 1, `${w.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: $m(`${w.family}`), weight: Fe(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((v) => `${v}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Fe(v))) : [], b = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, S = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: b,
    loadPage(v) {
      const w = c.get(v);
      if (!w) return Promise.resolve(null);
      let y = S.get(v);
      return y || (y = n(w).then(async (p) => p.ok ? Ll(ei(await p.json())) : null).catch(() => null), S.set(v, y)), y;
    },
    loadMath(v) {
      let w = g.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), g.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Lm(e, t = fetch) {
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
function Cl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ti = /* @__PURE__ */ new Set();
async function Cm(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ti.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ti.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ol(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Cm(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Om() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Dm = 5e3, Bm = 360;
function Dl() {
  try {
    const e = Xa.fetchProtected;
    return {
      apiPrefix: Xa.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? zs(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Fm(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = _(Om()).current, i = _(Dl()).current;
  C(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const S = await Im(a);
        d = S ? Lm(S) : null;
      } else {
        const S = await Qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!S.source) {
          if (u) {
            const g = Am.has(S.reason || "");
            r((m) => m.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: S.reason || "not_kept", generate: S.generate });
          }
          return;
        }
        d = S.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, b = await Ol(f.fonts, (S) => f.loadFont(S));
      if (u) {
        if (!b) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Cl(f.fonts) });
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
      if (u += 1, u > Bm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((b) => b + 1));
      }).catch(() => {
      });
    }, Dm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const zm = 3e3, Hm = ["erase", "tables"];
function Um(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function jm(e) {
  return !!(e && e.fonts.length && Hm.every((t) => e.features.has(t)));
}
async function Wm(e, { signal: t, waitMs: n = zm } = {}) {
  const r = Dl();
  if (!e || !r || Um()) return null;
  const o = (async () => {
    const c = (await Qo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !jm(c) || t != null && t.aborted ? null : await Ol(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Cl(c.fonts) } : null;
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
const ur = {
  regions: null,
  metadata: null
};
function qm(e) {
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
    switchSessionMode: b,
    jobRefreshRevision: S,
    sessionEpochRef: g,
    closingRef: m,
    activeLoadAbortRef: v
  } = e, [w, y] = N(""), [p, k] = N(""), [E, x] = N(null), [R, A] = N(null), [P, T] = N(null), [M, I] = N(!1), [O, D] = N(""), [B, z] = N([]), [H, X] = N(!1), [J, ne] = N(() => ({
    source: null,
    translated: null
  })), [se, ie] = N(
    ur
  ), [ve, ke] = N({
    loading: !0,
    percent: 4,
    text: vt.boot,
    stage: "progress",
    failed: !1
  });
  return C(() => {
    const fe = new AbortController(), Ne = g.current.value, ce = Tm({
      sessionEpochRef: g,
      closingRef: m,
      abort: fe,
      sessionEpoch: Ne
    });
    v.current = fe;
    const le = tt();
    if (m.current)
      return fe.abort(), () => {
        v.current === fe && (v.current = null);
      };
    let Ee = !1;
    function K(te, q) {
      ce.markFailed(), X(!0), ke({
        loading: !1,
        percent: 100,
        text: te,
        stage: "failed",
        failed: !0
      }), Yo({ percent: 100, text: q, stage: "failed" });
    }
    function ae() {
      I(!0), Ee || X(!0), ke({
        loading: !1,
        percent: 100,
        text: vt.ready,
        stage: "ready",
        failed: !1
      }), Yo({ percent: 100, text: vt.ready, stage: "ready" });
    }
    function re() {
      return l != null && l.documentId ? Ja(
        l.documentId,
        l.revision
      ) : qh() ? Kh : le.resolveResourceUrl(Wo(r));
    }
    async function be() {
      var de;
      let te = { activeJobId: "", activeVersionId: "" };
      try {
        const ge = await ((de = le.fetchDocument) == null ? void 0 : de.call(le, r));
        ge && (te = lm(ge));
      } catch {
      }
      const q = um({
        link: te,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (q.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: q.jobId
        }), q.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: q.activeVersionId,
          sessionIdentity: c
        }), b("source")) : b("compare");
        return;
      }
      if (q.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: q.revision,
          sessionIdentity: c
        }), b("source");
        return;
      }
      const U = re();
      if (ce.isInactive()) return;
      y(U), k(""), D(""), f(c);
      const ee = await Zo({
        url: U,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: ke
      });
      if (!ce.isInactive()) {
        if (!ee) {
          K("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        x(ee), ae();
      }
    }
    async function Y() {
      var bt;
      const te = !l, q = !!(te && le.loadSessionSnapshot && le.loadReaderOptionalArtifacts), U = q ? le.loadReaderOptionalArtifacts(t) : null, ee = await ((bt = le.loadSessionSnapshot) == null ? void 0 : bt.call(le, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: te && !q
      })), de = ee ? {
        jobPayload: ee.sourcePayload,
        manifestPayload: ee.manifestPayload,
        readerMetadata: ee.readerMetadata,
        regionsPayload: ee.regions,
        readerErrors: ee.readerErrors
      } : await le.loadReaderPayload(t, {
        includeOptionalArtifacts: te
      });
      if (ce.isInactive()) return;
      let ge = null;
      if (n && !r)
        if (ee && ee.linkedDocument !== void 0)
          ge = ee.linkedDocument;
        else {
          try {
            ge = await le.fetchDocumentByJobId(Va, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const $e = om(de.jobPayload) || `${(ge == null ? void 0 : ge.document_id) || ""}`.trim();
      $e && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: $e
      });
      const me = dm({
        payloadDocumentId: $e,
        linkedActiveJobId: `${(ge == null ? void 0 : ge.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ge == null ? void 0 : ge.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (me.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: me.documentId,
          revision: me.revision,
          sessionIdentity: c
        }), b("source");
        return;
      }
      const Se = le.resolveReaderSourcePdf(de.manifestPayload), we = le.resolveReaderTranslatedPdfUrl(de.jobPayload, de.manifestPayload), pe = typeof Se == "string" ? Se : le.resolveReaderArtifactUrl(Se), Z = r || $e, ye = l != null && l.documentId ? Ja(
        l.documentId,
        l.revision
      ) : pe || (Z ? le.resolveResourceUrl(Wo(Z)) : ""), ue = l ? "" : we || "";
      y(ye || ""), k(ue), D(sm(de.jobPayload, t)), d({
        jobPayload: de.jobPayload || null,
        manifestPayload: de.manifestPayload || null,
        sessionIdentity: c
      });
      let _e = null;
      const Re = () => (_e = ue ? Wm(t, { signal: ce.signal }) : Promise.resolve(null), Em({
        sourceFinal: ye || "",
        translatedFinal: _e.then((nt) => nt ? "" : ue),
        fence: ce,
        setBoot: ke
      })), He = !!(ye || ue), Ue = U && He ? Re() : null;
      Ue == null || Ue.catch(() => {
      });
      const qe = (nt) => {
        ce.isInactive() || (z(l ? [] : ml(nt.regionsPayload)), ne(l ? { source: null, translated: null } : Xf(nt.readerMetadata)), ie(l ? ur : nt.readerErrors ?? ur), X(!0));
      };
      if (U ? (Ee = !0, U.then(qe)) : qe(de), !He) {
        K(vt.failed, vt.failed);
        return;
      }
      const Ke = await (Ue ?? Re());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          K("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        x(Ke.sourceBytes), A(Ke.translatedBytes), T(await _e ?? null), ae();
      }
    }
    async function F() {
      I(!1), x(null), A(null), T(null), z([]), X(!1), ne({ source: null, translated: null }), ie(ur), Br(ke, 8, vt.metadata, "metadata");
      try {
        if (a) {
          await be();
          return;
        }
        if (!t) {
          K(vt.failed, vt.failed);
          return;
        }
        await Y();
      } catch (te) {
        if (ce.isClosedOrStale() || (te == null ? void 0 : te.name) === "AbortError") return;
        ce.markFailed();
        const q = Number(te == null ? void 0 : te.status), U = `${(te == null ? void 0 : te.reason) || ""}`, ee = mm({ status: q, reason: U, sessionJobId: t });
        if (ee && (await xm({
          apiPrefix: Va,
          documentId: ee,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (fm({
          status: q,
          reason: U,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), b("source");
          return;
        }
        const de = te instanceof Error ? te.message : vt.failed;
        K(de, de);
      }
    }
    return F(), () => {
      fe.abort(), v.current === fe && (v.current = null);
    };
  }, [t, r, o, s, a, i, l, S, n, c, u, d, f, b]), {
    sourceUrl: w,
    translatedUrl: p,
    sourceFile: E,
    translatedFile: R,
    translatedLayout: P,
    assetsReady: M,
    title: O,
    regions: B,
    regionsSettled: H,
    readerMetadata: J,
    readerErrors: se,
    boot: ve
  };
}
function Km() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = nm(), a = _({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = _(s), c = _(""), l = _(""), u = _(() => {
  }), d = $(() => u.current(), []), f = rm({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: b,
    documentId: S,
    sourceOnly: g,
    sourceViewOnly: m
  } = f, { mode: v, setMode: w, switchSessionMode: y } = cm(m);
  u.current = () => {
    y("source");
  }, i.current = s, c.current = S, l.current = b;
  const p = am({
    sessionJobId: b,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: E,
    jobStatus: x,
    jobTerminal: R,
    jobRefreshRevision: A,
    refreshJobArtifacts: P,
    refreshJobStatus: T
  } = p, M = qm({
    sessionJobId: b,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: p.publishPayload,
    clearPayload: p.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: A,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = $(() => {
    var D;
    e.current = !0, (D = t.current) == null || D.abort();
  }, []), O = W(
    () => ({
      fetchProtected: tt().fetchProtected,
      jobId: b,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: m
    }),
    [b, k, E, M.sourceUrl, M.translatedUrl, m]
  );
  return {
    jobId: b,
    jobStatus: x,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: S,
    sessionIdentity: s,
    sourceOnly: g,
    mode: v,
    setMode: w,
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
    download: O,
    refreshJobArtifacts: P,
    refreshJobStatus: T,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: I
  };
}
const Fr = 300, Bl = 282, Xm = 560, Vm = 248, Ym = 16, Fl = (e) => e - Fr >= Xm;
function Jm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + Ym) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const Gm = 160, Zm = 8, Qm = 0;
function ep(e = !1) {
  const t = _(null), [n, r] = N(null), [o, s] = N(Qm), a = $((l) => {
    t.current = l, r(l);
  }, []);
  C(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < Gm || s((b) => Math.abs(b - f) < Zm ? b : f);
    }, d = new ResizeObserver((f) => {
      var b, S;
      u(((S = (b = f[0]) == null ? void 0 : b.contentRect) == null ? void 0 : S.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = Fl(o), c = e && i ? Fr : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function tp(e) {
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
function np(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = _(l);
  u.current = l;
  const [d, f] = N(() => ({
    identity: l,
    pages: yo
  })), [b, S] = N(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : yo, m = b.identity === l ? b.tick : 0, v = tp({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = v, y = $((T, M) => {
    u.current === l && f((I) => {
      const O = I.identity === l ? I.pages : yo;
      return O[M] === T && I.identity === l ? I : {
        identity: l,
        pages: { ...O, [M]: T }
      };
    });
  }, [l]), p = _(null), k = $(() => {
    p.current && clearTimeout(p.current);
    const T = l;
    p.current = setTimeout(() => {
      p.current = null, u.current === T && S((M) => ({
        identity: T,
        tick: M.identity === T ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  C(() => (p.current && (clearTimeout(p.current), p.current = null), f((T) => T.identity === l && T.pages.source === 0 && T.pages.translated === 0 ? T : { identity: l, pages: { source: 0, translated: 0 } }), S((T) => T.identity === l && T.tick === 0 ? T : { identity: l, tick: 0 }), () => {
    p.current && (clearTimeout(p.current), p.current = null);
  }), [l]);
  const E = W(
    () => Math.max(g.source, g.translated),
    [g]
  ), x = w === "translated" ? g.translated : g.source || g.translated, R = t == null ? void 0 : t.userZoom, A = t == null ? void 0 : t.shellWidth, P = `${l}-${m}-${R}-${n}-${g.source}-${g.translated}-${A}`;
  return {
    ...v,
    numPagesByPane: g,
    hudNumPages: E,
    primaryNumPages: x,
    metricsTick: m,
    onNumPages: y,
    onMetrics: k,
    rowSyncRevision: P
  };
}
const Oe = "data-reader-page", De = "data-reader-pane", Qr = "data-natural-height", zl = "reader-react-root", js = "reader-react-grid", Ws = "reader-react-scroll-shell", lt = "reader-react-pdf-pane", Hl = "reader-react-pdf-page", zr = "reader-react-pdf-page-placeholder", qs = "reader-react-pdf-page-slot";
function xt(e, t) {
  const n = e != null ? `[${Oe}="${e}"]` : `[${Oe}]`;
  return t ? `${n}[${De}="${t}"]` : n;
}
function ir() {
  return `.${qs}[${Oe}]`;
}
function eo(e) {
  return Number(e.getAttribute(Oe));
}
const Ul = 0.25, to = 1, rp = 0.05, Dt = 0.5, op = 16, sp = 8, Ks = op + sp, ap = 720;
function Xs() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Vs(e) {
  return Number.isFinite(e) && e < ap;
}
const ip = 964, cp = 857, lp = 306;
function jl({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return Dt;
  const r = Math.max(cp, Math.min(ip, t - lp)), o = Math.min(Math.max(r + Ks, e * Dt), n);
  return pt(o / e);
}
function up(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? Dt : Vs(t) ? to : jl({ basis: t, stage: t });
}
function pt(e) {
  return Number.isFinite(e) ? Math.min(to, Math.max(Ul, e)) : Dt;
}
function Hr(e, t) {
  const n = pt(Number(e) + t * rp);
  return Math.round(n * 100) / 100;
}
function dp(e) {
  return Math.round(pt(e) * 100);
}
function Wl(e) {
  const n = (Number(e) || 0) - Ks;
  return Math.max(160, Math.floor(n));
}
function ql(e, t = Dt) {
  const n = pt(t);
  return Wl((Number(e) || 0) * n);
}
function fp(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${De}]`)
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
const hp = 8;
function mp(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < hp ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ys = 200, Js = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ni = "wove";
function pp(e) {
  var t;
  return (t = Js.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const gp = 960;
function yp(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function bp(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < gp ? "off" : e;
}
function Kl(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function wp(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ri(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = wp(Kl(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const vp = [
  "markdown",
  "annotations",
  "whiteboard"
], kp = vp;
function Xl(e) {
  return kp.includes(e);
}
const Sp = "retainpdf:reader:view:v1:", oi = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Tp = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Vl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function es(e) {
  return `${e || ""}`.trim();
}
function Ep({
  documentId: e,
  jobId: t
}) {
  const n = es(e);
  if (n) return `document:${n}`;
  const r = es(t);
  return r ? `job:${r}` : "";
}
function Yl(e) {
  const t = es(e);
  return t ? `${Sp}${t}` : "";
}
function Mp(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function xp(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!oi.has(t) || !oi.has(n) || t === n))
    return { left: t, right: n };
}
function Rp(e) {
  return e === null ? null : Xl(e) ? e : void 0;
}
function Pp(e) {
  return Tp.has(e) ? e : void 0;
}
const ts = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function si(e) {
  const t = ts(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function Jl(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Mp(t.anchor), r = ts(t.pageZoom) ?? si(t), o = ts(t.pairZoom) ?? si(t), s = Pp(t.mode), a = yp(t.spread), i = pp(t.bookPaper), c = Number(t.bookZoom), l = xp(t.splitLayout), u = Rp(t.assistantPanel);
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
function Ge(e, t = Vl()) {
  const n = Yl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Jl(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = Vl()) {
  const r = Yl(e);
  if (!r || !n) return null;
  const o = Ge(e, n), s = Jl({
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
function ai(e) {
  const t = Ge(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function Ip(e, t, n = "") {
  const [r, o] = N(() => ai(n)), [s, a] = N(() => ({
    paired: e === "compare",
    zoom: up(e, Xs())
  })), i = s.paired ? r.pair : r.page, c = i ?? s.zoom, l = _({ zoom: c, frame: s, scope: n });
  l.current.zoom = c, l.current.frame = s;
  const u = _(1);
  C(() => {
    l.current.scope !== n && (l.current.scope = n, u.current = 1, o(ai(n)));
  }, [n]);
  const d = $((g) => {
    a((m) => m.paired === g.paired && Math.abs(m.zoom - g.zoom) < 5e-4 ? m : g);
  }, []), f = $((g, m) => {
    const { zoom: v, frame: { paired: w, zoom: y }, scope: p } = l.current, k = g ?? y;
    g !== null && Math.abs(k - v) < 5e-4 || (u.current = m ? k / (v || 1) : 1, l.current.zoom = k, _t(p, w ? { pairZoom: g ?? void 0 } : { pageZoom: g ?? void 0 }), o((E) => w ? { ...E, pair: g } : { ...E, page: g }));
  }, []), b = $((g, m) => f(pt(g), (m == null ? void 0 : m.keepScroll) !== !1), [f]), S = $(() => f(null, !0), [f]);
  return Ae(() => {
    const g = u.current;
    Math.abs(g - 1) < 1e-3 || (u.current = 1, fp(t == null ? void 0 : t.current, g));
  }, [c, t]), { userZoom: c, autoZoom: i === null ? s.zoom : null, onZoomChange: b, resetZoom: S, setZoomFrame: d };
}
function Np(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = Ge(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = _(n === "off" ? "cover" : n), s = _(e), a = _(n);
  a.current = n;
  const i = _(t);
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
const Ap = 160, _p = 3e-3, ii = 50, $p = 16, Lp = 800;
function Cp(e, t = 0) {
  const n = t === 1 ? $p : t === 2 ? Lp : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-ii, Math.min(ii, r));
  return Math.exp(-o * _p);
}
function Op(e, t, n = 0) {
  return pt(e * Cp(t, n));
}
function Dp(e) {
  return Math.round(pt(e) * 100) / 100;
}
function Bp(e, t, n) {
  const r = pt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return pt(t) / r;
  const s = (o + Ks) / r;
  return Wl(s * pt(t)) / o;
}
function Fp(e) {
  return Array.from(e.querySelectorAll(ir()));
}
function zp(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Hp(e, t, n) {
  let r = null;
  for (const a of Fp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = zp(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Oe) || "",
    pane: o.getAttribute(De) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Up(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Gl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${ir()}[${Oe}="${t.page}"][${De}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Up(n, e).scrollLeft += s);
}
function jp(e, t, n, r) {
  const o = e.querySelector(`.${js}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function En(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Wp = 600, qp = 1e3;
function Kp(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Gl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), qp);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Xp(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const s = _(null), a = _(null), i = _(null);
  C(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = Dp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        En(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, En(f.grid));
      }, Wp), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var b, S;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (b = i.current) == null || b.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, En(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Hp(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Op(d.target, u.deltaY, u.deltaMode);
      const f = Bp(d.start, d.target, ((S = d.anchor) == null ? void 0 : S.pageWidth) ?? 0);
      d.grid = jp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Ap);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), En((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ae(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), En(c.grid), !(!e || !c.anchor) && (Gl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Kp(e, c.anchor)));
  }, [t, e]);
}
function Vp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), s = _(n), a = _(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: $((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Gs = 56;
function Zl(e, t = Gs) {
  return e.getBoundingClientRect().top + t;
}
function Ql(e, t) {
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
  const o = eo(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Dn(e, t, n = Gs) {
  if (!e)
    return null;
  const r = xt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Zl(e, n), i = Ql(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function fn(e, t, n = "auto", r, o = Gs) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(xt(s, r))), i || (i = e.querySelector(xt(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Yp(e, t, n = "smooth", r) {
  return fn(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function ns(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    fn(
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
function Jp(e, t, n) {
  return ns(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function eu(e, t) {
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
function Gp(e, t, n = !0, r = "", o) {
  const [s, a] = N(1);
  return C(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = xt(void 0, o), f = () => {
      if (c) return;
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const m = Zl(i), v = Ql(g, m);
      v && a(v.page);
    }, b = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, S = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(S, 120);
        return;
      }
      f(), i.addEventListener("scroll", b, { passive: !0 });
    };
    return S(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", b);
    };
  }, [e, t, n, r, o]), s;
}
const Zp = `canvas, .react-pdf__Page, .${Hl}, .${zr}`, ci = /* @__PURE__ */ new WeakMap();
function Qp(e) {
  const t = Number(e.getAttribute(Qr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = ci.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Zp), ci.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function eg(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function tg(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(ir()).forEach((r) => {
    const o = eo(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Qp(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function ng(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = _(o), i = _(r);
  return i.current = r, Ae(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const y = e.current;
      if (!y) return;
      const p = tg(y);
      eg(a.current, p) || (a.current = p, s(p)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, b = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    b();
    const S = window.setTimeout(b, 100), g = window.setTimeout(() => {
      u = !0, b();
    }, 300), m = window.setTimeout(b, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => b()), w.observe(v)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(S), window.clearTimeout(g), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const rg = [0, 48, 140, 320, 560], og = 700, sg = [80, 200, 400], ag = 500, ig = 50, cg = /* @__PURE__ */ new Set([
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
]), lg = 180, li = [0, 48, 140, 320, 700, 1200];
function ug(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = _(
    ((M = Ge(s)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = _(null), l = _(!1), u = _(r), d = _(null), f = _(null), b = _(null), S = _(null), g = _(s), m = _(""), v = _(n);
  v.current = n;
  const w = $(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = $(() => {
    !l.current && c.current == null || (w(), b.current != null && (clearTimeout(b.current), b.current = null), c.current = null, l.current = !1);
  }, [w]), p = $((I = !1) => {
    S.current != null && (clearTimeout(S.current), S.current = null);
    const O = () => {
      S.current = null, _t(g.current, {
        anchor: it(i.current)
      });
    };
    I ? O() : S.current = setTimeout(O, lg);
  }, []), k = $((I) => {
    i.current = it(I), c.current = null, b.current != null && clearTimeout(b.current), b.current = setTimeout(() => {
      b.current = null, l.current = !1;
    }, ig);
  }, []);
  C(() => {
    if (!o)
      return;
    let I = !1, O = null, D = null, B = null;
    const z = () => {
      if (I) return;
      const H = e.current;
      if (!H) {
        B = setTimeout(z, 50);
        return;
      }
      O = H, D = () => {
        if (l.current)
          return;
        const X = Dn(O, v.current);
        X && (i.current = X, p());
      }, O.addEventListener("scroll", D, { passive: !0 }), l.current || D();
    };
    return z(), () => {
      I = !0, B != null && clearTimeout(B), O && D && O.removeEventListener("scroll", D);
    };
  }, [o, r, n, e, p]), C(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const O = (D) => {
      D.metaKey || D.ctrlKey || D.altKey || cg.has(D.key) && y();
    };
    return I.addEventListener("wheel", y, { passive: !0 }), I.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", O), () => {
      I.removeEventListener("wheel", y), I.removeEventListener("touchmove", y), window.removeEventListener("keydown", O);
    };
  }, [o, e, y]), Ae(() => {
    var O;
    if (g.current === s) return;
    p(!0), w(), b.current != null && (clearTimeout(b.current), b.current = null), g.current = s, m.current = "";
    const I = (O = Ge(s)) == null ? void 0 : O.anchor;
    i.current = I ? it(I) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, p, w]), C(() => {
    var O;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const I = it(
      ((O = Ge(s)) == null ? void 0 : O.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, c.current = I, l.current = !0, w(), d.current = ns(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: li,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, Math.max(...li) + 160), () => w();
  }, [o, a, s, e, k, w]), C(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const I = c.current ? it(c.current) : it(i.current);
    return l.current = !0, c.current = I, i.current = I, w(), d.current = ns(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: rg,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, og), () => {
      w();
    };
  }, [r, o, n, e, k, w]), C(() => () => {
    w(), b.current != null && (clearTimeout(b.current), b.current = null), p(!0);
  }, [w, p]);
  const E = $(() => {
    const I = Dn(
      e.current,
      v.current
    );
    return it(I || i.current);
  }, [e]), x = $(() => {
    l.current = !0;
    const I = Dn(
      e.current,
      v.current
    ), O = it(I ?? i.current);
    return i.current = O, c.current = O, p(), O;
  }, [e, p]), R = $((I, O, D) => {
    const B = D || v.current, z = eu(I, O || 1), H = { page: z, fraction: 0 };
    i.current = H, l.current = !0, c.current = H, p(), w(), Yp(e.current, z, "smooth", B), d.current = Jp(
      () => e.current,
      z,
      {
        behavior: "auto",
        pane: B,
        delaysMs: sg,
        onDone: () => k(H)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(H);
    }, ag);
  }, [e, k, w, p]), A = $(() => it(i.current), []), P = $(() => l.current, []), T = $(() => {
    if (!l.current || !c.current)
      return;
    const I = it(c.current);
    fn(
      e.current,
      I,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: x,
    goToPage: R,
    getAnchor: A,
    isRestoring: P,
    repinIfRestoring: T
  };
}
function dg(e, t) {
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
function tu(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const fg = [0, 80, 200, 400, 800], hg = 120, mg = 400;
function pg(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = _(s);
  d.current = s;
  const f = _(a);
  f.current = a;
  const b = _(i);
  b.current = i;
  const S = _(n);
  S.current = n, C(() => {
    var p, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = Vh(), m = dg(g, f.current);
    if (m == null && (g != null && g.blockId) && !u) return;
    const v = tu(g, m, { jobId: c, documentId: l });
    if (t.current === v)
      return;
    if (m == null) {
      t.current = v, (p = S.current) == null || p.call(S);
      return;
    }
    t.current = v, g && ((k = b.current) == null || k.call(b, g, m));
    const w = [];
    let y = 0;
    for (const E of fg)
      y = Math.max(y, E), w.push(
        setTimeout(() => {
          d.current(m);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = S.current) == null || E.call(S);
      }, y + hg)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function gg(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function yg(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = mg,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = _(s);
  u.current = s;
  const d = _(l);
  d.current = l;
  const f = _(0);
  C(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const b = setTimeout(() => {
      var v;
      const S = ((v = globalThis.location) == null ? void 0 : v.search) || "", g = Kf(S, o, u.current);
      if (f.current = o, g === null) return;
      const m = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = tu(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || gg)(g);
    }, a);
    return () => clearTimeout(b);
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
function bg(e) {
  const t = _(""), [n, r] = N(!1), o = $(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  pg(s, t, o), yg(e, t, n);
}
const Mn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function wg(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ui(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function nu(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ui(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ui(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function vg(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = nu(r, t, n);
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
function kg(e) {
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
function Sg(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Tg(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Eg(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Mg(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const di = [250, 500, 1e3, 2e3, 4e3], bo = [80, 160, 320, 640, 1e3, 1500], fi = [250, 500, 1e3, 2e3, 4e3, 5e3];
function rs(e, t) {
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
function Zs(e) {
  return Zf(e) ? `${e.code || ""}`.trim() : "";
}
function dr(e, t) {
  const n = Zs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function xg(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (nu(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Qf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Zs(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = bo[Math.min(a, bo.length - 1)];
    if (await rs(i, r), a >= bo.length + 2) throw s;
  }
}
function Rg({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(Mn), a = _(o), i = _("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Kn(l) ? l : "";
  return C(() => {
    if (!n || !c) {
      i.current = "", a.current = Mn, s(Mn);
      return;
    }
    const d = r === void 0 ? _l() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? a.current : Mn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = y, s(y);
      return;
    }
    const b = new AbortController();
    let S = !1;
    const g = {
      ...f ? a.current : Mn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = g, s(g);
    const m = (y) => {
      b.signal.aborted || s((p) => {
        const k = y(p);
        return a.current = k, k;
      });
    }, v = async () => {
      let y = 0;
      for (; !b.signal.aborted; )
        try {
          const p = await d.fetchLayout(c, { signal: b.signal });
          S = !0, m((k) => ({
            ...k,
            layoutByPage: wg(p),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (p) {
          if ((p == null ? void 0 : p.name) === "AbortError") return;
          const k = Zs(p);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            m((x) => ({
              ...x,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: dr(p, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((x) => ({
              ...x,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          m((x) => ({
            ...x,
            connection: "connecting",
            jobStatus: l,
            error: dr(p, "正在等待 OCR 版面数据")
          })), await rs(di[Math.min(y, di.length - 1)], b.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await v(), !S || b.signal.aborted) return;
      let y = 0;
      for (; !b.signal.aborted; ) {
        u || m((p) => ({
          ...p,
          connection: p.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: p.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: a.current.lastSeq,
            signal: b.signal,
            onEvent: async (p) => {
              if (p.seq <= a.current.lastSeq) return;
              let k;
              try {
                k = await xg(
                  c,
                  p,
                  a.current,
                  b.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || b.signal.aborted) throw E;
                m((x) => ({
                  ...x,
                  lastSeq: Math.max(x.lastSeq, p.seq),
                  error: dr(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((E) => {
                const x = vg(E, p, k);
                return u ? {
                  ...x,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...x,
                  jobStatus: l
                };
              }), y = 0;
            }
          });
        } catch (p) {
          if ((p == null ? void 0 : p.name) === "AbortError" || b.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: dr(p, "实时译文连接已中断，正在重连")
          }));
        }
        if (b.signal.aborted) return;
        if (u) {
          m((p) => ({
            ...p,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await rs(fi[Math.min(y, fi.length - 1)], b.signal).catch(() => {
        }), y += 1;
      }
    })(), () => b.abort();
  }, [n, r, c, u]), o;
}
function Pg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Ig(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return C(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = tt().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Pg(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Ng = 4500;
function Ag(e) {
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
const _g = /* @__PURE__ */ new Set(["book", "translate"]);
function ru(e) {
  return !!(e.jobId && e.sourceUrl && _g.has(e.workflow));
}
function $g(e) {
  return !!(ru(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Lg(e = !1) {
  const t = Km(), n = ru({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = $g({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = _({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Kn(s) && (o.current.running = !0);
  const a = Rg({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = ep(e), b = Ig(t.jobId, !t.sourceOnly), S = Ep({
    documentId: t.documentId,
    jobId: t.jobId
  }), g = `${S}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: v, onZoomChange: w, resetZoom: y, setZoomFrame: p } = Ip(t.mode, i, S);
  Xp(c, m, w);
  const k = np(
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
    { userZoom: m, shellWidth: l, identityKey: g }
  ), E = _(null), { spread: x, toggleSpread: R } = Np(S, () => {
    var ce;
    return (ce = E.current) == null ? void 0 : ce.call(E);
  }), A = bp(x, k.compareMode, l), P = A === "off" ? t.mode : `${t.mode}:${A}`, {
    beginModeSwitch: T,
    goToPage: M,
    repinIfRestoring: I
  } = ug(i, {
    primaryPane: k.primaryPane,
    mode: P,
    enabled: !t.boot.loading,
    persistenceKey: S,
    restoreReady: k.primaryNumPages > 0
  });
  E.current = T, C(() => {
    I();
  }, [l, I]);
  const O = ng(
    i,
    k.compareMode,
    k.rowSyncRevision,
    I
  ), D = Gp(
    i,
    k.primaryNumPages,
    !t.boot.loading,
    `${P}-${m}-${k.metricsTick}`,
    k.primaryPane
  ), B = $((ce, le) => {
    var K, ae;
    const Ee = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((K = k.numPagesByPane) == null ? void 0 : K.source) || 0,
      Number((ae = k.numPagesByPane) == null ? void 0 : ae.translated) || 0
    );
    M(ce, Ee, le);
  }, [M, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [z, H] = N(null), X = _(null), J = $((ce) => {
    X.current && clearTimeout(X.current), H(ce), ce && (X.current = setTimeout(() => H(null), Ng));
  }, []);
  C(() => () => {
    X.current && clearTimeout(X.current);
  }, []);
  const ne = $((ce) => {
    const le = mo(t.regions, ce);
    return le ? ja(le, k.primaryPane).page : null;
  }, [t.regions, k.primaryPane]), se = $((ce, le) => {
    const Ee = le || k.primaryPane, K = typeof ce == "object" && ce ? `${ce.block_id || ""}`.trim() : "", ae = typeof ce == "object" && ce ? `${ce.image_url || ""}`.trim() : "", re = typeof ce == "object" && ce ? ce.page_idx != null ? Number(ce.page_idx) + 1 : ce.page != null ? Number(ce.page) : null : typeof ce == "number" ? ce + 1 : null, be = Vf(t.regions, ae, re) || mo(t.regions, K) || (typeof ce == "object" ? Yf(t.regions, ce) : null);
    let Y = be ? ja(be, Ee).page : null;
    Y == null && (Y = Ag(ce)), !(Y == null || Y < 1) && (J(be), B(Y, Ee));
  }, [J, B, k.primaryPane, t.regions]);
  bg({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: D,
    goToPage: B,
    resolveBlockPage: ne,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (ce) => {
      J(mo(t.regions, ce.blockId));
    }
  });
  const { setModeKeepingPage: ie } = Vp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: T
  });
  C(() => {
    J(null);
  }, [g, J]);
  const ve = !t.boot.loading && !t.boot.failed, ke = W(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), fe = W(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), Ne = W(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: m,
    autoZoom: v,
    resetZoom: y,
    setZoomFrame: p,
    onZoomChange: w,
    spread: x,
    layoutSpread: A,
    toggleSpread: R,
    shell: ke,
    panes: k,
    sessionFiles: fe,
    rowHeights: O,
    goToPage: B,
    activeRegion: z,
    jumpToAnchor: se,
    setModeKeepingPage: ie,
    download: t.download,
    showHud: ve,
    viewStateKey: S,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: b
  }), [t, ke, k, fe, O, B, z, se, ie, ve, m, v, w, y, p, x, A, R, S, a, r, b]);
  return W(() => ({
    ...Ne,
    currentPage: D
  }), [Ne, D]);
}
const Cg = [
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
], Og = [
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
function Dg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Cg)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Bg(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Fg = ".reader-notes-panel";
function Yn(e) {
  return e instanceof Element ? !!e.closest(Fg) : !1;
}
function zg(e) {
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
    zoomBook: b,
    enabled: S = !0
  } = e;
  C(() => {
    if (!S)
      return;
    const g = (m) => {
      var y, p;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || Bg(m.target) || Yn(m.target))
        return;
      const v = m.key, w = Dg(v);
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
          if (m.preventDefault(), b && w.action.startsWith("zoom-")) {
            w.action === "zoom-reset" ? (y = b.current) == null || y.zoomReset() : (p = b.current) == null || p.zoomBy(w.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (w.action) {
            case "zoom-in":
              s(Hr(o, 1));
              return;
            case "zoom-out":
              s(Hr(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              l(ri(i, 1, d, c));
              return;
            case "prev-page":
              l(ri(i, -1, d, c));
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
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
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
    b
  ]);
}
const Hg = "retainpdf:soft-reader-close";
function Ug() {
  return new URL("./index.html", window.location.href).href;
}
function jg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Hg },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Wg(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function qg() {
  if (!(typeof window > "u") && !jg()) {
    if (Wg(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Ug());
  }
}
function Kg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Xg({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Kg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), qg();
  }, children: [
    /* @__PURE__ */ h(rh, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Vg = 3e3, Yg = 8;
async function Jg(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Gg(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Zg(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Vg;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Gg(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const b = c ? `${c}.${u}` : `${u}`, S = { id: b, title: f, page: null, level: i, children: [] };
      r.push({ node: S, dest: d.dest }), l.push(S), i < Yg && Array.isArray(d.items) && d.items.length && (S.children = o(d.items, i + 1, b));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Jg(e, i);
  })), s;
}
function Qs(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Qg(e, t) {
  let n = null;
  for (const r of Qs(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
let hi = !1;
function ou() {
  if (hi)
    return;
  const e = dn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Vn.GlobalWorkerOptions.workerSrc = e, hi = !0);
}
function ey(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = eo(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const Et = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), ty = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, ny = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, ry = {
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
}, mi = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function pi(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => mi(o ?? s ?? "", ty)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => mi(o ?? s ?? "", ny)).replace(/\\([a-zA-Z]+)/gu, (r, o) => ry[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function oy(e) {
  return Et(e.translatedBlockText) || Et(e.translated.text) || Et(e.source.text);
}
const sy = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function ay(e) {
  const t = [];
  for (const n of e) {
    if (!sy(n)) continue;
    const r = pi(oy(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = pi(Et(n.source.text));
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
const iy = 24, cy = 60;
function gi(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - iy), o = Math.min(e.length, n + t.length + cy), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function ly(e, t, n = 200) {
  const r = Et(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Et(s.translatedBlockText) || Et(s.translated.text), c = i ? gi(i, r) : null, l = c ?? gi(Et(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function fr(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function _n(e, t) {
  const n = Et(t).toLowerCase();
  if (!n || !e) return fr(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${fr(e.slice(s, a))}<mark class="reader-find-mark">${fr(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + fr(e.slice(s));
}
function uy(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const dy = /^data-[a-z0-9-]+$/;
function yi(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function fy(e, t, n = "") {
  if (!t.length) return _n(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += _n(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => dy.test(c)).map(([c, l]) => ` ${c}="${yi(l)}"`).join("");
    o += `<mark class="${yi(a.className)}"${i}>${_n(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + _n(e.slice(s), n);
}
function ze(e) {
  return typeof e == "string" ? e : "";
}
function hy(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function my(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function py(e) {
  return {
    source: ze(e == null ? void 0 : e.source_text) || ze(e == null ? void 0 : e.unit_source_text),
    translated: ze(e == null ? void 0 : e.protected_translated_text) || ze(e == null ? void 0 : e.translated_text)
  };
}
const gy = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function su(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function yy(e) {
  const t = su(e).sort((r, o) => ze(r.ts).localeCompare(ze(o.ts)));
  return t.length ? [
    { text: ze(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ze(r.new_text),
      label: gy[ze(r.source)] || ze(r.source) || "修订",
      ts: ze(r.ts),
      reason: ze(r.reason)
    }))
  ].reverse() : [];
}
function by(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function wy(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ze(r.finished_at) || ze(n.finished_at) || "";
}
function vy(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = su(e).sort((s, a) => ze(s.ts).localeCompare(ze(a.ts)));
  for (const s of o) {
    const a = new Date(ze(s.ts)).getTime(), i = ze(s.reader_item_id) || ze(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, ze(s.new_text));
  }
  return n;
}
const ky = {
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
function Sy(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = ky[ze(n.kind)] || ze(n.kind) || "问题", o = ze(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Ty = /* @__PURE__ */ new Set(["text", "formula"]);
function no(e) {
  return Ty.has(e);
}
function au(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || no(We(n));
}
function Ey(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !no(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const My = 300, xy = 72;
function Ry(e, t) {
  if (e.width >= My && e.height >= xy)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const iu = "retainpdf:reader:copies:v1:", cu = 30, Py = 2e3;
function lu() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function uu(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Py), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function os(e, t = lu()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(iu + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => uu(r) ?? []).slice(0, cu) : [];
  } catch {
    return [];
  }
}
function Iy(e, t, { storage: n = lu(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = os(e, n), s = uu({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, cu);
  try {
    e && (n == null || n.setItem(iu + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const ss = /* @__PURE__ */ new Set();
function ro(e) {
  for (const t of [...ss]) t(e);
}
function Ny(e) {
  return ss.add(e), () => {
    ss.delete(e);
  };
}
const Ay = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function _y(e, t, n) {
  return e.flatMap((r) => {
    if (!Ay.has(We(r.region))) return [];
    const o = Qe(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function bi(e, t, n) {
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
async function du(e) {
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
function $y(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const fu = "reader-text-hover-words";
function Ly(e, { pane: t, touch: n, canSource: r = !1, canEdit: o, canZoom: s, showId: a = !1 }) {
  if (!e) return [];
  const { region: i } = e.highlight, c = We(i), l = a ? ["id"] : [];
  return r && l.push("source"), o && t === "translated" && no(c) && l.push("edit"), n && Os(i, t) && l.push("copy"), s && (n || c !== "text") && l.push("zoom"), l;
}
function Cy({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, sourceShown: i = !1, onSource: c, onEdit: l, onZoom: u }) {
  const [d, f] = N(null), b = (e == null ? void 0 : e.itemId) || "";
  if (C(() => f(null), [b]), C(() => {
    if (!d) return;
    const p = window.setTimeout(() => f(null), 1200);
    return () => window.clearTimeout(p);
  }, [d]), !e) return null;
  const { region: S, box: g } = e.highlight, m = We(S), v = r || e.rect, w = async (p, k) => {
    await du(k) && (p === "copy" && ro({ text: k, page: g.page, pane: t }), f(p));
  }, y = {
    id: { text: b, label: `复制翻译编号 ${b}`, act: () => {
      w("id", b);
    } },
    source: { text: i ? "译文" : "原文", label: i ? "换回译文" : "这一段换成原文看", act: () => c == null ? void 0 : c(b) },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => l == null ? void 0 : l(b) },
    copy: { text: "复制", label: m === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      w("copy", Os(S, t));
    } },
    zoom: { text: "放大", label: m === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => u == null ? void 0 : u(b) }
  };
  return /* @__PURE__ */ L("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": b, "data-reader-text-hover-kind": m, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: v.left, top: v.top, height: v.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: fu, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((p) => /* @__PURE__ */ h(
      Q,
      {
        className: "reader-text-hover-word",
        "data-word": p,
        "aria-label": d === p ? "已复制" : y[p].label,
        title: y[p].label,
        onPointerDown: (k) => k.stopPropagation(),
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), y[p].act();
        },
        children: d === p ? "✓" : y[p].text
      },
      p
    )) }) : null
  ] });
}
const hu = Kt(null), mu = Kt(null);
function Oy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(hu.Provider, { value: e, children: /* @__PURE__ */ h(mu.Provider, { value: t, children: n }) });
}
function Ve() {
  return Mt(hu);
}
function bn() {
  return Mt(mu);
}
const wi = 6e3;
function pu(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function gu(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > wi && (a *= wi / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function wn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = _(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return C(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const b = f.getViewport({ scale: 1 }), S = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = gu(n, b, r, S), m = a.current, v = m == null ? void 0 : m.getContext("2d");
        if (!m || !v) return;
        m.width = g.canvasWidth, m.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const w = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), y = f.render({ canvasContext: v, viewport: w });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((b) => ({ status: "error", cssHeight: b.cssHeight }));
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
const hr = 4;
function yu(e, t, n) {
  const { region: r } = e.highlight, o = We(r);
  if (o !== "text" && o !== "table") return null;
  const s = et(r, t, "source"), a = s && s.box.page === n.number ? Qe(s, n.width, n.height) : null;
  if (!a) return null;
  const i = Math.max(0, Math.min(a.left, e.rect.left) - hr), c = Math.max(0, Math.min(a.top, e.rect.top) - hr), l = Math.min(n.width, Math.max(a.left + a.width, e.rect.left + e.rect.width) + hr), u = Math.min(n.height, Math.max(a.top + a.height, e.rect.top + e.rect.height) + hr);
  return { left: i, top: c, width: l - i, height: u - c };
}
function Dy(e, t) {
  const n = Ve(), [r, o] = N(() => /* @__PURE__ */ new Set()), s = e && !!(n != null && n.loadSourcePdf) && (n == null ? void 0 : n.editShowsSource) === !0, a = (n == null ? void 0 : n.readerMetadata) ?? null, i = $((l) => o((u) => {
    const d = new Set(u);
    return d.delete(l) || d.add(l), d;
  }), []);
  return { shown: s ? r : By, can: (l) => s && !!(l && yu(l, a, t)), toggle: i };
}
const By = /* @__PURE__ */ new Set();
function Fy({ blocks: e, targets: t, page: n }) {
  const r = Ve(), o = r == null ? void 0 : r.loadSourcePdf, s = e.shown.size > 0, [a, i] = N(null), [c, l] = N(!1);
  return C(() => {
    if (!s || !o) return;
    let u = !0;
    return l(!1), o().then((d) => {
      u && (i(d), l(!d));
    }), () => {
      u = !1;
    };
  }, [s, o]), s ? /* @__PURE__ */ h("div", { className: "reader-source-blocks", children: t.filter(({ itemId: u }) => e.shown.has(u)).map((u) => {
    const d = yu(u, (r == null ? void 0 : r.readerMetadata) ?? null, n);
    if (!d) return null;
    const f = u.highlight.region;
    return /* @__PURE__ */ h("div", { className: "reader-source-block", "data-reader-source-id": u.itemId, style: d, children: a ? /* @__PURE__ */ h(
      wn,
      {
        pdf: a,
        page: n.number,
        region: { left: d.left / n.width, top: d.top / n.height, width: d.width / n.width, height: d.height / n.height },
        cssWidth: d.width,
        label: f.source.text || "这一段的原文"
      }
    ) : c ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "原文没读出来，再点一次试试。" }) : null }, u.itemId);
  }) }) : null;
}
function zy(e, t) {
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
function Hy(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = Qe(
      zy(e, s),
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
const Uy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', jy = 256, xn = /* @__PURE__ */ new Map();
function Wy(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function bu(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Pl(t, { bareLatex: !0 }), o = Wy(n), s = Fh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = xn.get(t);
  if (!a && (a = Il(o, r), xn.set(t, a), xn.size > jy)) {
    const i = xn.keys().next().value;
    i !== void 0 && xn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function wo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function St(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function qy(e, t) {
  const n = e.typography, r = St(t) || 1, o = St(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = wo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = St(n == null ? void 0 : n.fit_min_font_size_pt), u = St(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), b = o ? o * r : c, S = St(n == null ? void 0 : n.leading_em), g = [
    St(n == null ? void 0 : n.padding_top_pt) || 0,
    St(n == null ? void 0 : n.padding_right_pt) || 0,
    St(n == null ? void 0 : n.padding_bottom_pt) || 0,
    St(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Uy,
    fontSizePx: Math.max(d, Math.min(f, b)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: S ? 1 + S : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (wo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : wo(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function Ky(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: b, height: S } = e(d), g = b <= t + 0.5 && S <= n + 0.5;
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
const Xy = 512, Rn = /* @__PURE__ */ new Map();
let as = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  as += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  as += 1;
}));
function Vy(e, t, n, r) {
  return [
    as,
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
function ea({ item: e, pageScale: t }) {
  const n = _(null), r = W(
    () => bu(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = W(
    () => qy(e, t),
    [e, t]
  );
  C(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ae(() => {
    const d = n.current;
    if (!d) return;
    const [f, b, S, g] = a.padding, m = Math.max(1, e.rect.width - g - b), v = Math.max(1, e.rect.height - f - S), w = Vy(o, m, v, a);
    let y = Rn.get(w);
    if (y === void 0 && (y = Ky(
      (p) => (d.style.fontSize = `${p}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      v,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Rn.set(w, y), Rn.size > Xy)) {
      const p = Rn.keys().next().value;
      p !== void 0 && Rn.delete(p);
    }
    d.style.fontSize = `${y.toFixed(2)}px`;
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
function Yy({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => Hy(e, t, n, r),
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
        ea,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Jy = mn(Yy);
function Gy({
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
        ea,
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
const Zy = mn(Gy), $n = 28, vi = 22, ki = 10, At = 2, Jn = (e) => e.left + e.width, is = (e) => e.top + e.height, vo = (e, t) => Math.min(Jn(e), Jn(t)) - Math.max(e.left, t.left) > 1 && Math.min(is(e), is(t)) - Math.max(e.top, t.top) > 1, Qy = (e) => e.height > 40 && e.height > e.width * 2.5;
function eb({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((l) => !vo(l, e)), ...n.filter((l) => l.width > 0 && l.height > 0 && !Qy(l) && !vo(l, e))], a = (l) => !s.some((u) => vo({ left: l, top: e.top, width: $n, height: o * vi }, u)), i = Math.max(At, e.left - ki - $n);
  if (i + $n + At <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const c = Math.min(r - At - $n, Jn(e) + ki);
  return c >= Jn(e) + At && a(c) ? { side: "right", left: c, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - vi) };
}
function tb(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - At || o > is(e) + At ? !1 : t === "left" ? r >= n && r <= e.left + At : r >= Jn(e) - At && r <= n + $n;
}
const ko = (e) => e.left + e.width, So = (e) => e.top + e.height;
function nb(e, t, n = 3, r = 6) {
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
function rb(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function ob(e, t, n, r, o) {
  const [s, a] = N(null);
  return Ae(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, c = i ? rb(i) : [], l = We(t.highlight.region) === "figure", u = c.length && !l ? nb(t.rect, c) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: eb({ frame: u, others: d, glyphs: c, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function wu(e) {
  return e.isComposing || e.keyCode === 229;
}
function sb({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [b, S] = N(""), [g, m] = N(!1), [v, w] = N(null), [y, p] = N([]), k = r.drafts, E = r.generation, x = $(async (T, M) => {
    if (e)
      try {
        u(yy(await e.fetchRevisions(T, M)));
      } catch {
        u([]);
      }
  }, [e]);
  C(() => {
    if (a(null), u([]), w(null), p([]), S(""), !e || !t || !n) return;
    let T = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (T) return;
      const I = M == null ? void 0 : M.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const O = `${(M == null ? void 0 : M.item_id) || n}`, { source: D, translated: B } = py(I);
      a({ readerItemId: n, itemId: O, source: D, current: B }), f(k.get(n) ?? B);
    }).catch((M) => {
      T || w({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      T || c(!1);
    }), x(t, n), () => {
      T = !0;
    };
  }, [e, t, n, x]);
  const R = $((T) => {
    f(T), n && k.set(n, T);
  }, [n, k]), A = $(async (T, M) => {
    if (!e || !s || g) return !1;
    const I = T ?? d;
    if (!I.trim()) return !1;
    m(!0), w(null), p([]);
    try {
      const O = await e.revise(t, s.itemId, {
        translated_text: I,
        source: "user",
        reason: (M ?? b).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), D = Number(O == null ? void 0 : O.generation);
      return Number.isFinite(D) && (E.current = D), k.delete(s.readerItemId), a({ ...s, current: I }), f(I), S(""), (O == null ? void 0 : O.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), x(t, s.readerItemId), !0;
    } catch (O) {
      const D = O;
      return (D == null ? void 0 : D.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (D == null ? void 0 : D.message) || "保存失败，请稍后再试。" }), p(Sy(D == null ? void 0 : D.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, g, d, b, t, o, x, k, E]), P = $(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: b,
    setReason: S,
    saving: g,
    status: v,
    issues: y,
    save: A,
    discardDraft: P
  };
}
const vu = "reader-inline-edit";
function ab({ text: e }) {
  const [t, n] = N("");
  return C(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = bu(e);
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
function ib({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var P;
  const a = e.itemId, i = sb({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = _(null), b = Ry(e.rect, t), S = W(() => Ey(o), [o]), g = S.indexOf(a), { loaded: m } = i, v = i.saving || i.loading, w = n.blockedReason, y = !m || i.draft === m.current, { close: p, select: k } = n, E = $((T) => {
    const M = S[g + T];
    M && (k(M), s == null || s(M));
  }, [S, g, k, s]), x = $(() => {
    i.discardDraft(), p();
  }, [i, p]), R = $(async (T, M) => {
    await i.save(T, M) && p();
  }, [i, p]);
  C(() => {
    const T = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), E(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", T), () => window.removeEventListener("keydown", T);
  }, [E]), Ae(() => {
    const T = f.current;
    if (!T) return;
    T.style.height = "auto";
    const M = b.mode === "inline" ? b.minHeight : 0;
    T.style.height = `${Math.max(M, T.scrollHeight + 2)}px`;
  }, [i.draft, m, b.mode, b.mode === "inline" ? b.minHeight : 0]);
  const A = b.mode === "inline" ? { left: b.left, top: b.top, width: b.width } : { left: b.left, width: b.width, top: b.top, bottom: b.bottom };
  return /* @__PURE__ */ L(Ie, { children: [
    b.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${vu} is-${b.mode}`,
        style: A,
        role: "group",
        "aria-label": `改第 ${((P = n.target) == null ? void 0 : P.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": b.mode,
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
            Rl,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (T) => i.setDraft(T.target.value),
              onKeyDown: (T) => {
                T.key === "Enter" && (T.metaKey || T.ctrlKey) ? (T.preventDefault(), y || R()) : T.key === "Escape" && (T.preventDefault(), x());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(ab, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(oh, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= S.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(sh, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Zr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !m,
                onChange: (T) => i.setReason(T.target.value),
                onKeyDown: (T) => {
                  wu(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), y || R()) : T.key === "Escape" && (T.preventDefault(), x()));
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
                  /* @__PURE__ */ h(ah, { ...Ce, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(Q, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: x, children: "取消" }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!w || y || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((T) => /* @__PURE__ */ h("li", { children: T }, T)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((T, M) => {
            const I = T.text === m.current, O = [by(T.ts), T.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": T.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  O,
                  I ? "（现在用的）" : "",
                  T.reason ? ` · ${T.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ h(
                  Q,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      R(T.text, `回到「${O.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: T.text })
            ] }, `${T.ts}:${M}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const cb = 1600, oo = { left: 0, top: 0, width: 1, height: 1 };
function ku(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function lb(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function ub(e, t, n = oo, r = cb) {
  const o = await e.getPage(t), s = gu(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, ku(a);
}
async function db(e, t = oo) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), ku(a);
}
function fb(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Su(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Pn = /* @__PURE__ */ new Map(), hb = 512;
function Si(e) {
  let t = Pn.get(e);
  if (!t && (t = zh(e, !1).then(Su), Pn.set(e, t), Pn.size > hb)) {
    const n = Pn.keys().next().value;
    n !== void 0 && Pn.delete(n);
  }
  return t;
}
function mb(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ti = "rgb(40, 110, 215)", pb = 70, gb = 1400, yb = 520, bb = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function wb(e) {
  if (bb() || typeof e.animate != "function") return;
  const t = mb(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ti }, { color: Ti, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function vb(e, t, n) {
  return !t || !n ? Si(e) : n(t).then((r) => Su(r) ?? Si(e));
}
function kb({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const m = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const y of w.lines) for (const p of y.items) "tex" in p && m.set(p.tex, p.svg);
    return [...m];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  C(() => {
    let m = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await vb(v, w, a)])).then((v) => {
      m && f(new Map(v));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const b = Date.now() - o < 1500, S = _(null);
  C(() => {
    const m = S.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const v = [...m.querySelectorAll(".reader-layout-block")];
    for (const p of v) p.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), y = new IntersectionObserver((p) => {
      for (const k of p) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), y.unobserve(E);
        const x = E.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), E.setAttribute("data-risen", "done");
        }, Math.min(x * pb, gb) + yb + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const p of v) y.observe(p);
    return () => {
      y.disconnect();
      for (const p of w) clearTimeout(p);
    };
  }, [s, e]);
  const g = (m) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || wb(m.currentTarget);
  };
  return /* @__PURE__ */ L(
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
        e.erase.map((m, v) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: Tn(m.fill) }, `erase:${v}`)),
        e.covers.map((m, v) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: Tn(m.fill)
          },
          `${m.block}:${v}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((v) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Tn(v.fill) }, `${m.id}:cover`)),
          ...m.rules.map((v, w) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Tn(v.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, v) => {
          const w = Tn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${b ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: w },
              children: m.lines.map((y, p) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": p }, children: [
                c ? Sb(y, c).map(([k, E], x) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: y.baseline - m.fontSize * 0.9,
                    width: E - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${x}`
                )) : null,
                y.items.map((k, E) => {
                  const x = `${p}:${E}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const A = Rm(k, y.baseline, m.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: A.y,
                        width: A.width,
                        height: A.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": y.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      x
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: k.x,
                      y: y.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    x
                  );
                }),
                l ? Tb(y, l, e.index + 1).map(({ mark: k, x0: E, x1: x }, R) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: y.baseline - m.fontSize * 0.9, width: x - E, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: x, y1: y.baseline + m.fontSize * 0.18, y2: y.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, p))
            },
            `${m.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Sb(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ta(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Tu(e, a, a + n.length));
  return s;
}
function ta(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Tu(e, t, n) {
  const { starts: r } = ta(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Tb(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = ta(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Tu(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function na({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = N(null), b = e.pages.has(t);
  C(() => {
    if (!b) return;
    let p = !0;
    return e.loadPage(t).then((k) => {
      p && f({ source: e, page: t, data: k });
    }), () => {
      p = !1;
    };
  }, [e, t, b]);
  const S = W(() => new Map(e.fonts.flatMap((p) => p.key ? [[p.key, p.family]] : [])), [e]), g = W(() => (p) => e.loadMath(p), [e]);
  if (!b) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Ie, { children: [
    i && w ? /* @__PURE__ */ h(wn, { pdf: i, page: w, region: oo, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      kb,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: g,
        fontByKey: S,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Eu = 1.414;
function Eb({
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
  hoveredRegionId: b,
  onHoverRegion: S,
  liveTranslationLayout: g,
  liveTranslationPage: m,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var we, pe;
  const y = Ve(), p = y == null ? void 0 : y.revisedBlocks, k = y == null ? void 0 : y.blockEdit, E = k == null ? void 0 : k.pendingEdits, x = y == null ? void 0 : y.editBlock, R = (y == null ? void 0 : y.findTerm) || "", A = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", P = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, T = !!(P != null && P.source.pages.has(e)), M = y == null ? void 0 : y.textMarks, I = W(
    () => M ? ({ str: Z }) => fy(Z, M(Z, { page: e, pane: A }), R) : R ? ({ str: Z }) => _n(Z, R) : void 0,
    [R, M, e, A]
  ), O = _(c ?? Eu), [D, B] = N(O.current);
  C(() => {
    c != null && Math.abs(c - O.current) >= 1e-3 && (O.current = c, B(c));
  }, [c]);
  const z = _(u);
  z.current = u;
  const H = _(null), X = _((Z) => {
    var ye;
    H.current = Z, (ye = z.current) == null || ye.call(z, Z);
  }).current, J = _(null), ne = _(`${t}@${n}`);
  Ae(() => {
    const Z = `${t}@${n}`;
    ne.current !== Z && (ne.current = Z, o && xb(H.current, J.current));
  }, [o, n, t]), C(() => {
    o || To(J.current);
  }, [o]), C(() => () => To(J.current), []);
  const se = Math.max(120, Math.floor(t * D)), ie = Math.max(se, Math.ceil(a || 0)), ve = Qe(d, t, se), ke = W(
    () => _y(f, t, se),
    [se, f, t]
  ), [fe, Ne] = N(null), ce = typeof S == "function", le = ce ? b ?? null : fe, Ee = (Z) => {
    ce ? Z !== (b ?? null) && (S == null || S(Z)) : Ne((ye) => ye === Z ? ye : Z);
  }, K = W(
    () => ke.find((Z) => Z.itemId === le) || null,
    [le, ke]
  ), ae = r === "translated" && ((we = k == null ? void 0 : k.target) == null ? void 0 : we.itemId) || "", re = W(
    () => ae && ke.find((Z) => Z.itemId === ae) || null,
    [ae, ke]
  ), [be, Y] = N(!1), [F] = N(() => $y()), te = o && !(y != null && y.pointerTaken) && (K == null ? void 0 : K.itemId) !== (re == null ? void 0 : re.itemId) ? K : null, q = r === "translated" ? "translated" : "source", U = { number: e, width: t, height: se }, ee = Dy(o && r === "translated", U), de = Ly(te, { pane: q, touch: be, canSource: ee.can(te), canEdit: !!x, canZoom: !!(y != null && y.zoomBlock), showId: F }), ge = ob(H, te, ke, t, de.length), $e = (Z) => {
    var He, Ue, qe, Ke;
    if (Z.pointerType === "touch") return;
    if (Y(!1), y != null && y.pointerTaken) {
      Ee(null);
      return;
    }
    if (Z.buttons !== 0) {
      Ee(null);
      return;
    }
    if ((Ue = (He = Z.target) == null ? void 0 : He.closest) != null && Ue.call(He, `.${fu}`) || (Ke = (qe = Z.target) == null ? void 0 : qe.closest) != null && Ke.call(qe, `.${vu}`)) return;
    const ye = Z.currentTarget.getBoundingClientRect(), ue = Z.clientX - ye.left, _e = Z.clientY - ye.top;
    if (de.length && ge && tb(ge.rect, ge.place, ue, _e)) return;
    const Re = bi(ke, ue, _e);
    Ee((Re == null ? void 0 : Re.itemId) || null);
  }, me = (Z) => {
    if (Z.pointerType === "mouse") return;
    Y(!0);
    const ye = Z.currentTarget.getBoundingClientRect(), ue = bi(
      ke,
      Z.clientX - ye.left,
      Z.clientY - ye.top
    );
    Ee((ue == null ? void 0 : ue.itemId) || null);
  }, Se = (Z) => {
    !Number.isFinite(Z) || Z <= 0 || Math.abs(O.current - Z) < 1e-3 || (O.current = Z, B(Z), l == null || l(e, Z));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: X,
      [Oe]: e,
      [De]: r,
      [Qr]: se,
      className: qs,
      onPointerMoveCapture: $e,
      onPointerDown: me,
      onDoubleClick: (Z) => {
        const ye = y == null ? void 0 : y.zoomBlock;
        !ye || y != null && y.pointerTaken || !K || We(K.highlight.region) === "figure" && (Z.preventDefault(), ye(K.itemId));
      },
      onPointerLeave: (Z) => {
        Z.pointerType === "mouse" && Ee(null);
      },
      style: {
        width: t,
        height: ie,
        minHeight: ie
      },
      children: [
        o ? /* @__PURE__ */ h(
          Hh,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !T,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: Hl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: zr,
                style: { width: t, height: se }
              }
            ),
            onLoadSuccess: (Z) => {
              try {
                const ye = Z.getViewport({ scale: 1 });
                if (ye.width > 0) {
                  const ue = ye.height / ye.width;
                  Se(ue);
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
            className: zr,
            style: { width: t, height: se },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: J, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ve ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ve,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && v ? /* @__PURE__ */ h(
          Jy,
          {
            layoutPage: g,
            pageState: m,
            width: t,
            height: se
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(Zy, { targets: ke, edits: E, width: t, excludeId: re == null ? void 0 : re.itemId }) : null,
        o && re && k ? /* @__PURE__ */ h(
          ib,
          {
            target: re,
            page: { width: t, height: se },
            edit: k,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (p != null && p.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ke.filter((Z) => p.has(Z.itemId)).map((Z) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": Z.itemId,
            style: { left: Z.rect.left, top: Z.rect.top, height: Z.rect.height }
          },
          Z.itemId
        )) }) : null,
        o && P && T ? /* @__PURE__ */ h(
          na,
          {
            source: P.source,
            page: e,
            width: t,
            height: se,
            fontFamily: P.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (pe = y == null ? void 0 : y.pageLayers) == null ? void 0 : pe.map((Z) => /* @__PURE__ */ h(Vr, { children: Z.render({ page: e, width: t, height: se, pane: A, active: o }) }, Z.id)),
        /* @__PURE__ */ h(Fy, { blocks: ee, targets: ke, page: U }),
        /* @__PURE__ */ h(
          Cy,
          {
            target: te,
            pane: q,
            words: de,
            rect: ge == null ? void 0 : ge.rect,
            place: ge == null ? void 0 : ge.place,
            touch: be,
            revisedCount: K && (p == null ? void 0 : p.get(K.itemId)) || 0,
            sourceShown: !!(te && ee.shown.has(te.itemId)),
            onSource: ee.toggle,
            onEdit: x,
            onZoom: y == null ? void 0 : y.zoomBlock
          }
        )
      ]
    }
  );
}
const Mb = mn(Eb);
function xb(e, t) {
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
const Mu = 2 * 1024 * 1024, Rb = [500, 2e3];
function xu(e, { onFailure: t, retryDelays: n = Rb } = {}) {
  const r = new Vn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((b) => setTimeout(b, n[u])), s) return;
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
const Eo = 5, Pb = "120% 0px", Ib = 120, Nb = "25% 0px";
let Ei = 1;
const Mi = /* @__PURE__ */ new WeakMap();
function Ab(e) {
  if (!e) return 0;
  const t = Mi.get(e);
  if (t) return t;
  const n = Ei;
  return Ei += 1, Mi.set(e, n), n;
}
function _b() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const $b = Ff(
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
    onOutline: b,
    onDocument: S,
    onMissingPart: g,
    onLoadError: m,
    onNumPagesChange: v,
    activeRegion: w = null,
    regions: y = [],
    readerMetadata: p = null,
    hoveredRegionId: k = null,
    onHoverRegion: E,
    liveTranslation: x,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: A = "",
    paneAction: P
  }, T) {
    ou();
    const { file: M, loading: I, error: O } = Sm(n, r), D = `${n}\0${Ab(M)}`, B = _(D);
    B.current = D;
    const [z, H] = N(null), X = W(() => {
      const V = gm(M);
      if (!V) return null;
      if ("ranged" in V) {
        const Te = xu(V.ranged, {
          onFailure: () => H({ identity: D, retry: Te.retry })
        });
        return { range: Te };
      }
      return V;
    }, [M, n]), J = (z == null ? void 0 : z.identity) === D ? z : null, [ne, se] = N(0), ie = ne > 0;
    C(() => {
      if (!(!J || !g))
        return g(t, { opened: ie, retry: () => {
          H(null), J.retry();
        } }), () => g(t, null);
    }, [J, g, ie, t]);
    const [ve, ke] = N(""), [fe, Ne] = N(null), [ce, le] = N(480), Ee = _(null), K = _(0), ae = W(() => _b(), []), re = W(() => ({
      cMapUrl: dn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: dn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Mu,
      disableAutoFetch: !0
    }), []);
    Cs(T, () => fe, [fe]), C(() => {
      const V = (G) => {
        K.current = G, le(G);
      }, Te = (G) => {
        const he = mp(G, K.current);
        if (he !== "ignore") {
          if (Ee.current && clearTimeout(Ee.current), he === "immediate") {
            V(G);
            return;
          }
          Ee.current = setTimeout(() => V(G), Ys);
        }
      }, Me = !!(c && c >= 80);
      Te(Me ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const oe = !Me && i && typeof ResizeObserver < "u" ? new ResizeObserver((G) => {
        var he, Pe;
        Te(((Pe = (he = G[0]) == null ? void 0 : he.contentRect) == null ? void 0 : Pe.width) ?? i.clientWidth);
      }) : null;
      return oe && i && oe.observe(i), () => {
        oe == null || oe.disconnect(), Ee.current && clearTimeout(Ee.current);
      };
    }, [c, i, s]);
    const be = W(
      () => ql(ce, o),
      [ce, o]
    ), [Y, F] = N(() => /* @__PURE__ */ new Map()), [te, q] = N(() => /* @__PURE__ */ new Set()), [U, ee] = N(() => /* @__PURE__ */ new Set()), de = _(/* @__PURE__ */ new Map()), ge = _(null), $e = _(null), [me, Se] = N(() => /* @__PURE__ */ new Set()), we = _(/* @__PURE__ */ new Map()), pe = $((V, Te) => {
      F((Me) => {
        if (Me.get(V) === Te) return Me;
        const j = new Map(Me);
        return j.set(V, Te), j;
      });
    }, []), Z = $((V, Te) => {
      const Me = de.current, j = Me.get(V), oe = [ge.current, $e.current];
      if (j)
        for (const G of oe)
          try {
            G == null || G.unobserve(j);
          } catch {
          }
      if (Te) {
        Me.set(V, Te);
        for (const G of oe)
          try {
            G == null || G.observe(Te);
          } catch {
          }
      } else
        Me.delete(V);
    }, []), ye = _(/* @__PURE__ */ new Map()), ue = $((V) => {
      const Te = ye.current;
      let Me = Te.get(V);
      return Me || (Me = (j) => Z(V, j), Te.set(V, Me)), Me;
    }, [Z]);
    C(() => {
      if (typeof IntersectionObserver > "u") return;
      const V = we.current, Te = new IntersectionObserver(
        (Me) => {
          const { entering: j, leaving: oe } = ey(Me, (G) => de.current.get(G));
          if ((j.length || oe.length) && q((G) => {
            let he = null;
            for (const Pe of j)
              G.has(Pe) || (he = he || new Set(G), he.add(Pe));
            for (const Pe of oe)
              G.has(Pe) && (he = he || new Set(G), he.delete(Pe));
            return he || G;
          }), j.length) {
            for (const G of j) {
              const he = V.get(G);
              he && (clearTimeout(he), V.delete(G));
            }
            ee((G) => {
              let he = null;
              for (const Pe of j)
                G.has(Pe) || (he = he || new Set(G), he.add(Pe));
              return he || G;
            });
          }
          for (const G of oe)
            V.has(G) || V.set(G, setTimeout(() => {
              V.delete(G), ee((he) => {
                if (!he.has(G)) return he;
                const Pe = new Set(he);
                return Pe.delete(G), Pe;
              });
            }, Ib));
        },
        { root: i, rootMargin: Pb, threshold: 0 }
      );
      ge.current = Te;
      for (const Me of de.current.values())
        try {
          Te.observe(Me);
        } catch {
        }
      return () => {
        Te.disconnect(), ge.current === Te && (ge.current = null);
        for (const Me of V.values()) clearTimeout(Me);
        V.clear();
      };
    }, [i]), C(() => {
      if (typeof IntersectionObserver > "u") return;
      const V = new IntersectionObserver(
        (Te) => {
          Se((Me) => {
            let j = null;
            for (const oe of Te) {
              const G = eo(oe.target);
              !Number.isFinite(G) || oe.isIntersecting === Me.has(G) || (j = j || new Set(Me), oe.isIntersecting ? j.add(G) : j.delete(G));
            }
            return j || Me;
          });
        },
        { root: i, rootMargin: Nb, threshold: 0 }
      );
      $e.current = V;
      for (const Te of de.current.values())
        try {
          V.observe(Te);
        } catch {
        }
      return () => {
        V.disconnect(), $e.current === V && ($e.current = null);
      };
    }, [i]);
    const _e = !!i && typeof IntersectionObserver < "u";
    Ae(() => {
      se(0), ke(""), q(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), F(/* @__PURE__ */ new Map()), de.current.clear();
      const V = we.current;
      for (const Te of V.values()) clearTimeout(Te);
      V.clear(), v == null || v(0, t);
    }, [D, v, t]);
    const Re = $(
      (V) => {
        if (B.current !== D) return;
        const Te = V.numPages;
        se(Te), ke(""), v == null || v(Te, t), f == null || f({ numPages: Te, pane: t }), S && typeof V.getPage == "function" && S(V, t), b && typeof V.getOutline == "function" && Zg(V).then((Me) => {
          B.current === D && b(Me, t);
        }, () => {
        });
      },
      [D, f, b, S, v, t]
    ), He = $(
      (V) => {
        if (B.current !== D) return;
        const Te = (V == null ? void 0 : V.message) || "PDF 解析失败";
        ke(Te), se(0), v == null || v(0, t), m == null || m(V, t);
      },
      [D, m, v, t]
    ), Ue = W(
      () => ne > 0 ? Array.from({ length: ne }, (V, Te) => Te + 1) : [],
      [ne]
    );
    C(() => {
      typeof IntersectionObserver < "u" || ee(new Set(Ue));
    }, [Ue]);
    const qe = W(
      () => et(w, p, t),
      [w, p, t]
    ), Ke = W(() => {
      const V = /* @__PURE__ */ new Map();
      for (const Te of y) {
        const Me = et(Te, p, t);
        if (!Me) continue;
        const j = V.get(Me.box.page) || [];
        j.push(Me), V.set(Me.box.page, j);
      }
      return V;
    }, [t, p, y]), bt = W(() => {
      const V = /* @__PURE__ */ new Set();
      if (!k) return V;
      for (const [Te, Me] of Ke)
        Me.some((j) => j.itemId === k) && V.add(Te);
      return V;
    }, [k, Ke]), nt = W(() => {
      if (ne === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ue);
      if (te.size === 0) {
        const j = Math.min(ne, Eo * 2 + 1);
        return new Set(Array.from({ length: j }, (oe, G) => G + 1));
      }
      const Te = /* @__PURE__ */ new Set(), Me = l === "off" ? Eo : Eo * 2;
      for (const j of te)
        for (let oe = -Me; oe <= Me; oe++) {
          const G = j + oe;
          G >= 1 && G <= ne && Te.add(G);
        }
      return Te;
    }, [ne, Ue, i, s, te, l]), Gt = !n || !!O || !!ve, ut = n && (O || ve) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Ne,
        className: `reader-panel ${lt}${s ? "" : " is-hidden"}`,
        [De]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (x == null ? void 0 : x.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          P ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: P }) : null,
          A ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: A })
          ] }) : null,
          Gt && !I ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: ut }) : null,
          I ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          X && !O ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${be}px` },
              children: /* @__PURE__ */ h(
                Uh,
                {
                  file: X,
                  loading: null,
                  error: null,
                  options: re,
                  onLoadSuccess: Re,
                  onLoadError: He,
                  className: "reader-react-pdf-document",
                  children: Ue.map((V) => {
                    if (nt.has(V))
                      return /* @__PURE__ */ h(
                        Mb,
                        {
                          pane: t,
                          pageNumber: V,
                          width: be,
                          devicePixelRatio: ae,
                          active: U.has(V),
                          textLayer: !_e || me.has(V),
                          syncedMinHeight: (u == null ? void 0 : u.get(V)) || 0,
                          onMetrics: d,
                          cachedAspect: Y.get(V),
                          onAspectChange: pe,
                          sentinelRef: ue(V),
                          regionHighlight: (qe == null ? void 0 : qe.box.page) === V ? qe : null,
                          regionTargets: Ke.get(V),
                          hoveredRegionId: k && bt.has(V) ? k : null,
                          onHoverRegion: E,
                          liveTranslationLayout: x == null ? void 0 : x.layoutByPage.get(V - 1),
                          liveTranslationPage: x == null ? void 0 : x.pagesByPage.get(V - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Tg(x, V - 1)
                        },
                        `${t}-${V}`
                      );
                    const Me = Y.get(V) ?? Eu, j = Math.max(120, Math.floor(be * Me)), oe = Math.max(j, Math.ceil((u == null ? void 0 : u.get(V)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: ue(V),
                        [Oe]: V,
                        [De]: t,
                        [Qr]: j,
                        className: `${qs} is-placeholder`,
                        style: {
                          width: be,
                          height: oe,
                          minHeight: oe
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: zr,
                            style: { width: be, height: j },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${V}`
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
), xi = mn($b), Lb = 2e3, Cb = 6, Ob = 500, Ri = "reader-react-resizing";
function Db(e, t, n = null, r = "") {
  const o = _({ basis: null, fit: null, layout: "" }), s = _(null);
  Ae(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const c = s.current;
    c == null || c.stop();
    let l = c ? { pane: c.pane, progress: c.progress, started: c.started } : null;
    if (!l) {
      const x = Bb(e), R = Dn(e, x);
      if (!R) return;
      l = { pane: x, progress: R, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = l;
    let b = 0, S = null, g = e.scrollHeight, m = g, v = 0, w = f;
    const y = /* @__PURE__ */ new WeakMap(), p = typeof ResizeObserver > "u" ? null : new ResizeObserver((x) => {
      let R = !1;
      for (const A of x) {
        const P = Math.round(A.contentRect.height);
        y.has(A.target) && y.get(A.target) !== P && (R = !0), y.set(A.target, P);
      }
      R && fn(e, d, "auto", u);
    }), k = () => {
      var x;
      S && clearTimeout(S), cancelAnimationFrame(b), p == null || p.disconnect(), e.classList.remove(Ri);
      for (const R of Pi) e.removeEventListener(R, k);
      ((x = s.current) == null ? void 0 : x.stop) === k && (s.current = null);
    }, E = () => {
      fn(e, d, "auto", u);
      const x = e.scrollHeight;
      v = x === m ? v + 1 : 0, m = x;
      const R = performance.now() - w;
      v >= Cb && (x !== g || R > Ob) || R > Lb ? k() : b = requestAnimationFrame(E);
    };
    for (const x of Pi) e.addEventListener(x, k, { passive: !0 });
    for (const x of Array.from(e.children)) p == null || p.observe(x);
    e.classList.add(Ri), s.current = { ...l, stop: k }, S = setTimeout(() => {
      S = null, w = performance.now(), g = e.scrollHeight, m = g, v = 0, b = requestAnimationFrame(E);
    }, Ys);
  }, [e, t, n, r]), C(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function Bb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Oe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(De) || null;
  }
  return null;
}
const Pi = ["wheel", "touchstart", "keydown", "pointerdown"], Fb = 3;
function Ru(e, t) {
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
      if (Math.hypot(l, u) < Fb) return;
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
function zb(e) {
  C(() => {
    if (e)
      return Ru(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${lt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Hb(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Ub(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(lt)) && ((n = e.hasAttribute) != null && n.call(e, De)));
}
function jb(e, t) {
  C(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Ub(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${lt}[${De}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Hb(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Wb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function qb(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Ii = 12;
function ra(e) {
  return Array.from(e.querySelectorAll(`.${lt}[${De}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Kb(e) {
  const t = e.getBoundingClientRect();
  return ra(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(De) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Xb(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Vb(e, t) {
  return e ? ra(e).find((n) => n.getAttribute(De) === t) ?? null : null;
}
function Yb({ shellEl: e }) {
  const [t, n] = N([]), r = _(0), o = $(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = Kb(e);
      n((i) => Xb(i, a) ? i : a);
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
        for (const d of ra(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(Jb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Jb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ii * 2), r = Wb(e, n), o = _(null);
  if (!r) return null;
  const s = (f) => {
    const b = Vb(t, e.pane);
    b && (b.scrollLeft = f);
  }, a = (f) => {
    var b, S;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (S = (b = f.currentTarget).setPointerCapture) == null || S.call(b, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const b = o.current;
    !b || b.pointerId !== f.pointerId || s(b.startScroll + qb(e, n, r.size, f.clientX - b.startX));
  }, c = (f) => {
    var b, S, g;
    ((b = o.current) == null ? void 0 : b.pointerId) === f.pointerId && (o.current = null, (g = (S = f.currentTarget).releasePointerCapture) == null || g.call(S, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const b = f.currentTarget.getBoundingClientRect(), S = f.clientX - b.left, g = e.width * 0.8;
    s(e.scrollLeft + (S < r.offset ? -g : g));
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
      style: { left: e.left + Ii, width: n },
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
function Pu(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Gb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Zb({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Pu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Ko, { ...Ce, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(ih, { ...Ce, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(Ko, { ...Ce, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(Pt, { ...Ce, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ni({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Gb(t), s = [e === "compare" ? "对比" : "正在读", r, Pu(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function Qb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return Ae(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${De}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${De}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Ni, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Ni, { role: "reading", ...n }) }) : null
  ] });
}
const ew = () => () => {
}, Ai = () => null;
function tw({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Iu(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function nw(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function rw(e) {
  const t = Ve(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: c
  } = e, l = (c == null ? void 0 : c.visibleMode) ?? e.mode ?? "compare", u = (c == null ? void 0 : c.compareMode) ?? e.compareMode ?? l === "compare", d = (c == null ? void 0 : c.showSource) ?? e.showSource ?? !0, f = (c == null ? void 0 : c.showTranslated) ?? e.showTranslated ?? (l === "compare" || l === "translated"), b = (c == null ? void 0 : c.overlayOnSource) ?? e.overlayOnSource ?? !1, S = e.bindShell ?? (t == null ? void 0 : t.bindShell), g = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Dt, v = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", w = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, y = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), p = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, k = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, E = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, x = (t == null ? void 0 : t.compareVersion) ?? null, R = (x == null ? void 0 : x.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", A = (t == null ? void 0 : t.translatedLayout) ?? null, P = A ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", T = x ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, M = A ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, I = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), D = t == null ? void 0 : t.onPdfOutline, B = t == null ? void 0 : t.onPdfDocument, z = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), H = e.regions ?? (t == null ? void 0 : t.regions) ?? [], X = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), J = (t == null ? void 0 : t.regionHover) ?? null, [ne, se] = N(null), ie = Xt(
    J ? J.subscribe : ew,
    J ? () => J.get().itemId : Ai,
    J ? () => J.get().itemId : Ai
  ), ve = J ? ie : ne, ke = $((re) => {
    J ? J.set(re, "pdf") : se(re);
  }, [J]), fe = tw({
    mode: l,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: b
  }), ce = Number.isFinite(w) && w > 0 ? Iu(
    w,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !fe.compareMode && v === "off",
    typeof document > "u" ? w * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    l !== "compare" && v === "off" ? s : 0
  ) : null;
  Db(g, ce, a, `${fe.mode}:${v}`), jb(g, fe.compareMode), zb(g);
  const [le, Ee] = N({}), K = $((re, be) => {
    Ee((Y) => ({ ...Y, [re]: be }));
  }, []), ae = [fe.showSource && le.source, fe.showTranslated && le.translated].filter((re) => !!re);
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: S,
        className: Ws,
        "data-reader-region-count": H.length,
        "data-reader-structured-region-count": H.filter(Yr).length,
        "data-reader-metadata-ready": X ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${js} reader-mode-${fe.mode}`,
              "data-reader-mode": fe.compareMode ? l : n ? "markdown-split" : r ? "assistant-split" : l,
              children: [
                p ? /* @__PURE__ */ h(
                  xi,
                  {
                    pane: "source",
                    url: R,
                    preloadedFile: T,
                    userZoom: m,
                    visible: fe.showSource,
                    scrollRoot: g,
                    pageWidthOverride: ce,
                    spread: v,
                    rowHeights: fe.compareMode ? y : void 0,
                    onMetrics: I,
                    emptyLabel: E ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: O,
                    onOutline: x ? void 0 : D,
                    onDocument: x ? void 0 : B,
                    onMissingPart: K,
                    activeRegion: z,
                    regions: (x == null ? void 0 : x.regions) ?? H,
                    readerMetadata: X,
                    hoveredRegionId: ve,
                    onHoverRegion: ke,
                    liveTranslation: b ? i : void 0,
                    showLiveTranslation: b,
                    liveTranslationPendingLabel: b ? nw(i) : "",
                    paneAction: b && fe.showTranslated ? /* @__PURE__ */ L(Ie, { children: [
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
                  x ? `compare:${x.url}` : "source"
                ) : null,
                k ? /* @__PURE__ */ h(
                  xi,
                  {
                    pane: "translated",
                    url: P,
                    preloadedFile: M,
                    userZoom: m,
                    visible: fe.showTranslated,
                    scrollRoot: g,
                    pageWidthOverride: ce,
                    spread: v,
                    rowHeights: fe.compareMode ? y : void 0,
                    onMetrics: I,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: O,
                    onOutline: A ? void 0 : D,
                    onDocument: A ? void 0 : B,
                    onMissingPart: K,
                    activeRegion: z,
                    regions: H,
                    readerMetadata: X,
                    hoveredRegionId: ve,
                    onHoverRegion: ke,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  A ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Yb, { shellEl: g }),
          x ? /* @__PURE__ */ h(Qb, { shellEl: g, left: x.left, right: x.right }) : null
        ]
      }
    ),
    ae.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ae.every((re) => re.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Q, { variant: "ghost", size: "sm", onClick: () => ae.forEach((re) => re.retry()), children: "重试" })
    ] }) : null
  ] });
}
const ow = 72, mr = 1500, sw = 2e3, aw = 1200;
function iw(e, t) {
  return e - t < ow;
}
function cw(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function lw(e, t) {
  const [n, r] = N(!0), o = _(null), s = _(!1), a = _(!1), i = $(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = $((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  C(() => {
    var p;
    const u = (p = e.current) == null ? void 0 : p.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, b = (k) => {
      k.pointerType !== "touch" && (iw(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(mr)));
    }, S = () => {
      s.current && (s.current = !1, c(mr));
    }, g = (k) => {
      a.current = k.target instanceof Element && cw(k.target), a.current && (i(), r(!0));
    }, m = (k) => {
      var R;
      const E = k.relatedTarget;
      if (E instanceof Node && ((R = e.current) != null && R.contains(E))) return;
      const x = a.current;
      a.current = !1, x && !s.current && c(mr);
    }, v = () => {
      s.current || (r(!0), c(mr));
    }, w = () => {
      a.current = !1;
    }, y = e.current;
    return c(sw), y == null || y.addEventListener("focusin", g), y == null || y.addEventListener("focusout", m), y == null || y.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", b, { passive: !0 }), u.addEventListener("pointerleave", S), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", g), y == null || y.removeEventListener("focusout", m), y == null || y.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", b), u.removeEventListener("pointerleave", S), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = _(t);
  return C(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(aw)));
  }, [t, c]), n;
}
const uw = [
  { id: "source", label: "原文", Icon: ch },
  { id: "compare", label: "对照", Icon: lh },
  { id: "translated", label: "译文", Icon: uh }
];
function dw(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function fw(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function hw({ state: e, busy: t, error: n }) {
  return n || (t ? "正在换过去…" : e === "making" ? "学习版正在生成" : e === "none" ? "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱" : "学习版：译文里夹着英文词，点词看意思");
}
function mw({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = uw.map(({ id: c, label: l, Icon: u }) => {
    const d = fw({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: Xo,
    active: a,
    disabled: s.busy,
    title: hw(s),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function pw({ study: e, onRead: t }) {
  const { state: n, error: r } = e;
  return n === "making" ? /* @__PURE__ */ L("span", { className: "reader-live-translation-toggle is-connecting", role: "status", children: [
    /* @__PURE__ */ h(Xo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "正在生成学习版…" })
  ] }) : n !== "failed" && n !== "fresh" ? null : /* @__PURE__ */ L(Q, { className: "reader-live-translation-toggle", title: n === "failed" ? "再生成一次" : "换到学习版，停在这一页", onClick: t, children: [
    /* @__PURE__ */ h(Xo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n === "failed" ? `${r.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读" })
  ] });
}
function gw({ liveTranslation: e = null, completion: t = null, study: n = null, onModeChange: r }) {
  if (e) {
    const o = dw(e.state);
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
            /* @__PURE__ */ h(dh, { ...xe, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(fh, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return n && ["making", "failed", "fresh"].includes(n.state) ? /* @__PURE__ */ h("div", { className: "reader-live-strip", "data-quiet": n.state === "making" ? void 0 : "true", children: /* @__PURE__ */ h(pw, { study: n, onRead: () => {
    n.choose(!0), r("translated");
  } }) }) : t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    Q,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(hh, { ...xe, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function yw(e) {
  var c;
  const t = Ve(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = _(null), i = lw(a, `${n} ${((c = e.study) == null ? void 0 : c.state) ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: mw({ ...e, sourceViewOnly: s }).map(({ key: l, label: u, Icon: d, active: f, disabled: b, title: S, pick: g }) => /* @__PURE__ */ L(Vr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${f ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": f,
              "aria-label": u,
              title: S,
              disabled: b,
              onClick: g,
              children: /* @__PURE__ */ h(d, { ...xe, "aria-hidden": !0 })
            }
          ),
          l === "compare" ? e.compareExtra : null
        ] }, l)) }),
        /* @__PURE__ */ h(gw, { liveTranslation: r, completion: o, study: e.study, onModeChange: e.onModeChange })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function bw({ children: e }) {
  const [t, n] = N(!1), r = _(null), o = () => n(!1);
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
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(gl, { ...xe, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function $t({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(Q, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(Q, { className: r, ...o, children: n });
}
const Nu = [];
function ww() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Nu;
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
function _i(e, t) {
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
function vw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function kw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Sw(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Tw(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Ew(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Mw(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function xw(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const so = Kt(null), Au = Kt(null);
function Rw({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(so.Provider, { value: r, children: n });
}
function je() {
  const e = Mt(so);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Pw = () => () => {
}, $i = () => Nu;
function Iw(e) {
  return Xt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Vt() {
  var t;
  const e = (t = Mt(so)) == null ? void 0 : t.store;
  return Xt((e == null ? void 0 : e.subscribe) ?? Pw, (e == null ? void 0 : e.getSnapshot) ?? $i, (e == null ? void 0 : e.getSnapshot) ?? $i);
}
function ot(e) {
  var s;
  const t = (s = Mt(so)) == null ? void 0 : s.store, n = Mt(Au);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  C(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), C(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Nw extends zf {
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
const Aw = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ie, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Nw, { id: n, children: /* @__PURE__ */ h(_w, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function _w({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Au.Provider, { value: r, children: n });
}
const $w = "a, sup.note-cite";
function oa({ body: e, onCite: t }) {
  return /* @__PURE__ */ h(Oh, { className: "reader-note-body", markdown: e, katexStylesheetUrl: Nl() || void 0, onCite: t });
}
function sa(e) {
  return /* @__PURE__ */ h(Ch, { katexStylesheetUrl: Nl() || void 0, ...e });
}
const Lt = "draft";
function pr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
const Lw = (e) => e.replace(/^[#>*\-\s]+/, "").replace(/^\[[ xX]\]\s+/, "").replace(/^\[!\w+\]\s*/, "").replace(/\[\[[^\]]*\]\]|<br\s*\/?>/g, "").replace(/[*_`$]/g, "").trim();
function aa(e, t = 40) {
  const n = e.split(`
`).map(Lw).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Cw({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [b, S] = N(0), g = $(() => S((T) => T + 1), []), m = _(t);
  m.current = t;
  const v = _(r);
  v.current = r, C(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let T = !0;
    return e.list(t).then(
      (M) => {
        T && (o(pr(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!T) return;
        const I = M instanceof Error ? M.message : String(M);
        u(I), f({ status: "failed", message: I });
      }
    ), () => {
      T = !1;
    };
  }, [e, t, n, b]);
  const w = (T) => {
    throw u(T instanceof Error ? T.message : String(T)), T;
  }, y = $(async (T, M, I, O = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const D = await e.create({ documentId: t, anchor: T, body: M, ...I ? { source: I } : {}, ...O ? { important: O } : {} }).catch(w);
    return m.current === t && o((B) => pr([...B.filter((z) => z.id !== D.id), D])), D;
  }, [e, t]), p = $(async (T, M) => {
    if (!e) return null;
    u("");
    const I = await e.update(t, T, { body: M }).catch(w);
    return m.current === t && o((O) => pr(O.map((D) => D.id === I.id ? I : D))), I;
  }, [e, t]), k = $(async (T, M) => {
    if (e) {
      if (T === Lt) {
        if (!i) return;
        const I = await y(i, M);
        c(null), a({ id: I.id, editing: !1 });
        return;
      }
      await p(T, M), a({ id: T, editing: !1 });
    }
  }, [e, i, y, p]), E = $(async (T) => {
    if (T === Lt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, T).catch(w), o((M) => M.filter((I) => I.id !== T)), a((M) => (M == null ? void 0 : M.id) === T ? null : M));
  }, [e, t]), x = $(async (T, M) => {
    const I = v.current.find((D) => D.id === T);
    if (!e || !I) return;
    const O = (D) => o((B) => pr(B.map((z) => z.id === T ? { ...z, anchor: D } : z)));
    u(""), O(M);
    try {
      await e.update(t, T, { anchor: M });
    } catch (D) {
      if (m.current !== t) return;
      O(I.anchor), u(`便签没挪成：${D instanceof Error ? D.message : String(D)}`);
    }
  }, [e, t]), R = $(async (T, M) => {
    if (!e) return;
    const I = (O) => o((D) => D.map((B) => B.id === T ? { ...B, important: O } : B));
    I(M);
    try {
      await e.update(t, T, { important: M });
    } catch (O) {
      throw I(!M), O;
    }
  }, [e, t]), A = $((T) => {
    c(T), a({ id: Lt, editing: !0 });
  }, []), P = $(() => {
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
      reload: g,
      create: y,
      save: k,
      updateBody: p,
      move: x,
      setImportant: R,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: A,
      close: P
    }),
    [e, r, s, i, l, d, g, y, k, p, x, R, E, A, P]
  );
}
function cs({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? Lt, [c, l] = N((e == null ? void 0 : e.body) ?? ""), [u, d] = N(!1);
  C(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (S) => {
    d(!0);
    try {
      await S();
    } catch {
    } finally {
      d(!1);
    }
  }, b = () => {
    c.trim() && f(() => r.save(i, c.trim()));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${aa(e.body)}` : "记一笔",
      onPointerDown: (S) => S.stopPropagation(),
      onKeyDown: (S) => {
        S.key === "Escape" && (S.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(yl, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(Pt, { ...Ce, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (S) => {
          S.preventDefault(), b();
        }, children: [
          /* @__PURE__ */ h(
            sa,
            {
              autoFocus: !0,
              rows: 5,
              value: c,
              placeholder: "记点什么",
              label: "笔记正文",
              onChange: l,
              onSubmit: b,
              onEscape: () => {
                c.trim() && c !== ((e == null ? void 0 : e.body) ?? "") ? b() : r.close();
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Q, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Q, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Ie, { children: [
          /* @__PURE__ */ h(oa, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Ds, { ...Ce, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(sr, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(Xn, { ...Ce, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Jr, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(bl, { ...Ce, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
const Ow = 4e3, _u = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function an(e, t = Ow) {
  const n = `${e || ""}`.trim();
  return n.length > t ? `${n.slice(0, t)}…` : n;
}
function Ur(e, t) {
  const n = e.sentences;
  if (!n) return `这一块的${t}：`;
  const r = n.from === n.to ? `第 ${n.from} 句` : `第 ${n.from}–${n.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${n.count} 句，只带了这几句）：` : "这几句的译文：";
}
function $u(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function Dw(e, t, n = "") {
  const r = [], o = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${n ? `《${n}》` : "一本书"}，${o}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", an(e.selection)), e.sourceText && r.push("", Ur(e, "原文"), an(e.sourceText)), e.translatedText && r.push("", Ur(e, "译文"), an(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${$u(e)}，第 ${e.page} 页）`), r.push(_u), r.join(`
`);
}
function DI(e, t, n, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${n}，第 ${e} 页）`,
      _u
    ].join(`
`)
  };
}
function Bw(e) {
  return e.map((t, n) => {
    const r = [`另外一处（${n + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", an(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(Ur(t, "原文"), an(t.sourceText)), t.translatedText && r.push(Ur(t, "译文"), an(t.translatedText))), t.itemId && r.push(`（${$u(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function BI(e, t, n = "", r, o = [], s) {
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
    preamble: Dw(e, t, n),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...o.length ? { extra: Bw(o) } : {},
    ...s ? { key: s } : {}
  };
}
function FI(e, t, n) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (o, s) => e.openSession({ ...o, jobId: t, ...n ? { conversationId: n.id } : {} }, s),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...n && r ? { conversationPreamble: () => r.contextText(n.id, n.documentId) } : {}
  };
}
function Lu(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Fw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Cu = 34, jr = 222, Ou = 372, Du = 60, zw = 10, Bn = { from: 44, least: 96, most: 150 }, ls = Bn.from + Bn.least, Hw = 600, Gn = (e) => e === "wide" || e === "split";
function Uw(e, t) {
  const n = Math.floor(e) - Bn.from, r = t ? e - Du >= jr ? Math.min(Ou, Math.max(jr, Math.floor(e) - ls)) : Cu : 0;
  return n - r >= Bn.least ? Math.min(Bn.most, n - r) : 0;
}
function _r(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - ls >= jr ? ls : Du, o = Math.min(Ou, Math.floor(e) - r);
  return o >= jr ? { room: "wide", side: t, width: o } : Math.floor(e) - zw >= Cu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function ao(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${lt}`);
  if (!e || !n) return _r(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= Hw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? _r(o.left - s.left, "left") : _r(s.right - o.right, "right", t);
}
function jw(e) {
  const t = e.getBoundingClientRect(), n = /* @__PURE__ */ new Set();
  for (const r of e.querySelectorAll('.reader-margin[data-room="wide"] [data-margin-key]')) {
    const { top: o, bottom: s } = r.getBoundingClientRect();
    s > t.top && o < t.bottom && n.add(r.dataset.marginKey);
  }
  return n;
}
function Li(e, t = null) {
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
function Ww(e, { at: t, gap: n, open: r }) {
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
function qw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Kw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const Xw = 16;
function Vw({ shellEl: e, comparing: t, pinned: n, fits: r }, { page: o, pane: s }) {
  var c;
  if (!e || (c = e.closest(".reader-stage")) != null && c.querySelector(":scope > .reader-book")) return !1;
  const a = e.querySelector(xt(o, t && n ? "translated" : s)) ?? (t ? null : e.querySelector(xt(o)));
  if (!a) return !1;
  if (Gn(ao(a).room)) return !0;
  const i = a.closest(`.${lt}`);
  return t || !r || !i || a.closest("[data-reader-spread]") ? !1 : i.clientWidth - a.getBoundingClientRect().width >= Bl + Xw;
}
const Fn = "ask:live", Yw = 3 * 6e4, Jw = 1200, gr = (e) => `margin:${e}`, Ci = { running: !1, failed: !1, question: "", draft: "" };
function Gw({ ask: e, view: t, open: n, setOpen: r, resetKey: o, activePanel: s }) {
  const [a, i] = N(null), [c, l] = N(!1), [u, d] = N(Ci), [f, b] = N(null), S = _(0), g = _(/* @__PURE__ */ new Map()), m = _({ ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f });
  m.current = { ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f };
  const v = $((H, X, J = []) => {
    var Ne;
    const { ask: ne, view: se, docked: ie } = m.current;
    if (ie || ((Ne = ne.view.conversation) == null ? void 0 : Ne.kind) === "side" || !Vw(se, H)) return null;
    const ve = ++S.current, ke = X[0] ? { x: X[0].x, y: X[0].y } : H.point, fe = (ce) => {
      const le = { ...ce, point: ke };
      return g.current.set(gr(ve), le), le;
    };
    return i({ serial: ve, anchor: fe(H), rects: X, before: J, stored: J.flatMap(({ messageId: ce }) => ce ?? []), asked: !1, unsaved: !1 }), ne.setPending(null), r(Fn), ne.openMain(), (ce) => i((le) => (le == null ? void 0 : le.serial) === ve ? { ...le, anchor: fe(ce) } : le);
  }, [r]), w = $(async () => {
    l(!0), await m.current.ask.openMain();
  }, []), y = $(() => {
    const { ask: H, live: X } = m.current;
    X && H.setPending(X.anchor), i((J) => J != null && J.unsaved ? J : null), r(null), l(!0);
  }, [r]), p = $(() => {
    l(!1), m.current.ask.setPending(null), m.current.progress.running || m.current.ask.close();
  }, []), k = $(() => r(null), [r]), E = _(s);
  C(() => {
    const H = s !== null && E.current === null;
    E.current = s, H && m.current.docked && p();
  }, [s, p]), C(() => {
    i(null), g.current.clear();
  }, [o]);
  const x = n === Fn;
  C(() => {
    if (!(a != null && a.serial)) return;
    const H = setTimeout(() => {
      m.current.open === Fn && !m.current.host && !m.current.docked && y();
    }, Jw);
    return () => clearTimeout(H);
  }, [a == null ? void 0 : a.serial, y]);
  const { running: R, failed: A, draft: P } = u, T = a !== null && (a.asked ? !a.unsaved || A : !P);
  C(() => {
    T && !x && !R && i(null);
  }, [T, x, R]);
  const M = e.visible && !c && !a && !R, { close: I } = e;
  C(() => {
    if (!M) return;
    const H = setTimeout(I, Yw);
    return () => clearTimeout(H);
  }, [M, I]), C(() => {
    e.visible || d(Ci);
  }, [e.visible]);
  const O = a ? gr(a.serial) : null, D = $((H) => {
    i((X) => X && H.key === gr(X.serial) ? { ...X, asked: !0, unsaved: !0 } : X);
  }, []), B = $((H, X) => {
    var ne, se;
    const J = (ne = X == null ? void 0 : X.context) == null ? void 0 : ne.key;
    return J ? (i((ie) => ie && gr(ie.serial) === J ? { ...ie, unsaved: !1, stored: [...ie.stored, ...H.filter(({ role: ve }) => ve === "user").map(({ message_id: ve }) => ve)] } : ie), ((se = g.current.get(J)) == null ? void 0 : se.point) ?? null) : null;
  }, []), z = W(
    () => c ? null : { host: f, serial: S.current, onExpand: y },
    [c, f, y, a == null ? void 0 : a.serial]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live: a,
    mark: O,
    margin: z,
    progress: u,
    setProgress: d,
    setHost: b,
    docked: c,
    opened: x && !c,
    start: v,
    openDock: w,
    expand: y,
    closeDock: p,
    collapse: k,
    onAsked: D,
    onStored: B
  };
}
async function Zw(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const Bu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim();
function Qw(e) {
  var o;
  const t = [], n = /* @__PURE__ */ new Map(), r = [...e].sort((s, a) => {
    var i, c;
    return (((i = s.stored) == null ? void 0 : i.seq) ?? 0) - (((c = a.stored) == null ? void 0 : c.seq) ?? 0);
  });
  for (const s of r) {
    const a = (o = s.stored) == null ? void 0 : o.conversationId, i = a ? n.get(a) : void 0, c = i == null ? void 0 : i[0].anchor;
    if (i && c && (c.itemId || c.selection) && Lu(c, s.anchor)) {
      i.push(s);
      continue;
    }
    const l = [s];
    t.push(l), a && n.set(a, l);
  }
  return t;
}
const $r = /* @__PURE__ */ new Map(), Fu = (e, t) => `${e}:${t.messageId ?? t.threadId ?? t.key}`;
function ev(e, t, n) {
  n && $r.set(Fu(e, { messageId: t, key: 0 }), n);
}
function zu({ mark: e, port: t, documentId: n, onCite: r }) {
  const o = Fu(n, e), [s, a] = N(() => $r.get(o) ?? null), [i, c] = N("");
  return C(() => {
    if ($r.has(o)) return;
    let l = !0;
    return Zw(t, n, e).then(
      (u) => {
        u && $r.set(o, u), l && a(u);
      },
      (u) => {
        l && c(u instanceof Error ? u.message : String(u));
      }
    ), () => {
      l = !1;
    };
  }, [o]), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Bu(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(oa, { body: s, onCite: r ?? void 0 }) }) : null,
    i || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: i ? `回答没读出来：${i}` : "这一问没有留下回答" }) : null
  ] });
}
function tv({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onFollow: i, onCite: c }) {
  return Qw(e).map((l) => {
    var p;
    const [u] = l, { page: d, pane: f, itemId: b, point: S, selection: g } = u.anchor, m = `ask:${u.messageId ?? u.threadId ?? u.key}`, v = Bu(u), w = g.trim(), y = () => {
      s(null), a(l[l.length - 1]);
    };
    return {
      key: m,
      kind: "ask",
      page: d,
      pane: f,
      y: ((p = S ?? t(b, f, d)) == null ? void 0 : p.y) ?? 0,
      title: v,
      ...l.length > 1 ? { meta: `问了 ${l.length} 句` } : {},
      label: `问过：${v.slice(0, 80)}`,
      ...l[l.length - 1].at ? { at: l[l.length - 1].at } : {},
      open: o === m,
      toggle: (k) => s(k ? m : null),
      body: () => /* @__PURE__ */ L(Ie, { children: [
        w ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: w }) : null,
        l.map((k) => /* @__PURE__ */ h(zu, { mark: k, port: n, documentId: r, onCite: c }, k.key)),
        /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
          u.threadId ? null : /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => i(l), children: "接着问" }),
          /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "在右边那一栏看整段对话，滚到这一问", onClick: y, children: "展开到右边" })
        ] })
      ] }),
      away: y
    };
  });
}
function nv({ place: e, setOpen: t, port: n, documentId: r, onCite: o }) {
  const { live: s, progress: a, opened: i, expand: c, setHost: l, docked: u } = e;
  if (!s) return [];
  const { page: d, pane: f, point: b } = s.anchor, S = s.rects[s.rects.length - 1], g = (s.asked ? a.question : a.draft) || "在这里提问";
  return [{
    key: Fn,
    kind: "ask",
    page: d,
    pane: f,
    y: (b == null ? void 0 : b.y) ?? 0,
    ...S ? { foot: { x: S.x, y: S.y + S.h } } : {},
    title: g,
    ...a.running && s.asked ? { meta: "在答" } : s.asked ? {} : { meta: "没发" },
    label: `正在问：${g.slice(0, 80)}`,
    fresh: !s.asked,
    stays: !0,
    open: i,
    // 右边那一栏开着时就在那里，点了不动。
    toggle: (m) => {
      u || t(m ? Fn : null);
    },
    body: () => /* @__PURE__ */ L(Ie, { children: [
      s.before.map((m) => /* @__PURE__ */ h(zu, { mark: m, port: n, documentId: r, onCite: o }, m.key)),
      /* @__PURE__ */ h("div", { className: "reader-margin-live", ref: l })
    ] }),
    away: c
  }];
}
function rv({ live: e, page: t, pane: n, width: r, height: o }) {
  if (e.anchor.page !== t || e.anchor.pane !== n || !e.rects.length) return null;
  const { selection: s, itemId: a } = e.anchor, i = !s && a ? "" : void 0;
  return /* @__PURE__ */ h("div", { className: "reader-ask-spot", "aria-hidden": !0, children: e.rects.map((c, l) => /* @__PURE__ */ h("span", { "data-block": i, style: { left: c.x * r, top: c.y * o, width: c.w * r, height: c.h * o } }, l)) });
}
const ov = "retainpdf:reader:favorites:v1:", sv = 500, ia = 2e3;
function ca() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Hu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ov}${t}` : "";
}
function av(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ia), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function zn(e, t = ca()) {
  const n = Hu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = av(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const us = /* @__PURE__ */ new Set();
function iv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return us.add(n), () => {
    us.delete(n);
  };
}
function Uu(e, t, n) {
  const r = Hu(e), o = t.slice(0, sv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...us]) s(e);
  return o;
}
function cv(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, ia);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function lv(e, t, { storage: n = ca(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = dv } = {}) {
  const s = zn(e, n), a = `${t.text || ""}`.trim().slice(0, ia), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || cv(s, a, i) ? s : Uu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function uv(e, t, n = ca()) {
  return Uu(e, zn(e, n).filter((r) => r.id !== t), n);
}
function dv() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function fv(e) {
  const [t, n] = N(() => zn(e));
  C(() => (n(zn(e)), iv(e, () => n(zn(e)))), [e]);
  const r = $(
    (s) => n(lv(e, s)),
    [e]
  ), o = $((s) => n(uv(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const In = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function hv(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = $(() => l((g) => g + 1), []), d = _(0);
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
        const v = (m == null ? void 0 : m.status) === 404;
        i(v ? { status: "ready", message: "" } : { status: "failed", message: In(m) }), v || s(`高亮没读出来：${In(m)}`);
      }
    ), () => {
      g = !0;
    };
  }, [e, t, c]), C(() => {
    if (!o) return;
    const g = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(g);
  }, [o]);
  const f = $(async (g) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...g, important: g.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((v) => [...v, m]);
    try {
      const v = await e.create(t, g);
      return r((w) => w.map((y) => y.id === m.id ? v : y)), v;
    } catch (v) {
      return r((w) => w.filter((y) => y.id !== m.id)), s(In(v)), null;
    }
  }, [e, t]), b = $(async (g, m) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    const v = (w) => r((y) => y.map((p) => p.id === g ? { ...p, important: w } : p));
    v(m);
    try {
      return await e.update(t, g, { important: m }), !0;
    } catch (w) {
      return v(!m), s(In(w)), !1;
    }
  }, [e, t]), S = $(async (g) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    let m;
    r((v) => (m = v.find((w) => w.id === g), v.filter((w) => w.id !== g)));
    try {
      return await e.remove(t, g), !0;
    } catch (v) {
      return (v == null ? void 0 : v.missing) === "highlight" ? !0 : (m && r((w) => [...w, m]), s(In(v)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, setImportant: b, remove: S, error: o, load: a, reload: u }), [n, f, b, S, o, a, u]);
}
const Hn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function ju(e, t) {
  const n = Hn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Hn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Wu(e) {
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
function mv({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((a) => {
    var c;
    const i = t.find((l) => !r.has(l.id) && ju(l, a)) ?? null;
    return i && r.add(i.id), {
      key: `highlight:${a.id}`,
      kind: "highlight",
      page: a.page,
      pane: a.pane,
      y: ((c = a.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: Hn(a.text),
      body: (i == null ? void 0 : i.body) ?? "",
      important: a.important === !0 || (i == null ? void 0 : i.important) === !0,
      highlight: a,
      note: i,
      favorite: null
    };
  });
  for (const a of t)
    r.has(a.id) || o.push({
      key: `note:${a.id}`,
      kind: "note",
      page: a.anchor.page,
      pane: a.anchor.pane,
      y: ((s = a.anchor.point) == null ? void 0 : s.y) ?? 0,
      quote: Hn(a.anchor.selectedText),
      body: a.body,
      important: a.important === !0,
      highlight: null,
      note: a,
      favorite: null
    });
  for (const a of n)
    o.push({
      key: `favorite:${a.id}`,
      kind: "favorite",
      page: a.page,
      pane: a.pane,
      y: 0,
      quote: Hn(a.text),
      body: "",
      important: !1,
      highlight: null,
      note: null,
      favorite: a
    });
  return o.sort((a, i) => a.page - i.page || a.y - i.y || ds(a).localeCompare(ds(i)));
}
const ds = ({ highlight: e, note: t, favorite: n }) => (e == null ? void 0 : e.createdAt) || (t == null ? void 0 : t.createdAt) || (n == null ? void 0 : n.createdAt) || "";
function pv(e, t = "") {
  const n = t.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((r) => {
    const o = `${r.quote}
${r.body}`.toLowerCase();
    return n.every((s) => o.includes(s));
  });
}
function gv(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function yv(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
const zI = "page", bv = "retainpdf:reader:annotation-draft:v1:", Oi = /* @__PURE__ */ new Map();
function wv(e) {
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
function vv(e) {
  const t = Oi.get(e);
  if (t) return t;
  const n = `${bv}${e}:`, r = e ? wv(n) : /* @__PURE__ */ new Map(), o = {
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
  return Oi.set(e, o), o;
}
const Mo = (e, t) => e.trim() === t.trim();
function kv({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = vv(e), b = _({ documentId: e, annotations: n, notesLoad: r });
  b.current = { documentId: e, annotations: n, notesLoad: r };
  const S = _(/* @__PURE__ */ new Map()), g = _(/* @__PURE__ */ new Map()), m = _(/* @__PURE__ */ new Map()), v = _(/* @__PURE__ */ new Set()), w = $((E) => {
    const { key: x } = E, R = () => g.current.has(x) ? g.current.get(x) : (b.current.annotations.find((M) => M.key === x) ?? E).note, A = async () => {
      const M = f.get(x);
      if (!M || v.current.has(x)) return;
      const I = R(), O = (I == null ? void 0 : I.body) ?? "";
      let D = M.text.trim(), B = !1;
      if (!(Mo(D, M.base) && !m.current.has(x)) && !Mo(D, O)) {
        if (O.trim() && !Mo(O, M.base) && O.trim() !== m.current.get(x) && (D = D ? `${O.trim()}

${D}` : O.trim(), B = !0), I)
          D ? g.current.set(x, await a(I.id, D)) : E.highlight && (await i(I), g.current.set(x, null));
        else if (D && E.highlight) {
          const { status: X } = b.current.notesLoad;
          if (b.current.documentId === e && X !== "ready") throw new Error(X === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(x, await s(Wu(E.highlight), D));
        }
        m.current.set(x, D);
      }
      const H = f.get(x);
      H && H.text !== M.text ? f.set(x, { text: B ? `${D}

${H.text}` : H.text, base: D }) : f.set(x, null), B && d((X) => ({ ...X, [x]: (X[x] ?? 0) + 1 }));
    }, P = (S.current.get(x) ?? Promise.resolve()).catch(() => {
    }).then(A).then(
      () => l((M) => {
        if (!(x in M)) return M;
        const { [x]: I, ...O } = M;
        return O;
      }),
      (M) => {
        throw l((I) => ({ ...I, [x]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    S.current.set(x, P);
    const T = () => {
      S.current.get(x) === P && (S.current.delete(x), g.current.delete(x));
    };
    return P.then(T, T), P;
  }, [e, f, s, a, i]), y = $(async (E) => {
    v.current.add(E.key);
    const x = S.current.get(E.key);
    if (!x) return E.note;
    let R = E.note;
    return await x.catch(() => {
    }).then(() => {
      g.current.has(E.key) && (R = g.current.get(E.key));
    }), R;
  }, []), p = $((E, x) => {
    if (!x) {
      v.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: R, ...A }) => A);
  }, [f]), k = t && o && r.status === "ready";
  return C(() => {
    if (k)
      for (const E of f.keys()) {
        const x = b.current.annotations.find((R) => R.key === E);
        x && w(x).catch(() => {
        });
      }
  }, [k, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: w, close: y, closed: p }), [f, c, u, w, y, p]);
}
function Sv(e) {
  const [t, n] = N(() => os(e));
  return C(() => (n(os(e)), Ny((r) => n(Iy(e, r)))), [e]), t;
}
const Tv = 6e3;
function Ev(e) {
  const [t, n] = N(null), r = _(0), o = _(e);
  o.current = e, C(() => n(null), [e]), C(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Tv);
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
const gt = "annotations", Di = { query: "", filter: "all" }, qu = Kt(null);
function yt() {
  const e = Mt(qu);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Mv() {
  var e;
  try {
    const t = tt();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function xv({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = je(), a = W(Mv, []), i = hv(a.highlights, t), c = Cw({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = fv(n), f = W(
    () => mv({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), b = Sv(n), [S, g] = N(Di), m = o === gt;
  C(() => {
    m || g(Di);
  }, [m, n]);
  const v = _(0), w = _({}), [y, p] = N(null), [k, E] = N(null), [x, R] = N(null), { removed: A, offerUndo: P, undo: T } = Ev(n), [M, I] = N(""), [O, D] = N(null), [B, z] = N(!1), H = W(() => ({ host: O, setHost: D, taken: B, setTaken: z }), [O, B]);
  C(() => {
    p(null), E(null), R(null), I("");
  }, [n]), C(() => {
    if (!M) return;
    const me = setTimeout(() => I(""), 4e3);
    return () => clearTimeout(me);
  }, [M]);
  const X = $((me, Se) => {
    v.current += 1, p({ key: me, from: Se, serial: v.current });
  }, []), { close: J, open: ne } = c, se = $((me) => {
    R(me), me && (J(), E(null));
  }, [J]);
  C(() => {
    (ne || k) && R(null);
  }, [ne, k]);
  const ie = W(() => ({ open: x, setOpen: se }), [x, se]), ve = $((me) => {
    var pe;
    const Se = `highlight:${me.id}`;
    J(), E(Se);
    const we = (pe = s == null ? void 0 : s.closest(".reader-stage")) != null && pe.querySelector(":scope > .reader-book") ? null : s;
    !m && we && Gn(ao(we.querySelector(xt(me.page, me.pane))).room) || (X(Se, "page"), r(gt));
  }, [r, X, m, s, J]), ke = !!(a.notes && t), { create: fe, updateBody: Ne, setImportant: ce, remove: le } = c, Ee = $(async (me) => {
    await le(me.id);
    const Se = i.highlights.some((we) => ju(me, we)) ? "批注" : "笔记";
    P(Se, async () => {
      await fe(me.anchor, me.body, me.source, me.important);
    });
  }, [i.highlights, le, fe, P]), K = kv({
    documentId: t,
    canWrite: ke,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: fe,
    updateBody: Ne,
    removeNote: Ee
  }), { add: ae, setImportant: re, remove: be } = i, Y = $(async ({ highlight: me, note: Se }, we) => {
    me && me.important !== we && !await re(me.id, we) || !Se || Se.important === we || me && we || await ce(Se.id, we).catch((pe) => I(`没标成：${pe instanceof Error ? pe.message : String(pe)}`));
  }, [re, ce]), { drafts: F, close: te, closed: q } = K, U = $(async (me) => {
    var ye;
    const { key: Se, highlight: we, favorite: pe } = me;
    if (pe) {
      d(pe.id), P("收藏", async () => u(pe));
      return;
    }
    let Z = !1;
    try {
      const ue = await te(me);
      if (!we) {
        ue && await Ee(ue), Z = !0;
        return;
      }
      const _e = ((ye = F.get(Se)) == null ? void 0 : ye.text.trim()) || (ue == null ? void 0 : ue.body) || "";
      ue && await le(ue.id);
      const Re = (ue == null ? void 0 : ue.anchor) ?? Wu(we);
      Z = await be(we.id);
      let He = !Z;
      if (!Z && !ue) return;
      P(Z ? "高亮" : "批注", async () => {
        const { id: Ue, createdAt: qe, ...Ke } = we;
        if (!He && !await ae(Ke)) throw new Error("高亮没存成");
        He = !0, _e && await fe(Re, _e, ue == null ? void 0 : ue.source, ue == null ? void 0 : ue.important);
      });
    } catch (ue) {
      throw I(`没删成：${ue instanceof Error ? ue.message : String(ue)}`), ue;
    } finally {
      q(Se, Z);
    }
  }, [d, u, Ee, be, le, ae, fe, P, F, te, q]), ee = $(async (me) => {
    const Se = f.find(({ note: we }) => (we == null ? void 0 : we.id) === me);
    Se != null && Se.note ? Se.highlight ? await Ee(Se.note) : await U(Se) : await le(me);
  }, [f, le, Ee, U]), de = W(() => ({ ...c, remove: ee }), [c, ee]), ge = !!(a.highlights && t), $e = W(
    () => ({ canHighlight: ge, canWrite: ke, highlights: i, notes: de, annotations: f, focus: y, point: X, find: S, setFind: g, copies: b, editing: k, setEditing: E, annotate: ve, saver: K, setImportant: Y, remove: U, removed: A, undo: T, offerUndo: P, top: H, margin: ie, problem: M, bridge: w }),
    [ge, ke, i, de, f, y, X, S, b, k, ve, K, Y, U, A, T, P, H, ie, M]
  );
  return /* @__PURE__ */ h(qu.Provider, { value: $e, children: e });
}
const Rv = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(xv, { children: /* @__PURE__ */ h(Aw, { extensions: t }) });
});
function Ku([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Pv(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Xu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Ku(o, t));
}
function Iv(e, t, n = 0.06) {
  var S, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (S = e.sentenceBoxes) != null && S.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, v) => m - v), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), b = Math.max(0, i - d);
  return { left: f, top: b, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - b };
}
function Nv(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Av = 4200, _v = 314, $v = 1.1;
function Lv(e) {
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
function Cv({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  C(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Iv(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(_v, Math.round(s.width * r.width * $v));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(wn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Xu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Nv(i, s) }, c))
  ] });
}
function Ov({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = _(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function Dv({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = _(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = _(/* @__PURE__ */ new Map()), f = _(() => null);
  f.current = (w) => {
    var p, k;
    const y = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((p = et(y, r, "source")) == null ? void 0 : p.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((E) => E.page === w.page)) ?? null;
  };
  const b = _(() => null);
  b.current = (w, y) => {
    const p = w.itemId ? n.find((x) => x.itemId === w.itemId) : null, k = et(p, r, "translated"), E = k && k.box.page === y ? Qe(k, 1, 1) : null;
    return E ? [E] : null;
  };
  const S = $(async (w) => {
    const y = f.current(w);
    if (y || !w.page || !s) return y;
    const p = w.page;
    return d.current.has(p) || d.current.set(p, s.getPage(p).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(p);
  }, [s]);
  C(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), Av);
    return () => clearTimeout(w);
  }, [c]), C(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = $((w) => {
    const y = Pv(w, a);
    if (!y) return;
    const { pane: p, page: k } = y;
    o(k, p, "出处");
    const E = Date.now();
    if (p === "translated") {
      const x = b.current(w, k);
      x ? l({ pane: p, page: k, boxes: x, serial: E }) : S(w).then((R) => l({ pane: p, page: k, boxes: R && w.blockBox ? [Ku(w.blockBox, R)] : [], serial: E }));
      return;
    }
    S(w).then((x) => l({ pane: p, page: k, boxes: Xu(w, x), serial: E }));
  }, [o, S, a]), m = $(async (w) => {
    let y = i.current.get(w);
    !y && u && t && ([y] = await u(t, [w]).catch(() => []), y && i.current.set(w, y)), y && g(y);
  }, [u, t, g]);
  return { citations: W(() => u && t ? {
    resolve: async (w) => {
      const y = await u(t, w);
      for (const p of y) i.current.set(p.ref, p);
      return y.map(Lv);
    },
    open: (w) => {
      const y = i.current.get(w.ref);
      y && g(y);
    },
    preview: s ? (w) => {
      const y = i.current.get(w.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Cv, { pdf: s, citation: y, sizeOf: S }) : null;
    } : void 0
  } : void 0, [u, t, g, s, S]), flash: c, openRef: u && t ? m : null };
}
const Bv = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Bi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Fv(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Bv, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => zv(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function zv(e) {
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
    t += Bi.test(o) || Bi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Hv = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Fi(e) {
  return Hv.test(e);
}
function Uv(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function jv(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Fi(c.text) || Uv(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Fi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Wv(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? zi(a) : null;
    i && qv(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = zi(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function zi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function qv(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const fs = ".textLayer, .reader-layout-page, .reader-html-page", yr = ".reader-layout-page", Hi = "svg.reader-layout-math";
function hs(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Kv(e) {
  var t, n;
  return ((t = hs(e.startContainer)) == null ? void 0 : t.closest(fs)) ?? ((n = hs(e.endContainer)) == null ? void 0 : n.closest(fs)) ?? null;
}
const Xv = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Vv = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Yv(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Hi}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, b;
    if (l.matches(Hi))
      u = `$${l.getAttribute("data-tex") || ""}$`, b = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", m = l.firstChild;
      let v = 0, w = g.length;
      m && m === e.startContainer && (v = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = g.slice(v, w), b = l.getAttribute("y");
      let y = 0;
      try {
        y = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        y = 0;
      }
      f = d + y, v > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const S = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && S !== o) n += `

`;
    else if (r !== null && b !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && Xv.test(n) && Vv.test(u) && (n += " ");
    }
    n += u, r = b, o = S, s = f;
  }
  return n;
}
function Jv(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = hs(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(yr)) ?? (n != null && n.querySelector(yr) ? n : null);
  if (r) {
    const o = r.matches(yr) ? [r] : [...r.querySelectorAll(yr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Yv(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Vu(e) {
  return Fv(Jv(e));
}
const Gv = 4e3;
function Zv(e, t, n) {
  if (e.length) {
    const o = Qg(e, n), s = o ? Qs(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ui(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Oe}]`)) ?? null;
  return r ? { text: Vu(e).slice(0, Gv), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function io(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = et(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = Qe(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Qv({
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
  const c = Number(e.getAttribute(Oe)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(De) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, b = (r ? s.find((S) => S.itemId === r) ?? null : null) ?? (d ? io(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (b == null ? void 0 : b.itemId) ?? null,
    selection: o,
    sourceText: `${(b == null ? void 0 : b.source.text) || (b == null ? void 0 : b.markdown) || ""}`.trim(),
    translatedText: `${(b == null ? void 0 : b.translatedBlockText) || (b == null ? void 0 : b.translated.text) || ""}`.trim(),
    section: Zv(a, s, (b == null ? void 0 : b.source.page) ?? c),
    point: d
  };
}
const e0 = 50, ms = 1, t0 = 200;
function n0(e, t) {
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
function ji(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Wi(e, t, n) {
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
const r0 = 8;
function qi(e, t) {
  const n = ji(e), r = ji(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Wi(n.chars, r, !1), a = Wi(n.chars, r, !0), i = Math.min(r0, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function Ki(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function o0(e, t, n, r, o, s = 0) {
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
    for (const [d, f, b, S] of u.boxes) {
      const g = i < f ? f - i : i > S ? i - S : 0, m = a < d ? d - a : a > b ? a - b : 0, v = g * 4 + m;
      (!c || v < c.distance) && (c = { index: u.index, distance: v });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function s0(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - ms), s = Math.min(r, n[1] + ms);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function a0(e, t, n) {
  if (e.selection) {
    const a = qi(e.sourceText, e.selection);
    if (a) return Ki(t, a, "source");
    const i = t.every((c) => c.translated) ? qi(e.translatedText, e.selection) : null;
    return i ? Ki(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = o0(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const i0 = 1200;
function Xi(e, t, n = i0) {
  return Promise.race([c0(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function c0(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < t0) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Yr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + ms || i > e0 || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (S, g) => `${e.itemId}#${g + 1}`), l = n0(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((S) => ({ ...S, translated: null })), d = et(s, o, e.pane), f = d ? Qe(d, 1, 1) : null, b = a0(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return b ? s0(e, u, b) : e;
  } catch {
    return e;
  }
}
async function la(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return ub(s, t, r);
  const a = o ?? document.querySelector(`[${De}="${n}"] [${Oe}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return db(a, r);
}
function l0(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Oe}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Oe)) || 0, i = (o.closest(`[${De}]`) ?? o).getAttribute(De) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Yu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), s = _(null), a = _(null);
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
      return l0(l, u);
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
        const f = lb(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
function u0({ pdfDocuments: e, loadTranslatedPdf: t, currentPage: n, visibleMode: r, pending: o, anchorAt: s, openAsk: a, openDock: i }) {
  const c = _(e);
  c.current = e;
  const l = _(t);
  l.current = t;
  const u = $(async ({ page: R, pane: A, region: P, canvas: T }) => {
    const M = await la({ ...c.current, loadTranslated: () => {
      var I;
      return ((I = l.current) == null ? void 0 : I.call(l)) ?? Promise.resolve(null);
    } }, { page: R, pane: A, region: P, canvas: T });
    return new File([M], fb(R, P), { type: "image/png" });
  }, []), [d, f] = N(null), b = _(o);
  b.current = o;
  const S = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(mh, { ...Ce, "aria-hidden": !0 }),
    run: () => {
      const R = b.current, A = (R == null ? void 0 : R.pane) || (r === "translated" ? "translated" : "source");
      return u({ page: (R == null ? void 0 : R.page) || n() || 1, pane: A, region: oo });
    }
  }], [u, n, r]), [g, m] = N(!1), [v, w] = N(""), y = $(async (R) => {
    m(!1), w("");
    try {
      const A = await u(R), P = s(R.point.target, R.point.x, R.point.y, "");
      f((D) => ({ id: ((D == null ? void 0 : D.id) || 0) + 1, files: [A] }));
      const { left: T, top: M, width: I, height: O } = R.region;
      P ? a({ ...P, itemId: null, sourceText: "", translatedText: "" }, [{ x: T, y: M, w: I, h: O }]) : i();
    } catch (A) {
      w(A instanceof Error ? A.message : String(A));
    }
  }, [u, s, a, i]), p = $(() => m(!1), []), k = $(() => {
    w(""), m((R) => !R);
  }, []), E = $(() => {
    w(""), m(!0);
  }, []);
  return { attachTools: S, attachRequest: d, cropping: g, startCrop: E, toggleCrop: k, cropOverlay: g || v ? /* @__PURE__ */ L(Ie, { children: [
    g ? /* @__PURE__ */ h(Yu, { onDone: (R) => void y(R), onCancel: p }) : null,
    v ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => w(""), children: [
      "截图没成：",
      v
    ] }) : null
  ] }) : null };
}
const Vi = 5e4, d0 = 2e4;
function xo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function HI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function f0(e, t = null) {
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
function h0(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ju(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function UI(e, t) {
  var r;
  const n = Ju(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function jI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function m0(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? p0(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function p0(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function g0(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = m0(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: h0(o.selection, n),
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
function y0(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: xo(e.question.text, Vi), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: xo(e.answer.text, Vi),
      thought: e.answer.thought ? xo(e.answer.thought, d0) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function b0(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function w0(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function v0(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function k0(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const S0 = 50, Gu = 2, Ro = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function T0() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Yi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function E0({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(Ro), [l, u] = N(!1), [d, f] = N(""), [b, S] = N("idle"), [g, m] = N(null), [v, w] = N(0), [y, p] = N([]), k = $((K) => {
    m(K), p([]);
  }, []), E = $((K) => p((ae) => [...ae, K].slice(-Gu)), []), [x, R] = N(() => /* @__PURE__ */ new Map()), A = _(/* @__PURE__ */ new Set()), P = _(/* @__PURE__ */ new Map()), T = (K) => {
    if (!K) return null;
    const ae = P.current.get(K);
    return ae || (M.current.records.some((re) => re.message_id === K) ? K : null);
  }, M = _(i);
  M.current = i;
  const I = _(t);
  I.current = t;
  const O = _(0), D = $(async (K, ae, re, be = []) => {
    if (!r) return;
    const Y = await r.messages(K.conversation_id, { limit: S0, ...re ? { beforeSeq: re } : {} }), F = [...Y.messages, ...be];
    O.current += 1;
    const te = {
      conversation: K,
      main: ae ?? K,
      records: F,
      compactions: Y.compactions || [],
      hasMore: Y.has_more,
      key: `${K.conversation_id}:${O.current}`,
      initial: g0(F, Y.compactions || [], I.current.documentId)
    };
    M.current = te, c(te);
  }, [r]), B = $(async () => {
    a(!0);
    const K = M.current.conversation;
    if (!(!r || (K == null ? void 0 : K.kind) === "main" && K.status !== "archived")) {
      u(!0), f("");
      try {
        const ae = await r.main(I.current.documentId || void 0);
        await D(ae, ae);
      } catch (ae) {
        f(ae instanceof Error ? ae.message : String(ae));
      } finally {
        u(!1);
      }
    }
  }, [r, D]), z = $((K) => {
    k(K), B();
  }, [B]), H = _(t.documentId);
  C(() => {
    H.current !== t.documentId && (H.current = t.documentId, M.current = Ro, c(Ro), k(null), R(/* @__PURE__ */ new Map()), P.current.clear(), s && B());
  }, [t.documentId, s, B]);
  const X = $(async () => {
    const K = M.current, ae = K.records[0];
    if (!(!K.conversation || !ae || !K.hasMore)) {
      u(!0);
      try {
        await D(K.conversation, K.main, ae.seq, K.records);
      } finally {
        u(!1);
      }
    }
  }, [D]), J = $(async (K) => {
    const ae = () => M.current.records.some((re) => re.message_id === K);
    for (let re = 0; re < 20 && !ae() && M.current.hasMore; re += 1) await X();
    for (const [re, be] of P.current) if (be === K) return re;
    return ae() ? K : null;
  }, [X]), ne = $(async (K) => {
    const re = M.current.conversation;
    if (!r || !re) return;
    for (const U of K.memoryIds) A.current.add(U);
    let be = K.memoryIds;
    if (!be.length && o && K.startedAt) {
      const U = w0(
        await o.list({ source_conversation_id: re.conversation_id, created_after: b0(K.startedAt) }).catch(() => []),
        A.current
      );
      for (const de of U) A.current.add(de.id);
      be = U.map((de) => de.id);
      const ee = K.answerId;
      U.length && ee && R((de) => new Map(de).set(ee, U));
    }
    const Y = y0({ ...K, memoryIds: be }, I.current.documentId, T0(), T(K.editedFrom));
    let F;
    try {
      F = await r.append(re.conversation_id, Y);
    } catch (U) {
      if (re.kind !== "side" || !/ask_conversation_not_open/.test(Yi(U))) throw U;
      await r.reopen(re.conversation_id), F = await r.append(re.conversation_id, Y);
    }
    const [te, q] = F.messages;
    K.questionId && te && P.current.set(K.questionId, te.message_id), K.answerId && q && P.current.set(K.answerId, q.message_id), c((U) => {
      var ee;
      return ((ee = U.conversation) == null ? void 0 : ee.conversation_id) === re.conversation_id ? { ...U, conversation: F.conversation, records: [...U.records, ...F.messages] } : U;
    }), n == null || n(F.messages, K), F.compaction_due && re.kind === "main" && r.compact(re.conversation_id).then(() => w((U) => U + 1), () => {
    });
  }, [r, o, n]), se = $(async (K) => {
    const ae = M.current.conversation, re = T(K);
    if (!r || !ae || !re) return null;
    try {
      await r.supersede(ae.conversation_id, re);
    } catch (F) {
      if (!/ask_message_superseded/.test(Yi(F))) throw F;
    }
    const be = M.current.records.find((F) => F.message_id === re), Y = M.current.records.findIndex((F) => F.message_id === re);
    return c((F) => ({ ...F, records: F.records.map((te, q) => q >= Y && Y >= 0 && !te.superseded_at ? { ...te, superseded_at: "now" } : te) })), (be == null ? void 0 : be.selection) ?? null;
  }, [r]), ie = $((K) => {
    ne(K).catch((ae) => f(`这一轮没存上：${ae instanceof Error ? ae.message : String(ae)}`));
  }, [ne]), ve = $(async (K) => {
    var be;
    const ae = M.current, re = ae.main;
    if (!(!r || !re || ((be = ae.conversation) == null ? void 0 : be.kind) !== "main")) {
      f("");
      try {
        const Y = v0(ae.records, K), F = await r.fork({
          parent_id: re.conversation_id,
          ...Y ? { forked_from_message_id: Y } : {},
          title: k0(K.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await D(F, re);
      } catch (Y) {
        f(`开不了副对话：${Y instanceof Error ? Y.message : String(Y)}`);
      }
    }
  }, [r, D]), ke = $(async (K) => {
    const ae = M.current.main;
    if (r)
      try {
        await D(await r.get(K), ae);
      } catch (re) {
        f(`打不开副对话：${re instanceof Error ? re.message : String(re)}`);
      }
  }, [r, D]), fe = $(async () => {
    const K = M.current.main;
    K && await D(K, K).catch(() => {
    });
  }, [D]), Ne = $(async () => {
    const K = M.current.conversation;
    if (!(!r || (K == null ? void 0 : K.kind) !== "side")) {
      S("busy");
      try {
        await r.close(K.conversation_id), S("idle"), await fe();
      } catch {
        S("failed");
      }
    }
  }, [r, fe]), ce = $(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), le = $(async (K) => {
    f(""), k(null);
    try {
      await D(K, M.current.main);
    } catch (ae) {
      f(`打不开这个对话：${ae instanceof Error ? ae.message : String(ae)}`);
    }
  }, [D, k]), Ee = $(async () => {
    const K = M.current.main;
    if (!r || !K) return;
    await r.archive(K.conversation_id);
    const ae = await r.main(I.current.documentId || void 0);
    await D(ae, ae);
  }, [r, D]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: g,
    compacted: v,
    setPending: k,
    extras: y,
    addExtra: E,
    closingSide: b,
    notices: x,
    persistent: !!r,
    openMain: B,
    ask: z,
    close: $(() => a(!1), []),
    loadEarlier: X,
    locate: J,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: T,
    onTurn: ie,
    rewrite: se,
    fork: ve,
    openSide: ke,
    backToMain: fe,
    closeSide: Ne,
    archiveMain: Ee,
    listArchived: ce,
    viewArchived: le,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ji(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = f0({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text, at: e.created_at, stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function M0({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = _(0), i = _(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  C(() => {
    var b, S;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && s((m) => [...m, ...g]);
    };
    return (b = e.threads) == null || b.list(t).then(
      (g) => f(g.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title, at: m.updatedAt }))),
      () => {
      }
    ), (S = e.conversations) == null || S.bookMessages(t).then(
      (g) => f(g.map((m) => Ji(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = $((d, f = null) => {
    const b = d.filter((S) => !S.document_id || S.document_id === t).map((S) => Ji(S, c(), i.current)).filter((S) => !!S).map((S) => f ? { ...S, anchor: { ...S.anchor, point: f } } : S);
    b.length && s((S) => [...S.filter((g) => !b.some((m) => m.messageId === g.messageId)), ...b]);
  }, [t]), u = $((d) => s((f) => f.filter((b) => b.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Zu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Qu(e.getRangeAt(0));
}
function Qu(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(fs);
    if (!c) continue;
    const l = c.closest(`.${lt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const b = Math.max(f.left, u.left), S = Math.min(f.right, u.right);
        S - b > 0.5 && r.push({ left: b, top: f.top, right: S, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Wv(r);
}
const br = (e) => Math.min(1, Math.max(0, e));
function ed(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = br((r.left - a.left) / a.width), c = br((r.top - a.top) / a.height), l = { x: i, y: c, w: br((r.right - a.left) / a.width) - i, h: br((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Ht(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Qr)) || 0;
  return {
    page: Number(e.getAttribute(Oe)) || 0,
    pane: e.getAttribute(De) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function cr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Zu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Oe}][${De}]`)) {
    const s = Ht(o);
    s && r.push(s);
  }
  return ed(n, r);
}
function x0(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function R0(e, t, n) {
  var o;
  const r = Ju(e);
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
function P0({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(ar, { ...Ce, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function I0({ saved: e, onShow: t, onDone: n }) {
  return C(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(ar, { ...Ce, "aria-hidden": !0 }),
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
const N0 = pn(() => import("./ReaderAskPanel-CxaoEUgg.js"));
function A0({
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
  jumpToBlock: b,
  pdfDocuments: S,
  loadTranslatedPdf: g,
  currentPage: m,
  visibleMode: v,
  activePanel: w = null,
  panelHost: y = null,
  marginView: p,
  margin: k,
  bridge: E
}) {
  var Te, Me;
  const x = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), R = $((j, oe, G) => {
    const he = j ? s.find((wt) => wt.itemId === j) : null, Pe = he ? et(he, a, oe) : null, rt = Pe && Pe.box.page === G ? Qe(Pe, 1, 1) : null;
    return rt ? { x: rt.left, y: rt.top } : null;
  }, [s, a]), A = M0({ port: e, documentId: n, resetKey: l, pointOf: R }), P = _(null), T = E0({ port: e, book: x, onAppended: (j, oe) => {
    var Pe;
    const [G, he] = j;
    G && he && ev(n, G.message_id, he.text), A.addRecords(j, (Pe = P.current) == null ? void 0 : Pe.call(P, j, oe));
  } }), M = Gw({ ask: T, view: p, open: k.open, setOpen: k.setOpen, resetKey: l, activePanel: w });
  P.current = M.onStored;
  const I = Dv({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: S.source, visibleMode: v }), [O, D] = N(null), [B, z] = N(null), H = $(
    (j, oe, G, he) => Qv({
      pageElement: (j == null ? void 0 : j.closest(`[${Oe}]`)) ?? null,
      clientX: oe,
      clientY: G,
      itemId: c(),
      selection: he,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), X = $(() => {
    var oe;
    const j = Ui(((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : H(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [H]), J = $((j) => {
    var Pe;
    if (j.selection) return ((Pe = cr().find(({ page: rt, pane: wt }) => rt === j.page && wt === j.pane)) == null ? void 0 : Pe.rects) ?? [];
    const oe = j.itemId ? s.find((rt) => rt.itemId === j.itemId) : null, G = oe ? et(oe, a, j.pane) : null, he = G && G.box.page === j.page ? Qe(G, 1, 1) : null;
    return he ? [{ x: he.left, y: he.top, w: he.width, h: he.height }] : [];
  }, [s, a]), [ne, se] = N(null), [ie, ve] = N(null), ke = _({ visible: M.docked, pending: T.pending, legacy: B });
  ke.current = { visible: M.docked, pending: T.pending, legacy: B };
  const fe = _(0), Ne = $((j, oe) => {
    var rt, wt;
    const G = ++fe.current, he = oe ?? J(j), Pe = B ? null : M.start(j, he);
    if (Pe) {
      (wt = (rt = globalThis.getSelection) == null ? void 0 : rt.call(globalThis)) == null || wt.removeAllRanges(), Xi(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then(Pe);
      return;
    }
    Xi(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((vn) => {
      G === fe.current && ce(vn);
    });
  }, [e, r, s, a, T.ask, M.start, B, J]), ce = (j) => {
    const { visible: oe, pending: G, legacy: he } = ke.current;
    if (oe && !he && G && !Lu(G, j)) {
      se(j);
      return;
    }
    se(null), z(null), T.setPending(j), M.openDock();
  };
  C(() => {
    (!T.pending || !M.docked) && se(null);
  }, [T.pending, M.docked]);
  const le = W(() => ne ? {
    label: Fw(ne),
    replace: () => {
      se(null), T.setPending(ne);
    },
    ...T.extras.length < Gu ? {
      add: () => {
        se(null), T.addExtra(ne);
      }
    } : {},
    dismiss: () => se(null)
  } : null, [ne, T.extras.length, T.setPending, T.addExtra]);
  C(() => {
    if (!e) return;
    const j = (oe) => {
      var Pe;
      if (oe.key !== "?" || oe.metaKey || oe.ctrlKey || oe.altKey || oe.defaultPrevented) return;
      const G = oe.target;
      if ((Pe = G == null ? void 0 : G.closest) != null && Pe.call(G, "input, textarea, select, [contenteditable='true']")) return;
      const he = X();
      he && (oe.preventDefault(), oe.stopImmediatePropagation(), Ne(he));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, X, Ne]);
  const { attachTools: Ee, attachRequest: K, cropping: ae, startCrop: re, toggleCrop: be, cropOverlay: Y } = u0({
    pdfDocuments: S,
    loadTranslatedPdf: g,
    currentPage: m,
    visibleMode: v,
    anchorAt: H,
    openAsk: Ne,
    pending: M.docked ? T.pending : ((Te = M.live) == null ? void 0 : Te.anchor) ?? null,
    openDock: M.openDock
  }), F = $(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const oe = await e.threads.get(n, j.threadId);
        z({ anchor: oe.anchor || j.anchor, messages: oe.messages || [], mark: j });
      } catch {
        z({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await te(j.messageId);
  }, [e, n]), te = async (j) => {
    z(null), await M.openDock();
    const oe = j ? await T.locate(j) : null;
    oe && ve((G) => ({ id: oe, serial: ((G == null ? void 0 : G.serial) || 0) + 1 }));
  }, q = _(te);
  q.current = te;
  const U = $((j) => {
    const oe = j[j.length - 1];
    if (!oe) return;
    const { anchor: G } = oe;
    M.start({ ...G, point: j[0].anchor.point ?? R(G.itemId, G.pane, G.page) }, G.selection ? [] : J(G), j) || (k.setOpen(null), q.current(oe.messageId));
  }, [M.start, R, J, k.setOpen]), ee = $((j) => {
    var oe;
    return void q.current((oe = j.source) == null ? void 0 : oe.messageId);
  }, []), de = W(() => t.enabled ? P0({
    anchorOf: (j) => R0(j, R, v === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var he;
      const oe = (he = T.view.conversation) == null ? void 0 : he.conversation_id, G = j ? T.storedIdOf(j) : null;
      return oe && G ? { conversationId: oe, messageId: G } : null;
    },
    save: (j, oe, G) => {
      t.create(j, oe, G).then(
        (he) => D((Pe) => ({ note: he, error: "", serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 })),
        (he) => D((Pe) => ({ note: null, error: he instanceof Error ? he.message : String(he), serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, R, v, T.view.conversation, T.storedIdOf]), ge = $((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), D(null);
  }, [u, t.setOpen]), $e = $((j) => {
    var he;
    if (!e) return [];
    const oe = Ui(((he = globalThis.getSelection) == null ? void 0 : he.call(globalThis)) ?? null), G = H(j.target, j.clientX, j.clientY, oe.element ? oe.text : "");
    return G ? [{
      key: "ask",
      label: G.selection ? "问这段" : "在这里提问",
      hint: G.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: G.selection ? "提问" : void 0,
      onSelect: () => Ne(G)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: re
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !G.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(x0(G, o))
    }] : []] : [];
  }, [e, H, Ne, re, t.enabled, t.startDraft, o]), me = B ? {
    anchor: B.anchor,
    messages: B.messages,
    onClose: () => z(null),
    onDelete: e != null && e.threads && B.mark.threadId ? () => {
      e.threads.remove(n, B.mark.threadId).catch(() => {
      }), A.removeMark(B.mark.key), z(null);
    } : void 0
  } : null, Se = W(() => f ? (j, oe) => {
    f(j, oe ?? void 0), requestAnimationFrame(() => b(j, "translated"));
  } : null, [f, b]), we = $((j) => au(s, j), [s]), [pe, Z] = N(0), ye = $(({ mode: j, width: oe }) => {
    Z(j === "dock" ? Math.round(oe) : 0);
  }, []), ue = !T.persistent || !!T.view.conversation || !!T.error, _e = M.docked && T.visible && ue || !!B, [Re, He] = N(0);
  C(() => {
    if (!_e) return;
    He(m());
    let j = 0;
    const oe = () => {
      window.clearTimeout(j), j = window.setTimeout(() => He(m()), 200);
    };
    return document.addEventListener("scroll", oe, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", oe, { capture: !0 }), window.clearTimeout(j);
    };
  }, [_e, m]);
  const Ue = M.docked ? T.pending : ((Me = M.live) == null ? void 0 : Me.anchor) ?? null, qe = W(() => {
    var oe, G;
    const j = Ue && ((G = (oe = E.current).quiz) == null ? void 0 : G.call(oe, Ue));
    return j ? [{ key: "quiz", label: "考考我", title: "就这一段出几道题", run: () => {
      M.docked ? T.setPending(null) : M.collapse(), j();
    } }] : [];
  }, [Ue, M.docked, M.collapse, T.setPending, E]), Ke = e && (T.visible && ue || B) ? /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(
    N0,
    {
      port: e,
      jobId: r,
      book: x,
      ask: T,
      legacy: me,
      onShowSelection: ({ page: j, pane: oe }) => u(j, oe, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: ye,
      dockHost: y,
      place: M,
      starters: qe,
      onEditBlock: Se,
      canEditBlock: we,
      attachTools: Ee,
      attachRequest: K,
      reading: Re > 0 ? { page: Re, pane: v === "translated" ? "translated" : "source" } : null,
      contextOffer: le,
      focusMessage: ie,
      extraAnswerActions: de ? [de] : void 0,
      citations: I.citations
    }
  ) }) : null, bt = $(() => D(null), []), nt = Y || O ? /* @__PURE__ */ L(Ie, { children: [
    Y,
    /* @__PURE__ */ h(I0, { saved: O, onShow: ge, onDone: bt })
  ] }) : null, { closeDock: Gt, openDock: ut } = M, V = $(() => {
    if (_e) {
      z(null), Gt();
      return;
    }
    ut();
  }, [_e, Gt, ut]);
  return { marks: A.marks, pointOf: R, onMark: F, onFollow: U, place: M, menuItems: $e, panel: Ke, overlay: nt, cropping: ae, toggleCrop: be, toggle: V, showing: _e, reserveRight: _e ? pe : 0, enabled: !!e, backToConversation: ee, citationFlash: I.flash, openCitation: I.openRef };
}
const _0 = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function $0() {
  const e = je(), t = W(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = yt(), { shellEl: s, notesPin: a, visibleMode: i } = e, c = W(() => ({ shellEl: s, comparing: i === "compare", pinned: !!(a != null && a.on), fits: !!(a != null && a.fits) }), [s, i, a == null ? void 0 : a.on, a == null ? void 0 : a.fits]), l = A0({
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
  }), { marks: u, pointOf: d, onMark: f, onFollow: b, place: S, menuItems: g, panel: m, overlay: v, cropping: w, toggleCrop: y, enabled: p, toggle: k, showing: E, reserveRight: x, backToConversation: R, citationFlash: A, openCitation: P } = l;
  C(() => {
    if (p)
      return Object.assign(r.current, { backToConversation: R, openCitation: P }), () => {
        Object.assign(r.current, { backToConversation: void 0, openCitation: void 0 });
      };
  }, [r, p, R, P]);
  const { documentId: T } = e, { live: M } = S, I = W(() => {
    if (!t) return [];
    const B = M ? u.filter(({ messageId: z }) => !z || !M.stored.includes(z)) : u;
    return [
      ...nv({ place: S, setOpen: o.setOpen, port: t, documentId: T, onCite: P }),
      ...tv({ marks: B, pointOf: d, port: t, documentId: T, open: o.open, setOpen: o.setOpen, onMark: f, onFollow: b, onCite: P })
    ];
  }, [u, M, S.progress, S.opened, S.docked, d, t, T, o, f, b, P]), O = S.opened ? M : null, D = W(() => p ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ds,
      pressed: E,
      onClick: k
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: ph,
      place: "bottom",
      pressed: w,
      onClick: y
    }],
    menuItems: g,
    margin: I,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: A || O ? ({ page: B, width: z, height: H, pane: X }) => /* @__PURE__ */ L(Ie, { children: [
      O ? /* @__PURE__ */ h(rv, { live: O, page: B, pane: X, width: z, height: H }) : null,
      /* @__PURE__ */ h(Ov, { flash: A, page: B, pane: X, width: z, height: H })
    ] }) : void 0,
    shortcuts: _0,
    reserveRight: x,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: w
  } : {}, [p, g, I, k, E, x, w, y, A, O]);
  return ot(D), /* @__PURE__ */ L(Ie, { children: [
    m,
    v
  ] });
}
const L0 = { id: "ask", title: "提问", Component: $0 };
function C0({ entry: e, saver: t, focused: n, at: r, onDone: o }) {
  const { drafts: s, flush: a } = t, i = t.failures[e.key], [c, l] = N(() => {
    var f;
    return ((f = s.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), u = _({ entry: e, flush: a });
  u.current = { entry: e, flush: a };
  const d = async (f) => {
    try {
      await a(e), f && !s.get(e.key) && o(e.key);
    } catch {
    }
  };
  return C(() => () => {
    u.current.flush(u.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      sa,
      {
        autoFocus: n && (r ?? !0),
        value: c,
        placeholder: "写点什么",
        label: e.highlight ? "批注" : "笔记",
        onChange: (f) => {
          var b;
          l(f), s.set(e.key, { text: f, base: ((b = s.get(e.key)) == null ? void 0 : b.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onSubmit: () => void d(!0),
        onEscape: () => void d(!0)
      }
    ),
    i ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      i
    ] }) : null
  ] });
}
function O0({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var S;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (S = e.note) != null && S.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null, b = _(null);
  return C(() => {
    u && Dh();
  }, [u]), t ? /* @__PURE__ */ L(Ie, { children: [
    f,
    /* @__PURE__ */ h(C0, { entry: e, saver: s, focused: n, at: b.current, onDone: () => {
      b.current = null, o();
    } }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Ie, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (g) => {
          var m, v;
          !u || g.target.closest($w) || ((v = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : v.isCollapsed) === !1 || (b.current = { x: g.clientX, y: g.clientY }, a(e.key));
        },
        children: /* @__PURE__ */ h(oa, { body: e.body, onCite: (g) => {
          var m, v;
          return (v = (m = l.current).openCitation) == null ? void 0 : v.call(m, g);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var g, m;
        return (m = (g = l.current).backToConversation) == null ? void 0 : m.call(g, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function D0({ notes: e }) {
  const [t, n] = N(""), r = _(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Lt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      sa,
      {
        autoFocus: !0,
        value: t,
        placeholder: "写点什么",
        label: "笔记",
        onChange: n,
        onBlur: () => {
          document.hasFocus() && o();
        },
        onSubmit: () => void o(),
        onEscape: () => void o()
      }
    ),
    e.error ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function B0() {
  const { activePanel: e } = je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = yt(), { open: u, draft: d, setOpen: f, close: b } = n, S = e === gt;
  return W(() => {
    var y;
    if (!l) return [];
    const g = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l }, m = (p) => {
      var k, E;
      return (E = (k = c.current).backToConversation) == null ? void 0 : E.call(k, p);
    }, v = (p) => {
      var k, E;
      return (E = (k = c.current).openCitation) == null ? void 0 : E.call(k, p);
    }, w = t.flatMap((p) => {
      var z;
      const { key: k, note: E, page: x, pane: R, y: A } = p, P = !S && r === k, T = !S && !!s.failures[k], M = P || T;
      if (!E && !M) return [];
      const I = M || !!(E && (u == null ? void 0 : u.id) === E.id), O = () => {
        o((H) => H === k ? null : H), b();
      }, D = E ? aa(E.body, 80) : "正在写", B = (z = p.highlight) == null ? void 0 : z.rects.at(-1);
      return [{
        key: k,
        kind: "note",
        page: x,
        pane: R,
        y: A,
        title: D,
        ...B ? { foot: { x: B.x, y: B.y + B.h } } : null,
        label: `${E ? "笔记" : "批注"}：${D}`,
        open: I,
        toggle: (H) => {
          H ? E && (o(null), f({ id: E.id, editing: !1 })) : O();
        },
        body: (H) => {
          const X = /* @__PURE__ */ h(
            O0,
            {
              entry: p,
              writing: M,
              focused: P,
              state: g,
              onDone: () => o((J) => J === k ? null : J)
            }
          );
          return H ? E && !M ? /* @__PURE__ */ h(cs, { note: E, anchor: E.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: p.important, toggle: () => void a(p, !p.important) }, onBack: c.current.backToConversation ? m : void 0, onCite: v }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: X }) : X;
        }
      }];
    });
    return d && w.push({
      key: `note:${Lt}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((y = d.point) == null ? void 0 : y.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      fresh: !0,
      open: (u == null ? void 0 : u.id) === Lt,
      toggle: (p) => {
        p || b();
      },
      body: (p) => p ? /* @__PURE__ */ h(cs, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(D0, { notes: n })
    }), w;
  }, [t, n, u, d, f, b, r, o, s, a, i, c, l, S]);
}
function F0({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Q, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
const Un = ({ kind: e }) => e !== "ref", ua = (e) => e.flatMap(({ contribution: t }) => t.margin ?? []), da = (e) => ua(e).some(Un);
function z0(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function H0(e, t) {
  const n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  for (const o of [...e].filter(Un).sort((s, a) => s.y - a.y)) {
    const s = t ? `${o.page}` : `${o.page}:${o.pane}`, a = (n.get(s) ?? 0) + 1;
    n.set(s, a), r.set(o.key, a);
  }
  return r;
}
const Po = "零一二三四五六七八九";
function U0(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Po.indexOf(n) : 1) * 10 + (o ? Po.indexOf(o) : 0)) : n && !o ? String(Po.indexOf(n)) : "";
}
const j0 = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function W0(e) {
  const t = e.trim();
  for (const n of j0) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? U0(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function td(e, t = []) {
  for (const n of e)
    t.push(n), td(n.children, t);
  return t;
}
const q0 = 24, Nn = 28, Gi = 15;
function nd(e) {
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
function K0(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!W0(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function X0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Qi(a, t),
      page: a.page,
      depth: 1,
      children: td(a.children).map((i) => ({ id: i.id, title: Qi(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = K0(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function co(e, t) {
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
function V0(e, t) {
  const n = nd(e) > q0, r = Math.max(1, Math.ceil(e.length / Nn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Nn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Nn / 2)), o.length - Nn);
  return o.slice(a, a + Nn);
}
function Y0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function J0(e, t) {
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
function G0(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    at: ds(s),
    annotation: s
  })), o = t.map(({ key: s, kind: a, page: i, pane: c, y: l, title: u, at: d = "" }) => ({ key: s, kind: a, page: i, pane: c, y: l, title: u, important: !1, at: d, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const ps = (e, t, n) => Math.min(n, Math.max(t, e));
function Lr(e, t, n) {
  return n > 0 ? ps((e - 1 + ps(t, 0, 1)) / n, 0, 1) : 0;
}
const Tt = 7, Z0 = 4, rd = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(Lr(e, t, n) * r));
function Q0(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = rd(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(Z0, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const Ln = 20;
function ek(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = rd(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * Tt < Ln ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function tk(e, t, n) {
  const r = n > 0 ? Tt / n : 0, o = (s) => ps(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const nk = 5, ec = { note: 0, ask: 1, quiz: 2, highlight: 3 };
function gs(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || ec[s.entry.kind] - ec[a.entry.kind] || s.index - a.index).slice(0, nk).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function rk(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function od(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(pv(e.flatMap(({ annotation: s }) => s ?? []), n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function ok(e, t) {
  const { nodeId: n } = co(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function WI(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, co(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
const sk = { ask: "问过", quiz: "做过的题" };
function qI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of gv(e)) {
    n.push(`## 第 ${r} 页`);
    for (const { kind: s, title: a, annotation: i } of o) n.push(i ? yv(i) : `${sk[s]}：${a}`);
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
function KI(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e);
  if (!e || Number.isNaN(n.getTime())) return "";
  const r = (s) => new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime(), o = Math.round((r(t) - r(n)) / 864e5);
  return o === 0 || o === 1 ? o ? "昨天" : "今天" : `${n.getFullYear() === t.getFullYear() ? "" : `${n.getFullYear()} 年 `}${n.getMonth() + 1} 月 ${n.getDate()} 日`;
}
const ak = "(max-width: 899px)", ik = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, ak).matches);
};
function sd() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = je();
  return $((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const ck = (e) => (e.kind === "ask" || e.kind === "quiz") && !e.fresh;
function ad() {
  const { visibleMode: e, notesPin: t } = je(), { annotations: n } = yt(), r = Vt(), o = e !== "compare" || !!(t != null && t.on);
  return W(() => {
    const s = ua(r);
    return {
      entries: G0(n, s.filter(ck), (a) => aa(a, 80)),
      margin: new Map(s.map((a) => [a.key, a])),
      numbers: H0(s, o)
    };
  }, [n, r, o]);
}
function lk() {
  const { point: e, margin: t } = yt(), n = sd(), { setOpen: r } = t;
  return $((o) => {
    n(o.page, o.pane, o.kind === "ask" ? "提问" : o.kind === "quiz" ? "复习" : "批注"), e(o.key, "list"), o.annotation || r(o.key);
  }, [n, e, r]);
}
function fa(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const uk = pn(() => import("./AnnotationsPanel-CfU2Byu9.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), id = { id: gt, label: "笔记", short: "笔记", Icon: ar, needsJob: !1, outside: !0, width: 340 };
function dk() {
  const e = je(), t = e.activePanel === id.id;
  if (!fa(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(uk, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function fk() {
  const { activePanel: e, versionId: t, openPanel: n } = je(), { removed: r, undo: o, problem: s, canWrite: a, notes: i, focus: c, bridge: l, point: u, setFind: d, margin: f } = yt(), { entries: b } = ad(), S = B0(), g = _(b);
  g.current = b;
  const m = e === gt, { setOpen: v } = f, w = $((k) => {
    u(k, "page"), v(g.current.some((E) => E.key === k && !E.annotation) ? k : null);
  }, [u, v]), y = W(() => ({
    open: m,
    point: w,
    count: (k) => od(g.current, "all", k).length,
    search: (k) => {
      d({ query: k, filter: "all" }), n(gt);
    }
  }), [m, w, d, n]), p = W(() => a ? {
    noteList: y,
    margin: S,
    book: {
      notes: {
        state: i,
        versionId: t,
        pointed: (c == null ? void 0 : c.from) === "list" && c.key.startsWith("note:") ? { id: c.key.slice(5), serial: c.serial } : null,
        onBack: (k) => {
          var E, x;
          return (x = (E = l.current).backToConversation) == null ? void 0 : x.call(E, k);
        },
        onCite: (k) => {
          var E, x;
          return (x = (E = l.current).openCitation) == null ? void 0 : x.call(E, k);
        }
      }
    }
  } : { noteList: y }, [a, y, S, i, t, c, l]);
  return ot(p), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(dk, {}),
    /* @__PURE__ */ h(F0, { removed: r, onUndo: o }),
    s && e !== gt ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: s }) : null
  ] });
}
const hk = {
  id: "annotations",
  title: "笔记",
  Component: fk,
  panels: [id]
};
function Ct() {
  try {
    return tt().translationVersions ?? null;
  } catch {
    return null;
  }
}
function mk(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function pk(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function cd(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function gk({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null), [c, l] = N(!1);
  C(() => {
    r([]), i(null), l(!1);
    const d = Ct();
    if (!d || !e) return;
    let f = !1;
    return d.list(e).then((b) => {
      f || (r(b.versions), s(b.currentVersionId), i(b.study ?? null), l(!0));
    }).catch(() => {
    }), () => {
      f = !0;
    };
  }, [e, t]);
  const u = a != null && a.jobIds.includes(t) ? a.versionId : pk(n, t, o);
  return W(() => ({ versions: n, readingVersionId: u, currentVersionId: o, study: a, loaded: c }), [n, u, o, a, c]);
}
function yk({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = _(0);
  C(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = $((S) => {
    const g = Ct(), m = n.find((w) => w.versionId === S);
    if (!g || !m || !e) return;
    const v = ++u.current;
    i(S), l(""), (async () => {
      const w = tt(), y = await g.resolveJob(e, S);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const p = await w.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(p.jobPayload, p.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: S, name: m.name, jobId: y, url: k, regions: mk(ml(p.regionsPayload)) };
    })().then((w) => {
      v === u.current && s(w);
    }).catch((w) => {
      v === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = $(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), b = $(async () => {
    var m, v;
    const S = Ct();
    if (!S || !o || !e) return;
    try {
      await S.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (m = globalThis.location) == null ? void 0 : m.href;
    g && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", cd(g, o.jobId))), s(null);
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
    adopt: b
  }), [n, r, o, a, c, d, f, b]);
}
function bk(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: gh,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Zb, { compare: e, onDone: t })
  } : null;
}
function wk(e) {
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
function vk() {
  var i;
  const e = je(), t = yk({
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
    const c = bk(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: wk(t) };
  }, [t]);
  return ot(a), null;
}
const kk = { id: "compare", title: "对比版本", Component: vk };
function zt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Kv(n);
  if (!r) return null;
  const o = Vu(e);
  if (!o) return null;
  const s = r.closest(`[${Oe}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Oe)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(De)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Sk(e) {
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
async function ha({ text: e, page: t, pane: n }) {
  const r = await Sk(e);
  return r && ro({ text: e, page: t, pane: n }), r;
}
const ld = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Tk() {
  const e = zt();
  return e ? [{ key: "copy", label: "复制", hint: ld ? "⌘C" : "Ctrl+C", onSelect: () => {
    ha(e);
  } }] : [];
}
const ys = "data-page-surface", bs = /* @__PURE__ */ new WeakMap();
function Ek(e, t) {
  return bs.set(e, t), e.setAttribute(ys, ""), () => {
    bs.delete(e), e.removeAttribute(ys);
  };
}
function Ut(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ys}]`);
  return t ? bs.get(t) ?? null : null;
}
function Zn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ut(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function An(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Io(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Mk(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const xk = 4e3, tc = 146;
function ud(e, t) {
  const n = zt();
  if (!n) return null;
  const r = cr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, xk), s = r.map((i) => Mk(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const b = d.pane;
      if (s[f]) return s[f];
      const S = d.rects[0], g = io(e.regions, e.metadata, b, d.page, { x: S.x + Math.min(S.w, 0.01), y: S.y + S.h / 2 });
      return t.add({
        page: d.page,
        pane: b,
        versionId: b === "translated" ? e.versionId : null,
        itemId: (g == null ? void 0 : g.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || u.removeAllRanges(), c;
  }, sames: s, done: s.every(Boolean) };
}
function Rk(e, t, n = null) {
  const r = ud(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((l) => l == null ? void 0 : l.important);
  let c = [];
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: yh,
    onSelect: () => {
      o || (c = s());
    },
    // 浮条上先高亮，原地再问一声要不要标成重点；划过的那段浮条上直接是「重点」。
    then: {
      label: "重点",
      icon: Xn,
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
    icon: i ? sr : Xn,
    onSelect: () => {
      for (const l of s(!0)) l.then((u) => {
        if (u && u.important === i) return t.setImportant(u.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: ar,
    onSelect: () => void s()[0].then((l) => {
      l && n(l);
    })
  }] : []];
}
function Pk({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = _(null), a = _(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return C(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, b, S;
      o.current = u, a.current = u, (S = (b = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : b.scrollIntoView) == null || S.call(b, { block: "center", behavior: "smooth" });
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
function Ik({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = N(!1);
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
          /* @__PURE__ */ h(ar, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(sr, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(Xn, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ha(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(wl, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Jr, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Nk() {
  const e = je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = yt(), [u, d] = N(null), f = _(0), b = _(!1);
  b.current = !!u;
  const { shellEl: S, versionId: g } = e;
  C(() => {
    if (!S || !r) return;
    const P = S.closest(".reader-stage") ?? S, T = (O) => {
      var J, ne, se, ie;
      if (O.button !== 0 || ((ne = (J = globalThis.getSelection) == null ? void 0 : J.call(globalThis)) == null ? void 0 : ne.isCollapsed) === !1) return;
      const D = Zn(O), B = (ie = (se = D.target) == null ? void 0 : se.closest) == null ? void 0 : ie.call(se, `[${Oe}][${De}]`), z = B ? Ht(B) : null;
      if (!z) {
        Ut(D.target) && d(null);
        return;
      }
      const H = An(t.highlights, z.page, z.pane, g), X = Io(H, (D.clientX - z.left) / z.width, (D.clientY - z.top) / z.height);
      d(X ? { highlight: X, left: Math.max(tc, Math.min(O.clientX, globalThis.innerWidth - tc)), top: Math.max(8, O.clientY - 42) } : null), X && a(`highlight:${X.id}`, "page");
    }, M = () => d(null), I = (O) => {
      O.key !== "Escape" || !b.current || (O.stopPropagation(), M());
    };
    return P.addEventListener("click", T), P.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", I), () => {
      P.removeEventListener("click", T), P.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", I);
    };
  }, [S, r, t.highlights, g, a]);
  const { highlights: m, add: v, setImportant: w, remove: y } = t, { regions: p, metadata: k } = e, E = $((P) => {
    var z, H;
    const T = Rk({ regions: p, metadata: k, versionId: g }, { highlights: m, add: v, setImportant: w }, o ? i : null);
    if (T.length) return T;
    const M = Zn(P), I = (H = (z = M.target) == null ? void 0 : z.closest) == null ? void 0 : H.call(z, `[${Oe}][${De}]`), O = I ? Ht(I) : null, D = O ? Io(An(m, O.page, O.pane, g), (M.clientX - O.left) / O.width, (M.clientY - O.top) / O.height) : null, B = D ? n.find(({ highlight: X }) => (X == null ? void 0 : X.id) === D.id) : null;
    return B ? [{
      key: "important",
      label: B.important ? "取消重点" : "标为重点",
      icon: B.important ? sr : Xn,
      onSelect: () => void c(B, !B.important)
    }] : [];
  }, [p, k, g, m, v, w, o, i, n, c]), x = W(() => ({
    mark: async () => {
      const P = ud({ regions: p, metadata: k, versionId: g }, { highlights: m, add: v });
      return P ? (await Promise.all(P.mark())).filter((M, I) => !!M && !P.sames[I]) : [];
    },
    at: (P, T, M, I) => Io(An(m, P, T, g), M, I),
    erasable: ({ id: P }) => !P.startsWith("pending-") && !n.some(({ highlight: T, note: M }) => (T == null ? void 0 : T.id) === P && M),
    remove: ({ id: P }) => y(P),
    restore: ({ id: P, createdAt: T, ...M }) => v(M)
  }), [p, k, g, m, v, y, n]), R = W(() => r ? {
    menuItems: E,
    pageLayer: ({ page: P, pane: T, width: M, height: I, active: O }) => O && T !== "compare" ? /* @__PURE__ */ h(Pk, { highlights: An(m, P, T, g), width: M, height: I, focus: s, shown: f }) : null,
    book: {
      marker: x,
      paint: (P, T) => An(m, P, T, g).map(({ id: M, rects: I }) => ({
        kind: "highlight",
        id: M,
        rects: I,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, E, m, g, s, x]);
  ot(R);
  const A = u ? n.find(({ highlight: P }) => (P == null ? void 0 : P.id) === u.highlight.id) : null;
  return /* @__PURE__ */ L(Ie, { children: [
    u ? /* @__PURE__ */ h(
      Ik,
      {
        picked: u,
        important: (A == null ? void 0 : A.important) ?? !1,
        onImportant: () => {
          d(null), A && c(A, !A.important);
        },
        onClose: () => d(null),
        onAnnotate: o ? () => {
          d(null), i(u.highlight);
        } : null,
        onRemove: () => {
          d(null), A && l(A).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Ak = { id: "highlights", title: "高亮", Component: Nk }, _k = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', wr = 1.5;
function $k(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Lk(e) {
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
function Ck({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((b, S) => (b.readingOrder ?? 0) - (S.readingOrder ?? 0));
    for (const b of d) {
      const S = $k(b, s);
      if (!S) continue;
      const g = et(b, o, "source");
      if (!g || g.box.page !== e) continue;
      const m = Qe(g, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: b.itemId,
          translatedText: S.content,
          status: "html",
          kind: S.kind,
          sourceText: b.source.text || "",
          typography: s === "source" && S.kind !== "display_formula" ? { font_family: _k } : void 0,
          rect: {
            left: m.left - wr,
            top: m.top - wr,
            width: m.width + wr * 2,
            height: m.height + wr * 2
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
      children: /* @__PURE__ */ h(ea, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
async function dd(e, t) {
  ou();
  const n = await Hs(zs(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = dn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Mu,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Vn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Vn.getDocument({ ...o, range: xu(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
const Ok = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], nc = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Dk() {
  var E;
  const e = je(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = W(() => Lk(e.regions), [e.regions]), c = Fm(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", b = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [S, g] = N(null);
  C(() => {
    if (g(null), !b) return;
    const x = new AbortController();
    return dd(b, x.signal).then((R) => {
      !x.signal.aborted && R && g(R);
    }).catch((R) => {
      x.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => x.abort();
  }, [b]);
  const m = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: y, translatedPane: p } = e, k = W(() => {
    const x = (R) => {
      n(R), o(Date.now()), R && w === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: bh,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Ok.filter((A) => A.value !== "translated" || m).map((A) => /* @__PURE__ */ h(
            Q,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === A.value,
              title: A.hint,
              onClick: () => {
                x(A.value), R();
              },
              children: A.label
            },
            A.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              nc[d.reason] || nc.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              Q,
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
          t === "translated" && f ? /* @__PURE__ */ L(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          p.canHtml ? /* @__PURE__ */ L(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": p.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  p.setUsePdf(!p.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((A) => !A), t || x("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: A, height: P, pane: T, active: M }) => !M || T !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        na,
        {
          source: l.source,
          page: R,
          width: A,
          height: P,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: S
        }
      ) : /* @__PURE__ */ h(
        Ck,
        {
          page: R,
          width: A,
          height: P,
          regions: i.get(R) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, m, w, y, l, s, d, f, u, S, p]);
  return ot(k), null;
}
const Bk = { id: "html-page", title: "HTML 页", Component: Dk };
function fd(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function ws(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = fd(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const lo = ["danger", "accent", "ok"], hd = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function uo(e) {
  return e != null && e.tool ? e.tool === "pen" ? lo.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function md(e, t) {
  !t || t === uo(e) ? e.setTool(null) : lo.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const pd = (e, t) => lo.includes(e) ? ws(`var(--${e})`, t) : [0, 0, 0];
function Fk({ tool: e, picture: t }) {
  const n = _(null);
  return C(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", pd(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function gd({ ink: e, titles: t, onPick: n }) {
  const r = uo(e);
  return /* @__PURE__ */ h(Ie, { children: hd.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    Q,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        md(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Fk, { tool: o, picture: s })
    },
    o
  )) });
}
function zk(e) {
  const t = uo(e), [n, r] = N(null);
  return C(() => {
    var a;
    const o = (a = hd.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, pd(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Hk(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Uk({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(gd, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Q, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Jr, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function rc({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Uk, { ink: e, page: t, onPick: n }) });
}
function jk(e) {
  const t = _(e);
  t.current = e, C(() => {
    const n = (r) => {
      if (Hk(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Wk = "danger", vs = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function yd(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const oc = 0.015, ks = "retainpdf.reader.ink.v1:";
function sc(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ks + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function qk(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ks + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ks + e);
    } catch {
    }
}
function bd(e, t, n, r, o, s) {
  const a = oc * oc;
  return e.filter((i) => ma(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function ma(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function wd(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Kk(e) {
  const [t, n] = N(null), [r, o] = N(Wk), [s, a] = N(() => sc(e)), i = _(s), c = _([]);
  C(() => {
    const m = sc(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = $((m) => {
    i.current = m, a(m), qk(e, m);
  }, [e]), u = $((m) => {
    const v = i.current, w = m(v);
    w !== v && (c.current = [...c.current.slice(-49), v], l(w));
  }, [l]), d = $((m) => {
    if (m.points.length < 1) return "";
    const v = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...m, id: v }]), v;
  }, [u]), f = $((m) => {
    u((v) => [...v, ...m.filter((w) => !v.some(({ id: y }) => y === w.id))]);
  }, [u]), b = $((m) => {
    m.length && u((v) => v.filter((w) => !m.includes(w.id)));
  }, [u]), S = $((m) => {
    u((v) => v.some((w) => w.page === m) ? v.filter((w) => w.page !== m) : v);
  }, [u]), g = $(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: b, undo: g, clearPage: S }),
    [t, r, s, d, f, b, g, S]
  );
}
const Xk = "reader-ink-layer";
function Vk(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function ac({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Vk(e.points, t, n),
      style: { stroke: yd(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Yk({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = _(!1), l = o.strokes.filter((v) => ma(v, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (v) => {
    const w = v.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (v.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (v.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, b = (v, w) => o.erase(bd(o.strokes, e, t, v, w, r / Math.max(1, n))), S = (v) => {
    if (!o.tool || v.button !== 0) return;
    v.preventDefault(), v.stopPropagation(), v.currentTarget.setPointerCapture(v.pointerId), c.current = !0;
    const [w, y] = f(v);
    o.tool === "eraser" ? b(w, y) : i([[w, y]]);
  }, g = (v) => {
    if (!c.current || !o.tool) return;
    v.stopPropagation();
    const [w, y] = f(v);
    o.tool === "eraser" ? b(w, y) : i((p) => p ? wd(p, w, y) : [[w, y]]);
  }, m = (v) => {
    c.current && (c.current = !1, v.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: vs[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: Xk,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: S,
      onPointerMove: g,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((v) => /* @__PURE__ */ h(ac, { stroke: v, width: n, height: r }, v.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(ac, { stroke: { tool: o.tool, color: d, width: vs[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Jk = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Gk(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Wa,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Wa, { ...xe }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: yd(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(rc, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(rc, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(Yk, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => ma(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Jk
  };
}
function Zk() {
  const e = je(), t = Kk(e.resetKey);
  jk(t);
  const n = zk(t), r = W(() => Gk(t, n), [t, n]);
  return ot(r), null;
}
const Qk = { id: "ink", title: "画笔", Component: Zk }, eS = pn(() => import("./ReaderMarkdownPanel-BNYze92Q.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), vd = { id: "markdown", label: "Markdown", short: "MD", Icon: wh, needsJob: !0 };
function tS() {
  const e = je(), t = e.activePanel === vd.id;
  if (!fa(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(eS, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const nS = {
  id: "markdown",
  title: "Markdown",
  Component: tS,
  panels: [vd]
}, rS = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), oS = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), kd = (e) => `${e.subType || ""}`.toLowerCase();
function Sd(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return We(e) === "formula" && r ? `$$${pl(r)}$$` : r;
}
function ic(e, t) {
  return e.flatMap((n) => {
    const r = kd(n);
    if (rS.has(r) || We(n) === "figure" && !n.source.text.trim()) return [];
    const o = Sd(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...oS.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function XI(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: kd(t) || (t.headingLevel ? "heading" : t.regionType), text: Sd(t, "source") }));
}
function Td(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function sS(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Td(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function pa(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Td(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function aS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = pa(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function VI(e, t, n) {
  const r = e.length ? Qs(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
let vr = null;
function iS() {
  return vr || (vr = import("marked").catch((e) => {
    throw vr = null, e;
  })), vr;
}
function cS(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function lS(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, cS(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function uS(e, t, { inline: n = !1 } = {}) {
  C(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await iS(), { text: a, slots: i } = Pl(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Il(c, i) : c;
        o && lS(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
function dS({ body: e, inline: t = !1, className: n = "" }) {
  const r = _(null);
  return uS(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const fS = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function hS({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Ie, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(dS, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function mS({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: fS(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      at: c.map(({ createdAt: d }) => d).sort().at(-1),
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(hS, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function pS({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const kr = { questions: [], attempts: [] }, No = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Qt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function gS(e, t, n) {
  const [r, o] = N(kr), [s, a] = N("loading"), [i, c] = N(""), l = _(kr), u = _(null), d = _(t);
  d.current = t;
  const f = $(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((E) => Qt(k, E)), a("ready"), c("");
      } catch (k) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${No(k)}`);
      }
    }
  }, [e, t]);
  C(() => {
    o(kr), c(""), f();
  }, [f]);
  const b = $(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = kr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), b();
    }, (E) => {
      u.current = null, l.current = Qt(k, l.current), c(`没存下来：${No(E)}`);
    }));
  }, [e]), S = $((k) => {
    o((E) => Qt(E, k)), l.current = Qt(l.current, k), b();
  }, [b]), g = _(r);
  g.current = r;
  const m = $((k) => {
    const E = new Set(k), x = (P) => ({ questions: P.questions.filter(({ id: T }) => !E.has(T)), attempts: P.attempts.filter(({ questionId: T }) => !E.has(T)) }), R = { questions: g.current.questions.filter(({ id: P }) => E.has(P)), attempts: g.current.attempts.filter(({ questionId: P }) => E.has(P)) };
    if (!e || !R.questions.length) return;
    const A = t;
    l.current = x(l.current), o(x), (async () => {
      try {
        await u.current;
        for (const P of k) await e.remove(P);
      } catch (P) {
        if (d.current !== A) return;
        o((T) => Qt(T, R)), c(`没删成：${No(P)}`);
        return;
      }
      d.current === A && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === A && o((P) => Qt(R, P));
      });
    })();
  }, [e, t, n]), v = $(() => {
    s === "failed" && f(), b();
  }, [s, f, b]), w = $((k) => S({ questions: [...k] }), [S]), y = $((k) => S({ attempts: [k] }), [S]), p = W(() => jh(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: s, records: p, problem: i, retry: v, add: w, record: y, remove: m }), [r, s, p, i, v, w, y, m]);
}
const cc = 12, yS = (e, t, n) => Math.max(t, Math.min(e, n));
function YI({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = yS(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + cc;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - cc - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function bS({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const wS = /[\p{L}\p{N}]/u;
function Ed(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) wS.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function vS(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Ed(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function kS(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Ed(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const Sr = 12;
function Ao(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < Sr * 2) return null;
  const o = e.indexOf(t.slice(0, Sr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-Sr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + Sr] : null;
}
function SS(e, t, n = () => !0) {
  const r = kS(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = vS(e), [a, ...i] = r;
  for (let c = 0, l = Ao(o, a, c); l; c = l[0] + 1, l = Ao(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const b = Ao(o, f, u);
      b && b[0] - u < 160 && (u = b[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const lc = 30, TS = 120, Md = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function ES(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function xd(e, t) {
  var r;
  const n = Md(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${xt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(xt(t.page, t.pane))) ?? null;
}
const uc = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ut(e);
  return o ? o.project(r) : r;
};
function dc(e, t, n = []) {
  const r = t && xd(e, t), o = r && Ht(r), s = o && uc(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => uc(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function MS(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = ed(Qu(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = SS(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function xS(e) {
  const t = _(e);
  t.current = e;
  const [n, r] = N([]), o = _(0), s = $(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = $(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((S) => pa(S, t.current)), [d] = u;
    if (!d) return;
    dc(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (S) => {
      var y, p, k;
      const { shellEl: g } = t.current, m = Md(t.current), v = (y = dc(t.current, d, S)) == null ? void 0 : y.source;
      if (!g || !m || !v || m.querySelector(":scope > .reader-book")) return;
      const w = bS({ room: ES(m), source: v, card: ((p = c()) == null ? void 0 : p.getBoundingClientRect()) ?? null });
      w && ((k = g.scrollTo) == null || k.call(g, { top: g.scrollTop + w, behavior: "smooth" }));
    }, b = u.map(() => null);
    for (let S = 0; S <= lc; S += 1) {
      const g = S === lc;
      if (u.forEach((m, v) => {
        if (b[v]) return;
        const w = xd(t.current, m), y = m.quote && w ? MS(w, m) : m.quote ? null : [];
        if (y === null && !g) return;
        const p = y != null && y.length ? y : m.box ? [m.box] : [], k = w != null && w.closest(".reader-book") ? w.getAttribute(De) : m.pane;
        b[v] = { page: m.page, pane: k, rects: p }, v === 0 && requestAnimationFrame(() => {
          o.current === l && f(p);
        });
      }), r(b.filter((m) => !!(m != null && m.rects.length))), b.every(Boolean) || (S === 0 && f([]), await new Promise((m) => setTimeout(m, TS)), o.current !== l)) return;
    }
  }, []);
  return C(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const RS = pn(() => import("./QuizCard-B4TkFi3A.js")), PS = pn(() => import("./QuizReview-BiKA8BYw.js")), IS = "(max-width: 899px)";
function NS() {
  try {
    const e = tt();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Wh() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function AS() {
  const e = je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l, bridge: u } = yt(), d = W(NS, []), f = gS(d.learning, t, i), b = xS(e), [S, g] = N(null), m = _(0);
  C(() => g(null), [n]);
  const v = $((B) => {
    m.current += 1, g({ ...B, serial: m.current });
  }, []), w = $(() => g(null), []), y = $((B) => {
    const z = zt(), H = z ? cr() : [], X = B.target.closest(`[${Oe}]`), J = X && Ht(X), ne = (z == null ? void 0 : z.pane) ?? ((J == null ? void 0 : J.pane) === "translated" ? "translated" : "source");
    let se = z ? sS(r, o, H) : [];
    if (!se.length && J) {
      const ie = io(r, o, ne, J.page, { x: (B.clientX - J.left) / J.width, y: (B.clientY - J.top) / J.height });
      se = ie ? [ie.itemId] : [];
    }
    return qa(ic(r, ne), se, { pane: ne, selection: z == null ? void 0 : z.text });
  }, [r, o]), { questions: p, records: k, status: E } = f, x = !!d.learning, R = $((B) => {
    const z = new Set(B == null ? void 0 : B.focus), H = p.filter((ne) => ne.focus.some((se) => z.has(se))), X = [...H.filter(({ id: ne }) => {
      var se;
      return ((se = k.get(ne)) == null ? void 0 : se.last) !== "right";
    }), ...H.filter(({ id: ne }) => {
      var se;
      return ((se = k.get(ne)) == null ? void 0 : se.last) === "right";
    })].map(({ id: ne }) => ne);
    return {
      why: t ? r.length ? B ? E === "loading" ? "题库还没读好，等一下" : !X.length && !d.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存",
      run: () => {
        var se, ie;
        if (!B) return;
        const ne = B.blocks.find((ve) => ve.ref === B.focus[0]);
        (ie = (se = globalThis.getSelection) == null ? void 0 : se.call(globalThis)) == null || ie.removeAllRanges(), v({ kind: "ask", ids: X, material: B, spot: ne ? pa({ ref: ne.ref, page: ne.page, quote: "", pane: B.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    };
  }, [t, r, o, s, p, k, E, d, v]), A = $((B) => {
    if (!x || !B.target.closest(`[${Oe}]`)) return [];
    const { why: z, run: H } = R(r.length ? y(B) : null);
    return [{ key: "quiz", label: "考考我", icon: vh, disabled: z || void 0, onSelect: H }];
  }, [x, r, y, R]);
  C(() => {
    if (!x) return;
    const B = u.current;
    return B.quiz = ({ itemId: z, pane: H, selection: X }) => {
      const { why: J, run: ne } = R(z ? qa(ic(r, H), [z], { pane: H, selection: X || void 0 }) : null);
      return J ? null : ne;
    }, () => {
      B.quiz = void 0;
    };
  }, [x, r, R, u]);
  const P = W(() => aS(p, (B) => {
    const z = k.get(B);
    return z ? z.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [p, k, r, o, s]), T = $((B) => v({ kind: "review", ids: B.ids, material: null, spot: null }), [v]), M = W(() => mS({ dots: P, questions: p, open: l.open, setOpen: l.setOpen, onOpen: T }), [P, p, l, T]), { marks: I } = b, O = W(() => ({
    menuItems: A,
    margin: M,
    ...I.length ? {
      pageLayer: ({ page: B, pane: z, width: H, height: X, active: J }) => J ? /* @__PURE__ */ h(pS, { marks: I.filter((ne) => ne.page === B && ne.pane === z), width: H, height: X }) : null
    } : {},
    ...I.length ? {
      book: { paint: (B, z) => I.filter((H) => H.page === B && H.pane === z).map(({ rects: H }, X) => ({ kind: "highlight", id: `quiz-${X}`, rects: H })) }
    } : {}
  }), [A, I, M]);
  ot(O);
  const D = $((B) => {
    var z;
    (z = globalThis.matchMedia) != null && z.call(globalThis, IS).matches && a(), v({ kind: "review", ids: B, material: null, spot: null });
  }, [v, a]);
  return /* @__PURE__ */ L(or, { fallback: null, children: [
    S ? /* @__PURE__ */ h(RS, { session: S, book: f, port: d.ask, source: b, onClose: w }, S.serial) : null,
    c.host && x && t ? yn(/* @__PURE__ */ h(PS, { book: f, onStart: D, onTaken: c.setTaken }), c.host) : null
  ] });
}
const _S = { id: "quiz", title: "考考我", Component: AS }, Rd = "reader-xref", Ss = "data-xref", Cn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, $S = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Cn})`), LS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Ts(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function CS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function OS(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function DS(e, t, n) {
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
function BS(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function FS(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = We(r), a = OS(r);
    if (s === "formula") {
      for (const S of a.matchAll(LS)) {
        const g = Ts(S[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = $S.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = CS(i[1]), u = Ts(i[2]), d = DS(e, o, l), f = [...d.map((S) => S.itemId), r.itemId], b = new Map(e.map((S, g) => [S.itemId, g]));
    f.sort((S, g) => (b.get(S) ?? 0) - (b.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: BS(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const zS = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Cn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Cn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Cn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Cn})\s*[）)]`, "g"), kind: () => "equation" }
];
function HS(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of zS) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Ts(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function US(e, t) {
  return HS(e, t).map((n) => ({ start: n.start, end: n.end, className: Rd, attrs: { [Ss]: n.key } }));
}
const jS = { figure: "图", table: "表", equation: "式" };
function fc(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${jS[e.kind]} ${e.label}`;
}
const hc = { figure: "图", table: "表", formula: "公式", text: "文字" }, It = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ga(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = pu({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function WS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? Qe(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = pu({ left: o, top: s, width: a - o, height: i - s });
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
  var P;
  const c = t.find((T) => T.itemId === e) ?? null, l = W(() => c ? KS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(It.indexOf(1)), b = It[d], S = _(null), [g, m] = N(0);
  Ae(() => {
    const T = S.current;
    if (!T) return;
    const M = () => m(T.clientWidth);
    M();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return I == null || I.observe(T), () => I == null ? void 0 : I.disconnect();
  }, []);
  const v = $((T) => {
    const M = l[u + T];
    M && a(M.itemId);
  }, [l, u, a]);
  C(() => {
    const T = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), v(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), v(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f((I) => Math.min(It.length - 1, I + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (M.key === "0")
        M.preventDefault(), f(It.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", T, !0), () => window.removeEventListener("keydown", T, !0);
  }, [i, v]), C(() => {
    const T = S.current;
    if (!T) return;
    const M = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f((O) => Math.max(0, Math.min(It.length - 1, O + (I.deltaY < 0 ? 1 : -1)))));
    };
    return T.addEventListener("wheel", M, { passive: !1 }), () => T.removeEventListener("wheel", M);
  }, []);
  const w = _(null);
  if (!c) return null;
  const y = We(c), p = o.map((T) => ({
    pane: T,
    pdf: (T === "translated" && s ? r.source : r[T]) ?? null,
    where: ga(c, n, T)
  })).filter((T) => !!(T.pdf && T.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, x = Math.min(880, E * 0.9) - 56 - 32 - (p.length > 1 ? 26 : 0), R = p.length ? qS(Math.max(120, (g - k * (p.length - 1) - 32) / p.length), x, p.map((T) => T.where.aspect)) : 0, A = ((P = p[0]) == null ? void 0 : P.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${hc[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          hc[y] ?? "这一块",
          " · 第 ",
          A,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ h(Bs, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => v(1), children: /* @__PURE__ */ h(kl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((T) => Math.max(0, T - 1)), children: /* @__PURE__ */ h(Sl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(It.indexOf(1)), children: [
            Math.round(b * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === It.length - 1, onClick: () => f((T) => Math.min(It.length - 1, T + 1)), children: /* @__PURE__ */ h(Tl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: S,
          className: "reader-zoom-body",
          onPointerDown: (T) => {
            const M = S.current;
            !M || T.button !== 0 || (w.current = { x: T.clientX, y: T.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(T.pointerId));
          },
          onPointerMove: (T) => {
            const M = S.current, I = w.current;
            !M || !I || (M.scrollLeft = I.left - (T.clientX - I.x), M.scrollTop = I.top - (T.clientY - I.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: p.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: p.map(({ pane: T, pdf: M, where: I }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            p.length > 1 ? /* @__PURE__ */ h("figcaption", { children: T === "source" ? "原文" : "译文" }) : null,
            T === "translated" && s ? /* @__PURE__ */ h(Pd, { layout: s, pdf: M, where: I, cssWidth: R * b }) : /* @__PURE__ */ h(
              wn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: I.page,
                region: I.fraction,
                cssWidth: R * b,
                label: `${T === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, T)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Pd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          na,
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
const VS = 380, YS = 320, en = 8;
function Id(e, t, n) {
  const r = Math.max(en, Math.min(e.left, n.width - t.width - en)), o = e.bottom + en, s = o + t.height <= n.height - en ? o : Math.max(en, e.top - en - t.height);
  return { left: r, top: s };
}
function JS({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((b) => t.find((S) => S.itemId === b)).filter((b) => !!b);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const b of a) {
    const S = b === "translated" && !r.translated ? o : null, g = S ? r.source : r[b], m = g ? WS(s, n, b) : null;
    if (g && m) {
      i = { pdf: g, where: m, layout: S };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(VS, YS / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Id(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: fc(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Pd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: fc(e.target) })
  ] });
}
const Nd = "reader-ref", Ad = "data-ref", mc = /^\s*[[［]\s*(\d{1,4})\s*[\]］]\s*(\S[\s\S]*)$/, GS = /[[［]\s*(\d{1,4}(?:\s*[-–—~,，、;；]\s*\d{1,4})*)\s*[\]］]/g, ZS = 3, QS = 0.05, eT = 12;
function tT(e) {
  const t = [];
  e.forEach((o, s) => {
    const a = mc.exec(o.source.text || "");
    if (!a) return;
    const i = /reference|bibliograph/i.test(`${o.subType ?? ""} ${o.regionType ?? ""}`), c = [e[s - 1], e[s + 1]].some((l) => {
      var d;
      const u = Number((d = mc.exec((l == null ? void 0 : l.source.text) || "")) == null ? void 0 : d[1]);
      return Math.abs(u - Number(a[1])) === 1;
    });
    (i || c) && t.push({ number: Number(a[1]), itemId: o.itemId, page: o.source.page, text: a[2].replace(/\s+/g, " ").trim() });
  });
  const n = /* @__PURE__ */ new Map();
  for (const { number: o } of t) n.set(o, (n.get(o) ?? 0) + 1);
  const r = [...n.values()].filter((o) => o > 1).length;
  return t.length < ZS || r > n.size * QS ? /* @__PURE__ */ new Map() : new Map(t.filter(({ number: o }) => n.get(o) === 1).map((o) => [o.number, o]));
}
function nT(e, t) {
  const n = [];
  for (const r of e.split(/\s*[,，、;；]\s*/)) {
    const [o, s = o] = r.split(/\s*[-–—~]\s*/).map(Number);
    if (!(s >= o) || s - o >= eT) return [];
    for (let a = o; a <= s; a += 1) n.push(a);
  }
  return n.every((r) => t.has(r)) ? [...new Set(n)] : [];
}
function rT(e, t, n) {
  return n.size ? [...e.matchAll(GS)].flatMap((r) => {
    const o = nT(r[1], n), s = o.length === 1 && !e.slice(0, r.index).trim() && n.get(o[0]).page === t;
    return !o.length || s ? [] : [{ start: r.index, end: r.index + r[0].length, className: Nd, attrs: { [Ad]: o.join(",") } }];
  }) : [];
}
const Tr = "ref", pc = { width: 340, height: 160 };
function gc({ refs: e, onJump: t }) {
  return /* @__PURE__ */ h(Ie, { children: e.map((n) => /* @__PURE__ */ L("p", { className: "reader-ref-entry", children: [
    "[",
    n.number,
    "] ",
    n.text,
    " ",
    /* @__PURE__ */ L(Q, { className: "reader-margin-word", title: "翻到参考文献里的这一条", onClick: () => t(n), children: [
      "第 ",
      n.page,
      " 页"
    ] })
  ] }, n.number)) });
}
function oT() {
  const { shellEl: e, regions: t, jumpToBlock: n, resetKey: r, visibleMode: o } = je(), { open: s, setOpen: a } = yt().margin, i = W(() => tT(t), [t]), [c, l] = N(null), u = s === Tr ? c : null, d = $(() => a(null), [a]);
  C(() => l(null), [r]), C(() => {
    if (!e || !i.size) return;
    const m = (v) => {
      var T, M, I;
      const w = (M = (T = v.target) == null ? void 0 : T.closest) == null ? void 0 : M.call(T, `.${Nd}`);
      if (!w || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) || ""}`.trim()) return;
      const y = w.closest(`[${Oe}]`), p = (w.getAttribute(Ad) || "").split(",").flatMap((O) => i.get(Number(O)) ?? []);
      if (!y || !p.length) return;
      v.preventDefault(), v.stopPropagation();
      const k = y.getBoundingClientRect(), { left: E, top: x, right: R, bottom: A } = w.getBoundingClientRect(), P = {
        refs: p,
        page: Number(y.getAttribute(Oe)),
        pane: y.getAttribute(De) === "source" ? "source" : "translated",
        y: k.height > 0 ? (x - k.top) / k.height : 0,
        anchor: Gn(ao(y).room) ? null : { left: E, top: x, right: R, bottom: A }
      };
      l(P), a(Tr);
    };
    return e.addEventListener("click", m, !0), () => e.removeEventListener("click", m, !0);
  }, [e, i, a]);
  const f = !!(u != null && u.anchor);
  C(() => {
    if (!u) return;
    const m = (w) => {
      var y, p;
      (p = (y = w.target) == null ? void 0 : y.closest) != null && p.call(y, `.reader-ref-card, [data-margin-key="${Tr}"], .reader-split`) || d();
    }, v = (w) => {
      w.key === "Escape" && (w.stopPropagation(), d());
    };
    return document.addEventListener("pointerdown", m), document.addEventListener("keydown", v, !0), f && (e == null || e.addEventListener("scroll", d, { passive: !0 })), () => {
      document.removeEventListener("pointerdown", m), document.removeEventListener("keydown", v, !0), e == null || e.removeEventListener("scroll", d);
    };
  }, [u, f, e, d]);
  const b = $((m) => {
    d(), n(m.itemId, o === "source" ? "source" : void 0, "文献");
  }, [d, n, o]), S = W(() => ({
    // 一条都认不出就不改文字层。
    textMarks: i.size ? (m, { page: v }) => rT(m, v, i) : void 0,
    ...u && !u.anchor ? {
      margin: [{
        key: Tr,
        kind: "ref",
        page: u.page,
        pane: u.pane,
        y: u.y,
        title: "",
        label: `文献 ${u.refs.map(({ number: m }) => m).join("、")}`,
        open: !0,
        toggle: (m) => {
          m || d();
        },
        body: () => /* @__PURE__ */ h(gc, { refs: u.refs, onJump: b })
      }]
    } : {}
  }), [i, u, d, b]);
  if (ot(S), !(u != null && u.anchor)) return null;
  const g = Id(u.anchor, pc, { width: window.innerWidth, height: window.innerHeight });
  return /* @__PURE__ */ h("div", { className: "reader-ref-card reader-floating-surface", role: "group", "aria-label": "文献", style: { ...g, width: pc.width }, children: /* @__PURE__ */ h(gc, { refs: u.refs, onJump: b }) });
}
const sT = { id: "refs", title: "文献号（「[12]」）", Component: oT };
function aT(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function iT({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = W(() => J0(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = _(null);
  return C(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ L("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Fs, { ...Ce, "aria-hidden": !0 }) })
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
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: aT(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const cT = [];
function _d(e) {
  var n;
  const t = ((n = Ve()) == null ? void 0 : n.regions) ?? cT;
  return W(() => X0(e, ay(t)), [e, t]);
}
function yc({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var A;
  const a = ((A = bn()) == null ? void 0 : A.currentPage) ?? 1, i = _d(e), c = W(() => co(i, a), [i, a]), l = W(() => V0(i, c), [i, c]), u = nd(i), [d, f] = N(""), b = W(() => Y0(i, d), [i, d]), [S, g] = N(() => /* @__PURE__ */ new Set()), m = _(null), v = _(!1), w = () => {
    c.chapterId && !S.has(c.chapterId) && g((P) => new Set(P).add(c.chapterId)), v.current = !0;
  };
  if (C(() => {
    r && !o && w();
  }, [r, o]), Ae(() => {
    var P, T, M;
    v.current && (v.current = !1, (M = (T = (P = m.current) == null ? void 0 : P.querySelector('[aria-current="location"]')) == null ? void 0 : T.scrollIntoView) == null || M.call(T, { block: "center" }));
  }), !i.length) return null;
  const y = (P) => g((T) => {
    const M = new Set(T);
    return M.has(P) ? M.delete(P) : M.add(P), M;
  }), p = (P, T) => {
    g((M) => M.has(T) ? M : new Set(M).add(T)), P.itemId ? n(P.itemId) : P.page !== null && t(P.page);
  }, k = !!d.trim(), E = (P, T) => /* @__PURE__ */ L(
    Q,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(P.depth, 3),
      "aria-current": P.id === c.nodeId ? "location" : void 0,
      disabled: !P.itemId && P.page === null,
      title: P.page === null ? "这条书签没有指到页" : `${P.title}（第 ${P.page} 页）`,
      onClick: () => p(P, T),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: P.title }),
        P.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          P.page
        ] }) : null
      ]
    }
  ), x = r ? "取消固定" : "固定在左边", R = /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": x, title: x, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Fs, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(kh, { ...Ce, "aria-hidden": !0 }) })
    ] }),
    u > Gi ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(El, { ...Ce, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Zr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (P) => f(P.target.value),
          onKeyDown: (P) => {
            P.stopPropagation(), P.key === "Escape" && (d ? f("") : (P.currentTarget.blur(), r && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(Q, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(Pt, { ...Gr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: m, children: b.length ? b.map((P) => {
      const T = k || S.has(P.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          P.children.length ? /* @__PURE__ */ h(
            Q,
            {
              className: "reader-toc-caret",
              "aria-expanded": T,
              "aria-label": `${T ? "收起" : "展开"}「${P.title}」`,
              onClick: () => y(P.id),
              children: T ? /* @__PURE__ */ h(Vo, { ...Dr, "aria-hidden": !0 }) : /* @__PURE__ */ h(Sh, { ...Dr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(P, P.id)
        ] }),
        T ? P.children.map((M) => /* @__PURE__ */ h("div", { children: E(M, P.id) }, M.id)) : null
      ] }, P.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(iT, { chapters: i, page: a, onJump: (P) => p(P, P.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : w,
      onKeyDown: (P) => {
        r && P.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (P) => {
        !r && !P.currentTarget.contains(P.relatedTarget) && w();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((P) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": P.kind, "data-state": P.state || void 0, "aria-hidden": !0 }, P.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Gi ? "true" : void 0, children: R })
      ]
    }
  );
}
const lT = 0.06, uT = 600, dT = 34;
function fT(e, t, n, r = !1) {
  return r ? t > 0 && e < n + dT : t > 0 && e + t * lT < n;
}
function hT(e, t, n = !1) {
  return $d(e, t, n).tight;
}
function $d(e, t, n = !1) {
  const [r, o] = N(!1), [s, a] = N(0), i = _(0);
  return Ae(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= uT), a(0);
        return;
      }
      const b = [...l.querySelectorAll(ir())].slice(-3).map((g) => g.getBoundingClientRect()), S = Math.max(...b.map((g) => g.right));
      b.length && (o(fT(f.right - S, b[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - S))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${js}, .${lt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
const mT = { note: "批注", highlight: "高亮", ask: "问过", quiz: "做题" };
function pT({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ L("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ L(Q, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${mT[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(sr, { ...Gr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
function gT({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onList: s }) {
  var u;
  const { shown: a, more: i } = gs(e, t), c = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, l = ok(r, ((u = a[0]) == null ? void 0 : u.page) ?? t.from);
  return /* @__PURE__ */ L("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${c}的笔记`, children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: l || c }),
      l ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: c }) : null
    ] }),
    a.map((d) => /* @__PURE__ */ h(pT, { kind: d.kind, title: d.title, page: d.page, important: d.important, onOpen: () => o(d) }, d.key)),
    i ? /* @__PURE__ */ L(Q, { className: "reader-ruler-more", onClick: () => s(e.find((d) => d.page >= t.from && d.page <= t.to && !a.includes(d))), children: [
      "这几页还有 ",
      i,
      " 条"
    ] }) : a.length ? null : /* @__PURE__ */ h("div", { className: "reader-ruler-foot", children: "这里没记过" })
  ] });
}
const yT = 80, bT = 220, wT = 58, vT = /* @__PURE__ */ new Set(), Er = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function kT() {
  const [e, t] = N(null), [n, r] = N(0);
  return Ae(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function ST() {
  var r;
  const { shellEl: e } = je(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(TT, { shell: e, pageCount: t }), n) : null;
}
function TT({ shell: e, pageCount: t }) {
  var te;
  const { resetKey: n, bookmarks: r, notesPin: o, trail: s, activePanel: a, openPanel: i } = je(), c = Ve(), l = ((te = bn()) == null ? void 0 : te.currentPage) ?? 1, { point: u, find: d } = yt(), { entries: f } = ad(), b = da(Vt()), S = _d(r), g = sd(), m = lk(), [v, w] = N(null), y = a === gt, p = y && d.filter !== "copied" && (d.filter !== "all" || !!d.query.trim()), k = W(() => p ? od(f, d.filter, d.query) : f, [p, f, d]), E = _(null), [x, R] = kT(), { tight: A, gutter: P } = $d(E, [c == null ? void 0 : c.userZoom, c == null ? void 0 : c.spread, c == null ? void 0 : c.mountSource, c == null ? void 0 : c.mountTranslated, c == null ? void 0 : c.shellWidth].join()), T = W(() => Q0(k, t, R), [k, t, R]), M = p || A || o != null && o.on ? 0 : Uw(P, b), I = W(() => M ? ek(f.filter(({ page: q }) => q !== l), t, R) : [], [M, f, l, t, R]), O = v ? tk(v.at, t, R) : null, D = W(() => v ? f.filter(({ key: q }) => !v.written.has(q)) : f, [f, v]), B = O && (gs(D, O).shown.length > 0 || !gs(f, O).shown.length), z = _(void 0), H = _(0), X = (q, U) => {
    clearTimeout(z.current), z.current = setTimeout(q, U);
  }, J = $(() => {
    clearTimeout(z.current), w(null);
  }, []);
  C(() => () => clearTimeout(z.current), []), C(() => w(null), [n]);
  const ne = !!v;
  C(() => {
    if (!ne) return;
    const q = (ee) => {
      var de;
      (de = E.current) != null && de.contains(ee.target) || J();
    }, U = (ee) => {
      ee.key === "Escape" && (ee.stopPropagation(), J());
    };
    return document.addEventListener("pointerdown", q, !0), document.addEventListener("keydown", U, !0), () => {
      document.removeEventListener("pointerdown", q, !0), document.removeEventListener("keydown", U, !0);
    };
  }, [ne, J]);
  const se = !f.length, ie = (q) => {
    const U = q.currentTarget.getBoundingClientRect();
    return U.height > 0 ? Math.min(1, Math.max(0, (q.clientY - U.top) / U.height)) : 0;
  }, ve = (q) => w((U) => se ? null : { at: q, page: l, written: (U == null ? void 0 : U.page) === l ? U.written : y ? vT : jw(e) }), ke = (q) => {
    H.current = ie(q), q.pointerType !== "mouse" ? q.buttons && ve(H.current) : v ? ve(H.current) : X(() => ve(H.current), yT);
  }, fe = (q) => {
    q.pointerType === "mouse" && X(() => w(null), bT);
  }, Ne = (q) => {
    if (q.target !== q.currentTarget) return;
    const U = (O == null ? void 0 : O.from) ?? l, ee = q.key === "ArrowDown" ? 1 : q.key === "ArrowUp" ? -1 : 0, de = ee ? rk(f, ee > 0 ? (O == null ? void 0 : O.to) ?? U : U, ee) : null;
    if (ee && de) ve(Lr(de, 0.5, t));
    else if (q.key === "Enter") g(U, void 0, "尺子");
    else if (!ee) return;
    q.preventDefault(), q.stopPropagation();
  }, ce = $((q) => {
    m(q), ik() && J();
  }, [m, J]), le = (q) => {
    J(), q && u(q.key, "page"), i(gt);
  }, [Ee, K] = A ? [Er.tightShort, Er.tightLong] : [Er.short, Er.long], ae = Lr(l, 0.5, t), re = s != null && s.back && s.back.page !== l && s.back.page <= t ? s.back : null, be = re ? Lr(re.page, re.fraction, t) : 0, Y = !A && P >= wT, F = (q, U) => I.some(({ row: ee }) => Math.abs((ee + 0.5) * Tt - q * R) < U);
  return /* @__PURE__ */ L(
    "aside",
    {
      ref: E,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": A ? "true" : void 0,
      "data-open": B ? "true" : void 0,
      "data-found": p ? "true" : void 0,
      onPointerEnter: () => {
        v && clearTimeout(z.current);
      },
      onPointerLeave: fe,
      onBlur: (q) => {
        !q.currentTarget.contains(q.relatedTarget) && !q.currentTarget.matches(":hover") && J();
      },
      children: [
        /* @__PURE__ */ L(
          "div",
          {
            ref: x,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${f.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (O == null ? void 0 : O.from) ?? l,
            "aria-valuetext": `第 ${(O == null ? void 0 : O.from) ?? l} 页`,
            onPointerMove: ke,
            onPointerDown: (q) => {
              var U, ee;
              q.pointerType !== "mouse" && ((ee = (U = q.currentTarget).setPointerCapture) == null || ee.call(U, q.pointerId), ve(ie(q)));
            },
            onClick: (q) => {
              if (q.nativeEvent.pointerType === "touch") return;
              const { top: U, height: ee } = q.currentTarget.getBoundingClientRect();
              ee > 0 && g(Math.min(t, Math.floor(Math.min(1, Math.max(0, (q.clientY - U) / ee)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: Ne,
            onWheel: (q) => {
              q.ctrlKey || e.scrollBy({ top: q.deltaY });
            },
            children: [
              T.map(({ row: q, weight: U, important: ee }) => {
                const de = v && Math.abs((q + 0.5) * Tt - v.at * R) <= Tt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": de || p ? "true" : void 0, "data-important": ee ? "true" : void 0, style: { top: q * Tt, width: p || ee ? K : Ee + Math.round((K - Ee) * U) }, "aria-hidden": !0 }, q);
              }),
              !Y || F(ae, Ln) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${ae * 100}%` }, "aria-hidden": !0, children: l }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${ae * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        I.map(({ entry: q, row: U, more: ee }) => /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-name",
            title: ee ? `${q.title}（这附近还有 ${ee} 条重点）` : q.title,
            "aria-label": `重点：${q.title}，第 ${q.page} 页${ee ? `，附近还有 ${ee} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Ln, (U + 0.5) * Tt - Ln / 2)), maxWidth: M },
            onClick: () => ce(q),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: q.title }),
              ee ? /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
                "+",
                ee
              ] }) : null
            ]
          },
          q.key
        )),
        re ? /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-back",
            title: `回到第 ${re.page} 页（Alt+←）`,
            "aria-label": `回到第 ${re.page} 页`,
            "data-bare": !A && (!Y || Math.abs(be - ae) * R < 16 || F(be, Ln)) ? "true" : void 0,
            style: { top: Math.max(0, Math.min(R - 24, be * R - 12)) },
            onClick: () => {
              J(), s == null || s.goBack();
            },
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-back-page", children: re.page }),
              /* @__PURE__ */ h("svg", { viewBox: "0 0 8 9", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M7 1v7L1 4.5Z" }) })
            ]
          }
        ) : null,
        B && O ? /* @__PURE__ */ h(gT, { entries: D, spot: O, at: (v == null ? void 0 : v.at) ?? 0, chapters: S, onOpen: ce, onList: le }) : null
      ]
    }
  );
}
function ET() {
  const e = yt().annotations.some(({ important: t }) => t);
  return ot(W(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(ST, {});
}
const MT = { id: "ruler", title: "全书的尺子", Component: ET };
function Ld(e, t, n, r) {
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
const Es = "retainpdf:reader:study-words:v1", xT = 200, RT = 1e3, Wr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function qr() {
  try {
    const e = JSON.parse(localStorage.getItem(Es) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function Cd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(Es, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(Es);
  } catch {
  }
}
function Od(e, { clicks: t = [], seen: n = [] }) {
  const r = qr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Wr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Wr(a)))].slice(-3e3)
  }, Cd(r);
}
function PT(e, t) {
  const n = qr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Wr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Wr(a))) }, Cd(n);
}
let _o = null;
function IT(e) {
  return _o ?? (_o = (async () => {
    for (const t of Object.keys(qr()))
      for (; ; ) {
        const n = qr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, xT)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, RT)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        PT(t, r);
      }
  })().finally(() => {
    _o = null;
  })), _o;
}
const Dd = "reader-study-word", Bd = "data-study-word", NT = 0.06, AT = 1e3, Kr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), _T = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function $T(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function LT(e) {
  const t = [...new Set(e.map(({ word: n }) => Kr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => _T(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function CT(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: Dd,
    attrs: { [Bd]: Kr(n[0]) }
  }));
}
function OT(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Kr(s.word.word) !== Kr(n)) continue;
    const a = et(s.region, t, "translated"), i = a ? Qe(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > NT) continue;
    const l = Math.max(1, Fd(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function Fd(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function DT({ region: e, word: t }) {
  const n = Fd(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, AT);
}
const BT = 6e3, bc = 1e3, FT = 5e3;
function Ms() {
  try {
    return tt().studyWords ?? null;
  } catch {
    return null;
  }
}
function zT(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function HT(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function UT({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = _(null), s = $(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = Ms();
    i && IT(i);
  }, []), a = $(() => {
    o.current ?? (o.current = window.setTimeout(s, FT));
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
    if (!e || !t.size || !n || !Ms()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + bc : 0, c = d;
      const f = zT(), b = `${c}|${f}`;
      if (l < BT || i.has(b)) return;
      i.add(b);
      const S = HT(t, c, f);
      S.length && (Od(e, { seen: S }), a());
    }, bc);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const xs = 6, $o = 8;
function jT(e, t, n) {
  const r = e.top - xs - t.height;
  return {
    left: Math.max($o, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - $o)),
    top: r >= $o ? r : e.bottom + xs
  };
}
function WT({ place: { word: e }, anchor: t }) {
  const n = _(null), [r, o] = N({ left: t.left, top: t.bottom + xs });
  return Ae(() => {
    const s = n.current;
    s && o(jT(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function qT() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = je(), c = W(() => $T(e), [e]), l = W(() => new Map([...c].map(([S, g]) => [S, LT(g)])), [c]), u = UT({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  C(() => f(null), [i, c]), C(() => {
    if (!n || !c.size) return;
    const S = (v) => {
      var z, H, X;
      const w = v.target, y = Ut(w), p = Zn(v), k = (z = p.target) == null ? void 0 : z.closest(`[${Oe}]`), E = Number(k == null ? void 0 : k.getAttribute(Oe)), x = l.get(E), R = y ? null : w == null ? void 0 : w.closest(`.${Dd}`), A = R ? { text: R.getAttribute(Bd) || "", rect: R.getBoundingClientRect() } : y && (k == null ? void 0 : k.getAttribute(De)) === "translated" && x ? Ld(k, x, p.clientX, p.clientY) : null, P = k == null ? void 0 : k.getBoundingClientRect();
      if (!A || !(P != null && P.width) || !P.height || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((H = window.getSelection) == null ? void 0 : H.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const T = OT(c.get(E) ?? [], t, A.text, { x: (p.clientX - P.left) / P.width, y: (p.clientY - P.top) / P.height });
      if (!T || (f({ place: T, anchor: (y == null ? void 0 : y.project(A.rect)) ?? A.rect }), !r || !Ms())) return;
      const { word: { lemma: M, word: I, zh: O, kind: D }, region: B } = T;
      Od(r, {
        clicks: [{
          click_id: `c_${((X = crypto.randomUUID) == null ? void 0 : X.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: M,
          word: I,
          zh: O,
          kind: D,
          page: E,
          block_id: B.itemId,
          sentence: DT(T),
          clicked_at: Date.now()
        }]
      }), u();
    }, g = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", S), n.addEventListener("scroll", g, { passive: !0 }), m.addEventListener("wheel", g, { passive: !0 }), document.addEventListener("keydown", g), () => {
      m.removeEventListener("click", S), n.removeEventListener("scroll", g), m.removeEventListener("wheel", g), document.removeEventListener("keydown", g);
    };
  }, [n, c, l, t, r, o, u]);
  const b = W(() => ({
    textMarks: c.size ? (S, { page: g, pane: m }) => {
      const v = m === "translated" ? l.get(g) : null;
      return v ? CT(S, v) : [];
    } : void 0,
    book: c.size ? { words: (S, g) => g === "translated" ? l.get(S) ?? null : null } : void 0
  }), [c, l]);
  return ot(b), d ? /* @__PURE__ */ h(WT, { ...d }) : null;
}
const KT = { id: "study", title: "学习版（点词看意思）", Component: qT };
function XT() {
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
const VT = 4e3;
function YT(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Yr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? Qe(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function JT(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Oe}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(De) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Yr(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = YT(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function GT(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = ga(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return la({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function ZT(e, t, { put: n, teachBlocked: r }) {
  var f, b;
  const o = { key: "whiteboard", label: "放上白板", icon: Ml }, s = zt();
  if (s) {
    const S = s.text.slice(0, VT), g = (f = cr()[0]) == null ? void 0 : f.rects[0], m = g ? io(e.regions, e.metadata, s.pane, s.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, v = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, w = (y) => {
      var p, k;
      (k = (p = globalThis.getSelection) == null ? void 0 : p.call(globalThis)) == null || k.removeAllRanges(), n(y);
    };
    return [
      { ...o, onSelect: () => w({ kind: "quote", text: S, source: v }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => w({ kind: "teach", text: S, source: v }) }
    ];
  }
  const a = JT(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((b = ga(i, e.metadata, c)) == null ? void 0 : b.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => GT(e, i, c), d = We(i) === "formula" ? pl(Jf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const QT = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, eE = pn(() => import("./ReaderWhiteboardPanel-CVyGq9xu.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Rs = { id: "whiteboard", label: "白板", short: "白板", Icon: Ml, needsJob: !1 };
function tE() {
  const e = je(), t = e.activePanel === Rs.id, n = fa(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => XT(), [r]), d = W(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = $((x) => {
    u.put(x), l(Rs.id);
  }, [u, l]), [b, S] = N(!1), g = $(() => S(!1), []);
  C(() => {
    t || S(!1);
  }, [t]);
  const m = ({ page: x, pane: R, region: A, canvas: P }) => {
    S(!1), f({ kind: "picture", source: { page: x, pane: R }, picture: () => la({ ...i, loadTranslated: c.loadPdf }, { page: x, pane: R, region: A, canvas: P }) });
  }, v = W(() => ({
    onCrop: () => S(!0),
    ...t && QT() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [w, y] = N(""), p = $((x) => ZT({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, x, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), k = W(() => ({ menuItems: p, takesPointer: b }), [p, b]);
  if (ot(k), !n) return null;
  const E = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(eE, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: v, onUnsaved: y }) });
  return /* @__PURE__ */ L(Ie, { children: [
    e.panelHost ? yn(E, e.panelHost) : E,
    b ? /* @__PURE__ */ h(Yu, { then: "放上白板", onDone: m, onCancel: g }) : null,
    w && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      w,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const nE = {
  id: "whiteboard",
  title: "白板",
  Component: tE,
  panels: [Rs]
}, rE = 250;
function oE({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), a = _(null), i = _({ index: t, primaryPane: n, follow: r });
  return i.current = { index: t, primaryPane: n, follow: r }, C(() => {
    if (!e) return;
    const c = (S) => {
      var g, m;
      return (m = (g = S.target) == null ? void 0 : g.closest) == null ? void 0 : m.call(g, `.${Rd}`);
    }, l = () => {
      a.current != null && window.clearTimeout(a.current), a.current = null;
    }, u = (S) => {
      var w;
      const g = c(S);
      if (!g) return;
      const m = i.current.index.get(g.getAttribute(Ss) || "");
      if (!m) return;
      const v = ((w = g.closest("[data-reader-pane]")) == null ? void 0 : w.getAttribute("data-reader-pane")) || i.current.primaryPane;
      l(), a.current = window.setTimeout(() => {
        const y = g.getBoundingClientRect();
        s({ target: m, pane: v, anchor: { left: y.left, top: y.top, right: y.right, bottom: y.bottom } });
      }, rE);
    }, d = (S) => {
      const g = c(S);
      !g || g.contains(S.relatedTarget) || (l(), s(null));
    }, f = (S) => {
      var w, y;
      const g = c(S);
      if (!g || S.button !== 0 || S.metaKey || S.ctrlKey || S.shiftKey || `${((w = window.getSelection) == null ? void 0 : w.call(window)) || ""}`.trim()) return;
      const m = i.current.index.get(g.getAttribute(Ss) || "");
      if (!m) return;
      S.preventDefault(), S.stopPropagation(), l(), s(null);
      const v = ((y = g.closest("[data-reader-pane]")) == null ? void 0 : y.getAttribute("data-reader-pane")) || i.current.primaryPane;
      i.current.follow(m, v);
    }, b = () => {
      l(), s(null);
    };
    return e.addEventListener("pointerover", u), e.addEventListener("pointerout", d), e.addEventListener("click", f, !0), e.addEventListener("scroll", b, { passive: !0 }), () => {
      l(), e.removeEventListener("pointerover", u), e.removeEventListener("pointerout", d), e.removeEventListener("click", f, !0), e.removeEventListener("scroll", b);
    };
  }, [e]), o;
}
const sE = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function aE() {
  const e = je(), t = W(() => FS(e.regions), [e.regions]), { jumpToBlock: n } = e, r = $((a, i) => n(a.itemId, i, "引用"), [n]), o = oE({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => US(a, t) : void 0,
    shortcuts: sE
  }), [t]);
  return ot(s), o ? /* @__PURE__ */ h(JS, { preview: o, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null;
}
const iE = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: aE }, wc = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), zd = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, cE = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function lE(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Lo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ct(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? lE(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ft(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function vc(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function uE(e) {
  return e.role === "reviewer" ? `审校${Lo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Lo(e.range)}` : `翻译${Lo(e.range)}`;
}
function dE(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${zd[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = ct(l, r, u.map((d) => d.id), (d) => ft(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = ct(c, r, [l], (d) => ft(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return ct({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: uE(l) }, r, o, (b) => ft(
        b,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ct(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ct(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => ft(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ct(s, r, t.ok_ids, (f) => ft(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ct(u, r, d, (f) => ft(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ct(s, r, o, (u) => ft(u, n, `${cE[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? vc(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? vc(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function fE(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function hE(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const mE = zd, pE = 1800;
function gE() {
  let e = wc, t = [];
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
      a && t.push(s), e = dE(e, s), o();
    },
    finish() {
      e = fE(e), o();
    },
    reset(s = !0) {
      e = wc, s || (t = []), o();
    },
    recorded: () => t
  };
}
function yE(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), pE) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Hd(e, t) {
  return Xt(e.subscribe, () => e.get().pages[t]);
}
function bE(e) {
  return Xt(e.subscribe, e.get);
}
function wE({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => gE(), [r]), s = Xt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = _(null), [b, S] = N("");
  C(() => {
    n && S(r);
  }, [n, r]);
  const g = b === r;
  C(() => {
    if (!e || !t || !g) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, g, o]), C(() => {
    if (!s || !t) return;
    const v = _l();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (y) => l(new Map(y.pages.map((p) => [p.page_idx, p]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), C(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const m = $((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = yE(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const vE = 58, kE = 96, SE = 720;
function TE(e) {
  const [t, n] = N(null);
  return Ae(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= SE ? kE : vE;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function EE({ trace: e, shellEl: t, total: n }) {
  const r = bE(e.store), o = TE(t), [s, a] = N(0);
  if (C(() => {
    r.counts.terms && a((b) => b + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const b of Object.values(r.pages))
    for (const S of Object.values(b.items)) (S.status === "done" || S.status === "skipped" || S.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Ie, { children: [
              /* @__PURE__ */ L(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Th, { ...Gr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(Pt, { ...Ce, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const ME = 45, xE = 0.9;
function RE() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function PE(e, t = !0) {
  const n = [...e], r = !t || RE() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = _(e), i = _(o);
  return C(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const b = (f - u) / 1e3;
      u = f;
      const S = c - i.current, g = Math.max(ME, S / xE);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * b))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const kc = {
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
function IE(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function NE({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = PE(e.draft, !n), o = { fontSize: `${t}px` };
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
function AE({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(Q, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(Pt, { ...Ce, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function _E({ store: e, pageIdx: t }) {
  const n = Hd(e, t);
  if (!n) return null;
  const { done: r, active: o } = hE(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${mE[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function $E({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && IE(t) ? /* @__PURE__ */ h(NE, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(Q, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${kc.skipped} · ${t.note}` : kc[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(AE, { item: t, onClose: () => o(null) }) : null
  ] });
}
function LE({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Hd(e, o), [a, i] = N(null), c = _(e.get().fxSeq);
  if (C(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h($E, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(_E, { store: e, pageIdx: o })
  ] });
}
function CE() {
  const e = je(), t = W(() => {
    try {
      return tt().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = wE({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Eh,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: b }) => f === "source" && b ? /* @__PURE__ */ h(LE, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ot(l), o && s ? /* @__PURE__ */ h(EE, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const OE = { id: "translation-trace", title: "翻译过程", Component: CE }, fo = [Qk, nS, hk, kk, iE, sT, KT, Ak, L0, _S, nE, OE, Bk, MT];
function ya(e = fo) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i = !1 }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i })));
}
function DE(e, t = fo) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function BE(e) {
  const t = Ve(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ie, { children: (e.tabs ?? ya()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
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
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function FE(e) {
  const t = Ve(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = ya().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: b, onClick: S }) => /* @__PURE__ */ L(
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
          /* @__PURE__ */ h(u, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: l }),
          b ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: b }) : null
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
        children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function zE(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function HE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function UE(e) {
  return e / 100 * window.innerHeight;
}
function jE(e) {
  return e / 100 * window.innerWidth;
}
function WE(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function On({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = WE(n);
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
      r = HE(t, o);
      break;
    }
    case "em": {
      r = zE(t, o);
      break;
    }
    case "vh": {
      r = UE(o);
      break;
    }
    case "vw": {
      r = jE(o);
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
function Ps(e) {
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
      const u = On({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Ze(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = On({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Ze(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = On({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Ze(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = On({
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
function Be(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Is(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? qE : KE
  );
}
function qE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function KE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ud(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function jd(e, t) {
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
function XE({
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
    const { x: i, y: c } = jd(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Be(o, "No rect found"), o;
}
let Mr;
function VE() {
  return Mr === void 0 && (typeof matchMedia == "function" ? Mr = !!matchMedia("(pointer:coarse)").matches : Mr = !1), Mr;
}
function Wd(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = Is(
    n,
    Array.from(t.children).filter(Ud).map((S) => ({ element: S }))
  ).map(({ element: S }) => S), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, b = [];
  {
    let S = -1;
    for (const g of s)
      g.hasAttribute("data-panel") && (S++, g.hasAttribute("data-disabled") || (d++, l === -1 && (l = S), u = S));
  }
  if (d > 1) {
    let S = -1;
    for (const g of s)
      if (g.hasAttribute("data-panel")) {
        S++;
        const m = r.find(
          (v) => v.element === g
        );
        if (m) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = g.getBoundingClientRect();
            let y;
            if (c) {
              const p = n === "horizontal" ? new DOMRect(
                v.right,
                v.top,
                0,
                v.height
              ) : new DOMRect(
                v.left,
                v.bottom,
                v.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (b.length) {
                case 0: {
                  y = [
                    p,
                    k
                  ];
                  break;
                }
                case 1: {
                  const E = b[0], x = XE({
                    orientation: n,
                    rects: [v, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  y = [
                    E,
                    x === v ? k : p
                  ];
                  break;
                }
                default: {
                  y = b;
                  break;
                }
              }
            } else
              b.length ? y = b : y = [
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
            for (const p of y) {
              let k = "width" in p ? p : p.element.getBoundingClientRect();
              const E = VE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < E) {
                const R = E - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < E) {
                const R = E - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const x = S <= l || S > u;
              !i && !x && a.push({
                group: e,
                groupSize: hn({ group: e }),
                panels: [f, m],
                separator: "width" in p ? void 0 : p,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = m, b = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (v) => v.element === g
        );
        m ? b.push(m) : (f = void 0, b = []);
      } else
        c = !0;
  }
  return a;
}
var Nt;
class qd {
  constructor() {
    Ha(this, Nt, {});
  }
  addListener(t, n) {
    const r = Sn(this, Nt)[t];
    return r === void 0 ? Sn(this, Nt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Sn(this, Nt)[t];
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
    Ua(this, Nt, {});
  }
  removeListener(t, n) {
    const r = Sn(this, Nt)[t];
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
const ba = new qd();
function jt() {
  return cn;
}
function YE(e) {
  return ba.addListener("change", e);
}
function JE(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, ba.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, ba.emit("change", {
    prev: t,
    next: e
  });
}
const GE = (e) => e, Co = () => {
}, Kd = 1, Xd = 2, Vd = 4, Yd = 8, Sc = 3, Tc = 12;
let xr;
function Ec() {
  return xr === void 0 && (xr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (xr = !0)), xr;
}
function ZE({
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
        if (e && Ec()) {
          const s = (e & Kd) !== 0, a = (e & Xd) !== 0, i = (e & Vd) !== 0, c = (e & Yd) !== 0;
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
    return Ec() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Mc = /* @__PURE__ */ new WeakMap();
function wa(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Mc.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = ZE({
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
  Mc.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let mt = /* @__PURE__ */ new Map();
const Jd = new qd();
function QE(e) {
  mt = new Map(mt), mt.delete(e);
}
function xc(e, t) {
  for (const [n] of mt)
    if (n.id === e)
      return n;
}
function Ot(e, t) {
  for (const [n, r] of mt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Yt() {
  return mt;
}
function va(e, t) {
  return Jd.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Rt(e, t, n) {
  const r = mt.get(e);
  mt = new Map(mt), mt.set(e, t), Jd.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Gd(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (wa(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Ot(r.group.id, !0);
        Rt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Rc(e) {
  e.defaultPrevented || Gd(e.currentTarget);
}
function eM(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = jd(n, s.rect);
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
function tM(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function nM(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Nc(e),
    b: Nc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Be(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ic(Pc(n.a)),
    b: Ic(Pc(n.b))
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
const rM = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function oM(e) {
  const t = getComputedStyle(Zd(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function sM(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || oM(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || rM.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Pc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Be(n, "Missing node"), sM(n)) return n;
  }
  return null;
}
function Ic(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Nc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Zd(e);
  return t;
}
function Zd(e) {
  const { parentNode: t } = e;
  return tM(t) ? t.host : t;
}
function aM(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function iM({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ud(n) || n.contains(e) || e.contains(n))
    return !0;
  if (nM(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (aM(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ka(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Wd(o), a = eM(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && iM({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function cM(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ye(e, t, n = 0) {
  return Math.abs(Ze(e) - Ze(t)) <= n;
}
function ht(e, t) {
  return Ye(e, t) ? 0 : e > t ? 1 : -1;
}
function sn({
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
  return r = Math.min(i, r), r = Ze(r), r;
}
function Qn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Ye(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Be(u != null, "Invalid first pivot index"), Be(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, m = n[g];
        Be(
          m,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: y = 0
        } = m;
        if (w) {
          const p = i[g];
          if (Be(
            p != null,
            `Previous layout not found for panel index ${g}`
          ), Ye(p, v)) {
            const k = y - p;
            ht(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const g = e < 0 ? u : d, m = n[g];
        Be(
          m,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: y = 0
        } = m;
        if (w) {
          const p = i[g];
          if (Be(
            p != null,
            `Previous layout not found for panel index ${g}`
          ), Ye(p, y)) {
            const k = p - v;
            ht(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, m = n[g];
      Be(
        m,
        `Panel constraints not found for index ${g}`
      );
      const v = i[g], { collapsible: w, collapsedSize: y, minSize: p } = m;
      if (w && ht(v, p) < 0)
        if (e > 0) {
          const k = p - y, E = k / 2, x = v + e;
          ht(x, p) < 0 && (e = ht(e, E) <= 0 ? 0 : k);
        } else {
          const k = p - y, E = 100 - k / 2, x = v - e;
          ht(x, p) < 0 && (e = ht(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const y = i[m];
      Be(
        y != null,
        `Previous layout not found for panel index ${m}`
      );
      const p = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: y,
        size: 100
      }) - y;
      if (v += p, m += g, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), v = i[g];
      Be(
        v != null,
        `Previous layout not found for panel index ${g}`
      );
      const w = v - m, y = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: v,
        size: w
      });
      if (!Ye(v, y) && (f += v - y, l[g] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (cM(c, l))
    return o;
  {
    const g = e < 0 ? d : u, m = i[g];
    Be(
      m != null,
      `Previous layout not found for panel index ${g}`
    );
    const v = m + f, w = sn({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: m,
      size: v
    });
    if (l[g] = w, !Ye(w, v)) {
      let y = v - w, p = e < 0 ? d : u;
      for (; p >= 0 && p < n.length; ) {
        const k = l[p];
        Be(
          k != null,
          `Previous layout not found for panel index ${p}`
        );
        const E = k + y, x = sn({
          overrideDisabledPanels: a,
          panelConstraints: n[p],
          prevSize: k,
          size: E
        });
        if (Ye(k, x) || (y -= x - k, l[p] = x), Ye(y, 0))
          break;
        e > 0 ? p-- : p++;
      }
    }
  }
  const b = Object.values(l).reduce(
    (g, m) => m + g,
    0
  );
  if (!Ye(b, 100, 0.1))
    return o;
  const S = Object.keys(o);
  return l.reduce((g, m, v) => (g[S[v]] = m, g), {});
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
  if (!Ye(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Be(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Be(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Be(l != null, `No layout data found for index ${i}`);
    const u = sn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!Ye(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Be(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = sn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, Ye(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function Qd({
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
        groupSize: b,
        separatorToPanels: S
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: b,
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
    const f = s(), b = l.findIndex((m) => m.id === t), S = b === 0, g = b === l.length - 1;
    if (g && c < f && (S || l.slice(0, b).every((m, v) => {
      const w = d[v];
      return (w == null ? void 0 : w.collapsible) && Ye(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = l.slice(0, b).reduce((v, w) => v + u[w.id], 0);
      return {
        ...u,
        [t]: Ze(100 - m)
      };
    }
    return Qn({
      delta: g ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [b - 1, b] : [b, b + 1],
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
      groupSize: b,
      layout: S,
      separatorToPanels: g
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: S,
      derivedPanelConstraints: d
    }), v = qt({
      layout: m,
      panelConstraints: d
    });
    Wt(S, v) || Rt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: b,
      layout: v,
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
        let b = d.expandToSize ?? u;
        b === 0 && (b = 1), i(b);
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
      return c && Ye(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = hn({ group: l }), f = On({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), b = Ze(f / d * 100);
      i(b);
    }
  };
}
function Ac(e) {
  if (e.defaultPrevented)
    return;
  const t = Yt();
  ka(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Qd({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Cr(e) {
  const t = Yt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function ef({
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
      return r ? i : (Wt(i, l) || Rt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Bt(e, t) {
  const n = Cr(e), r = Ot(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Be(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Be(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = ef({ groupId: n.id }).getLayout(), c = Qn({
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
  Wt(i, l) || Rt(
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
function _c(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Cr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Bt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Bt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Bt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Bt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Bt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Cr(t), o = Ot(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Be(c, "Matching separator not found");
        const l = i.get(c);
        Be(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Be(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], b = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Bt(t, b - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Cr(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Be(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Bt(t, -100);
        break;
      }
    }
}
function $c(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Yt(), n = ka(e, t), r = /* @__PURE__ */ new Map();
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
function tf({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: b } = u, { disableCursor: S } = u.mutableState;
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), v = o.get(u);
    if (!m || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: y,
      groupSize: p,
      layout: k,
      separatorToPanels: E
    } = v;
    if (y && k && E) {
      const x = Qn({
        delta: g,
        initialLayout: m,
        panelConstraints: y,
        pivotIndices: l.panels.map((R) => b.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Wt(x, k)) {
        if (g !== 0 && !S)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Kd : Xd;
              break;
            }
            case "vertical": {
              i |= g < 0 ? Vd : Yd;
              break;
            }
          }
      } else
        Rt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: y,
          groupSize: p,
          layout: x,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Sc : c |= i & Sc, t.movementY === 0 ? c |= a & Tc : c |= i & Tc, JE(c), wa(e);
}
function Lc(e) {
  const t = Yt(), n = jt();
  switch (n.state) {
    case "active":
      tf({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Cc(e) {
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
          const a = Ot(s.group.id, !0);
          Rt(s.group, a, {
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
      tf({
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
      const s = ka(e, n);
      s.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), wa(e.currentTarget);
      break;
    }
  }
}
function Oc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Dc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Gd(e.currentTarget) && e.preventDefault();
}
function Bc(e) {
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
function lM(e, t, n) {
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
function uM(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function dM({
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
        const b = f / 100 * n, S = Ze(
          b / t * 100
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
function fM(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const tn = /* @__PURE__ */ new Map();
function hM(e) {
  let t = !0;
  Be(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((S) => {
    for (const g of S) {
      const { borderBoxSize: m, target: v } = g;
      if (v === e.element) {
        if (t) {
          const w = hn({ group: e });
          if (w === 0)
            return;
          const y = Ot(e.id);
          if (!y)
            return;
          const p = Ps(e), k = y.defaultLayoutDeferred ? Bc(p) : y.layout, E = dM({
            group: e,
            nextGroupSize: w,
            prevGroupSize: y.groupSize,
            prevLayout: k
          }), x = qt({
            layout: E,
            panelConstraints: p
          });
          if (!y.defaultLayoutDeferred && Wt(y.layout, x) && uM(
            y.derivedPanelConstraints,
            p
          ) && y.groupSize === w)
            return;
          Rt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: p,
            groupSize: w,
            layout: x,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        lM(e, v, m);
    }
  });
  s.observe(e.element), e.panels.forEach((S) => {
    Be(
      !r.has(S.id),
      `Panel ids must be unique; id "${S.id}" was used more than once`
    ), r.add(S.id), S.onResize && s.observe(S.element);
  });
  const a = hn({ group: e }), i = Ps(e), c = e.panels.map(({ id: S }) => S).join(",");
  let l = e.mutableState.defaultLayout;
  l && (fM(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Bc(i), d = qt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  tn.set(
    f,
    (tn.get(f) ?? 0) + 1
  );
  const b = /* @__PURE__ */ new Map();
  return Wd(e).forEach((S) => {
    S.separator && b.set(S.separator, S.panels);
  }), Rt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: b
  }), e.separators.forEach((S) => {
    Be(
      !o.has(S.id),
      `Separator ids must be unique; id "${S.id}" was used more than once`
    ), o.add(S.id), S.element.addEventListener("keydown", _c);
  }), tn.get(f) === 1 && (f.addEventListener("contextmenu", Rc, !0), f.addEventListener("dblclick", Ac, !0), f.addEventListener("pointerdown", $c, !0), f.addEventListener("pointerleave", Lc), f.addEventListener("pointermove", Cc), f.addEventListener("pointerout", Oc), f.addEventListener("pointerup", Dc, !0)), function() {
    t = !1, tn.set(
      f,
      Math.max(0, (tn.get(f) ?? 0) - 1)
    ), QE(e), e.separators.forEach((S) => {
      S.element.removeEventListener("keydown", _c);
    }), tn.get(f) || (f.removeEventListener(
      "contextmenu",
      Rc,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ac,
      !0
    ), f.removeEventListener(
      "pointerdown",
      $c,
      !0
    ), f.removeEventListener("pointerleave", Lc), f.removeEventListener("pointermove", Cc), f.removeEventListener("pointerout", Oc), f.removeEventListener("pointerup", Dc, !0)), s.disconnect();
  };
}
function mM() {
  const [e, t] = N({}), n = $(() => t({}), []);
  return [e, n];
}
function Sa(e) {
  const t = hl();
  return `${e ?? t}`;
}
const Jt = typeof window < "u" ? Ae : C;
function jn(e) {
  const t = _(e);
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
function Ta(...e) {
  return jn((t) => {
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
function Ea(e) {
  const t = _({ ...e });
  return Jt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const nf = Kt(null);
function pM(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: GE
  });
  Cs(t, () => n.current, []), Jt(() => {
    Object.assign(
      n.current,
      ef({ groupId: e })
    );
  });
}
function rf({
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
  ...b
}) {
  const S = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = jn((T) => {
    Wt(S.current.onLayoutChange, T) || (S.current.onLayoutChange = T, c == null || c(T));
  }), m = jn(
    (T, M) => {
      Wt(S.current.onLayoutChanged, T) || (S.current.onLayoutChanged = T, l == null || l(T, { isUserInteraction: M }));
    }
  ), v = Sa(i), w = _(null), [y, p] = mM(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Ta(w, s);
  pM(v, a);
  const x = jn(
    (T, M) => {
      const I = jt(), O = xc(T), D = Ot(T);
      if (D) {
        let B = !1;
        switch (I.state) {
          case "active": {
            B = I.hitRegions.some(
              (z) => z.group === O
            );
            break;
          }
        }
        return {
          flexGrow: D.layout[M] ?? 1,
          pointerEvents: B ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), R = Ea({
    defaultLayout: n,
    disableCursor: r
  }), A = W(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: x,
      id: v,
      orientation: u,
      registerPanel: (T) => {
        const M = k.current;
        return M.panels = Is(u, [
          ...M.panels,
          T
        ]), p(), () => {
          M.panels = M.panels.filter(
            (I) => I !== T
          ), p();
        };
      },
      registerSeparator: (T) => {
        const M = k.current;
        return M.separators = Is(u, [
          ...M.separators,
          T
        ]), p(), () => {
          M.separators = M.separators.filter(
            (I) => I !== T
          ), p();
        };
      },
      updatePanelProps: (T, { disabled: M }) => {
        const I = k.current.panels.find(
          (B) => B.id === T
        );
        I && (I.panelConstraints.disabled = M);
        const O = xc(v), D = Ot(v);
        O && D && Rt(O, {
          ...D,
          derivedPanelConstraints: Ps(O)
        });
      },
      updateSeparatorProps: (T, {
        disabled: M,
        disableDoubleClick: I
      }) => {
        const O = k.current.separators.find(
          (D) => D.id === T
        );
        O && (O.disabled = M, O.disableDoubleClick = I);
      }
    }),
    [x, v, p, u, R]
  ), P = _(null);
  return Jt(() => {
    const T = w.current;
    if (T === null)
      return;
    const M = k.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === M.panels.length) {
      I = {};
      for (const J of M.panels) {
        const ne = R.defaultLayout[J.id];
        ne !== void 0 && (I[J.id] = ne);
      }
    }
    const O = {
      disabled: !!o,
      element: T,
      id: v,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    P.current = O;
    const D = hM(O), { defaultLayoutDeferred: B, derivedPanelConstraints: z, layout: H } = Ot(O.id, !0);
    !B && z.length > 0 && (g(H), m(H, !1));
    const X = va(v, (J) => {
      const { defaultLayoutDeferred: ne, derivedPanelConstraints: se, layout: ie } = J.next;
      if (ne || se.length === 0)
        return;
      const ve = O.panels.map(({ id: fe }) => fe).join(",");
      O.mutableState.layouts[ve] = ie, se.forEach((fe) => {
        if (fe.collapsible) {
          const { layout: Ne } = J.prev ?? {};
          if (Ne) {
            const ce = Ye(
              fe.collapsedSize,
              ie[fe.panelId]
            ), le = Ye(
              fe.collapsedSize,
              Ne[fe.panelId]
            );
            ce && !le && (O.mutableState.expandedPanelSizes[fe.panelId] = Ne[fe.panelId]);
          }
        }
      });
      const ke = jt().state !== "active";
      g(ie), ke && m(ie, J.isUserInteraction);
    });
    return () => {
      P.current = null, D(), X();
    };
  }, [
    o,
    v,
    m,
    g,
    u,
    y,
    R
  ]), C(() => {
    const T = P.current;
    T && (T.mutableState.defaultLayout = n, T.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(nf.Provider, { value: A, children: /* @__PURE__ */ h(
    "div",
    {
      ...b,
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
rf.displayName = "Group";
function Ma() {
  const e = Mt(nf);
  return Be(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function gM(e, t) {
  const { id: n } = Ma(), r = _({
    collapse: Co,
    expand: Co,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Co
  });
  Cs(t, () => r.current, []), Jt(() => {
    Object.assign(
      r.current,
      Qd({ groupId: n, panelId: e })
    );
  });
}
function Ns({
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
  style: b,
  ...S
}) {
  const g = !!c, m = Sa(c), v = Ea({
    disabled: s
  }), w = _(null), y = Ta(w, a), {
    getPanelStyles: p,
    id: k,
    orientation: E,
    registerPanel: x,
    updatePanelProps: R
  } = Ma(), A = d !== null, P = jn(
    (O, D, B) => {
      d == null || d(O, c, B);
    }
  );
  Jt(() => {
    const O = w.current;
    if (O !== null) {
      const D = {
        element: O,
        id: m,
        idIsStable: g,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: A ? P : void 0,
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
      return x(D);
    }
  }, [
    i,
    n,
    r,
    o,
    A,
    m,
    g,
    l,
    u,
    P,
    x,
    v
  ]), C(() => {
    R(m, { disabled: s });
  }, [s, m, R]), gM(m, f);
  const T = () => {
    const O = p(k, m);
    if (O)
      return JSON.stringify(O);
  }, M = Xt(
    (O) => va(k, O),
    T,
    T
  );
  let I;
  return M ? I = JSON.parse(M) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...S,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: y,
      style: {
        ...yM,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...I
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
            ...b,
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
Ns.displayName = "Panel";
const yM = {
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
function bM({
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
      layout: Qn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = qt({
      layout: Qn({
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
function of({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Sa(s), l = Ea({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, b] = N("inactive"), [S, g] = N(!1), m = _(null), v = Ta(m, o), {
    disableCursor: w,
    id: y,
    orientation: p,
    registerSeparator: k,
    updateSeparatorProps: E
  } = Ma(), x = p === "horizontal" ? "vertical" : "horizontal";
  Jt(() => {
    const P = m.current;
    if (P !== null) {
      const T = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: P,
        id: c
      }, M = k(T), I = YE(
        (D) => {
          b(
            D.next.state !== "inactive" && D.next.hitRegions.some(
              (B) => B.separator === T
            ) ? D.next.state : "inactive"
          );
        }
      ), O = va(
        y,
        (D) => {
          const { derivedPanelConstraints: B, layout: z, separatorToPanels: H } = D.next, X = H.get(T);
          if (X) {
            const J = X[0], ne = X.indexOf(J);
            d(
              bM({
                layout: z,
                panelConstraints: B,
                panelId: J.id,
                panelIndex: ne
              })
            );
          }
        }
      );
      return () => {
        I(), O(), M();
      };
    }
  }, [y, c, k, l]), C(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let R;
  n && !w && (R = "not-allowed");
  let A;
  if (n)
    A = "disabled";
  else
    switch (f) {
      case "active": {
        A = "active";
        break;
      }
      default:
        S ? A = "focus" : A = f;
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
      "data-separator": A,
      "data-testid": c,
      id: c,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: v,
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
of.displayName = "Separator";
const xa = 30, Ra = 65, er = 50, wM = 100 - Ra, vM = 100 - xa;
function kM(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ra, Math.max(xa, t)) : er;
}
function Pa(e) {
  return 100 - e;
}
function nn(e) {
  return `${e}%`;
}
const Ia = "reader-document", tr = "reader-assistant", sf = "retainpdf.reader.ai-split-layout.v1", SM = {
  [Ia]: Pa(er),
  [tr]: er
};
function Na(e) {
  const t = kM(e == null ? void 0 : e[tr]);
  return {
    [Ia]: Pa(t),
    [tr]: t
  };
}
function TM() {
  try {
    const e = JSON.parse(localStorage.getItem(sf) || "null");
    return Na(e);
  } catch {
    return SM;
  }
}
function EM(e) {
  try {
    localStorage.setItem(sf, JSON.stringify(Na(e)));
  } catch {
  }
}
function Oo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Na(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[tr]}vw`
  );
}
function MM() {
  const e = _(null), [t] = N(TM);
  Ae(() => {
    const o = e.current;
    return Oo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = $((o) => {
    Oo(e.current, o);
  }, []), r = $((o, s) => {
    Oo(e.current, o), s.isUserInteraction && EM(o);
  }, []);
  return /* @__PURE__ */ L(
    rf,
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
          Ns,
          {
            id: Ia,
            defaultSize: nn(Pa(er)),
            minSize: nn(wM),
            maxSize: nn(vM)
          }
        ),
        /* @__PURE__ */ h(
          of,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ns,
          {
            id: tr,
            defaultSize: nn(er),
            minSize: nn(xa),
            maxSize: nn(Ra)
          }
        )
      ]
    }
  );
}
function xM({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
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
function RM({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(xM, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Ie, { children: [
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
function PM(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function IM(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function NM() {
  const [e, t] = N(!1), n = hl(), r = _(null), o = Vt(), s = W(() => [...Og, ...xw(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || PM(i.target)) return;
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
        children: /* @__PURE__ */ h(xl, { ...xe, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: IM(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const AM = ["source", "sideBySide", "translated"], _M = { source: "", translated: "", sideBySide: "" };
function $M(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Or(e.sourceUrl), n = Or(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Zh({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function LM(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? $M(e) : _M,
    [e]
  ), o = W(
    () => AM.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = $(async (a) => {
    if (!e) return;
    const i = Or(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Gh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Qh(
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
        em(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const CM = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function OM(e) {
  const t = Ve(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = LM(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = jf[i], l = Or(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : Wf(i, r);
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
          /* @__PURE__ */ h(Mh, { ...xe, "aria-hidden": !0 }),
          /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
              "下载",
              CM[i],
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
const DM = "retainpdf:reader:bookmarks:v1:", BM = 200;
function Aa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function af(e) {
  const t = `${e || ""}`.trim();
  return t ? `${DM}${t}` : "";
}
function FM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Wn(e, t = Aa()) {
  const n = af(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = FM(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const As = /* @__PURE__ */ new Set();
function zM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return As.add(n), () => {
    As.delete(n);
  };
}
function _s(e, t, n) {
  const r = af(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, BM);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...As]) s(e);
  return o;
}
function HM(e, t, n = "", { storage: r = Aa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Wn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? _s(e, s.filter((i) => i.page !== a), r) : _s(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function UM(e, t, n = Aa()) {
  return _s(e, Wn(e, n).filter((r) => r.page !== t), n);
}
function cf(e, t) {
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
function ho(e, t) {
  const [n, r] = N(() => Wn(e));
  C(() => (r(Wn(e)), zM(e, () => r(Wn(e)))), [e]);
  const o = $((a) => {
    r(HM(e, a, cf(t, a)));
  }, [e, t]), s = $((a) => r(UM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function jM({ filled: e }) {
  return e ? /* @__PURE__ */ h(xh, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(Rh, { ...xe, "aria-hidden": !0 });
}
function WM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = ho(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    $t,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(jM, { filled: l })
    }
  ) });
}
const Fc = ["ask", "annotations"];
function qM(e) {
  const t = (n) => {
    const r = Fc.indexOf(n.id);
    return r < 0 ? Fc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const nr = Kt(null), KM = ["ink", "ask"];
function qn({
  place: e,
  active: t = null,
  extensions: n = fo,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? qM(n) : n, [i, c] = N(null), l = Vt(), u = Mt(nr), d = e === "compare" || u == null ? void 0 : u.part, f = (w) => !d || d === "list" || !!o || KM.includes(w) === (d === "bar"), b = (w) => {
    var y;
    return (((y = l.find((p) => p.id === w)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((p) => (p.place ?? "side") === e && !(r != null && r.includes(p.key)) && (!o || o.includes(p.key)) && f(p.key));
  }, S = () => c(null), g = (() => {
    if (!i) return null;
    for (const { id: w } of a)
      for (const y of b(w)) {
        if (`${w}:${y.key}:popup` === i && y.popup) return y.popup(S);
        if (`${w}:${y.key}:dropdown` === i && y.dropdown) return y.dropdown(S);
      }
    return null;
  })(), m = _(null);
  C(() => {
    if (!i) return;
    const w = (p) => {
      var k;
      (k = m.current) != null && k.contains(p.target) || S();
    }, y = (p) => {
      p.key === "Escape" && S();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const v = a.map((w) => {
    const y = b(w.id), p = e === "side" && !o ? ya([w]).filter(({ outside: k }) => !d || d === "list" || k === (d === "bar")) : [];
    return !y.length && !p.length ? null : /* @__PURE__ */ L(Vr, { children: [
      y.map((k) => {
        var R;
        const E = `${w.id}:${k.key}`, x = k.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": k.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            $t,
            {
              name: d && d !== "bar" ? k.label : void 0,
              note: (R = s == null ? void 0 : s[k.key]) == null ? void 0 : R.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": k.label,
              title: (s == null ? void 0 : s[k.key]) ?? (k.title || k.label),
              disabled: !!(s != null && s[k.key]),
              "aria-pressed": !!k.pressed || i === `${E}:popup`,
              "aria-expanded": k.popup ? i === `${E}:popup` : void 0,
              "data-bar-tool": k.key,
              onClick: () => {
                var A, P;
                if (k.popup) {
                  c((T) => T === `${E}:popup` ? null : `${E}:popup`);
                  return;
                }
                (A = k.onClick) == null || A.call(k), S(), (P = u == null ? void 0 : u.close) == null || P.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Vo, { ...Dr, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(x, { ...xe, "aria-hidden": !0 })
            }
          ),
          k.dropdown ? /* @__PURE__ */ h(
            Q,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${k.label}：选项`,
              title: `${k.label}的选项`,
              "aria-expanded": i === `${E}:dropdown`,
              "data-bar-tool-caret": k.key,
              onClick: () => c((A) => A === `${E}:dropdown` ? null : `${E}:dropdown`),
              children: /* @__PURE__ */ h(Vo, { ...Dr, "aria-hidden": !0 })
            }
          ) : null
        ] }, E);
      }),
      p.length ? /* @__PURE__ */ h(BE, { active: t, tabs: p, named: !!d && d !== "bar" }) : null
    ] }, w.id);
  }).filter(Boolean);
  return v.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    v,
    g ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: g }) : null
  ] }) : null;
}
function XM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function zc({ close: e, ...t }) {
  var a, i;
  const n = Ve(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      $t,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: XM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Ph, { ...xe, "aria-hidden": !0 })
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
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Ih, { ...xe, "aria-hidden": !0 })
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
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(Nh, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function VM({ mode: e = "compare", ...t }) {
  var d;
  const n = Ve(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Dt, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : dp(r), i = s ? !s.shut && s.zoom > 0.86 : r > Ul + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < to - 1e-3, l = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : l ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Q,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Hr(r, -1)),
        children: /* @__PURE__ */ h(Sl, { ...xe, "aria-hidden": !0 })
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
        onClick: () => s ? s.onZoom(1) : o(Hr(r, 1)),
        children: /* @__PURE__ */ h(Tl, { ...xe, "aria-hidden": !0 })
      }
    )
  ] });
}
function YM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  C(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(eu(l, n));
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
          Zr,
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
const JM = 14;
function GM(e, t, n) {
  return t + 2 * (Math.max(e, n) + JM);
}
function ZM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function QM(e, t) {
  const [n, r] = N(0), o = _([]);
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
    o.current[n] = GM(c("start"), c("center"), c("end")), r(ZM(n, o.current, i.clientWidth));
  }, a = _(s);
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
const ex = 72, tx = 2e3, nx = 24, Hc = 0.08;
function rx(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Hc, right: o - (o - r) * Hc }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function ox(e) {
  return e >= nx ? !1 : e <= -40 ? !0 : null;
}
function sx(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(ir())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return rx({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function ax(e) {
  const [t, n] = N(!0), [r, o] = N(""), s = _({ near: !1, keyboard: !1, since: 0 });
  return C(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = s.current;
    c.since = performance.now();
    let l = i.getBoundingClientRect().bottom;
    const u = () => {
      l = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, b = !0;
    const S = (p) => {
      b = p, n(p);
    }, g = (p) => {
      const k = p.target;
      if (!(k instanceof HTMLElement) || !k.classList.contains(Ws)) return;
      const E = { top: k.scrollTop, height: k.scrollHeight }, x = d;
      if (d = E, !x || x.height !== E.height) return;
      const R = E.top - x.top;
      f = Math.sign(R) === Math.sign(f) ? f + R : R;
      const A = ox(f);
      A !== null && (A ? S(!0) : !c.near && !c.keyboard && performance.now() - c.since >= tx && (b && o(sx(a, i).join(" ")), S(!1)));
    }, m = (p) => {
      p.pointerType !== "touch" && (c.near = l - p.clientY < ex, c.near && S(!0));
    }, v = () => {
      c.near = !1;
    }, w = (p) => {
      c.keyboard = p.target instanceof Element && p.target.matches(":focus-visible"), c.keyboard && S(!0);
    }, y = () => {
      c.keyboard = !1;
    };
    return a.addEventListener("focusin", w), a.addEventListener("focusout", y), a.addEventListener("pointerdown", y), i.addEventListener("scroll", g, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", v), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", w), a.removeEventListener("focusout", y), a.removeEventListener("pointerdown", y), i.removeEventListener("scroll", g, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", v), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function ix(e) {
  var g;
  const t = Ve(), n = bn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (g = e.book) != null && g.on ? e.book : null, l = _(null), u = _(null), d = QM(l, c ? "book" : "pages"), { shown: f, covering: b } = ax(l), S = /* @__PURE__ */ h(VM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, "data-revealed": f || c ? "true" : "false", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", "data-fades": b.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        WM,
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
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Bs, { ...xe, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(YM, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(kl, { ...xe, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(zc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? S : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", "data-fades": b.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(nr.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(bw, { children: (m) => /* @__PURE__ */ L(Ie, { children: [
        d > 1 ? S : null,
        /* @__PURE__ */ h(zc, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(nr.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h($t, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var v, w;
          m(), (w = (v = u.current) == null ? void 0 : v.querySelector("button")) == null || w.click();
        }, children: /* @__PURE__ */ h(xl, { ...xe, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(NM, {}) })
    ] })
  ] });
}
function Uc(e) {
  var t, n;
  return Xl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function cx(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Uc(Ge(e))
  }));
  C(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Uc(Ge(e))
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
const $s = "download-toast";
function lx({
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
function ux(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    qo.dismiss($s);
    return;
  }
  qo.custom(
    () => /* @__PURE__ */ h(lx, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: $s, duration: 1 / 0 }
  );
}
function dx() {
  const e = $((t) => {
    t && (t.setState = ux, t.hide = () => qo.dismiss($s));
  }, []);
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(nh, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const jc = { itemId: null, origin: null };
function fx() {
  let e = jc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? jc : { itemId: n, origin: r };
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
const Wc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, hx = [];
function mx({
  open: e,
  onToggle: t,
  children: n
}) {
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ h(Q, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: "在全文搜索，书签（⌘F）", onClick: t, children: /* @__PURE__ */ h(El, { ...xe, "aria-hidden": !0 }) }),
    n
  ] });
}
function px({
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
  issueCount: f = 0,
  notes: b
}) {
  var P;
  const S = ((P = Ve()) == null ? void 0 : P.regions) ?? hx, g = W(() => ly(S, a), [S, a]), m = a && b ? b.count(a) : 0, [v, w] = N(-1);
  C(() => w(-1), [a]);
  const y = _(null), p = _(null), k = _(n);
  k.current = n, C(() => {
    if (c) return;
    const T = (I) => {
      var D, B;
      const O = I.target;
      !O || (D = p.current) != null && D.contains(O) || (B = O.closest) != null && B.call(O, ".reader-finder-toggles, [data-finder-toggle]") || k.current();
    }, M = (I) => {
      I.key === "Escape" && k.current();
    };
    return document.addEventListener("pointerdown", T, !0), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", T, !0), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const E = _(null);
  C(() => {
    var T;
    e === "search" && ((T = y.current) == null || T.focus());
  }, [e, i]), C(() => {
    var T, M, I;
    e === "search" && v >= 0 && ((I = (M = (T = E.current) == null ? void 0 : T.querySelector('[aria-current="true"]')) == null ? void 0 : M.scrollIntoView) == null || I.call(M, { block: "nearest" }));
  }, [e, v]);
  const x = (T) => {
    const M = g[T];
    M && (w(T), r(M.itemId));
  }, R = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], A = R.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: p, className: "reader-finder", "data-finder-tab": A, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Wc[A]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: R.map((T) => /* @__PURE__ */ L(Q, { className: "reader-finder-tab", role: "tab", "aria-selected": A === T, onClick: () => t(T), children: [
        Wc[T],
        T === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, T)) }),
      /* @__PURE__ */ h(Q, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 }) })
    ] }),
    A === "bookmarks" ? l : A === "visited" ? u : A === "issues" ? d : null,
    A !== "search" ? null : /* @__PURE__ */ L(Ie, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Zr,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (T) => s(T.target.value),
            onKeyDown: (T) => {
              wu(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), x(uy(v, g.length, T.shiftKey))) : T.key === "Escape" && (T.preventDefault(), c ? T.currentTarget.blur() : n())), T.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: g.length === 0 ? "没有找到" : `${v >= 0 ? `第 ${v + 1} / ` : ""}${g.length >= 200 ? "200+ 处，只列前 200 处" : `${g.length} 处`}${v < 0 ? "，回车跳到第一处" : ""}` }) : null,
        m ? /* @__PURE__ */ L(Q, { className: "reader-finder-notes", onClick: () => b == null ? void 0 : b.open(a), children: [
          "笔记里有 ",
          m,
          " 处"
        ] }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: E, className: "reader-finder-list", children: g.map((T, M) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Q, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": M === v ? "true" : void 0, onClick: () => x(M), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          T.snippet.slice(0, T.at),
          /* @__PURE__ */ h("mark", { children: T.snippet.slice(T.at, T.at + T.length) }),
          T.snippet.slice(T.at + T.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: T.page })
      ] }) }, T.itemId)) })
    ] })
  ] });
}
const gx = { part: "bar" };
function yx({ active: e, margins: t = !1, issues: n }) {
  const r = Ve(), o = _(null), s = da(Vt()), a = hT(o, [r == null ? void 0 : r.userZoom, r == null ? void 0 : r.spread, r == null ? void 0 : r.mountSource, r == null ? void 0 : r.mountTranslated, r == null ? void 0 : r.shellWidth, !!(r != null && r.toggleDocDark)].join(), t && s), [i, c] = N(!1), l = W(() => ({ part: a ? "list" : "more", close: () => c(!1) }), [a]);
  return C(() => {
    if (!i) return;
    const u = () => c(!1), d = (b) => {
      var S;
      (S = o.current) != null && S.contains(b.target) || u();
    }, f = (b) => {
      b.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", d, !0), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d, !0), document.removeEventListener("keydown", f);
    };
  }, [i]), /* @__PURE__ */ L("div", { ref: o, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": a ? "true" : void 0, "data-open": i ? "true" : void 0, children: [
    a ? null : /* @__PURE__ */ h(nr.Provider, { value: gx, children: /* @__PURE__ */ h(qn, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      Q,
      {
        className: a ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: a ? "面板和下载" : "Markdown、白板、下载",
        "aria-expanded": i,
        "aria-pressed": i || !!e,
        onClick: () => c((u) => !u),
        children: a ? /* @__PURE__ */ h(Bs, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(gl, { ...xe, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !i,
        onClick: (u) => {
          u.target.closest("button:not([aria-expanded])") && c(!1);
        },
        children: [
          /* @__PURE__ */ h(nr.Provider, { value: l, children: /* @__PURE__ */ h(qn, { place: "side", active: e }) }),
          n != null && n.count ? /* @__PURE__ */ h($t, { className: "reader-panel-toggle", name: `译文待改 ${n.count} 处`, onClick: n.open, children: /* @__PURE__ */ h(bl, { ...xe, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(OM, {})
        ]
      }
    )
  ] });
}
const qc = 4, bx = 0.25;
function wx(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= qc ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * bx) && s.push(i);
  const a = s.filter((i) => i <= t + qc).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const vx = 4e3;
function kx({ next: e, onDone: t }) {
  const n = _(null);
  C(() => {
    const a = setTimeout(t, vx), i = (c) => {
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
    /* @__PURE__ */ h(r, { ...Ce, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { children: o })
  ] }) });
}
function Sx({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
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
            title: ld ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ha(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Ko, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(wl, { ...Ce, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Ds;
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
                /* @__PURE__ */ h(a, { ...Ce, "aria-hidden": !0 }),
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
const Tx = ".textLayer", Kc = 8, Ex = 36, Xc = 56, Mx = 56, xx = 28, Rx = 18, Px = 54;
function lf(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ix(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Nx(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Ax(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Vc(e, t) {
  const n = lf(e), r = n == null ? void 0 : n.closest(Tx), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Ix(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = jv(Nx(c), a - i);
  if (!l) return null;
  const u = Ax(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function _x(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Vc(t.startContainer, "start"), r = Vc(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function $x(e, t, n) {
  var c, l;
  const r = e.closest(`[${Oe}]`), o = r == null ? void 0 : r.closest(`.${lt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = wx(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - Rx;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= Px ? i : null;
}
function Lx({ menuItemsAt: e }) {
  const t = _(null), n = _(!1), r = _(!1), o = _(0), s = _(e);
  s.current = e;
  const [a, i] = N(null), [c, l] = N(null), u = $(() => l(null), []), d = _(null), f = _(null), b = $(() => {
    var M;
    o.current = 0;
    const g = t.current;
    if (!g) return;
    const m = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null, v = Zu(m), w = v.length && m ? Ut(lf(m.getRangeAt(0).startContainer)) : null, y = w ? v.flatMap((I) => w.project(I) ?? []) : v, p = w ? [] : y, k = g.getBoundingClientRect();
    for (; g.children.length > p.length; ) g.lastElementChild.remove();
    if (p.forEach((I, O) => {
      const D = g.children[O] ?? g.appendChild(document.createElement("div"));
      D.className = "reader-selection-band", D.style.left = `${I.left - k.left}px`, D.style.top = `${I.top - k.top}px`, D.style.width = `${I.right - I.left}px`, D.style.height = `${I.bottom - I.top}px`;
    }), !n.current) return;
    const E = zt(m);
    if (!E || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const x = y[0], R = y[y.length - 1], A = (Math.min(...y.map((I) => I.left)) + Math.max(...y.map((I) => I.right))) / 2 - k.left, P = x.top - k.top - Kc - Ex, T = w ? null : $x(E.layer, x.left, f);
    i((I) => {
      var z;
      const O = I && I.text === E.text ? I.actions : s.current({
        target: E.layer,
        clientX: (v[0].left + v[0].right) / 2,
        clientY: (v[0].top + v[0].bottom) / 2,
        page: E.page
      }).filter((H) => H.inSelectionBar), D = T !== null;
      let B = { left: 0, top: 0 };
      if (D) {
        const H = (O.length + 1) * xx, X = (x.top + x.bottom) / 2 - k.top;
        B = { left: T - k.left, top: Math.min(Math.max(X - H / 2, Xc), k.height - H - Mx) };
      } else {
        const H = ((z = d.current) == null ? void 0 : z.offsetWidth) || 220;
        B = { left: Math.min(Math.max(A, H / 2 + 8), k.width - H / 2 - 8), top: P >= Xc ? P : R.bottom - k.top + Kc };
      }
      return I && I.text === E.text && I.aside === D && Math.abs(I.left - B.left) < 0.5 && Math.abs(I.top - B.top) < 0.5 ? I : { aside: D, ...B, text: E.text, page: E.page, pane: E.pane, actions: O };
    });
  }, []), S = $(() => {
    o.current || (o.current = requestAnimationFrame(b));
  }, [b]);
  return C(() => {
    const g = t.current, m = g == null ? void 0 : g.parentElement, v = g == null ? void 0 : g.closest(`.${zl}`);
    if (!g || !m) return;
    const w = () => {
      v && delete v.dataset.selectPane;
    }, y = (x) => {
      var P, T, M;
      const R = x.target;
      if (R && ((P = d.current) != null && P.contains(R))) return;
      n.current = !1, i(null);
      const A = (M = (T = R == null ? void 0 : R.closest) == null ? void 0 : T.call(R, `[${Oe}][${De}]`)) == null ? void 0 : M.getAttribute(De);
      r.current = !!(A || Ut(R)) && x.button === 0, v && A && x.button === 0 && (v.dataset.selectPane = A);
    }, p = (x) => {
      var P;
      w();
      const R = r.current;
      if (r.current = !1, x.button !== 0 || !R) return;
      const A = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      zt(A) && (_x(A), n.current = !0, S());
    }, k = (x) => {
      const R = zt();
      !R || !x.clipboardData || (x.clipboardData.setData("text/plain", R.text), x.preventDefault(), ro({ text: R.text, page: R.page, pane: R.pane }));
    }, E = (x) => {
      x.key === "Escape" && n.current && (x.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", S), document.addEventListener("copy", k), document.addEventListener("keydown", E), m.addEventListener("scroll", S, { capture: !0, passive: !0 }), window.addEventListener("resize", S), () => {
      w(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", S), document.removeEventListener("copy", k), document.removeEventListener("keydown", E), m.removeEventListener("scroll", S, { capture: !0 }), window.removeEventListener("resize", S);
    };
  }, [S]), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      Sx,
      {
        ref: d,
        bar: a,
        onDone: (g) => {
          n.current = !1, i(null), l(g.then ? { aside: a.aside, left: a.left, top: a.top, action: g.then } : null);
        }
      }
    ) : null,
    c && !a ? /* @__PURE__ */ h(kx, { next: c, onDone: u }) : null
  ] });
}
function Cx(e) {
  const [t, n] = N([]);
  return C(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = tt().loadIssues;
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
function Ox(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const Dx = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Bx = ["failed", "content", "layout"];
function Fx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function zx(e, t, n) {
  const r = Cx(e), [o, s] = N(-1);
  C(() => s(-1), [r]);
  const a = $((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, C(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || Fx(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: b } = i.current, S = Ox(u, d, f, l.shiftKey);
      S < 0 || (l.preventDefault(), b(S));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function Hx({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = We(a), c = Os(a, r), l = [];
  return o && no(i) && l.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), c && l.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      du(c).then((u) => {
        u && ro({ text: c, page: n, pane: r });
      });
    }
  }), s && l.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), l;
}
function Ux(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function jx(e) {
  var r, o;
  if (e.shiftKey || Ux(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ws}`)) && !Ut(t)) return null;
  const n = Number((o = (r = Zn(e).target) == null ? void 0 : r.closest(`[${Oe}]`)) == null ? void 0 : o.getAttribute(Oe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const Wx = [];
function qx({
  menu: e,
  onClose: t,
  blockActions: n = Wx,
  actions: r,
  sections: o
}) {
  const s = _(null);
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
  }, [e, t]), Ae(() => {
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
    o.map((l) => /* @__PURE__ */ h(Vr, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function Kx({ edit: e }) {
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
const uf = "retainpdf:reader:doc-theme:v1", Yc = "data-reader-doc";
function df() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Xx(e = df()) {
  try {
    return (e == null ? void 0 : e.getItem(uf)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Vx(e, t = df()) {
  try {
    t == null || t.setItem(uf, e);
  } catch {
  }
}
function Jc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Yc, "dark") : t.removeAttribute(Yc));
}
function Yx() {
  const [e, t] = N(() => Xx());
  C(() => {
    Jc(e);
  }, [e]), C(() => () => Jc("light"), []);
  const n = $(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Vx(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Jx({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = ho(e, t);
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
function Gx({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Bx.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          Dx[o],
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
function Zx(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function Qx(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function eR({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = Zx(t, s.page);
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
                Qx(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function tR({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  var y;
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: b } = e, S = Ve(), g = bn(), m = (g == null ? void 0 : g.currentPage) ?? 1, v = n.issues.length, w = (y = Vt().find(({ contribution: p }) => p.noteList)) == null ? void 0 : y.contribution.noteList;
  return /* @__PURE__ */ h(Ie, { children: s ? /* @__PURE__ */ h(
    px,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: b,
      bookmarkPane: t ? /* @__PURE__ */ h(
        Jx,
        {
          scope: t,
          regions: S == null ? void 0 : S.regions,
          currentPage: m,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        eR,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (p) => {
            r.mark("去过"), r.restore(p);
          }
        }
      ) : void 0,
      issuesPane: v ? /* @__PURE__ */ h(Gx, { nav: n }) : void 0,
      issueCount: v,
      notes: w ? { count: w.count, open: w.search } : void 0
    }
  ) : null });
}
function nR({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ie, { children: n ? /* @__PURE__ */ h(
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
function rR(e) {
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
const oR = 720;
function sR(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= oR;
}
function aR(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function iR(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = rR({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = kg({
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
  const d = _(null);
  return C(() => {
    d.current !== e.viewStateKey && Eg({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function cR(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Sg(e.liveTranslation), i = $(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  C(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && Mg({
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
const ff = 36, Gc = 0.2;
function lR(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * Gc, bottom: c - (c - i) * Gc, width: l })), o = Math.min(n, t + ff);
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
const uR = ".reader-layout-line, .textLayer span:not(.markedContent)";
function dR(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(uR)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + ff ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const hf = 240, fR = 9, hR = 96, mR = 84, mf = ".reader-margin, .reader-split, .reader-text-hover-layer";
function Ls(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Zc(e, t) {
  Ls(t);
  for (const n of e.children) {
    if (n.matches(mf)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function pR({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = _(null), l = _(null), u = _(null), [d, f] = N(null), [b, S] = N(0), [g, m] = N({ left: 0, width: 0 }), v = o ? 0 : b;
  Ae(() => {
    var A;
    const p = (A = c.current) == null ? void 0 : A.parentElement, k = p == null ? void 0 : p.closest(".reader-stage");
    if (!p || !k) return;
    const E = t ? t.y * n : e * n + fR;
    f(lR(dR(p, E), E, n));
    const x = p.getBoundingClientRect(), R = k.getBoundingClientRect();
    m({ left: R.left - x.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), Ae(() => {
    const p = l.current;
    if (!p || d === null) return;
    const k = () => S(p.offsetHeight), E = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(E);
    const x = new ResizeObserver(k);
    return x.observe(p), () => {
      cancelAnimationFrame(E), x.disconnect();
    };
  }, [d]), Ae(() => {
    var R;
    const p = (R = c.current) == null ? void 0 : R.parentElement, k = u.current;
    if (!p || !k || d === null) return;
    if (Zc(p, k), typeof MutationObserver > "u") return () => Ls(k);
    let E = 0;
    const x = new MutationObserver((A) => {
      E || A.every(({ target: P }) => {
        var T;
        return P === p || ((T = P instanceof Element ? P : P.parentElement) == null ? void 0 : T.closest(mf));
      }) || (E = requestAnimationFrame(() => {
        E = 0, Zc(p, k);
      }));
    });
    return x.observe(p, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(E), x.disconnect(), Ls(k);
    };
  }, [d]);
  const w = _(i);
  w.current = i, Ae(() => {
    var k;
    const p = (k = c.current) == null ? void 0 : k.parentElement;
    !p || d === null || (p.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${v}px)`, w.current({ at: d, height: v }));
  }, [d, v]), Ae(() => {
    var k;
    const p = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      p == null || p.style.removeProperty("margin-bottom"), w.current(null);
    };
  }, []);
  const y = d !== null && b > 0 && !o;
  return C(() => {
    if (!y) return;
    const p = setTimeout(() => {
      var T, M;
      const k = (T = c.current) == null ? void 0 : T.closest(".reader-react-scroll-shell"), E = (M = l.current) == null ? void 0 : M.getBoundingClientRect();
      if (!k || !E) return;
      const x = k.getBoundingClientRect(), R = E.bottom - (x.bottom - mR), A = E.top - x.top - hR, P = A < 0 ? A : Math.min(R, A);
      (P > 0 || A < 0) && k.scrollBy({ top: P, behavior: "smooth" });
    }, hf);
    return () => clearTimeout(p);
  }, [y]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: v }, children: /* @__PURE__ */ L(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (p) => p.stopPropagation(),
            onKeyDown: (p) => {
              p.key === "Escape" && (p.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ h(Q, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": v ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (p) => {
          p.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const rn = 22, Qc = 3, gR = 14, yR = 8, el = { start: -12, lane: 4, end: 21 }, bR = _r(0);
function wR(e, t, n) {
  const [r, o] = N(bR);
  return Ae(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = ao(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${lt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => Bh(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function vR(e) {
  const t = _(null), [n, r] = N(0);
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
function kR(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = _(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Ae(() => {
    o.current();
  }), C(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function SR(e) {
  const t = _(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return C(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, hf + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const TR = 18;
function ER(e, t, n, r) {
  const o = _({ entries: n, height: r });
  o.current = { entries: n, height: r }, C(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var b, S;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((S = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : S.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: m }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + TR, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function MR({ entries: e, height: t, width: n, names: r = !1, onListed: o }) {
  const s = _(null), { room: a, side: i, width: c } = wR(s, n, r), l = new Map(e.filter(Un).map(({ key: E }, x) => [E, x + 1])), u = e.find((E) => E.open) ?? null, d = a === "wide" ? (u == null ? void 0 : u.key) ?? null : null, [f, b] = vR(d), S = kR(s, a === "wide"), g = a === "split", [m, v] = N(null), w = SR(g ? u : null), [y, p] = N(null);
  ER(s, g, e, t);
  const k = W(() => {
    const E = e.map(({ key: R, y: A }) => ({
      key: R,
      at: Math.max(0, Math.round(A * t) - Qc),
      height: R === d ? Math.max(rn, b) + gR : a === "wide" ? Math.max(rn, S.get(R) ?? rn) + yR : rn
    })), x = g && y ? E.findIndex(({ key: R }) => R === (w == null ? void 0 : w.key)) : -1;
    return y && x >= 0 ? Ww(E, { at: y.at, gap: y.height, open: x }) : d ? Li(E, d) : qw(Li(E), E, t);
  }, [e, t, d, b, g, y, w == null ? void 0 : w.key, a, S]);
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: s,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": a,
        "data-side": i,
        "data-open": d ? "true" : void 0,
        style: a === "wide" ? { width: c } : void 0,
        children: [
          a === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: E, y: x }) => /* @__PURE__ */ h("path", { "data-open": E === d ? "true" : void 0, "data-over": E === m ? "true" : void 0, d: Kw(x * t + rn / 2 - Qc, (k.get(E) ?? 0) + rn / 2, { ...el, end: el.end - ((l.get(E) ?? 0) > 9 ? 7 : 0) }) }, E)) }) : null,
          e.map((E) => {
            const { key: x, kind: R, title: A, meta: P, label: T, away: M, toggle: I } = E, O = !!o && a !== "split" && Un(E) && !E.fresh && !E.stays, D = E.open && !O && (Gn(a) || !M);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": x, "data-kind": R, "data-open": D ? "true" : void 0, style: { top: k.get(x) }, onPointerEnter: () => v(x), onPointerLeave: () => v(null), children: [
              Un(E) ? /* @__PURE__ */ L(
                Q,
                {
                  className: "reader-margin-head",
                  "aria-expanded": D,
                  "aria-label": T,
                  title: a === "wide" ? void 0 : T,
                  onPointerDown: (B) => B.stopPropagation(),
                  onClick: () => O ? o(x) : !Gn(a) && M ? M() : I(!D),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: l.get(x) }),
                    a === "wide" && !D && !O ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      A,
                      P ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: P }) : null
                    ] }) : null
                  ]
                }
              ) : null,
              D && !g ? /* @__PURE__ */ h(
                "div",
                {
                  ref: a === "wide" ? f : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (B) => B.stopPropagation(),
                  onKeyDown: (B) => {
                    B.key === "Escape" && (B.stopPropagation(), I(!1));
                  },
                  children: E.body(a !== "wide")
                }
              ) : null
            ] }, x);
          })
        ]
      }
    ),
    g && w ? /* @__PURE__ */ h(
      pR,
      {
        y: w.y,
        foot: w.foot,
        height: t,
        kind: w.kind,
        closing: !u,
        onClose: () => w.toggle(!1),
        onGap: p,
        children: w.body(!1)
      },
      w.key
    ) : null
  ] });
}
function xR(e, t, n = !1) {
  var a, i;
  const r = ua(e);
  if (!r.length) return [];
  const o = (i = (a = e.find(({ contribution: c }) => {
    var l;
    return (l = c.noteList) == null ? void 0 : l.open;
  })) == null ? void 0 : a.contribution.noteList) == null ? void 0 : i.point, s = !n && e.some(({ contribution: c }) => c.rulerNames);
  return [{
    id: "margin",
    render: ({ page: c, pane: l, width: u, height: d }) => {
      if (n && !t && l === "source") return null;
      const f = z0(r, c, l, t || n);
      return f.length ? /* @__PURE__ */ h(MR, { entries: f, width: u, height: d, names: s, onListed: o }) : null;
    }
  }];
}
function RR({ page: e, onRemove: t }) {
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
function PR(e, t) {
  const { bookmarks: n, remove: r } = ho(e);
  return W(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(RR, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function IR() {
  const [e] = N(ww), t = Iw(e), n = Ew(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function NR(e, t, n) {
  const r = _(e);
  C(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function AR(e, t, {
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
  translatedPane: b,
  panelHost: S = null,
  goToPage: g,
  notesPin: { kept: m, set: v, hidden: w },
  journal: y
}) {
  const { session: p, panes: k } = e, E = _(e.currentPage);
  E.current = e.currentPage;
  const x = $(() => E.current, []), R = (y == null ? void 0 : y.history.back.at(-1)) ?? null, A = y == null ? void 0 : y.step, P = W(() => ({ back: R, goBack: () => {
    A == null || A("back");
  } }), [R, A]), T = W(() => ({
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
    panelHost: S,
    notesPin: { on: e.shell.notesRoom > 0, kept: m, fits: Fl(e.shell.shellWidth + e.shell.notesRoom + w), set: v },
    trail: P,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: x,
    translatedPane: b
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
    S,
    b,
    e.shell.shellWidth,
    e.shell.notesRoom,
    m,
    w,
    v,
    P
  ]), { contributionStore: M, contributions: I, reserveRight: O } = t, D = c !== "compare", B = e.shell.notesRoom > 0 && (D || k.mountTranslated), z = PR(e.viewStateKey, D), H = W(
    () => [...vw(I), ...xR(I, D, B), ...z ? [z] : []],
    [I, D, B, z]
  ), X = W(() => Mw(I), [I]), J = W(() => Tw(I), [I]), ne = W(() => kw(I), [I]), se = Sw(I);
  return { readerApi: T, contributionStore: M, contributions: I, pageLayers: H, compareVersion: X, textMarks: J, menuSections: ne, pointerTakenId: se, reserveRight: O };
}
function _R() {
  try {
    return tt().translationEdit ?? null;
  } catch {
    return null;
  }
}
const $R = "这本书正在处理（翻译或排版），处理完才能改。", LR = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function CR({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = _R(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = hy(a), l = !t || Kn(t), u = wy(n), [d, f] = N(""), [b, S] = N(null), [g, m] = N(() => /* @__PURE__ */ new Map()), [v, w] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, p] = N(() => /* @__PURE__ */ new Map()), [k, E] = N({ phase: "idle" }), x = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  C(() => {
    S(null), x.drafts.clear(), x.generation.current = null, p(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [a]), C(() => {
    if (f(""), !i || c || !s) return;
    let D = !1;
    return s.resolveOwnerJobId(a).then((B) => {
      D || f(`${B || a}`.trim() || a);
    }).catch(() => {
      D || f(a);
    }), () => {
      D = !0;
    };
  }, [i, c, s, a]), C(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let D = !1;
    return s.fetchRevisions(d).then((B) => {
      D || m(vy(B, u));
    }).catch(() => {
    }), () => {
      D = !0;
    };
  }, [s, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  C(() => {
    if (k.phase === "running") {
      if (!l) {
        R || E({ phase: "running", seenActive: !0 });
        return;
      }
      R && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const A = W(() => {
    const D = new Map(g);
    if (v.renderedAt === u)
      for (const [B, z] of v.edits) D.set(B, z);
    return D;
  }, [g, v, u]), P = $((D) => {
    const B = `${D || ""}`.trim();
    B && S({ itemId: B, page: my(B) });
  }, []), T = $(() => S(null), []), M = $((D, B) => {
    w((z) => {
      const H = new Map(z.renderedAt === u ? z.edits : []);
      return H.set(D, B), { renderedAt: u, edits: H };
    }), p((z) => new Map(z).set(D, (z.get(D) || 0) + 1));
  }, [u]), I = $(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await s.rerender(a), E({ phase: "running", seenActive: !1 }), await o();
      } catch (D) {
        E({ phase: "failed", message: (D == null ? void 0 : D.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), O = c ? LR : !l || k.phase === "running" || k.phase === "submitting" ? $R : "";
  return W(() => ({
    available: i,
    blockedReason: O,
    port: s,
    ownerJobId: d,
    target: b,
    select: P,
    close: T,
    memory: x,
    pendingEdits: A,
    savedCounts: y,
    markSaved: M,
    rerender: k,
    startRerender: I
  }), [i, O, s, d, b, P, T, x, A, y, M, k, I]);
}
function OR(e, t) {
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
function DR(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = CR({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = $((f, b) => {
    au(c, f) && (t === "source" && i("compare"), b != null && b.trim() && l.set(f, b), a(f));
  }, [c, a, t, i, l]);
  OR(s.available ? u : null, n);
  const d = W(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [b, S] of s.savedCounts) f.set(b, (f.get(b) || 0) + S);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const BR = 3e3;
function FR({ documentId: e, ready: t, onMade: n }) {
  const [r, o] = N("idle"), [s, a] = N(""), [i, c] = N(null), [l, u] = N(null), d = _(n);
  d.current = n;
  const f = _(e);
  f.current = e, C(() => {
    o("idle"), a(""), c(null), u(null);
  }, [e]), C(() => {
    var m, v;
    if (!t || !e) return;
    let g = !1;
    return (v = (m = Ct()) == null ? void 0 : m.study) == null || v.pending(e).then((w) => {
      g || !w || (c((y) => y ?? w), o("making"));
    }).catch(() => {
    }), () => {
      g = !0;
    };
  }, [e, t]), C(() => {
    if (!i) return;
    let g = !1, m;
    const v = async () => {
      var y, p;
      const w = await (((p = (y = Ct()) == null ? void 0 : y.study) == null ? void 0 : p.state(i.jobIds)) ?? Promise.resolve("failed")).catch(() => "running");
      if (!g) {
        if (w === "running") {
          m = setTimeout(v, BR);
          return;
        }
        if (c(null), w === "failed") {
          o("failed"), a("学习版没生成成");
          return;
        }
        o("idle"), u(i), d.current(i);
      }
    };
    return v(), () => {
      g = !0, clearTimeout(m);
    };
  }, [i]);
  const b = $(() => {
    var m;
    const g = (m = Ct()) == null ? void 0 : m.study;
    !g || !e || (o("making"), a(""), g.start(e).then((v) => {
      f.current === e && c(v);
    }, (v) => {
      f.current === e && (o("failed"), a((v == null ? void 0 : v.message) || "学习版没生成成"));
    }));
  }, [e]), S = $(() => {
    o((g) => g === "failed" ? "idle" : g), a("");
  }, []);
  return { phase: r, error: s, made: l, start: b, dismiss: S };
}
function zR({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function HR() {
  var t;
  const e = (t = globalThis.document) == null ? void 0 : t.activeElement;
  return !!(e != null && e.closest("input, textarea, [contenteditable='true']"));
}
function UR({ documentId: e, jobId: t, versions: n, page: r, mode: o, translated: s }) {
  var I;
  const a = _(r);
  a.current = r;
  const { currentVersionId: i, loaded: c } = n, [l, u] = N(!1), [d, f] = N(""), [b, S] = N(!1), g = _(0), m = _(!1);
  C(() => {
    g.current += 1, m.current = !1, u(!1), f(""), S(!1);
  }, [e, t]), C(() => {
    o !== "translated" && (m.current = !1);
  }, [o]);
  const v = s && c && !!e && !!((I = Ct()) != null && I.study), w = FR({
    documentId: e,
    ready: v && !n.study,
    onMade: (O) => {
      m.current && !HR() ? k(!0, O) : S(!0), m.current = !1;
    }
  }), y = n.study ?? w.made, p = zR({ study: y, readingVersionId: n.readingVersionId }, t), k = (O, D) => {
    const B = Ct();
    if (!B) return;
    const z = ++g.current;
    u(!0), f(""), S(!1), (async () => {
      const X = i !== D.versionId, J = O ? D.versionId : X ? i : eh(e), ne = await B.resolveJob(e, J);
      if (!ne) throw new Error(O ? "学习版还没生成好。" : "没有能读的译文。");
      return await B.select(e, J), O && X && th(e, i), ne;
    })().then((X) => {
      var ne, se;
      if (z !== g.current) return;
      u(!1);
      const J = (ne = globalThis.location) == null ? void 0 : ne.href;
      J && ((se = globalThis.history) == null || se.replaceState(globalThis.history.state, "", cd(J, X, a.current)));
    }).catch((X) => {
      z === g.current && (u(!1), f((X == null ? void 0 : X.message) || "换不过去，请稍后再试。"));
    });
  }, { phase: E, start: x, dismiss: R } = w, A = $((O) => {
    if (O || (S(!1), R()), !y) {
      m.current = O, O && E !== "making" && x();
      return;
    }
    O !== p && !l && k(O, y);
  }, [e, y, i, p, l, E, x, R]), P = y ? b && !p ? "fresh" : "ready" : E === "idle" ? "none" : E, T = !!y || v, M = d || w.error;
  return W(() => T ? { on: p, busy: l, error: M, state: P, choose: A } : null, [T, p, l, M, P, A]);
}
const jR = "reader-finder-input";
function WR(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function qR(e, t = typeof window > "u" ? null : window) {
  C(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!WR(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(jR) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const pf = "retainpdf.reader.sidebar.v1", KR = ["search", "bookmarks", "visited", "issues"], XR = 900;
function VR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(pf)) || "{}");
    return { tab: KR.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function YR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(pf, JSON.stringify(e));
  } catch {
  }
}
function JR() {
  const e = `(min-width: ${XR}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function GR(e, t) {
  const [n] = N(VR), [r, o] = N(null), [s, a] = N(n.tab), c = JR(), l = $((E) => {
    o(E), E && a(E);
  }, []);
  C(() => {
    YR({ tab: r || s });
  }, [r, s]);
  const u = $(() => o((E) => E ? null : s), [s]), d = $((E) => {
    o((x) => x === E ? null : E), a(E);
  }, []), [f, b] = N(""), [S, g] = N("");
  C(() => {
    const E = f.replace(/\s+/gu, " ").trim(), x = window.setTimeout(() => g(E), E ? 150 : 0);
    return () => window.clearTimeout(x);
  }, [f]);
  const [m, v] = N(0), w = $(() => {
    l("search"), v((E) => E + 1);
  }, [l]);
  qR(w);
  const y = $(() => {
    c || o(null);
  }, [c]), p = $((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), y();
  }, [e.jumpToAnchor, y, t]), k = $((E) => {
    t == null || t("书签"), e.goToPage(E), y();
  }, [e.goToPage, y, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: b,
    findTerm: S,
    findFocus: m,
    jumpFromFinder: p,
    jumpToPageFromFinder: k
  };
}
const ZR = 1500, QR = 30, eP = 450, tl = { back: [], forward: [], visited: [] };
function gf(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, QR);
}
function tP(e, t, n) {
  const r = gf(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function nP(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function rP(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function oP({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(tl), s = _({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = _(0), i = _(0), c = _(null);
  C(() => {
    o(tl), a.current = 0;
  }, [n]), C(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = $(() => Dn(s.current.shellEl, s.current.pane), []), u = $((g) => fn(s.current.shellEl, g, "auto", s.current.pane), []), d = $((g) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const v = Date.now(), w = v - a.current < ZR;
    a.current = v, o((y) => tP(y, { ...m, at: v, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((p) => ({ ...p, visited: gf(p.visited, { ...y, at: Date.now(), source: g }) }));
    }, eP);
  }, [l]), f = $((g, m) => (...v) => {
    d(g), m(...v);
  }, [d]), b = $((g) => {
    const m = l();
    if (!m) return !1;
    const v = nP(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, g);
    return !v || !u(v.to) ? !1 : (a.current = 0, o(v.history), !0);
  }, [l, u]);
  C(() => {
    const g = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || rP(m.target) || b(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [b]);
  const S = $(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: b, here: l, restore: u, pause: S };
}
const sP = 250, aP = 6, iP = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function cP(e) {
  const [t, n] = N(null), r = _(e);
  return r.current = e, C(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: v } = a;
      a = null;
      let w = 0;
      const y = () => {
        if (!r.current.restore(m) && w < 6) {
          w += 1, requestAnimationFrame(y);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), v();
        });
      };
      y(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var w, y;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const v = (y = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : y.call(w, iP);
      v && (v.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: v }, l(), o = window.setTimeout(() => {
        var E, x;
        o = null;
        const p = r.current.here();
        if (!s || !p) return;
        const k = r.current.pause();
        a = { from: p, release: k }, n(p.page), (x = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || x.removeAllRanges(), s.target.click();
      }, sP));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > aP && (l(), s = null);
    }, b = () => {
      a ? u() : (l(), s = null);
    }, S = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, g = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", b, !0), window.addEventListener("pointercancel", b, !0), window.addEventListener("blur", b), window.addEventListener("click", S, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", b, !0), window.removeEventListener("pointercancel", b, !0), window.removeEventListener("blur", b), window.removeEventListener("click", S, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function lP({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function uP(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Vs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function dP(e, t) {
  return t === null || e !== t;
}
function fP(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  C(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ge(e.viewStateKey), a = uP({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Xs()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      dP(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const hP = [];
function nl(e, t) {
  const n = _(null);
  return $(() => {
    var r;
    if (!e) return Promise.resolve(null);
    if (((r = n.current) == null ? void 0 : r.url) !== e) {
      const o = dd(e).catch((s) => (console.warn(`[reader] ${t} PDF 没读到：`, s), n.current = null, null));
      n.current = { url: e, promise: o };
    }
    return n.current.promise;
  }, [e, t]);
}
function mP(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = $((w, y) => {
    r((p) => ({ ...p, [y]: { url: o.current[y], nodes: w } }));
  }, []), a = W(() => {
    const w = n.source;
    if (w && w.url === t.sourceUrl && w.nodes.length) return w.nodes;
    const y = n.translated;
    return y && y.url === t.translatedUrl && y.nodes.length ? y.nodes : hP;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [c, l] = N(0), u = $((w, y) => {
    i.current[y] = { url: o.current[y], pdf: w }, l((p) => p + 1);
  }, []), [d, f] = N(null), b = $((w) => f(w), []), S = $(() => f(null), []);
  C(() => f(null), [e.viewStateKey]);
  const g = W(() => {
    const w = (y, p) => {
      const k = i.current[y];
      return k && k.url === p ? k.pdf : null;
    };
    return { source: w("source", t.sourceUrl), translated: w("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]), m = nl(t.translatedUrl, "译文"), v = nl(t.sourceUrl, "原文");
  return { loadTranslatedPdf: m, loadSourcePdf: v, bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: b, closeZoom: S, zoomDocuments: g };
}
const yf = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], _a = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], JI = (e) => {
  var t;
  return ((t = yf.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, GI = (e) => {
  var t;
  return ((t = _a.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, pP = Js.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), rl = yf.map(({ key: e, label: t }) => ({ value: e, label: t })), ol = _a.map(({ key: e, label: t }) => ({ value: e, label: t }));
function gP({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = N(!1), i = _(null);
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
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Ah, { ...xe, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(po, { label: "纸", value: e, options: pP, columns: Js.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(po, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: rl, columns: rl.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(po, { label: "灯", value: r ? n.lamp : "", options: ol, columns: ol.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function bf() {
  const e = Vt();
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
const yP = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function bP({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: b } = bf();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(gd, { ink: f, titles: yP }),
    t || !b ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(yl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(_h, { ...xe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h($h, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(gP, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Lh, { ...xe, "aria-hidden": !0 }) })
  ] }) : null;
}
const wP = 120, sl = 12, vP = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Rr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function kP(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > sl && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > sl) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Rr(t, o, e.top) || Rr(t, o, e.bottom) || Rr(t, e.left, s) || Rr(t, e.right, s)) return !0;
  }
  return !1;
}
function SP(e, t, n) {
  const r = () => e.querySelectorAll(vP);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, kP(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, wP));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const TP = 5, Do = [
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
], al = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function EP({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = _(null), u = _(null), d = a ? "pad" : uo(t);
  C(() => {
    const p = () => {
      var E, x;
      const k = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((x = l.current) == null ? void 0 : x.querySelectorAll("[data-desk]")) ?? []) {
        const A = k.get(R.dataset.desk ?? "");
        if (R.hidden = !A, !A) continue;
        const P = `translate(${(A.x - A.w / 2).toFixed(1)}px, ${(A.y - A.h / 2).toFixed(1)}px) rotate(${A.turn.toFixed(3)}rad)`;
        R.style.transform !== P && Object.assign(R.style, { transform: P, width: `${A.w.toFixed(1)}px`, height: `${A.h.toFixed(1)}px` });
      }
    };
    return p(), c(p);
  }, [c, e, s]), C(() => {
    var p;
    return (p = e.current) == null ? void 0 : p.desk.lay(s);
  }, [e, s]), C(() => {
    var p, k;
    (p = e.current) == null || p.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), C(() => {
    const p = () => {
      var P;
      const E = l.current;
      if (!E) return;
      const [x, R, A] = ws("var(--bg)", E);
      (P = e.current) == null || P.desk.dress(Object.fromEntries(lo.map((T) => [T, ws(`var(--${T})`, E)])), x + R + A < 300);
    };
    p();
    const k = new MutationObserver(p);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
  }, [e]);
  const f = (p) => {
    if (p === "lamp" || p === "shade") {
      o();
      return;
    }
    if (p === "pad") {
      i(!a);
      return;
    }
    i(!1), t && md(t, p === "cup" ? null : p);
  }, b = (p) => {
    const k = l.current.getBoundingClientRect();
    return [p.clientX - k.left, p.clientY - k.top];
  }, S = (p) => (k) => {
    var P;
    const E = (P = e.current) == null ? void 0 : P.desk;
    if (k.button > 0 || !E) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [x, R] = b(k), A = E.footOf(p);
    u.current = { thing: p, x, y: R, dx: A[0] - x, dy: A[1] - R, moved: !1 };
  }, g = (p) => {
    var R, A, P;
    const k = u.current, [E, x] = b(p);
    if (!k || !p.buttons) {
      const T = w(p.currentTarget.dataset.desk ?? "", [E, x]);
      p.currentTarget.title = y(T), (R = e.current) == null || R.desk.hover(T);
      return;
    }
    !k.moved && Math.hypot(E - k.x, x - k.y) < TP || (k.moved = !0, (A = l.current) == null || A.setAttribute("data-dragging", "true"), (P = e.current) == null || P.desk.drag(k.thing, E + k.dx, x + k.dy));
  }, m = () => {
    var p, k, E;
    (p = l.current) == null || p.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, v = (p) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? w(p, [k.x, k.y]) : p);
  }, w = (p, [k, E]) => {
    var x, R;
    return ((x = Do.find((A) => A.key === p)) == null ? void 0 : x.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(k, E)) ?? p : p;
  }, y = (p) => {
    var k;
    return p === "lamp" || p === "shade" ? `${n ? al[r][1] : al[r][0]}（按住能挪）` : d && (p === d || p === "cup") ? "放回去（Esc）" : ((k = Do.find((E) => E.key === p)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Do.filter(({ thing: p }) => p === "pad" ? s : t || p === "lamp").map(({ key: p, thing: k, label: E }) => {
    var R;
    const x = k === "lamp";
    return /* @__PURE__ */ h(
      Q,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": p,
        "aria-label": p === "lamp" ? (R = _a.find((A) => A.key === r)) == null ? void 0 : R.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": x ? n : p === "cup" ? void 0 : d === p,
        title: y(p),
        onPointerDown: S(k),
        onPointerMove: g,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var A;
          return (A = e.current) == null ? void 0 : A.desk.hover(null);
        },
        onClick: v(p)
      },
      p
    );
  }) });
}
function MP({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ve()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (C(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = cf(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function xP({ stage: e, bookmarks: t, onFrame: n }) {
  const r = _(null), o = t.map(({ page: a }) => a).join();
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
const Je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Pr = 0.03, RP = 5e-3, Bo = { wide: 0.03, high: 0.034 }, wf = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', $a = (e) => !e.source && !e.anchor.selectedText, PP = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function vf(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const IP = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function kf(e, t, n = (Je.wide - 2 * Je.pad) / Je.font, r = Je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(IP) ?? []) {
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
const rr = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Sf(e, t, n) {
  const r = (2 * Je.pad + Math.max(Je.minLines, t) * Je.font * Je.line) / n, o = e ?? { x: 1 - Je.wide / 2 - 0.02, y: 0.04 };
  return { x: rr(o.x - Je.wide / 2, 0, 1 - Je.wide), y: rr(o.y, 0, 1 - r), w: Je.wide, h: r };
}
function Tf(e, t, n) {
  const r = Bo.high / t;
  return { x: n ? 1 - Bo.wide : 0, y: rr(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Bo.wide, h: r };
}
function NP({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!$a(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Tf(u.anchor.point, n, r), ...f });
      continue;
    }
    const b = kf(vf(u.body), o), S = Sf(d ? a : u.anchor.point, b.length, n), g = c(u.id), m = g > 0 ? { up: g, box: { ...S, h: Math.max(RP / n, S.h * Math.cos(g * Math.PI / 2)) } } : { box: S, corner: { x: S.x + S.w - Pr, y: S.y + S.h - Pr / n, w: Pr, h: Pr / n } };
    l.push({ id: u.id, kind: "sheet", lines: b, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function AP(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function _P({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function $P(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: rr(e.x, 0, 1), y: rr(e.y, 0, 1) },
    selectedText: ""
  };
}
let Ir;
const Nr = /* @__PURE__ */ new Map();
function Ef(e) {
  const t = Nr.get(e);
  if (t !== void 0) return t;
  if (Ir ?? (Ir = document.createElement("canvas").getContext("2d")), !Ir) return [...e].length;
  Ir.font = `100px ${wf}`;
  const n = Ir.measureText(e).width / 100;
  return Nr.size > 5e3 && Nr.clear(), Nr.set(e, n), n;
}
const il = 900;
class LP {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (il + 40)}px`, s.pieces = OP(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = il / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Oe, `${t}`), s.setAttribute(De, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Vn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!Ld(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: DP(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = CP(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function CP(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function cl(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function OP(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function DP(e, t) {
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
const BP = 420, Fo = 3, zo = 9, Mf = 5, FP = 16, zP = 28, HP = 34, ll = (e) => e.pointerType === "mouse" ? Mf : FP;
class UP {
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
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, b = this.doing.kind === "draw";
      if (!f && !b || (this.drop(), b)) return;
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], ll(t))) {
      on(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      on(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      on(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || _P(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (on(), s === "eraser") {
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
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: vs[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = on(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), BP)), this.doing = f;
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
      if (this.stage.pointEdge([t.clientX, t.clientY], ll(t), zP) || !this.stage.hitPage(t.clientX, t.clientY)) return;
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
        s.points = wd(s.points, ul(r.x), ul(r.y)), this.changed();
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && on();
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
    if (n.pointEdge([t.clientX, t.clientY], Mf)) {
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
    const a = cl(s.start, n.from.start) ? s.start : n.from.start, i = cl(n.from.end, s.end) ? s.end : n.from.end;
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
      const b = l.node.parentElement.getBoundingClientRect(), S = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const m = g.getBoundingClientRect().left || b.right, v = this.stage.pointOf(f.page, (m - S.left) / f.width, ((l === s ? b.top : b.bottom) - S.top) / f.height);
      if (v && Math.hypot(v[0] - t, v[1] - n) < HP) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = bd(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const ul = (e) => Math.min(1, Math.max(0, e));
function Ho(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function on() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const jP = 206, un = 10, xf = 60;
function WP({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  C(() => {
    if (!c || a) return;
    const b = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(b);
  }, [c, a, l]);
  const u = a ? s.notes.find((b) => b.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Lt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(KP, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(qP, { ...f, sheet: $a(u), children: /* @__PURE__ */ h(cs, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Rf(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Sf(t.point, n, o) : Tf(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Xr = (e, t, n) => Math.max(t, Math.min(e, n));
function qP({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = _(null);
  return Ae(() => {
    const a = () => {
      const l = s.current, u = Rf(e.current, t, Je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const b = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Xr(b, un, d.clientWidth - l.offsetWidth - un)}px`, l.style.top = `${Xr(u.y, un, d.clientHeight - l.offsetHeight - xf)}px`;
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
function KP({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = _(null), l = _(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = _(!1), b = _(!1), S = _(r);
  S.current = r;
  const g = _({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: p } = g.current, k = y.trim();
    try {
      if (!r && k) {
        let { id: E } = await p.create(t, k);
        s.push({ undo: () => p.drop(E), redo: async () => {
          ({ id: E } = await p.create(t, k));
        } });
      } else r && !k ? await p.remove(r.id) : r && k !== r.body && await p.updateBody(r.id, k);
      b.current || p.close();
    } catch {
      f.current = !1;
    }
  }, v = _(m);
  v.current = m;
  const w = _(!1);
  return C(() => {
    a ? w.current = !0 : w.current && v.current();
  }, [a]), C(() => (b.current = !1, () => {
    var y;
    b.current = !0, g.current.text.trim() !== (((y = S.current) == null ? void 0 : y.body) ?? "") && v.current();
  }), []), Ae(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), Ae(() => {
    const y = kf(vf((r == null ? void 0 : r.body) ?? ""), Ef).length;
    let p = !0;
    const k = () => {
      var I, O, D;
      const R = c.current, A = R == null ? void 0 : R.parentElement, P = Rf(e.current, t, y, !0);
      if (!R || !A || (R.style.visibility = P ? "" : "hidden", !P)) return;
      const T = Math.max(P.w, jP);
      if (R.style.width = `${T}px`, R.style.fontSize = `${T / Je.wide * Je.font}px`, R.style.left = `${Xr(P.x + (P.w - T) / 2, un, A.clientWidth - T - un)}px`, R.style.top = `${Xr(P.y, un, A.clientHeight - R.offsetHeight - xf)}px`, !p) return;
      p = !1, R.style.setProperty("--from", `${P.w / T}`), (I = l.current) == null || I.focus({ preventScroll: !0 });
      const M = ((O = l.current) == null ? void 0 : O.value.length) ?? 0;
      (D = l.current) == null || D.setSelectionRange(M, M);
    };
    k();
    const E = new ResizeObserver(k);
    c.current && E.observe(c.current);
    const x = n(k);
    return () => {
      E.disconnect(), x();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: wf },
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
          Rl,
          {
            ref: l,
            rows: Je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var p;
              (p = c.current) != null && p.contains(y.relatedTarget) || m();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Jr, { ...Gr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const XP = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function VP({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = XP[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const Pf = "retainpdf.reader.notes-up.v1", YP = 260;
function JP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Pf)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function GP(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Pf, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function ZP(e) {
  var m, v;
  const t = _(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = _(null), [a] = N(JP), i = _(/* @__PURE__ */ new Map()), c = $((w, y) => {
    if ((a.get(w) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const p = a.get(w) ?? 0, k = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : YP, x = () => {
      const R = E ? Math.min(1, (performance.now() - k) / E) : 1, A = p + (y - p) * R * R * (3 - 2 * R);
      A > 0 ? a.set(w, A) : a.delete(w), R < 1 ? i.current.set(w, requestAnimationFrame(x)) : (i.current.delete(w), GP([...a.keys()])), t.current.refresh();
    };
    x();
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
    const w = (y) => {
      y.key !== "Escape" || Yn(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((v = e.notes) != null && v.state.open && !e.notes.state.open.editing);
  C(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const w = (p) => {
      var k;
      p.key !== "Escape" || p.defaultPrevented || Yn(p.target) || (p.preventDefault(), p.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const b = $((w, y = () => !1) => {
    var R;
    const { notes: p, stage: k } = t.current, E = (R = k.current) == null ? void 0 : R.aspectOf(w);
    if (!p || !E) return [];
    const { open: x } = p.state;
    return NP({
      notes: p.state.notes,
      page: w,
      aspect: E,
      right: k.current.onRightHand(w),
      measure: Ef,
      hidden: x != null && x.editing ? x.id : null,
      moved: s.current,
      up: (A) => a.get(A) ?? 0,
      pointed: p.pointed && y(p.pointed.serial) ? p.pointed : null
    });
  }, [a]), S = W(() => ({
    at: (w) => AP(b(w.page), w.x, w.y),
    leave: () => {
      var y, p, k;
      const w = (y = t.current.notes) == null ? void 0 : y.state;
      return w != null && w.open ? (w.open.editing ? (k = (p = document.activeElement) == null ? void 0 : p.blur) == null || k.call(p) : w.close(), !0) : !1;
    },
    open: (w) => {
      var k;
      const y = (k = t.current.notes) == null ? void 0 : k.state, p = y == null ? void 0 : y.notes.find((E) => E.id === w);
      p && y.setOpen({ id: w, editing: $a(p) && !PP(p.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: y, pane: p, setSheet: k } = t.current;
      k(!1), y == null || y.state.startDraft($P(w, p, y.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var A, P;
      const w = s.current, { notes: y, history: p } = t.current, k = w && ((A = y == null ? void 0 : y.state.notes.find((T) => T.id === w.id)) == null ? void 0 : A.anchor), E = w && ((P = b(w.page).find((T) => T.id === w.id)) == null ? void 0 : P.box);
      if (s.current = null, !w || !k || !E) {
        t.current.refresh();
        return;
      }
      const x = { ...k, page: w.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, R = (T) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(w.id, T);
      };
      R(x), p.push({ undo: () => R(k), redo: () => R(x) });
    }
  }), [b, c, a]), g = $(() => t.current.notes ? { ...S, sheet: t.current.sheet } : null, [S]);
  return { on: b, forHand: g };
}
const dl = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), fl = 1600;
function Uo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function QP(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function eI({ book: e }) {
  var re, be;
  const t = ((re = bn()) == null ? void 0 : re.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: b, onZoom: S, page: g, pageTo: m, paper: v, single: w, keptZoom: y, title: p, shut: k, onShut: E } = e, { bookmarks: x } = ho(e.scope), R = _(null), A = _(null), P = _(null), T = _(null), M = bf(), I = _({ tools: M, history: s, pane: r });
  I.current = { tools: M, history: s, pane: r };
  const O = _(/* @__PURE__ */ new Set()), D = $((Y) => (O.current.add(Y), () => {
    O.current.delete(Y);
  }), []), B = _({ serial: 0, over: 0 }), z = _(null), H = _(null), X = _(e.page);
  X.current = e.page;
  const J = _(v);
  J.current = v;
  const ne = _(p);
  ne.current = p;
  const se = _(w);
  se.current = w;
  const [ie, ve] = N("loading"), ke = $((Y) => (Y !== B.current.serial && (B.current = { serial: Y, over: performance.now() + fl }, setTimeout(() => fe.current(), fl + 20)), performance.now() < B.current.over), []), fe = _(() => {
  }), { on: Ne, forHand: ce } = ZP({ notes: M.notes, ink: M.ink, pane: r, history: s, sheet: i, setSheet: c, stage: H, refresh: () => fe.current() }), le = $(() => {
    var $e;
    const Y = H.current, F = z.current;
    if (!Y || !F) return;
    const te = T.current, q = A.current, U = (($e = globalThis.getSelection) == null ? void 0 : $e.call(globalThis)) ?? null, de = !!(q && (U != null && U.rangeCount) && !U.isCollapsed && q.contains(U.getRangeAt(0).startContainer)) ? cr(U) : [], ge = te != null && te.marking ? "mark" : "pick";
    Y.setMarks((me) => {
      var ue, _e;
      const Se = Ne(me, ke), we = I.current.tools.paint(me, I.current.pane).map((Re) => Re.kind === "highlight" && Re.pointed && !ke(Re.pointed) ? { ...Re, pointed: void 0 } : Re);
      ((ue = te == null ? void 0 : te.live) == null ? void 0 : ue.page) === me && we.push({ kind: "stroke", id: `live-${te.live.stroke.points.length}`, ...te.live.stroke });
      const pe = (_e = de.find((Re) => Re.page === me)) == null ? void 0 : _e.rects;
      if (!we.length && !pe && !Se.length) return null;
      const Z = !!(te != null && te.touch && !te.marking && de.length === 1), ye = JSON.stringify([
        we.map((Re) => Re.kind === "highlight" ? [Re.id, Re.pointed ?? 0, Re.rects.length] : [Re.id, Re.color, Re.points.length]),
        (pe == null ? void 0 : pe.map((Re) => [Re.x, Re.y, Re.w, Re.h].map((He) => +He.toFixed(5)))) ?? null,
        ge,
        Z,
        Se
      ]);
      return { paints: we, notes: Se, selection: pe ? { rects: pe, tone: ge, ends: Z } : null, key: ye };
    }, (me) => fd(`var(--${me})`, F));
  }, [Ne, ke]);
  fe.current = le, C(() => {
    const Y = z.current;
    if (!Y || !n || t < 1) return;
    let F = null, te = !1;
    ve("loading");
    const q = dl(Y.clientWidth), U = new ResizeObserver(() => {
      Object.assign(q, dl(Y.clientWidth)), F == null || F.resize();
    }), ee = SP(R.current.parentElement, Y, () => F && {
      book: F.outline(),
      things: F.desk.spots().map(({ x: pe, y: Z, w: ye, h: ue }) => ({ left: pe - ye / 2, right: pe + ye / 2, top: Z - ue / 2, bottom: Z + ue / 2 }))
    }), de = () => F == null ? void 0 : F.setBackground(getComputedStyle(Y).backgroundColor), ge = new MutationObserver(de);
    (async () => {
      const [{ BookStage: pe }, Z] = await Promise.all([import("./book-stage-B43HowfJ.js"), QP(n, t)]);
      if (te) return;
      F = H.current = new pe({
        canvas: Y,
        pdf: n,
        numPages: t,
        aspect: Z,
        room: q,
        onPage: b,
        onZoom: S,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var ue;
          return (ue = R.current) == null ? void 0 : ue.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const ue of O.current) ue();
          d(!!(F != null && F.desk.on)), F && f({ lit: F.desk.lit, lamp: F.desk.lamp, window: F.desk.window }), ee.check();
        },
        page: X.current,
        single: se.current,
        zoom: y.current,
        onShut: E,
        paper: J.current,
        title: ne.current,
        bookId: e.scope,
        background: getComputedStyle(Y).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const ye = P.current = new LP(A.current, I.current.pane, n);
      T.current = new UP(F, ye, () => ({
        notes: ce(),
        ink: I.current.tools.ink,
        marker: I.current.tools.marker,
        words: I.current.tools.words,
        history: I.current.history,
        pane: I.current.pane
      }), le), o.current = {
        goToPage: (ue) => F == null ? void 0 : F.goToPage(ue),
        turn: (ue) => F == null ? void 0 : F.turn(ue),
        zoomBy: (ue) => F == null ? void 0 : F.zoomBy(ue),
        zoomReset: () => F == null ? void 0 : F.zoomReset(),
        toggleLamp: () => F == null ? void 0 : F.desk.toggleLamp(),
        setLight: (ue) => F == null ? void 0 : F.desk.setLight(ue),
        toggleShut: () => (F == null ? void 0 : F.phase) === "shut" || (F == null ? void 0 : F.phase) === "closing" ? F.unshut() : F == null ? void 0 : F.shut()
      }, F.reportAgain(), le(), U.observe(Y), ge.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ve("ready");
    })().catch((pe) => {
      te || (console.warn("[reader] 书本没打开：", pe), ve("failed"));
    });
    const $e = (pe) => {
      pe.preventDefault();
      const { deltaX: Z, deltaY: ye, deltaMode: ue, ctrlKey: _e, metaKey: Re } = pe;
      F == null || F.wheel({ ...Uo(pe, Y), deltaX: Z, deltaY: ye, deltaMode: ue, ctrlKey: _e, metaKey: Re });
    }, me = (pe) => {
      var ue, _e;
      const Z = VP(pe);
      if (pe.defaultPrevented || !Z) return;
      const ye = pe.target;
      (ue = ye == null ? void 0 : ye.closest) != null && ue.call(ye, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Yn(ye) || pe.key === " " && ((_e = ye == null ? void 0 : ye.closest) != null && _e.call(ye, "button, a, summary, [role='button']")) || (pe.preventDefault(), Z.turn ? F == null || F.turn(Z.dir) : F == null || F.readOn(Z.dir, Z.far));
    }, Se = R.current;
    Se == null || Se.addEventListener("wheel", $e, { passive: !1 });
    const we = Se ? Ru(Se, () => {
      if (!(F != null && F.zoomed) || F.pointers.size) return null;
      const pe = F.takeHold();
      return { move: (Z, ye) => F == null ? void 0 : F.carry(pe, Z, ye), cursor: F.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", me), () => {
      var pe, Z;
      te = !0, U.disconnect(), ge.disconnect(), ee.stop(), Se == null || Se.removeEventListener("wheel", $e), we == null || we(), window.removeEventListener("keydown", me), o.current = null, E(!1), (pe = T.current) == null || pe.drop(), T.current = null, (Z = P.current) == null || Z.clear(), P.current = null, H.current = null, F == null || F.dispose();
    };
  }, [n, t, o, d, f, b, E, S, le, ce, e.scope, y]), C(() => {
    var Y;
    ie === "ready" && ((Y = H.current) == null || Y.setPaper(v));
  }, [ie, v]), C(() => {
    var Y;
    ie === "ready" && ((Y = H.current) == null || Y.setTitle(p));
  }, [ie, p]), C(() => {
    var Y;
    ie === "ready" && ((Y = H.current) == null || Y.setSingle(w, y.current));
  }, [ie, w, y]);
  const Ee = (be = M.ink) == null ? void 0 : be.setTool;
  C(() => {
    var Y, F, te;
    k && ((Y = T.current) == null || Y.drop(), Ee == null || Ee(null), c(!1), P.current && ((te = (F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) == null || te.removeAllRanges()));
  }, [k, Ee, c]), C(() => {
    var Y;
    ie === "ready" && ((Y = P.current) == null || Y.show(g === m ? [g] : [g, m]).catch(() => {
    }));
  }, [ie, g, m, n]), C(le, [le, M, ie]), C(() => {
    let Y = 0;
    const F = () => {
      cancelAnimationFrame(Y), Y = requestAnimationFrame(le);
    };
    return document.addEventListener("selectionchange", F), () => {
      cancelAnimationFrame(Y), document.removeEventListener("selectionchange", F);
    };
  }, [le]), C(() => {
    const Y = R.current;
    if (Y)
      return Ek(Y, {
        flatten: (F, te) => {
          var $e, me;
          const q = z.current, U = q == null ? void 0 : q.getBoundingClientRect(), ee = U && (($e = H.current) == null ? void 0 : $e.spotAt(F - U.left, te - U.top)), de = ee && ((me = P.current) == null ? void 0 : me.slotOf(ee.page));
          if (!de) return null;
          const ge = de.slot.getBoundingClientRect();
          return { target: de.slot, clientX: ge.left + ee.x * ge.width, clientY: ge.top + ee.y * ge.height };
        },
        project: (F) => {
          var $e, me, Se;
          const te = [...(($e = A.current) == null ? void 0 : $e.children) ?? []].find((we) => {
            const pe = we.getBoundingClientRect();
            return F.left < pe.right && F.right > pe.left;
          }), q = te && Ht(te), U = (me = z.current) == null ? void 0 : me.getBoundingClientRect();
          if (!q || !U) return null;
          const ee = [];
          for (const we of [F.left, F.right])
            for (const pe of [F.top, F.bottom]) {
              const Z = (Se = H.current) == null ? void 0 : Se.pointOf(q.page, (we - q.left) / q.width, (pe - q.top) / q.height);
              if (!Z) return null;
              ee.push(Z);
            }
          const de = ee.map((we) => we[0] + U.left), ge = ee.map((we) => we[1] + U.top);
          return { left: Math.min(...de), right: Math.max(...de), top: Math.min(...ge), bottom: Math.max(...ge) };
        }
      });
  }, []), C(() => {
    const Y = z.current, F = (te) => {
      var q;
      (q = T.current) != null && q.dragged && te.stopPropagation();
    };
    return Y == null || Y.addEventListener("click", F), () => Y == null ? void 0 : Y.removeEventListener("click", F);
  }, [n]);
  const K = (Y) => (F) => {
    var Se;
    const te = T.current;
    if (!te || F.button > 0) return;
    if (Y === "down" && F.currentTarget.setPointerCapture(F.pointerId), F.pointerType === "touch") {
      const { clientX: we, clientY: pe } = Uo(F, F.currentTarget);
      (Se = H.current) == null || Se.desk.point(Y === "up" ? null : [we, pe]);
    }
    const { pointerId: q, pointerType: U, buttons: ee, width: de, height: ge, timeStamp: $e, type: me } = F;
    te[Y]({ pointerId: q, pointerType: U, buttons: ee, width: de, height: ge, timeStamp: $e, type: me, ...Uo(F, F.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: R, className: "reader-book", "data-reader-book": ie, onPointerMoveCapture: (Y) => {
    var te, q;
    const F = Y.pointerType === "touch" ? null : (te = z.current) == null ? void 0 : te.getBoundingClientRect();
    F && ((q = H.current) == null || q.desk.point([Y.clientX - F.left, Y.clientY - F.top]));
  }, onPointerLeave: () => {
    var Y, F;
    !((Y = M.ink) != null && Y.tool) && !i && ((F = H.current) == null || F.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: z,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": k ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: K("down"),
        onMouseDown: (Y) => {
          var F;
          (F = T.current) != null && F.dragged && Y.preventDefault();
        },
        onPointerMove: K("move"),
        onPointerUp: K("up"),
        onPointerCancel: K("up"),
        onPointerLeave: () => {
          var Y;
          return (Y = T.current) == null ? void 0 : Y.leave();
        }
      },
      Ar(n)
    ),
    ie === "ready" ? /* @__PURE__ */ h(xP, { stage: H, bookmarks: x, onFrame: D }, `flags-${Ar(n)}`) : null,
    ie === "ready" ? /* @__PURE__ */ h(EP, { stage: H, ink: M.ink, lit: a, lamp: u, onLamp: l, pad: !!M.notes, sheet: i, onSheet: c, onFrame: D }, `desk-${Ar(n)}`) : null,
    ie === "ready" ? /* @__PURE__ */ h(MP, { stage: H, onFrame: D }, `edge-${Ar(n)}`) : null,
    ie === "ready" && M.notes ? /* @__PURE__ */ h(WP, { stage: H, notes: M.notes, history: s, pages: [g, m], onFrame: D }) : null,
    /* @__PURE__ */ h("div", { ref: A, className: "reader-book-flat" }),
    ie === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: ie === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const jo = /* @__PURE__ */ new WeakMap();
let tI = 1;
function Ar(e) {
  return e ? (jo.has(e) || jo.set(e, tI++), jo.get(e)) : 0;
}
function nI(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  C(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = tt()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return ($l(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function rI(e, t) {
  const n = _([]), r = _([]), o = _(Promise.resolve()), [, s] = N(0), a = $(() => s((b) => b + 1), []);
  C(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = $((b) => {
    n.current = [...n.current.slice(-49), b], r.current = [], a();
  }, [a]), c = $((b, S, g) => {
    const m = b.current.pop();
    m && (S.current.push(m), o.current = o.current.then(() => m[g]()).catch(() => {
    }), a());
  }, [a]), l = $(() => c(n, r, "undo"), [c]), u = $(() => c(r, n, "redo"), [c]);
  C(() => {
    if (!e) return;
    const b = (S) => {
      !(S.metaKey || S.ctrlKey) || S.altKey || S.key.toLowerCase() !== "z" || S.target instanceof Element && S.target.closest("input, textarea, select, [contenteditable='true']") || Yn(S.target) || !(S.shiftKey ? r : n).current.length || (S.preventDefault(), S.stopImmediatePropagation(), S.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const oI = 350, sI = 300, aI = 400, iI = 1200;
function cI({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = N(() => {
    var U;
    return ((U = Ge(n)) == null ? void 0 : U.book) === !0;
  });
  C(() => {
    var U;
    return f(((U = Ge(n)) == null ? void 0 : U.book) === !0);
  }, [n]);
  const b = d && r, S = nI(b, e, t), [g, m] = N(() => {
    var U;
    return ((U = Ge(n)) == null ? void 0 : U.bookPaper) ?? ni;
  });
  C(() => {
    var U;
    return m(((U = Ge(n)) == null ? void 0 : U.bookPaper) ?? ni);
  }, [n]);
  const v = $((U) => {
    _t(n, { bookPaper: U }), m(U);
  }, [n]), [w, y] = N(c), p = _(w);
  p.current = w;
  const [k, E] = N(c), [x, R] = N(1), A = _(1);
  W(() => {
    var U;
    A.current = ((U = Ge(n)) == null ? void 0 : U.bookZoom) ?? 1;
  }, [n]);
  const P = _(void 0), T = $((U) => {
    R(U), !(!ve.current.single || ve.current.shut) && (A.current = Math.max(1, U), clearTimeout(P.current), P.current = setTimeout(() => _t(n, { bookZoom: Math.round(A.current * 100) / 100 }), aI));
  }, [n]), [M, I] = N(!1), [O, D] = N(!1), [B, z] = N("desk"), [H, X] = N("day"), [J, ne] = N(!1);
  C(() => ne(!1), [b, s, n]);
  const [se, ie] = N(!1), ve = _({ single: o, shut: !1 });
  ve.current.single = o;
  const ke = $((U) => {
    ve.current.shut = U, ie(U);
  }, []), fe = $(() => {
    var U;
    return (U = u.current) == null ? void 0 : U.toggleShut();
  }, [u]), Ne = $(() => {
    var U;
    return (U = u.current) == null ? void 0 : U.toggleLamp();
  }, [u]), ce = $((U) => {
    var ee;
    return (ee = u.current) == null ? void 0 : ee.setLight(U);
  }, [u]), le = $((U) => {
    D(U.lit), z(U.lamp), X(U.window);
  }, []), Ee = rI(b, `${n}:${s}`), K = _({ page: c, goToPage: l, syncedAt: -1 / 0 });
  K.current.page = c, K.current.goToPage = l;
  const ae = _(void 0), re = $((U) => {
    U ? (y(K.current.page), R(1)) : ae.current && (clearTimeout(ae.current), ae.current = void 0, y((ee) => (queueMicrotask(() => K.current.goToPage(ee)), ee))), _t(n, { book: U }), f(U);
  }, [n]), be = $(() => re(!d), [re, d]), Y = $((U, ee) => {
    y(U), E(ee);
    const de = ($e) => Kl($e, ve.current.single ? "off" : "cover"), ge = de(U) === de(p.current);
    p.current = U, !ge && (clearTimeout(ae.current), ae.current = setTimeout(() => {
      ae.current = void 0, de(U) !== de(K.current.page) && (K.current.syncedAt = performance.now(), K.current.goToPage(U));
    }, oI));
  }, []);
  C(() => () => clearTimeout(ae.current), []), C(() => {
    if (!b) return;
    u.current || y(c);
    const U = setTimeout(() => {
      var ee;
      ae.current || performance.now() - K.current.syncedAt < iI || (ee = u.current) == null || ee.goToPage(c);
    }, sI);
    return () => clearTimeout(U);
  }, [c, b, u]);
  const F = a[s], [te, q] = N(null);
  return C(() => {
    if (q(null), !b || F || s !== "translated") return;
    let U = !1;
    return i().then((ee) => {
      U || q(ee);
    }), () => {
      U = !0;
    };
  }, [b, F, s, i]), W(
    () => ({ on: b, single: o, keptZoom: A, title: S, pane: s, pdf: F ?? te, page: w, pageTo: Math.max(w, k), zoom: x, desk: M, lit: O, sheet: J, setSheet: ne, shut: se, onShut: ke, toggleShut: fe, scope: n, paper: g, setPaper: v, history: Ee, handle: u, setOn: re, toggle: be, toggleLamp: Ne, onPage: Y, onZoom: T, onDesk: I, lamp: B, window: H, setLight: ce, onLight: le }),
    [b, o, ke, T, S, s, F, te, w, k, x, M, O, J, se, fe, n, g, v, Ee, u, re, be, Ne, Y, B, H, ce, le]
  );
}
const If = "retainpdf:reader:side-pins:v1";
function lI() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(If)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function uI() {
  const [e, t] = N(lI), [n, r] = N(!1);
  C(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(If, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = $((i) => t((c) => ({ ...c, toc: i })), []), s = $((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function dI({ onUnpin: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "笔记" }),
    /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Fs, { ...Ce, "aria-hidden": !0 }) })
  ] });
}
function fI(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var E;
  const { shellWidth: a, notesRoom: i, notesFit: c } = e.shell, l = t || e.layoutSpread !== "off", u = i + (n ? Vm : 0), d = Iu(a, r && !l, (E = globalThis.document) == null ? void 0 : E.documentElement.clientWidth, o, l ? 0 : u), f = a + i, b = l || a <= 0 ? Dt : Vs(Xs()) ? to : jl({ basis: d, stage: f + o, room: f }), { setZoomFrame: S } = e, g = a > 0, m = _(null);
  Ae(() => {
    if (!g) return;
    const x = () => S({ paired: l, zoom: b });
    if (m.current !== l) {
      m.current = l, x();
      return;
    }
    const R = setTimeout(x, Ys);
    return () => clearTimeout(R);
  }, [S, g, l, b]);
  const v = ql(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), y = i || (!l && c && (n || s) ? Fr : 0), p = Jm({ width: f - y, room: y, pages: v, compare: t }), k = i > 0 || p.blank >= Bl;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : b,
    notesHead: i > 0 && p.blank >= Fr - 10,
    style: y && k ? { "--reader-notes-pad": `${p.pad}px`, "--reader-notes-blank": `${p.blank}px` } : void 0
  };
}
const hI = ["ask"], mI = ["ink"], pI = { crop: "截图：书本里还不能用" };
function gI() {
  const e = uI(), [t, n] = N(!1), r = Lg(e.notes && !t), { boot: o, panes: s, session: a } = r, i = oP({ shellEl: r.shell.shellEl, pane: r.panes.primaryPane, resetKey: r.viewStateKey }), { mark: c } = i, l = cP(i), u = _(null), d = $((Le, Xe, Zt = "跳转") => {
    var kn;
    c(Zt), (kn = u.current) == null || kn.goToPage(Le), r.goToPage(Le, Xe);
  }, [c, r.goToPage]), f = $((Le, Xe, Zt = "跳转") => {
    c(Zt), r.jumpToAnchor({ block_id: Le }, Xe);
  }, [c, r.jumpToAnchor]), b = $((Le) => d(Le, void 0, "目录"), [d]), S = $((Le) => f(Le, void 0, "目录"), [f]), g = $((Le) => d(Le, void 0, "页码"), [d]), m = cx(r.viewStateKey), v = m.panel, w = m.setPanel;
  Ae(() => n(v === gt), [v]);
  const y = v !== null, p = IR(), { reserveRight: k } = p, E = y || k > 0, x = v ? DE(v) : 0, R = y ? x : k, A = GR(r, c), { finder: P, findTerm: T } = A, M = !!P && A.pinned, { pinned: I, set: O } = e.tocAt(A.pinned), D = I && A.pinned, { notesRoom: B } = r.shell, z = $(() => {
    w(null);
  }, []);
  NR(k, v, z);
  const { liveTranslationVisible: H, setLiveTranslationVisible: X, paneComposition: J, liveToggles: ne, sourceViewOnly: se, visiblePdfMode: ie } = iR(
    r,
    y,
    sR(r.shell.shellWidth, E || M || D || B > 0)
  );
  fP(r, se);
  const ve = v || (r.mode === "compare" ? "compare" : "reading"), { docDark: ke, toggleDocDark: fe } = Yx(), { latestLivePage: Ne, jumpToLatestLivePage: ce, offerCompletion: le, setCompletionDismissedKey: Ee, sourcePaneAction: K } = cR(r, {
    liveTranslationVisible: H,
    setLiveTranslationVisible: X,
    liveToggles: ne,
    sourceViewOnly: se,
    visiblePdfMode: ie
  }), ae = $((Le) => {
    const Xe = aR(Le, r.liveTranslationAvailable);
    Xe !== null && X(Xe), r.setModeKeepingPage(Le);
  }, [r.liveTranslationAvailable, r.setModeKeepingPage]), re = $((Le) => {
    w(Le);
  }, []), [be] = N(fx), Y = $((Le) => r.jumpToAnchor({ block_id: Le }), [r.jumpToAnchor]), F = $((Le) => f(Le, void 0, "待改"), [f]), te = zx(r.sourceOnly ? "" : a.jobId, r.currentPage, F), [q, U] = N(null), ee = f, { bookmarks: de, onPdfOutline: ge, onPdfDocument: $e, zoomItem: me, setZoomItem: Se, zoomBlock: we, closeZoom: pe, zoomDocuments: Z, loadTranslatedPdf: ye, loadSourcePdf: ue } = mP(r), { blockEdit: _e, editBlock: Re, revisedBlocks: He } = DR(r, ie, be), [Ue, qe] = N(null), Ke = $(() => qe(null), []), bt = gk({ documentId: a.documentId, jobId: a.jobId }), [nt, Gt] = N(!1), ut = nt ? null : a.translatedLayout, V = cI({
    documentId: a.documentId,
    jobTitle: a.title || "",
    persistenceKey: r.viewStateKey,
    available: ie !== "compare" && r.showHud,
    single: r.spread === "off",
    pane: ie === "translated" ? "translated" : "source",
    documents: Z,
    loadTranslatedPdf: ye,
    currentPage: r.currentPage,
    goToPage: r.goToPage,
    handle: u
  });
  zg({
    toggleDocDark: V.on ? void 0 : fe,
    mode: ie,
    sourceOnly: r.sourceOnly,
    setMode: r.setModeKeepingPage,
    userZoom: r.userZoom,
    onZoomChange: r.onZoomChange,
    resetZoom: r.resetZoom,
    zoomBook: V.on ? u : void 0,
    currentPage: V.on ? V.page : r.currentPage,
    numPages: s.hudNumPages,
    goToPage: g,
    spread: V.on && !V.single ? "cover" : r.layoutSpread,
    toggleSpread: r.toggleSpread,
    enabled: r.showHud
  });
  const Te = W(
    () => ({
      canHtml: !!a.translatedLayout,
      usePdf: nt,
      setUsePdf: Gt,
      layout: ut,
      loadPdf: ye
    }),
    [a.translatedLayout, nt, ut, ye]
  ), {
    readerApi: Me,
    contributionStore: j,
    contributions: oe,
    pageLayers: G,
    compareVersion: he,
    textMarks: Pe,
    menuSections: rt,
    pointerTakenId: wt
  } = AR(r, p, {
    translationVersions: bt,
    bookmarks: de,
    regionHover: be,
    assistantPanel: v,
    closeAssistant: z,
    openAssistant: re,
    visiblePdfMode: ie,
    changeWorkspace: ae,
    jumpToBlockIn: ee,
    zoomDocuments: Z,
    editBlock: _e.available && !_e.blockedReason ? Re : null,
    translatedPane: Te,
    panelHost: q,
    goToPage: d,
    notesPin: { kept: e.notes, set: e.setNotes, hidden: t ? x : 0 },
    journal: i
  }), vn = !!wt, [Nf, Af] = N([]), [_f, $f] = N([]), Lf = W(() => ({
    bindShell: r.shell.bindShell,
    shellEl: r.shell.shellEl,
    shellWidth: r.shell.shellWidth,
    userZoom: r.userZoom,
    onZoomChange: r.onZoomChange,
    resetZoom: r.resetZoom,
    spread: r.layoutSpread,
    rowHeights: r.rowHeights,
    mountSource: r.panes.mountSource,
    mountTranslated: r.panes.mountTranslated,
    onMetrics: r.panes.onMetrics,
    onNumPagesChange: r.panes.onNumPages,
    sourceUrl: r.sessionFiles.sourceUrl,
    translatedUrl: r.sessionFiles.translatedUrl,
    sourceFile: r.sessionFiles.sourceFile,
    translatedFile: r.sessionFiles.translatedFile,
    regions: a.regions,
    readerMetadata: a.readerMetadata,
    activeRegion: r.activeRegion,
    regionHover: be,
    jumpToBlock: Y,
    revisedBlocks: He,
    onPdfOutline: ge,
    onPdfDocument: $e,
    zoomBlock: we,
    textMarks: Pe,
    pageLayers: G,
    editBlock: _e.available ? Re : void 0,
    blockEdit: _e,
    editShowsSource: ie !== "compare",
    loadSourcePdf: r.sessionFiles.sourceUrl ? ue : void 0,
    findTerm: P === "search" ? T : "",
    compareVersion: he,
    translatedLayout: ut,
    pointerTaken: vn,
    sourceOnly: r.sourceOnly,
    sourceViewOnly: se,
    download: r.download,
    goToPage: g,
    assistant: { select: re, close: z },
    docDark: ke,
    toggleDocDark: fe
  }), [
    r.shell,
    r.userZoom,
    r.onZoomChange,
    r.resetZoom,
    r.layoutSpread,
    r.rowHeights,
    r.panes,
    r.sessionFiles,
    a.regions,
    a.readerMetadata,
    r.activeRegion,
    be,
    Y,
    He,
    ge,
    $e,
    we,
    Pe,
    G,
    _e,
    Re,
    ie,
    ue,
    P,
    T,
    he,
    ut,
    vn,
    r.sourceOnly,
    se,
    r.download,
    g,
    re,
    z,
    ke,
    fe
  ]), La = W(() => ({
    currentPage: V.on ? V.page : r.currentPage,
    numPages: s.hudNumPages
  }), [V.on, V.page, r.currentPage, s.hudNumPages]), Cf = [
    zl,
    `is-workspace-${ve}`,
    y ? "is-assistant-open" : "",
    P ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    D ? "is-toc-docked" : "",
    B ? "is-notes-pinned" : "",
    V.on ? "is-book-open" : "",
    J.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), lr = fI(r, {
    comparing: ie === "compare",
    tocDocked: D,
    sideDocked: E,
    panelWidth: x,
    written: !t && da(oe)
  }), Of = UR({ documentId: a.documentId, jobId: a.jobId, versions: bt, page: La.currentPage, mode: ie, translated: !se });
  return /* @__PURE__ */ h(Rw, { api: Me, store: j, children: /* @__PURE__ */ h(Oy, { value: Lf, hud: La, children: /* @__PURE__ */ L(
    "div",
    {
      className: Cf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ve,
      "data-pointer-taken": wt || void 0,
      onContextMenu: (Le) => {
        var Da, Ba;
        const Xe = jx(Le);
        if (!Xe) return;
        const Zt = Zn(Le), kn = Tk(), Ca = [...kn, ..._i(oe, { ...Zt, page: Xe.page })], Oa = kn.length || vn ? [] : Hx({
          regions: a.regions,
          itemId: be.get().itemId,
          page: Xe.page,
          pane: ((Ba = (Da = Zt.target) == null ? void 0 : Da.closest(`[${De}]`)) == null ? void 0 : Ba.getAttribute(De)) === "translated" ? "translated" : "source",
          editBlock: _e.available && !_e.blockedReason ? Re : null,
          zoomBlock: we
        });
        !Ca.length && !Oa.length && !rt.length || (Le.preventDefault(), Af(Ca), $f(Oa), qe(Xe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          D ? /* @__PURE__ */ h(yc, { bookmarks: de, onJumpPage: b, onJumpBlock: S, pinned: !0, docked: !0, onPinChange: O }) : null,
          /* @__PURE__ */ h(tR, { state: A, bookmarkScope: r.viewStateKey, issues: te, journal: i, outline: de }),
          /* @__PURE__ */ L("div", { className: "reader-stage", style: lr.style, children: [
            /* @__PURE__ */ h(
              yw,
              {
                mode: ie,
                documentReady: !!a.jobId,
                sourceViewOnly: se,
                onModeChange: ae,
                compareExtra: /* @__PURE__ */ h(qn, { place: "compare" }),
                study: Of,
                liveTranslation: ne.topBarPill ? {
                  visible: H,
                  state: r.liveTranslation,
                  onToggle: () => X((Le) => !Le),
                  latestPage: H ? Ne : null,
                  currentPage: r.currentPage,
                  onJumpToLatest: ce
                } : null,
                completion: le ? {
                  onOpenCompare: () => {
                    Ee(r.viewStateKey), ae("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Xg, { onBeforeClose: a.prepareClose })
              }
            ),
            D ? null : /* @__PURE__ */ h(yc, { bookmarks: de, onJumpPage: b, onJumpBlock: S, pinned: I, onPinChange: O }),
            lr.notesHead && !V.on ? /* @__PURE__ */ h(dI, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(yx, { active: v, margins: ie !== "compare" && !V.on, issues: { count: te.issues.length, open: () => A.setFinder("issues") } }),
            /* @__PURE__ */ h(Lx, { menuItemsAt: (Le) => _i(oe, Le) }),
            /* @__PURE__ */ h(
              rw,
              {
                paneComposition: J,
                markdownSplit: y,
                assistantSplit: E,
                fixedPanelWidth: x,
                keptWidth: lr.keptWidth,
                fit: lr.fit,
                liveTranslation: r.liveTranslation,
                sourcePaneAction: K
              }
            ),
            V.on ? /* @__PURE__ */ h(eI, { book: V }) : null,
            /* @__PURE__ */ h(RM, { loading: o.loading, failed: o.failed, text: o.text, percent: o.percent, regionsError: !!a.readerErrors.regions, metadataError: !!a.readerErrors.metadata, onRetry: a.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              ix,
              {
                mode: ie,
                modeControls: null,
                bookmarkScope: r.viewStateKey,
                startSlot: /* @__PURE__ */ h(mx, { open: P, onToggle: A.toggleSidebar }),
                leftSlot: /* @__PURE__ */ h(Kx, { edit: _e }),
                askSlot: /* @__PURE__ */ h(qn, { place: "side", only: hI }),
                toolsSlot: /* @__PURE__ */ h(qn, { place: "bottom", without: V.on ? mI : void 0, off: V.on ? pI : void 0 }),
                spread: { on: r.spread !== "off", fits: r.spread === "off" || r.layoutSpread !== "off", available: ie !== "compare", onToggle: r.toggleSpread },
                book: {
                  on: V.on,
                  available: ie !== "compare",
                  zoom: V.zoom,
                  pageTo: V.pageTo,
                  shut: V.shut,
                  tray: /* @__PURE__ */ h(bP, { history: V.history, desk: V.desk, lit: V.lit, onLamp: V.toggleLamp, sheet: V.sheet, onSheet: V.setSheet, light: { lamp: V.lamp, window: V.window }, onLight: V.setLight, paper: V.paper, onPaper: V.setPaper, shut: V.shut, onShut: V.toggleShut }),
                  onTurn: (Le) => {
                    var Xe;
                    return (Xe = u.current) == null ? void 0 : Xe.turn(Le);
                  },
                  onToggle: V.toggle,
                  onZoom: (Le) => {
                    var Xe;
                    return (Xe = u.current) == null ? void 0 : Xe.zoomBy(Le);
                  },
                  onZoomReset: () => {
                    var Le;
                    return (Le = u.current) == null ? void 0 : Le.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !E,
              "data-dock": R ? "extension" : y ? "panel" : void 0,
              style: R ? { "--reader-dock-width": `${R}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(FE, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: U })
              ]
            }
          )
        ] }),
        y && !x ? /* @__PURE__ */ h(MM, {}) : null,
        /* @__PURE__ */ h(
          nR,
          {
            session: a,
            zoomDocuments: Z,
            translatedLayout: ut,
            zoomItem: me,
            setZoomItem: Se,
            closeZoom: pe,
            visiblePdfMode: ie
          }
        ),
        /* @__PURE__ */ h(qx, { menu: Ue, onClose: Ke, blockActions: _f, actions: Nf, sections: rt }),
        /* @__PURE__ */ h(Rv, { extensions: fo }),
        /* @__PURE__ */ h(dx, {}),
        /* @__PURE__ */ h(lP, { page: l.peekingFrom })
      ]
    }
  ) }) });
}
function ZI() {
  return /* @__PURE__ */ h(gI, {});
}
export {
  C0 as A,
  gv as B,
  pT as C,
  sd as D,
  yt as E,
  ad as F,
  lk as G,
  _d as H,
  od as I,
  ik as J,
  qI as K,
  Xa as L,
  iS as M,
  sa as N,
  lS as O,
  zI as P,
  dS as Q,
  ZI as R,
  OI as S,
  CI as T,
  Ve as U,
  pi as V,
  GI as W,
  JI as X,
  Je as Y,
  vs as Z,
  wf as _,
  gI as a,
  Sd as b,
  QT as c,
  pa as d,
  XI as e,
  Md as f,
  dc as g,
  FI as h,
  HI as i,
  DI as j,
  UI as k,
  jI as l,
  Nl as m,
  f0 as n,
  Ju as o,
  YI as p,
  KI as q,
  ES as r,
  VI as s,
  BI as t,
  je as u,
  $w as v,
  ds as w,
  yv as x,
  oa as y,
  WI as z
};
//# sourceMappingURL=ReaderApp-BWaSJt7X.js.map

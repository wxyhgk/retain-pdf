var Xf = Object.defineProperty;
var qa = (e) => {
  throw TypeError(e);
};
var Yf = (e, t, n) => t in e ? Xf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var dt = (e, t, n) => Yf(e, typeof t != "symbol" ? t + "" : t, n), Wa = (e, t, n) => t.has(e) || qa("Cannot " + n);
var Sn = (e, t, n) => (Wa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ka = (e, t, n) => t.has(e) ? qa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Va = (e, t, n, r) => (Wa(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as h, Fragment as Ne } from "react/jsx-runtime";
import { useMemo as K, useState as A, useEffect as O, useCallback as $, useRef as _, useLayoutEffect as _e, createContext as Kt, useContext as Mt, memo as mn, Fragment as Jr, forwardRef as Jf, useImperativeHandle as Hs, useSyncExternalStore as Vt, Component as Gf, Suspense as or, lazy as pn, useId as vl } from "react";
import { requireAdapter as gn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as Zf, resolveReaderDownloadUrls as Qf, READER_PROGRESS_COPY as vt, trimString as Br, READER_DOWNLOAD_ACTIONS as eh, disabledReason as th } from "./runtime/state.js";
import { r as nh, b as rh } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Jo, isFinishedJobStatus as Kn } from "@retainpdf/domain/job";
import { n as kl, d as oh, f as bo, k as Xa, b as sh, c as ah, j as qe, p as Qe, g as Us, l as et, i as Gr, e as Sl, r as ih } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as ch } from "@retainpdf/api/documents";
import { isReaderTransportError as lh, createReaderTransportError as uh, versionBeforeStudy as dh, rememberBeforeStudy as fh } from "./contracts.js";
import { toast as Go, Toaster as hh } from "sonner";
import { BackIcon as mh, BAR_ICON as xe, UpIcon as ph, ITEM_ICON as Le, DownIcon as gh, HistoryIcon as Tl, DoneIcon as Zo, LoadingIcon as yh, CloseIcon as Pt, SourceIcon as bh, CompareIcon as wh, TranslatedIcon as vh, StudyIcon as Qo, LiveIcon as kh, ArrowDownIcon as Sh, FinishedIcon as Th, MoreIcon as El, StickyIcon as Ml, AskIcon as js, ImportantOnIcon as sr, ImportantIcon as Vn, DeleteIcon as Zr, EditIcon as xl, AttachPageIcon as Eh, AnnotateIcon as ar, CropIcon as Mh, VersionsIcon as xh, HighlightIcon as Rh, CopyIcon as Rl, HtmlPageIcon as Ph, UndoIcon as Pl, InkIcon as Ya, MarkdownIcon as Nh, QuizIcon as Ih, PrevIcon as qs, NextIcon as Nl, ZoomOutIcon as Il, PlusIcon as Al, PinnedIcon as Ws, PinIcon as Ah, SearchIcon as _l, SMALL_ICON as Qr, CaretIcon as es, CARET_ICON as Fr, CaretRightIcon as _h, BoardIcon as $l, PlayIcon as $h, TraceIcon as Lh, HelpIcon as Ll, DownloadIcon as Ch, BookmarkedIcon as Oh, BookmarkIcon as Dh, SpreadIcon as Bh, BookIcon as Fh, DocDarkIcon as zh, StackIcon as Hh, RedoIcon as Uh, LampIcon as jh, ClosedBookIcon as qh } from "@retainpdf/icons";
import { Button as G, Textarea as Cl, IconButton as Ft, Input as eo, SegmentedControl as wo } from "@retainpdf/ui";
import { failureText as Wh, stoppedText as Kh } from "@retainpdf/ask";
import { NoteEditor as Vh, NoteView as Xh, NoteDiff as Yh, mergeNotes as Jh, preloadNoteEditor as Gh } from "@retainpdf/notes";
import { createPortal as yn, flushSync as Zh } from "react-dom";
import { e as Ol, m as Qh, a as Dl, c as em } from "./markdown-math-B8jhIfTG.js";
import { pdfjs as Xn, Page as tm, Document as nm } from "react-pdf";
import { recordsOf as rm, buildMaterial as Ja, createIndexedDbStore as om } from "@retainpdf/quiz";
const sm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, am = "", im = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ks = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, tI = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Vs = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, kt = () => gn("defaultReaderDataPort"), Ga = () => gn("defaultReaderPageConfigPort"), Za = {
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
}, Bl = {
  messageTargetOrigin: () => Ga().messageTargetOrigin(),
  readerJobId: () => Ga().readerJobId()
}, Fl = () => {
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
}, cm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, lm = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, um = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, dm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Zf(...e);
}, fm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Qf(...e);
}, hm = (...e) => gn("downloadProtectedResource")(...e), mm = (...e) => gn("failDownloadToast")(...e), nI = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), Qa = "/api/v1";
function pm() {
  const e = () => {
    var r;
    return nh(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return O(() => {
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
function gm() {
  const e = pm(), t = K(() => um(Bl), [e]), n = K(() => lm(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function ym(e) {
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
  }), f = c.documentId === t ? c.jobId : "", b = u.documentId === t ? u.jobId : "", S = n || f, [p, m] = A({
    jobId: "",
    documentId: ""
  }), v = p.jobId === S ? p.documentId : "", w = t || v, y = !!t && !S, [g, k] = A(null), T = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === w ? g : null, M = y || !!T, R = $((P) => {
    const E = `${P.documentId || ""}`.trim();
    if (!E || s.current && s.current !== E) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: E
      });
    else if (!s.current)
      return;
    const x = `${P.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    k((P) => P && P.sessionIdentity !== r ? null : P);
  }, [r]);
  const I = $((P) => {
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
        m((E) => E.jobId === P.jobId && E.documentId === P.documentId ? E : { jobId: P.jobId, documentId: P.documentId });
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
    resolvedJobDocument: p,
    setResolvedJobDocument: m,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: y,
    committedDocumentSource: g,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: T,
    sourceViewOnly: M,
    refreshCommittedDocument: R,
    applyIdentityEvent: I
  };
}
function ei(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function bm(e) {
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
function ti(e, t) {
  return Ks(Jo(e, t));
}
function zl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function wm(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !zl(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function ts({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: im.progress,
        stage: n,
        percent: e,
        text: t
      },
      Bl.messageTargetOrigin()
    );
  } catch {
  }
}
function zr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), ts({ percent: t, text: n, stage: r });
}
function vm(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [b, S] = A(0), p = d === n ? i : null, m = d === n ? l : null, v = ei(p), w = Kn(v), y = $(() => {
    S((I) => I + 1);
  }, []), g = $((I) => {
    c(I.jobPayload), u(I.manifestPayload), f(I.sessionIdentity);
  }, []), k = $((I) => {
    c(null), u(null), f(I);
  }, []), T = _(""), M = _(""), R = $(async () => {
    const I = o.current;
    if (!I || T.current === I) return;
    const P = tt().loadJobPayload;
    if (typeof P != "function") return;
    const E = s.current.value;
    T.current = I;
    try {
      const x = await P(I);
      if (a.current || s.current.value !== E || o.current !== I || !x || typeof x != "object")
        return;
      const N = ei(x);
      c(x), f(r.current), !Kn(N) && M.current === I && (M.current = ""), N === "succeeded" && M.current !== I && (M.current = I, S((L) => L + 1));
    } catch {
    } finally {
      T.current === I && (T.current = "");
    }
  }, []);
  return O(() => {
    M.current = "";
  }, [n]), O(() => {
    if (!t || w || !p) return;
    const I = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(I);
  }, [w, R, p, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: m,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: b,
    refreshJobArtifacts: y,
    refreshJobStatus: R,
    publishPayload: g,
    clearPayload: k
  };
}
function ns(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function km(e, t) {
  e(t), ns(t);
}
function Sm(e) {
  const [t, n] = A(e ? "source" : "compare"), r = $((s) => {
    e && s !== "source" || (n(s), ns(s));
  }, [e]), o = $((s) => {
    km(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), ns(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ni(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Tm(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ni(n.active_job_id),
    activeVersionId: ni(n.active_version_id)
  };
}
function Em(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Mm(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function xm(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Rm = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Pm(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Rm.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
const Nm = 48 * 1024 * 1024;
function Im(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Am = 2, st = /* @__PURE__ */ new Map();
function rs(e, t) {
  st.delete(e), st.set(e, t);
}
function ri(e) {
  if (st.size < Am) return;
  const t = st.keys().next().value;
  t && st.delete(t);
}
async function _m(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Xs(e, t = dn().fetchProtected, n = {}) {
  var u, d, f, b, S, p, m, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (st.has(r)) {
    const y = st.get(r);
    return rs(r, y), y;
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
    const g = await _m(a);
    throw g && (y.reason = g), y;
  }
  const i = $m(r, a, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return ri(), st.set(r, y), y;
  }
  (m = (p = n.signal) == null ? void 0 : p.addEventListener) == null || m.call(p, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return st.has(r) ? rs(r, l) : (ri(), st.set(r, l)), l;
}
function $m(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Nm ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Lm = { file: null, loading: !1, error: "" }, Cm = { file: null, loading: !0, error: "" };
function Om(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (O(() => {
    if (t || !n) return;
    const a = st.get(n);
    if (a) {
      rs(n, a);
      return;
    }
    const i = new AbortController();
    return Xs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Lm;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = st.get(n);
  return s ? { file: s, loading: !1, error: "" } : Cm;
}
function Dm(e) {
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
async function os(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  zr(a, r, n, "download");
  const i = await Xs(t, dn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (zr(a, o, n, "download"), i);
}
async function Bm(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  zr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    os({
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
    os({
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
function Fm(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function zm({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = ch,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(Fm(o.href, t, s)), !0);
}
function Hm(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Ys = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function Tn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Hl(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Fe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Ys(c.fill) }] : [];
  }), o = oi(t.blocks), s = vo(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: vo([c.cover])[0] ?? null, rules: vo(c.rules), blocks: oi(c.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function vo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Ys(n.fill) }] : [];
  });
}
function oi(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Ys(n.color), lines: o }];
  });
}
function Um(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Hl(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function jm(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Um(s, o);
}
const qm = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Wm = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Km(e) {
  const t = `${e || ""}`.trim();
  return qm.has(t) ? t : "not_kept";
}
const si = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Vm = (e) => `RPR ${e}`;
async function ss(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = si(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Km(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(s.pages) ? s.pages : []) {
    const w = v, y = Math.floor(Fe(w.index));
    y >= 0 && c.set(y + 1, `${w.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Vm(`${w.family}`), weight: Fe(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((v) => `${v}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Fe(v))) : [], b = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, S = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: b,
    loadPage(v) {
      const w = c.get(v);
      if (!w) return Promise.resolve(null);
      let y = S.get(v);
      return y || (y = n(w).then(async (g) => g.ok ? Hl(si(await g.json())) : null).catch(() => null), S.set(v, y)), y;
    },
    loadMath(v) {
      let w = p.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), p.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Xm(e, t = fetch) {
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
function Ul(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ai = /* @__PURE__ */ new Set();
async function Ym(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ai.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ai.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function jl(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Ym(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Jm() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Gm = 5e3, Zm = 360;
function ql() {
  try {
    const e = Za.fetchProtected;
    return {
      apiPrefix: Za.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ks(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Qm(e, t) {
  const [n, r] = A({ status: "idle" }), [o, s] = A(0), a = _(Jm()).current, i = _(ql()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const S = await jm(a);
        d = S ? Xm(S) : null;
      } else {
        const S = await ss(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!S.source) {
          if (u) {
            const p = Wm.has(S.reason || "");
            r((m) => m.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: S.reason || "not_kept", generate: S.generate });
          }
          return;
        }
        d = S.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, b = await jl(f.fonts, (S) => f.loadFont(S));
      if (u) {
        if (!b) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ul(f.fonts) });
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Zm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      ss(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((b) => b + 1));
      }).catch(() => {
      });
    }, Gm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const ep = 3e3, tp = ["erase", "tables"];
function np(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function rp(e) {
  return !!(e && e.fonts.length && tp.every((t) => e.features.has(t)));
}
async function op(e, { signal: t, waitMs: n = ep } = {}) {
  const r = ql();
  if (!e || !r || np()) return null;
  const o = (async () => {
    const c = (await ss(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !rp(c) || t != null && t.aborted ? null : await jl(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Ul(c.fonts) } : null;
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
function sp(e) {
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
    sessionEpochRef: p,
    closingRef: m,
    activeLoadAbortRef: v
  } = e, [w, y] = A(""), [g, k] = A(""), [T, M] = A(null), [R, I] = A(null), [P, E] = A(null), [x, N] = A(!1), [L, D] = A(""), [F, z] = A([]), [U, q] = A(!1), [X, Z] = A(() => ({
    source: null,
    translated: null
  })), [ne, re] = A(
    ur
  ), [be, ve] = A({
    loading: !0,
    percent: 4,
    text: vt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const fe = new AbortController(), Ae = p.current.value, ae = Dm({
      sessionEpochRef: p,
      closingRef: m,
      abort: fe,
      sessionEpoch: Ae
    });
    v.current = fe;
    const ce = tt();
    if (m.current)
      return fe.abort(), () => {
        v.current === fe && (v.current = null);
      };
    let Se = !1;
    function ge(W, H) {
      ae.markFailed(), q(!0), ve({
        loading: !1,
        percent: 100,
        text: W,
        stage: "failed",
        failed: !0
      }), ts({ percent: 100, text: H, stage: "failed" });
    }
    function Ee() {
      N(!0), Se || q(!0), ve({
        loading: !1,
        percent: 100,
        text: vt.ready,
        stage: "ready",
        failed: !1
      }), ts({ percent: 100, text: vt.ready, stage: "ready" });
    }
    function we() {
      return l != null && l.documentId ? ti(
        l.documentId,
        l.revision
      ) : sm() ? am : ce.resolveResourceUrl(Jo(r));
    }
    async function Ie() {
      var se;
      let W = { activeJobId: "", activeVersionId: "" };
      try {
        const ue = await ((se = ce.fetchDocument) == null ? void 0 : se.call(ce, r));
        ue && (W = Tm(ue));
      } catch {
      }
      const H = Em({
        link: W,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (H.kind === "follow-active-job") {
        if (ae.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: H.jobId
        }), H.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: H.activeVersionId,
          sessionIdentity: c
        }), b("source")) : b("compare");
        return;
      }
      if (H.kind === "open-committed-source") {
        if (ae.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: H.revision,
          sessionIdentity: c
        }), b("source");
        return;
      }
      const j = we();
      if (ae.isInactive()) return;
      y(j), k(""), D(""), f(c);
      const Y = await os({
        url: j,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ae,
        setBoot: ve
      });
      if (!ae.isInactive()) {
        if (!Y) {
          ge("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(Y), Ee();
      }
    }
    async function te() {
      var bt;
      const W = !l, H = !!(W && ce.loadSessionSnapshot && ce.loadReaderOptionalArtifacts), j = H ? ce.loadReaderOptionalArtifacts(t) : null, Y = await ((bt = ce.loadSessionSnapshot) == null ? void 0 : bt.call(ce, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: W && !H
      })), se = Y ? {
        jobPayload: Y.sourcePayload,
        manifestPayload: Y.manifestPayload,
        readerMetadata: Y.readerMetadata,
        regionsPayload: Y.regions,
        readerErrors: Y.readerErrors
      } : await ce.loadReaderPayload(t, {
        includeOptionalArtifacts: W
      });
      if (ae.isInactive()) return;
      let ue = null;
      if (n && !r)
        if (Y && Y.linkedDocument !== void 0)
          ue = Y.linkedDocument;
        else {
          try {
            ue = await ce.fetchDocumentByJobId(Qa, t);
          } catch {
          }
          if (ae.isInactive()) return;
        }
      const Me = bm(se.jobPayload) || `${(ue == null ? void 0 : ue.document_id) || ""}`.trim();
      Me && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Me
      });
      const ie = Mm({
        payloadDocumentId: Me,
        linkedActiveJobId: `${(ue == null ? void 0 : ue.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ue == null ? void 0 : ue.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ie.kind === "restore-committed-source") {
        if (ae.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ie.documentId,
          revision: ie.revision,
          sessionIdentity: c
        }), b("source");
        return;
      }
      const de = ce.resolveReaderSourcePdf(se.manifestPayload), ye = ce.resolveReaderTranslatedPdfUrl(se.jobPayload, se.manifestPayload), me = typeof de == "string" ? de : ce.resolveReaderArtifactUrl(de), ee = r || Me, pe = l != null && l.documentId ? ti(
        l.documentId,
        l.revision
      ) : me || (ee ? ce.resolveResourceUrl(Jo(ee)) : ""), le = l ? "" : ye || "";
      y(pe || ""), k(le), D(wm(se.jobPayload, t)), d({
        jobPayload: se.jobPayload || null,
        manifestPayload: se.manifestPayload || null,
        sessionIdentity: c
      });
      let $e = null;
      const Re = () => ($e = le ? op(t, { signal: ae.signal }) : Promise.resolve(null), Bm({
        sourceFinal: pe || "",
        translatedFinal: $e.then((nt) => nt ? "" : le),
        fence: ae,
        setBoot: ve
      })), He = !!(pe || le), Ue = j && He ? Re() : null;
      Ue == null || Ue.catch(() => {
      });
      const We = (nt) => {
        ae.isInactive() || (z(l ? [] : kl(nt.regionsPayload)), Z(l ? { source: null, translated: null } : oh(nt.readerMetadata)), re(l ? ur : nt.readerErrors ?? ur), q(!0));
      };
      if (j ? (Se = !0, j.then(We)) : We(se), !He) {
        ge(vt.failed, vt.failed);
        return;
      }
      const Ke = await (Ue ?? Re());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          ge("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Ke.sourceBytes), I(Ke.translatedBytes), E(await $e ?? null), Ee();
      }
    }
    async function B() {
      N(!1), M(null), I(null), E(null), z([]), q(!1), Z({ source: null, translated: null }), re(ur), zr(ve, 8, vt.metadata, "metadata");
      try {
        if (a) {
          await Ie();
          return;
        }
        if (!t) {
          ge(vt.failed, vt.failed);
          return;
        }
        await te();
      } catch (W) {
        if (ae.isClosedOrStale() || (W == null ? void 0 : W.name) === "AbortError") return;
        ae.markFailed();
        const H = Number(W == null ? void 0 : W.status), j = `${(W == null ? void 0 : W.reason) || ""}`, Y = Pm({ status: H, reason: j, sessionJobId: t });
        if (Y && (await zm({
          apiPrefix: Qa,
          documentId: Y,
          expiredJobId: t
        }) || ae.isClosedOrStale()))
          return;
        if (xm({
          status: H,
          reason: j,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), b("source");
          return;
        }
        const se = W instanceof Error ? W.message : vt.failed;
        ge(se, se);
      }
    }
    return B(), () => {
      fe.abort(), v.current === fe && (v.current = null);
    };
  }, [t, r, o, s, a, i, l, S, n, c, u, d, f, b]), {
    sourceUrl: w,
    translatedUrl: g,
    sourceFile: T,
    translatedFile: R,
    translatedLayout: P,
    assetsReady: x,
    title: L,
    regions: F,
    regionsSettled: U,
    readerMetadata: X,
    readerErrors: ne,
    boot: be
  };
}
function ap() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = gm(), a = _({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = _(s), c = _(""), l = _(""), u = _(() => {
  }), d = $(() => u.current(), []), f = ym({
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
    sourceOnly: p,
    sourceViewOnly: m
  } = f, { mode: v, setMode: w, switchSessionMode: y } = Sm(m);
  u.current = () => {
    y("source");
  }, i.current = s, c.current = S, l.current = b;
  const g = vm({
    sessionJobId: b,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: T,
    jobStatus: M,
    jobTerminal: R,
    jobRefreshRevision: I,
    refreshJobArtifacts: P,
    refreshJobStatus: E
  } = g, x = sp({
    sessionJobId: b,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: p,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: I,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), N = $(() => {
    var D;
    e.current = !0, (D = t.current) == null || D.abort();
  }, []), L = K(
    () => ({
      fetchProtected: tt().fetchProtected,
      jobId: b,
      jobPayload: k,
      manifestPayload: T,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: m
    }),
    [b, k, T, x.sourceUrl, x.translatedUrl, m]
  );
  return {
    jobId: b,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: S,
    sessionIdentity: s,
    sourceOnly: p,
    mode: v,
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
    download: L,
    refreshJobArtifacts: P,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: N
  };
}
const Hr = 300, Wl = 282, ip = 560, cp = 248, lp = 16, Kl = (e) => e - Hr >= ip;
function up({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + lp) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const dp = 160, fp = 8, hp = 0;
function mp(e = !1) {
  const t = _(null), [n, r] = A(null), [o, s] = A(hp), a = $((l) => {
    t.current = l, r(l);
  }, []);
  O(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < dp || s((b) => Math.abs(b - f) < fp ? b : f);
    }, d = new ResizeObserver((f) => {
      var b, S;
      u(((S = (b = f[0]) == null ? void 0 : b.contentRect) == null ? void 0 : S.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = Kl(o), c = e && i ? Hr : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function pp(e) {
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
const ko = { source: 0, translated: 0 };
function gp(e, t) {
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
  const [d, f] = A(() => ({
    identity: l,
    pages: ko
  })), [b, S] = A(() => ({ identity: l, tick: 0 })), p = d.identity === l ? d.pages : ko, m = b.identity === l ? b.tick : 0, v = pp({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = v, y = $((E, x) => {
    u.current === l && f((N) => {
      const L = N.identity === l ? N.pages : ko;
      return L[x] === E && N.identity === l ? N : {
        identity: l,
        pages: { ...L, [x]: E }
      };
    });
  }, [l]), g = _(null), k = $(() => {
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
  const T = K(
    () => Math.max(p.source, p.translated),
    [p]
  ), M = w === "translated" ? p.translated : p.source || p.translated, R = t == null ? void 0 : t.userZoom, I = t == null ? void 0 : t.shellWidth, P = `${l}-${m}-${R}-${n}-${p.source}-${p.translated}-${I}`;
  return {
    ...v,
    numPagesByPane: p,
    hudNumPages: T,
    primaryNumPages: M,
    metricsTick: m,
    onNumPages: y,
    onMetrics: k,
    rowSyncRevision: P
  };
}
const Oe = "data-reader-page", De = "data-reader-pane", to = "data-natural-height", Vl = "reader-react-root", Js = "reader-react-grid", Gs = "reader-react-scroll-shell", lt = "reader-react-pdf-pane", Xl = "reader-react-pdf-page", Ur = "reader-react-pdf-page-placeholder", Zs = "reader-react-pdf-page-slot";
function xt(e, t) {
  const n = e != null ? `[${Oe}="${e}"]` : `[${Oe}]`;
  return t ? `${n}[${De}="${t}"]` : n;
}
function ir() {
  return `.${Zs}[${Oe}]`;
}
function no(e) {
  return Number(e.getAttribute(Oe));
}
const Yl = 0.25, ro = 1, yp = 0.05, Dt = 0.5, bp = 16, wp = 8, Qs = bp + wp, vp = 720;
function ea() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function ta(e) {
  return Number.isFinite(e) && e < vp;
}
const kp = 964, Sp = 857, Tp = 306;
function Jl({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return Dt;
  const r = Math.max(Sp, Math.min(kp, t - Tp)), o = Math.min(Math.max(r + Qs, e * Dt), n);
  return pt(o / e);
}
function Ep(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? Dt : ta(t) ? ro : Jl({ basis: t, stage: t });
}
function pt(e) {
  return Number.isFinite(e) ? Math.min(ro, Math.max(Yl, e)) : Dt;
}
function jr(e, t) {
  const n = pt(Number(e) + t * yp);
  return Math.round(n * 100) / 100;
}
function Mp(e) {
  return Math.round(pt(e) * 100);
}
function Gl(e) {
  const n = (Number(e) || 0) - Qs;
  return Math.max(160, Math.floor(n));
}
function Zl(e, t = Dt) {
  const n = pt(t);
  return Gl((Number(e) || 0) * n);
}
function xp(e, t) {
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
const Rp = 8;
function Pp(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Rp ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const na = 200, ra = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ii = "wove";
function Np(e) {
  var t;
  return (t = ra.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Ip = 960;
function Ap(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function _p(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Ip ? "off" : e;
}
function Ql(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function $p(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ci(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = $p(Ql(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Lp = [
  "markdown",
  "annotations",
  "whiteboard"
], Cp = Lp;
function eu(e) {
  return Cp.includes(e);
}
const Op = "retainpdf:reader:view:v1:", li = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Dp = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function tu() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function as(e) {
  return `${e || ""}`.trim();
}
function Bp({
  documentId: e,
  jobId: t
}) {
  const n = as(e);
  if (n) return `document:${n}`;
  const r = as(t);
  return r ? `job:${r}` : "";
}
function nu(e) {
  const t = as(e);
  return t ? `${Op}${t}` : "";
}
function Fp(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function zp(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!li.has(t) || !li.has(n) || t === n))
    return { left: t, right: n };
}
function Hp(e) {
  return e === null ? null : eu(e) ? e : void 0;
}
function Up(e) {
  return Dp.has(e) ? e : void 0;
}
const is = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function ui(e) {
  const t = is(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function ru(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Fp(t.anchor), r = is(t.pageZoom) ?? ui(t), o = is(t.pairZoom) ?? ui(t), s = Up(t.mode), a = Ap(t.spread), i = Np(t.bookPaper), c = Number(t.bookZoom), l = zp(t.splitLayout), u = Hp(t.assistantPanel);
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
function Ge(e, t = tu()) {
  const n = nu(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ru(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = tu()) {
  const r = nu(e);
  if (!r || !n) return null;
  const o = Ge(e, n), s = ru({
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
function di(e) {
  const t = Ge(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function jp(e, t, n = "") {
  const [r, o] = A(() => di(n)), [s, a] = A(() => ({
    paired: e === "compare",
    zoom: Ep(e, ea())
  })), i = s.paired ? r.pair : r.page, c = i ?? s.zoom, l = _({ zoom: c, frame: s, scope: n });
  l.current.zoom = c, l.current.frame = s;
  const u = _(1);
  O(() => {
    l.current.scope !== n && (l.current.scope = n, u.current = 1, o(di(n)));
  }, [n]);
  const d = $((p) => {
    a((m) => m.paired === p.paired && Math.abs(m.zoom - p.zoom) < 5e-4 ? m : p);
  }, []), f = $((p, m) => {
    const { zoom: v, frame: { paired: w, zoom: y }, scope: g } = l.current, k = p ?? y;
    p !== null && Math.abs(k - v) < 5e-4 || (u.current = m ? k / (v || 1) : 1, l.current.zoom = k, _t(g, w ? { pairZoom: p ?? void 0 } : { pageZoom: p ?? void 0 }), o((T) => w ? { ...T, pair: p } : { ...T, page: p }));
  }, []), b = $((p, m) => f(pt(p), (m == null ? void 0 : m.keepScroll) !== !1), [f]), S = $(() => f(null, !0), [f]);
  return _e(() => {
    const p = u.current;
    Math.abs(p - 1) < 1e-3 || (u.current = 1, xp(t == null ? void 0 : t.current, p));
  }, [c, t]), { userZoom: c, autoZoom: i === null ? s.zoom : null, onZoomChange: b, resetZoom: S, setZoomFrame: d };
}
function qp(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = Ge(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = _(n === "off" ? "cover" : n), s = _(e), a = _(n);
  a.current = n;
  const i = _(t);
  i.current = t, O(() => {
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
const Wp = 160, Kp = 3e-3, fi = 50, Vp = 16, Xp = 800;
function Yp(e, t = 0) {
  const n = t === 1 ? Vp : t === 2 ? Xp : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-fi, Math.min(fi, r));
  return Math.exp(-o * Kp);
}
function Jp(e, t, n = 0) {
  return pt(e * Yp(t, n));
}
function Gp(e) {
  return Math.round(pt(e) * 100) / 100;
}
function Zp(e, t, n) {
  const r = pt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return pt(t) / r;
  const s = (o + Qs) / r;
  return Gl(s * pt(t)) / o;
}
function Qp(e) {
  return Array.from(e.querySelectorAll(ir()));
}
function eg(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function tg(e, t, n) {
  let r = null;
  for (const a of Qp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = eg(i, t, n);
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
function ng(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ou(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${ir()}[${Oe}="${t.page}"][${De}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (ng(n, e).scrollLeft += s);
}
function rg(e, t, n, r) {
  const o = e.querySelector(`.${Js}`);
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
const og = 600, sg = 1e3;
function ag(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || ou(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), sg);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function ig(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const s = _(null), a = _(null), i = _(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = Gp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        En(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, En(f.grid));
      }, og), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var b, S;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (b = i.current) == null || b.call(i), i.current = null;
        const p = a.current;
        p && (p.fallback && clearTimeout(p.fallback), a.current = null, En(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: tg(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Jp(d.target, u.deltaY, u.deltaMode);
      const f = Zp(d.start, d.target, ((S = d.anchor) == null ? void 0 : S.pageWidth) ?? 0);
      d.grid = rg(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Wp);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), En((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), _e(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), En(c.grid), !(!e || !c.anchor) && (ou(e, c.anchor), (l = i.current) == null || l.call(i), i.current = ag(e, c.anchor)));
  }, [t, e]);
}
function cg(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), s = _(n), a = _(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: $((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const oa = 56;
function su(e, t = oa) {
  return e.getBoundingClientRect().top + t;
}
function au(e, t) {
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
  const o = no(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Dn(e, t, n = oa) {
  if (!e)
    return null;
  const r = xt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = su(e, n), i = au(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function fn(e, t, n = "auto", r, o = oa) {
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
function lg(e, t, n = "smooth", r) {
  return fn(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function cs(e, t, n) {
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
function ug(e, t, n) {
  return cs(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function iu(e, t) {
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
function dg(e, t, n = !0, r = "", o) {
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
    const d = xt(void 0, o), f = () => {
      if (c) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const m = su(i), v = au(p, m);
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
const fg = `canvas, .react-pdf__Page, .${Xl}, .${Ur}`, hi = /* @__PURE__ */ new WeakMap();
function hg(e) {
  const t = Number(e.getAttribute(to));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = hi.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(fg), hi.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function mg(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function pg(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(ir()).forEach((r) => {
    const o = no(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = hg(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function gg(e, t, n = "", r) {
  const [o, s] = A(() => /* @__PURE__ */ new Map()), a = _(o), i = _(r);
  return i.current = r, _e(() => {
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
      const g = pg(y);
      mg(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, b = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    b();
    const S = window.setTimeout(b, 100), p = window.setTimeout(() => {
      u = !0, b();
    }, 300), m = window.setTimeout(b, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => b()), w.observe(v)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(S), window.clearTimeout(p), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const yg = [0, 48, 140, 320, 560], bg = 700, wg = [80, 200, 400], vg = 500, kg = 50, Sg = /* @__PURE__ */ new Set([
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
]), Tg = 180, mi = [0, 48, 140, 320, 700, 1200];
function Eg(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = _(
    ((x = Ge(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = _(null), l = _(!1), u = _(r), d = _(null), f = _(null), b = _(null), S = _(null), p = _(s), m = _(""), v = _(n);
  v.current = n;
  const w = $(() => {
    var N;
    (N = d.current) == null || N.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = $(() => {
    !l.current && c.current == null || (w(), b.current != null && (clearTimeout(b.current), b.current = null), c.current = null, l.current = !1);
  }, [w]), g = $((N = !1) => {
    S.current != null && (clearTimeout(S.current), S.current = null);
    const L = () => {
      S.current = null, _t(p.current, {
        anchor: it(i.current)
      });
    };
    N ? L() : S.current = setTimeout(L, Tg);
  }, []), k = $((N) => {
    i.current = it(N), c.current = null, b.current != null && clearTimeout(b.current), b.current = setTimeout(() => {
      b.current = null, l.current = !1;
    }, kg);
  }, []);
  O(() => {
    if (!o)
      return;
    let N = !1, L = null, D = null, F = null;
    const z = () => {
      if (N) return;
      const U = e.current;
      if (!U) {
        F = setTimeout(z, 50);
        return;
      }
      L = U, D = () => {
        if (l.current)
          return;
        const q = Dn(L, v.current);
        q && (i.current = q, g());
      }, L.addEventListener("scroll", D, { passive: !0 }), l.current || D();
    };
    return z(), () => {
      N = !0, F != null && clearTimeout(F), L && D && L.removeEventListener("scroll", D);
    };
  }, [o, r, n, e, g]), O(() => {
    if (!o) return;
    const N = e.current;
    if (!N) return;
    const L = (D) => {
      D.metaKey || D.ctrlKey || D.altKey || Sg.has(D.key) && y();
    };
    return N.addEventListener("wheel", y, { passive: !0 }), N.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", L), () => {
      N.removeEventListener("wheel", y), N.removeEventListener("touchmove", y), window.removeEventListener("keydown", L);
    };
  }, [o, e, y]), _e(() => {
    var L;
    if (p.current === s) return;
    g(!0), w(), b.current != null && (clearTimeout(b.current), b.current = null), p.current = s, m.current = "";
    const N = (L = Ge(s)) == null ? void 0 : L.anchor;
    i.current = N ? it(N) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, w]), O(() => {
    var L;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const N = it(
      ((L = Ge(s)) == null ? void 0 : L.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = N, c.current = N, l.current = !0, w(), d.current = cs(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: mi,
        onDone: () => k(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(N);
    }, Math.max(...mi) + 160), () => w();
  }, [o, a, s, e, k, w]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const N = c.current ? it(c.current) : it(i.current);
    return l.current = !0, c.current = N, i.current = N, w(), d.current = cs(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: yg,
        onDone: () => k(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(N);
    }, bg), () => {
      w();
    };
  }, [r, o, n, e, k, w]), O(() => () => {
    w(), b.current != null && (clearTimeout(b.current), b.current = null), g(!0);
  }, [w, g]);
  const T = $(() => {
    const N = Dn(
      e.current,
      v.current
    );
    return it(N || i.current);
  }, [e]), M = $(() => {
    l.current = !0;
    const N = Dn(
      e.current,
      v.current
    ), L = it(N ?? i.current);
    return i.current = L, c.current = L, g(), L;
  }, [e, g]), R = $((N, L, D) => {
    const F = D || v.current, z = iu(N, L || 1), U = { page: z, fraction: 0 };
    i.current = U, l.current = !0, c.current = U, g(), w(), lg(e.current, z, "smooth", F), d.current = ug(
      () => e.current,
      z,
      {
        behavior: "auto",
        pane: F,
        delaysMs: wg,
        onDone: () => k(U)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(U);
    }, vg);
  }, [e, k, w, g]), I = $(() => it(i.current), []), P = $(() => l.current, []), E = $(() => {
    if (!l.current || !c.current)
      return;
    const N = it(c.current);
    fn(
      e.current,
      N,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: M,
    goToPage: R,
    getAnchor: I,
    isRestoring: P,
    repinIfRestoring: E
  };
}
function Mg(e, t) {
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
function cu(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const xg = [0, 80, 200, 400, 800], Rg = 120, Pg = 400;
function Ng(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = _(s);
  d.current = s;
  const f = _(a);
  f.current = a;
  const b = _(i);
  b.current = i;
  const S = _(n);
  S.current = n, O(() => {
    var g, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = cm(), m = Mg(p, f.current);
    if (m == null && (p != null && p.blockId) && !u) return;
    const v = cu(p, m, { jobId: c, documentId: l });
    if (t.current === v)
      return;
    if (m == null) {
      t.current = v, (g = S.current) == null || g.call(S);
      return;
    }
    t.current = v, p && ((k = b.current) == null || k.call(b, p, m));
    const w = [];
    let y = 0;
    for (const T of xg)
      y = Math.max(y, T), w.push(
        setTimeout(() => {
          d.current(m);
        }, T)
      );
    return w.push(
      setTimeout(() => {
        var T;
        (T = S.current) == null || T.call(S);
      }, y + Rg)
    ), () => {
      for (const T of w) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function Ig(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Ag(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Pg,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = _(s);
  u.current = s;
  const d = _(l);
  d.current = l;
  const f = _(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const b = setTimeout(() => {
      var v;
      const S = ((v = globalThis.location) == null ? void 0 : v.search) || "", p = rh(S, o, u.current);
      if (f.current = o, p === null) return;
      const m = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = cu(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Ig)(p);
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
function _g(e) {
  const t = _(""), [n, r] = A(!1), o = $(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Ng(s, t, o), Ag(e, t, n);
}
const Mn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function $g(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function pi(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function lu(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = pi(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = pi(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Lg(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = lu(r, t, n);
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
function Cg(e) {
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
function Og(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Dg(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Bg(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Fg(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const gi = [250, 500, 1e3, 2e3, 4e3], So = [80, 160, 320, 640, 1e3, 1500], yi = [250, 500, 1e3, 2e3, 4e3, 5e3];
function ls(e, t) {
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
function sa(e) {
  return lh(e) ? `${e.code || ""}`.trim() : "";
}
function dr(e, t) {
  const n = sa(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function zg(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (lu(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = uh(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = sa(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = So[Math.min(a, So.length - 1)];
    if (await ls(i, r), a >= So.length + 2) throw s;
  }
}
function Hg({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = A(Mn), a = _(o), i = _("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Kn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = Mn, s(Mn);
      return;
    }
    const d = r === void 0 ? Fl() : r, f = i.current === c;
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
    const p = {
      ...f ? a.current : Mn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = p, s(p);
    const m = (y) => {
      b.signal.aborted || s((g) => {
        const k = y(g);
        return a.current = k, k;
      });
    }, v = async () => {
      let y = 0;
      for (; !b.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: b.signal });
          S = !0, m((k) => ({
            ...k,
            layoutByPage: $g(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const k = sa(g);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            m((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: dr(g, "实时译文暂不可用")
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
            error: dr(g, "正在等待 OCR 版面数据")
          })), await ls(gi[Math.min(y, gi.length - 1)], b.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await v(), !S || b.signal.aborted) return;
      let y = 0;
      for (; !b.signal.aborted; ) {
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
            signal: b.signal,
            onEvent: async (g) => {
              if (g.seq <= a.current.lastSeq) return;
              let k;
              try {
                k = await zg(
                  c,
                  g,
                  a.current,
                  b.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || b.signal.aborted) throw T;
                m((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, g.seq),
                  error: dr(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((T) => {
                const M = Lg(T, g, k);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...M,
                  jobStatus: l
                };
              }), y = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || b.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: dr(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (b.signal.aborted) return;
        if (u) {
          m((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await ls(yi[Math.min(y, yi.length - 1)], b.signal).catch(() => {
        }), y += 1;
      }
    })(), () => b.abort();
  }, [n, r, c, u]), o;
}
function Ug(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function jg(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = tt().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Ug(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const qg = 4500;
function Wg(e) {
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
const Kg = /* @__PURE__ */ new Set(["book", "translate"]);
function uu(e) {
  return !!(e.jobId && e.sourceUrl && Kg.has(e.workflow));
}
function Vg(e) {
  return !!(uu(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Xg(e = !1) {
  const t = ap(), n = uu({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = Vg({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = _({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Kn(s) && (o.current.running = !0);
  const a = Hg({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = mp(e), b = jg(t.jobId, !t.sourceOnly), S = Bp({
    documentId: t.documentId,
    jobId: t.jobId
  }), p = `${S}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: v, onZoomChange: w, resetZoom: y, setZoomFrame: g } = jp(t.mode, i, S);
  ig(c, m, w);
  const k = gp(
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
    { userZoom: m, shellWidth: l, identityKey: p }
  ), T = _(null), { spread: M, toggleSpread: R } = qp(S, () => {
    var ae;
    return (ae = T.current) == null ? void 0 : ae.call(T);
  }), I = _p(M, k.compareMode, l), P = I === "off" ? t.mode : `${t.mode}:${I}`, {
    beginModeSwitch: E,
    goToPage: x,
    repinIfRestoring: N
  } = Eg(i, {
    primaryPane: k.primaryPane,
    mode: P,
    enabled: !t.boot.loading,
    persistenceKey: S,
    restoreReady: k.primaryNumPages > 0
  });
  T.current = E, O(() => {
    N();
  }, [l, N]);
  const L = gg(
    i,
    k.compareMode,
    k.rowSyncRevision,
    N
  ), D = dg(
    i,
    k.primaryNumPages,
    !t.boot.loading,
    `${P}-${m}-${k.metricsTick}`,
    k.primaryPane
  ), F = $((ae, ce) => {
    var ge, Ee;
    const Se = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((ge = k.numPagesByPane) == null ? void 0 : ge.source) || 0,
      Number((Ee = k.numPagesByPane) == null ? void 0 : Ee.translated) || 0
    );
    x(ae, Se, ce);
  }, [x, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [z, U] = A(null), q = _(null), X = $((ae) => {
    q.current && clearTimeout(q.current), U(ae), ae && (q.current = setTimeout(() => U(null), qg));
  }, []);
  O(() => () => {
    q.current && clearTimeout(q.current);
  }, []);
  const Z = $((ae) => {
    const ce = bo(t.regions, ae);
    return ce ? Xa(ce, k.primaryPane).page : null;
  }, [t.regions, k.primaryPane]), ne = $((ae, ce) => {
    const Se = ce || k.primaryPane, ge = typeof ae == "object" && ae ? `${ae.block_id || ""}`.trim() : "", Ee = typeof ae == "object" && ae ? `${ae.image_url || ""}`.trim() : "", we = typeof ae == "object" && ae ? ae.page_idx != null ? Number(ae.page_idx) + 1 : ae.page != null ? Number(ae.page) : null : typeof ae == "number" ? ae + 1 : null, Ie = sh(t.regions, Ee, we) || bo(t.regions, ge) || (typeof ae == "object" ? ah(t.regions, ae) : null);
    let te = Ie ? Xa(Ie, Se).page : null;
    te == null && (te = Wg(ae)), !(te == null || te < 1) && (X(Ie), F(te, Se));
  }, [X, F, k.primaryPane, t.regions]);
  _g({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: D,
    goToPage: F,
    resolveBlockPage: Z,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (ae) => {
      X(bo(t.regions, ae.blockId));
    }
  });
  const { setModeKeepingPage: re } = cg({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: E
  });
  O(() => {
    X(null);
  }, [p, X]);
  const be = !t.boot.loading && !t.boot.failed, ve = K(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), fe = K(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), Ae = K(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: m,
    autoZoom: v,
    resetZoom: y,
    setZoomFrame: g,
    onZoomChange: w,
    spread: M,
    layoutSpread: I,
    toggleSpread: R,
    shell: ve,
    panes: k,
    sessionFiles: fe,
    rowHeights: L,
    goToPage: F,
    activeRegion: z,
    jumpToAnchor: ne,
    setModeKeepingPage: re,
    download: t.download,
    showHud: be,
    viewStateKey: S,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: b
  }), [t, ve, k, fe, L, F, z, ne, re, be, m, v, w, y, g, M, I, R, S, a, r, b]);
  return K(() => ({
    ...Ae,
    currentPage: D
  }), [Ae, D]);
}
const Yg = [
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
], Jg = [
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
function Gg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Yg)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Zg(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Qg = ".reader-notes-panel";
function Yn(e) {
  return e instanceof Element ? !!e.closest(Qg) : !1;
}
function ey(e) {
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
  O(() => {
    if (!S)
      return;
    const p = (m) => {
      var y, g;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || Zg(m.target) || Yn(m.target))
        return;
      const v = m.key, w = Gg(v);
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
            w.action === "zoom-reset" ? (y = b.current) == null || y.zoomReset() : (g = b.current) == null || g.zoomBy(w.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (w.action) {
            case "zoom-in":
              s(jr(o, 1));
              return;
            case "zoom-out":
              s(jr(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              l(ci(i, 1, d, c));
              return;
            case "prev-page":
              l(ci(i, -1, d, c));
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
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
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
const ty = "retainpdf:soft-reader-close";
function ny() {
  return new URL("./index.html", window.location.href).href;
}
function ry() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: ty },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function oy(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function sy() {
  if (!(typeof window > "u") && !ry()) {
    if (oy(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(ny());
  }
}
function ay({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function iy({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(ay, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), sy();
  }, children: [
    /* @__PURE__ */ h(mh, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const cy = 3e3, ly = 8;
async function uy(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function dy(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function fy(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = cy;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = dy(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const b = c ? `${c}.${u}` : `${u}`, S = { id: b, title: f, page: null, level: i, children: [] };
      r.push({ node: S, dest: d.dest }), l.push(S), i < ly && Array.isArray(d.items) && d.items.length && (S.children = o(d.items, i + 1, b));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await uy(e, i);
  })), s;
}
function aa(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function hy(e, t) {
  let n = null;
  for (const r of aa(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
let bi = !1;
function du() {
  if (bi)
    return;
  const e = dn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Xn.GlobalWorkerOptions.workerSrc = e, bi = !0);
}
function my(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = no(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const Et = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), py = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, gy = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, yy = {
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
}, wi = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function vi(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => wi(o ?? s ?? "", py)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => wi(o ?? s ?? "", gy)).replace(/\\([a-zA-Z]+)/gu, (r, o) => yy[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function by(e) {
  return Et(e.translatedBlockText) || Et(e.translated.text) || Et(e.source.text);
}
const wy = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function vy(e) {
  const t = [];
  for (const n of e) {
    if (!wy(n)) continue;
    const r = vi(by(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = vi(Et(n.source.text));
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
const ky = 24, Sy = 60;
function ki(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - ky), o = Math.min(e.length, n + t.length + Sy), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Ty(e, t, n = 200) {
  const r = Et(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Et(s.translatedBlockText) || Et(s.translated.text), c = i ? ki(i, r) : null, l = c ?? ki(Et(s.source.text), r);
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
function Ey(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const My = /^data-[a-z0-9-]+$/;
function Si(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function xy(e, t, n = "") {
  if (!t.length) return _n(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += _n(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => My.test(c)).map(([c, l]) => ` ${c}="${Si(l)}"`).join("");
    o += `<mark class="${Si(a.className)}"${i}>${_n(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + _n(e.slice(s), n);
}
function ze(e) {
  return typeof e == "string" ? e : "";
}
function Ry(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Py(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Ny(e) {
  return {
    source: ze(e == null ? void 0 : e.source_text) || ze(e == null ? void 0 : e.unit_source_text),
    translated: ze(e == null ? void 0 : e.protected_translated_text) || ze(e == null ? void 0 : e.translated_text)
  };
}
const Iy = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function fu(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Ay(e) {
  const t = fu(e).sort((r, o) => ze(r.ts).localeCompare(ze(o.ts)));
  return t.length ? [
    { text: ze(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ze(r.new_text),
      label: Iy[ze(r.source)] || ze(r.source) || "修订",
      ts: ze(r.ts),
      reason: ze(r.reason)
    }))
  ].reverse() : [];
}
function _y(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function $y(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ze(r.finished_at) || ze(n.finished_at) || "";
}
function Ly(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = fu(e).sort((s, a) => ze(s.ts).localeCompare(ze(a.ts)));
  for (const s of o) {
    const a = new Date(ze(s.ts)).getTime(), i = ze(s.reader_item_id) || ze(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, ze(s.new_text));
  }
  return n;
}
const Cy = {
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
function Oy(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Cy[ze(n.kind)] || ze(n.kind) || "问题", o = ze(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Dy = /* @__PURE__ */ new Set(["text", "formula"]);
function oo(e) {
  return Dy.has(e);
}
function hu(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || oo(qe(n));
}
function By(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !oo(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Fy = 300, zy = 72;
function Hy(e, t) {
  if (e.width >= Fy && e.height >= zy)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const mu = "retainpdf:reader:copies:v1:", pu = 30, Uy = 2e3;
function gu() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function yu(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Uy), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function us(e, t = gu()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(mu + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => yu(r) ?? []).slice(0, pu) : [];
  } catch {
    return [];
  }
}
function jy(e, t, { storage: n = gu(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = us(e, n), s = yu({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, pu);
  try {
    e && (n == null || n.setItem(mu + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const ds = /* @__PURE__ */ new Set();
function so(e) {
  for (const t of [...ds]) t(e);
}
function qy(e) {
  return ds.add(e), () => {
    ds.delete(e);
  };
}
const Wy = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Ky(e, t, n) {
  return e.flatMap((r) => {
    if (!Wy.has(qe(r.region))) return [];
    const o = Qe(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Ti(e, t, n) {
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
async function bu(e) {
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
function Vy(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const wu = "reader-text-hover-words";
function Xy(e, { pane: t, touch: n, canSource: r = !1, canEdit: o, canZoom: s, showId: a = !1 }) {
  if (!e) return [];
  const { region: i } = e.highlight, c = qe(i), l = a ? ["id"] : [];
  return r && l.push("source"), o && t === "translated" && oo(c) && l.push("edit"), n && Us(i, t) && l.push("copy"), s && (n || c !== "text") && l.push("zoom"), l;
}
function Yy({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, sourceShown: i = !1, onSource: c, onEdit: l, onZoom: u }) {
  const [d, f] = A(null), b = (e == null ? void 0 : e.itemId) || "";
  if (O(() => f(null), [b]), O(() => {
    if (!d) return;
    const g = window.setTimeout(() => f(null), 1200);
    return () => window.clearTimeout(g);
  }, [d]), !e) return null;
  const { region: S, box: p } = e.highlight, m = qe(S), v = r || e.rect, w = async (g, k) => {
    await bu(k) && (g === "copy" && so({ text: k, page: p.page, pane: t }), f(g));
  }, y = {
    id: { text: b, label: `复制翻译编号 ${b}`, act: () => {
      w("id", b);
    } },
    source: { text: i ? "译文" : "原文", label: i ? "换回译文" : "这一段换成原文看", act: () => c == null ? void 0 : c(b) },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => l == null ? void 0 : l(b) },
    copy: { text: "复制", label: m === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      w("copy", Us(S, t));
    } },
    zoom: { text: "放大", label: m === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => u == null ? void 0 : u(b) }
  };
  return /* @__PURE__ */ C("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": b, "data-reader-text-hover-kind": m, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: v.left, top: v.top, height: v.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: wu, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((g) => /* @__PURE__ */ h(
      G,
      {
        className: "reader-text-hover-word",
        "data-word": g,
        "aria-label": d === g ? "已复制" : y[g].label,
        title: y[g].label,
        onPointerDown: (k) => k.stopPropagation(),
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), y[g].act();
        },
        children: d === g ? "✓" : y[g].text
      },
      g
    )) }) : null
  ] });
}
const vu = Kt(null), ku = Kt(null);
function Jy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(vu.Provider, { value: e, children: /* @__PURE__ */ h(ku.Provider, { value: t, children: n }) });
}
function Xe() {
  return Mt(vu);
}
function bn() {
  return Mt(ku);
}
const Ei = 6e3;
function Su(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function Tu(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Ei && (a *= Ei / i), {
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
  const a = _(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const b = f.getViewport({ scale: 1 }), S = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = Tu(n, b, r, S), m = a.current, v = m == null ? void 0 : m.getContext("2d");
        if (!m || !v) return;
        m.width = p.canvasWidth, m.height = p.canvasHeight, c({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), y = f.render({ canvasContext: v, viewport: w });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: p.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((b) => ({ status: "error", cssHeight: b.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ C(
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
function Eu(e, t, n) {
  const { region: r } = e.highlight, o = qe(r);
  if (o !== "text" && o !== "table") return null;
  const s = et(r, t, "source"), a = s && s.box.page === n.number ? Qe(s, n.width, n.height) : null;
  if (!a) return null;
  const i = Math.max(0, Math.min(a.left, e.rect.left) - hr), c = Math.max(0, Math.min(a.top, e.rect.top) - hr), l = Math.min(n.width, Math.max(a.left + a.width, e.rect.left + e.rect.width) + hr), u = Math.min(n.height, Math.max(a.top + a.height, e.rect.top + e.rect.height) + hr);
  return { left: i, top: c, width: l - i, height: u - c };
}
function Gy(e, t) {
  const n = Xe(), [r, o] = A(() => /* @__PURE__ */ new Set()), s = e && !!(n != null && n.loadSourcePdf) && (n == null ? void 0 : n.editShowsSource) === !0, a = (n == null ? void 0 : n.readerMetadata) ?? null, i = $((l) => o((u) => {
    const d = new Set(u);
    return d.delete(l) || d.add(l), d;
  }), []);
  return { shown: s ? r : Zy, can: (l) => s && !!(l && Eu(l, a, t)), toggle: i };
}
const Zy = /* @__PURE__ */ new Set();
function Qy({ blocks: e, targets: t, page: n }) {
  const r = Xe(), o = r == null ? void 0 : r.loadSourcePdf, s = e.shown.size > 0, [a, i] = A(null), [c, l] = A(!1);
  return O(() => {
    if (!s || !o) return;
    let u = !0;
    return l(!1), o().then((d) => {
      u && (i(d), l(!d));
    }), () => {
      u = !1;
    };
  }, [s, o]), s ? /* @__PURE__ */ h("div", { className: "reader-source-blocks", children: t.filter(({ itemId: u }) => e.shown.has(u)).map((u) => {
    const d = Eu(u, (r == null ? void 0 : r.readerMetadata) ?? null, n);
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
function eb(e, t) {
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
function tb(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = Qe(
      eb(e, s),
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
const nb = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', rb = 256, xn = /* @__PURE__ */ new Map();
function ob(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Mu(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ol(t, { bareLatex: !0 }), o = ob(n), s = Qh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = xn.get(t);
  if (!a && (a = Dl(o, r), xn.set(t, a), xn.size > rb)) {
    const i = xn.keys().next().value;
    i !== void 0 && xn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function To(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function St(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function sb(e, t) {
  const n = e.typography, r = St(t) || 1, o = St(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = To(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = St(n == null ? void 0 : n.fit_min_font_size_pt), u = St(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), b = o ? o * r : c, S = St(n == null ? void 0 : n.leading_em), p = [
    St(n == null ? void 0 : n.padding_top_pt) || 0,
    St(n == null ? void 0 : n.padding_right_pt) || 0,
    St(n == null ? void 0 : n.padding_bottom_pt) || 0,
    St(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || nb,
    fontSizePx: Math.max(d, Math.min(f, b)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: S ? 1 + S : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (To(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : To(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function ab(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: b, height: S } = e(d), p = b <= t + 0.5 && S <= n + 0.5;
    return a.set(d, p), p;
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
const ib = 512, Rn = /* @__PURE__ */ new Map();
let fs = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  fs += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  fs += 1;
}));
function cb(e, t, n, r) {
  return [
    fs,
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
function ia({ item: e, pageScale: t }) {
  const n = _(null), r = K(
    () => Mu(e.translatedText),
    [e.translatedText]
  ), [o, s] = A(r.fallbackHtml), a = K(
    () => sb(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), _e(() => {
    const d = n.current;
    if (!d) return;
    const [f, b, S, p] = a.padding, m = Math.max(1, e.rect.width - p - b), v = Math.max(1, e.rect.height - f - S), w = cb(o, m, v, a);
    let y = Rn.get(w);
    if (y === void 0 && (y = ab(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      v,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Rn.set(w, y), Rn.size > ib)) {
      const g = Rn.keys().next().value;
      g !== void 0 && Rn.delete(g);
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
function lb({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => tb(e, t, n, r),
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
        ia,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const ub = mn(lb);
function db({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ h(
        ia,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: qe(s.highlight.region),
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
const fb = mn(db), $n = 28, Mi = 22, xi = 10, At = 2, Jn = (e) => e.left + e.width, hs = (e) => e.top + e.height, Eo = (e, t) => Math.min(Jn(e), Jn(t)) - Math.max(e.left, t.left) > 1 && Math.min(hs(e), hs(t)) - Math.max(e.top, t.top) > 1, hb = (e) => e.height > 40 && e.height > e.width * 2.5;
function mb({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((l) => !Eo(l, e)), ...n.filter((l) => l.width > 0 && l.height > 0 && !hb(l) && !Eo(l, e))], a = (l) => !s.some((u) => Eo({ left: l, top: e.top, width: $n, height: o * Mi }, u)), i = Math.max(At, e.left - xi - $n);
  if (i + $n + At <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const c = Math.min(r - At - $n, Jn(e) + xi);
  return c >= Jn(e) + At && a(c) ? { side: "right", left: c, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - Mi) };
}
function pb(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - At || o > hs(e) + At ? !1 : t === "left" ? r >= n && r <= e.left + At : r >= Jn(e) - At && r <= n + $n;
}
const Mo = (e) => e.left + e.width, xo = (e) => e.top + e.height;
function gb(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Mo(e) || d < e.top || d > xo(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, Mo(l)), i = Math.max(i, xo(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Mo(e) + r, a + n) - c.left, c.height = Math.min(xo(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function yb(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function bb(e, t, n, r, o) {
  const [s, a] = A(null);
  return _e(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, c = i ? yb(i) : [], l = qe(t.highlight.region) === "figure", u = c.length && !l ? gb(t.rect, c) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: mb({ frame: u, others: d, glyphs: c, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function xu(e) {
  return e.isComposing || e.keyCode === 229;
}
function wb({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [b, S] = A(""), [p, m] = A(!1), [v, w] = A(null), [y, g] = A([]), k = r.drafts, T = r.generation, M = $(async (E, x) => {
    if (e)
      try {
        u(Ay(await e.fetchRevisions(E, x)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), w(null), g([]), S(""), !e || !t || !n) return;
    let E = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (E) return;
      const N = x == null ? void 0 : x.item;
      if (!N) throw new Error("找不到这一段的译文。");
      const L = `${(x == null ? void 0 : x.item_id) || n}`, { source: D, translated: F } = Ny(N);
      a({ readerItemId: n, itemId: L, source: D, current: F }), f(k.get(n) ?? F);
    }).catch((x) => {
      E || w({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || c(!1);
    }), M(t, n), () => {
      E = !0;
    };
  }, [e, t, n, M]);
  const R = $((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), I = $(async (E, x) => {
    if (!e || !s || p) return !1;
    const N = E ?? d;
    if (!N.trim()) return !1;
    m(!0), w(null), g([]);
    try {
      const L = await e.revise(t, s.itemId, {
        translated_text: N,
        source: "user",
        reason: (x ?? b).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), D = Number(L == null ? void 0 : L.generation);
      return Number.isFinite(D) && (T.current = D), k.delete(s.readerItemId), a({ ...s, current: N }), f(N), S(""), (L == null ? void 0 : L.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, N), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, s.readerItemId), !0;
    } catch (L) {
      const D = L;
      return (D == null ? void 0 : D.reason) === "generation_mismatch" && (T.current = null), w({ tone: "error", message: (D == null ? void 0 : D.message) || "保存失败，请稍后再试。" }), g(Oy(D == null ? void 0 : D.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, p, d, b, t, o, M, k, T]), P = $(() => {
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
    saving: p,
    status: v,
    issues: y,
    save: I,
    discardDraft: P
  };
}
const Ru = "reader-inline-edit";
function vb({ text: e }) {
  const [t, n] = A("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Mu(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ C("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function kb({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var P;
  const a = e.itemId, i = wb({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = _(null), b = Hy(e.rect, t), S = K(() => By(o), [o]), p = S.indexOf(a), { loaded: m } = i, v = i.saving || i.loading, w = n.blockedReason, y = !m || i.draft === m.current, { close: g, select: k } = n, T = $((E) => {
    const x = S[p + E];
    x && (k(x), s == null || s(x));
  }, [S, p, k, s]), M = $(() => {
    i.discardDraft(), g();
  }, [i, g]), R = $(async (E, x) => {
    await i.save(E, x) && g();
  }, [i, g]);
  O(() => {
    const E = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), T(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [T]), _e(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const x = b.mode === "inline" ? b.minHeight : 0;
    E.style.height = `${Math.max(x, E.scrollHeight + 2)}px`;
  }, [i.draft, m, b.mode, b.mode === "inline" ? b.minHeight : 0]);
  const I = b.mode === "inline" ? { left: b.left, top: b.top, width: b.width } : { left: b.left, width: b.width, top: b.top, bottom: b.bottom };
  return /* @__PURE__ */ C(Ne, { children: [
    b.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${Ru} is-${b.mode}`,
        style: I,
        role: "group",
        "aria-label": `改第 ${((P = n.target) == null ? void 0 : P.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": b.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ h(
            G,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((E) => !E),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            Cl,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), y || R()) : E.key === "Escape" && (E.preventDefault(), M());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(vb, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(ph, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= S.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(gh, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              eo,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !m,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  xu(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), y || R()) : E.key === "Escape" && (E.preventDefault(), M()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(Tl, { ...Le, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ h(
              G,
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
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, x) => {
            const N = E.text === m.current, L = [_y(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": E.label, "data-current": N ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  L,
                  N ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                N ? null : /* @__PURE__ */ h(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      R(E.text, `回到「${L.replace(" · ", " ")}」那一版`);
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
const Sb = 1600, ao = { left: 0, top: 0, width: 1, height: 1 };
function Pu(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Tb(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Eb(e, t, n = ao, r = Sb) {
  const o = await e.getPage(t), s = Tu(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, Pu(a);
}
async function Mb(e, t = ao) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), Pu(a);
}
function xb(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Nu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Pn = /* @__PURE__ */ new Map(), Rb = 512;
function Ri(e) {
  let t = Pn.get(e);
  if (!t && (t = em(e, !1).then(Nu), Pn.set(e, t), Pn.size > Rb)) {
    const n = Pn.keys().next().value;
    n !== void 0 && Pn.delete(n);
  }
  return t;
}
function Pb(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Pi = "rgb(40, 110, 215)", Nb = 70, Ib = 1400, Ab = 520, _b = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function $b(e) {
  if (_b() || typeof e.animate != "function") return;
  const t = Pb(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Pi }, { color: Pi, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Lb(e, t, n) {
  return !t || !n ? Ri(e) : n(t).then((r) => Nu(r) ?? Ri(e));
}
function Cb({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = K(() => {
    const m = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const y of w.lines) for (const g of y.items) "tex" in g && m.set(g.tex, g.svg);
    return [...m];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  O(() => {
    let m = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await Lb(v, w, a)])).then((v) => {
      m && f(new Map(v));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const b = Date.now() - o < 1500, S = _(null);
  O(() => {
    const m = S.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const v = [...m.querySelectorAll(".reader-layout-block")];
    for (const g of v) g.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), y = new IntersectionObserver((g) => {
      for (const k of g) {
        if (!k.isIntersecting) continue;
        const T = k.target;
        T.setAttribute("data-risen", "run"), y.unobserve(T);
        const M = T.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), T.setAttribute("data-risen", "done");
        }, Math.min(M * Nb, Ib) + Ab + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const g of v) y.observe(g);
    return () => {
      y.disconnect();
      for (const g of w) clearTimeout(g);
    };
  }, [s, e]);
  const p = (m) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || $b(m.currentTarget);
  };
  return /* @__PURE__ */ C(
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
              children: m.lines.map((y, g) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? Ob(y, c).map(([k, T], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: y.baseline - m.fontSize * 0.9,
                    width: T - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                y.items.map((k, T) => {
                  const M = `${g}:${T}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const I = Hm(k, y.baseline, m.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: I.y,
                        width: I.width,
                        height: I.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": y.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      M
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
                    M
                  );
                }),
                l ? Db(y, l, e.index + 1).map(({ mark: k, x0: T, x1: M }, R) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: y.baseline - m.fontSize * 0.9, width: M - T, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: M, y1: y.baseline + m.fontSize * 0.18, y2: y.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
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
function Ob(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ca(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Iu(e, a, a + n.length));
  return s;
}
function ca(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Iu(e, t, n) {
  const { starts: r } = ca(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Db(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = ca(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Iu(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function la({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = A(null), b = e.pages.has(t);
  O(() => {
    if (!b) return;
    let g = !0;
    return e.loadPage(t).then((k) => {
      g && f({ source: e, page: t, data: k });
    }), () => {
      g = !1;
    };
  }, [e, t, b]);
  const S = K(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), p = K(() => (g) => e.loadMath(g), [e]);
  if (!b) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ne, { children: [
    i && w ? /* @__PURE__ */ h(wn, { pdf: i, page: w, region: ao, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Cb,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: p,
        fontByKey: S,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Au = 1.414;
function Bb({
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
  liveTranslationLayout: p,
  liveTranslationPage: m,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ye, me;
  const y = Xe(), g = y == null ? void 0 : y.revisedBlocks, k = y == null ? void 0 : y.blockEdit, T = k == null ? void 0 : k.pendingEdits, M = y == null ? void 0 : y.editBlock, R = (y == null ? void 0 : y.findTerm) || "", I = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", P = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, E = !!(P != null && P.source.pages.has(e)), x = y == null ? void 0 : y.textMarks, N = K(
    () => x ? ({ str: ee }) => xy(ee, x(ee, { page: e, pane: I }), R) : R ? ({ str: ee }) => _n(ee, R) : void 0,
    [R, x, e, I]
  ), L = _(c ?? Au), [D, F] = A(L.current);
  O(() => {
    c != null && Math.abs(c - L.current) >= 1e-3 && (L.current = c, F(c));
  }, [c]);
  const z = _(u);
  z.current = u;
  const U = _(null), q = _((ee) => {
    var pe;
    U.current = ee, (pe = z.current) == null || pe.call(z, ee);
  }).current, X = _(null), Z = _(`${t}@${n}`);
  _e(() => {
    const ee = `${t}@${n}`;
    Z.current !== ee && (Z.current = ee, o && zb(U.current, X.current));
  }, [o, n, t]), O(() => {
    o || Ro(X.current);
  }, [o]), O(() => () => Ro(X.current), []);
  const ne = Math.max(120, Math.floor(t * D)), re = Math.max(ne, Math.ceil(a || 0)), be = Qe(d, t, ne), ve = K(
    () => Ky(f, t, ne),
    [ne, f, t]
  ), [fe, Ae] = A(null), ae = typeof S == "function", ce = ae ? b ?? null : fe, Se = (ee) => {
    ae ? ee !== (b ?? null) && (S == null || S(ee)) : Ae((pe) => pe === ee ? pe : ee);
  }, ge = K(
    () => ve.find((ee) => ee.itemId === ce) || null,
    [ce, ve]
  ), Ee = r === "translated" && ((ye = k == null ? void 0 : k.target) == null ? void 0 : ye.itemId) || "", we = K(
    () => Ee && ve.find((ee) => ee.itemId === Ee) || null,
    [Ee, ve]
  ), [Ie, te] = A(!1), [B] = A(() => Vy()), W = o && !(y != null && y.pointerTaken) && (ge == null ? void 0 : ge.itemId) !== (we == null ? void 0 : we.itemId) ? ge : null, H = r === "translated" ? "translated" : "source", j = { number: e, width: t, height: ne }, Y = Gy(o && r === "translated", j), se = Xy(W, { pane: H, touch: Ie, canSource: Y.can(W), canEdit: !!M, canZoom: !!(y != null && y.zoomBlock), showId: B }), ue = bb(U, W, ve, t, se.length), Me = (ee) => {
    var He, Ue, We, Ke;
    if (ee.pointerType === "touch") return;
    if (te(!1), y != null && y.pointerTaken) {
      Se(null);
      return;
    }
    if (ee.buttons !== 0) {
      Se(null);
      return;
    }
    if ((Ue = (He = ee.target) == null ? void 0 : He.closest) != null && Ue.call(He, `.${wu}`) || (Ke = (We = ee.target) == null ? void 0 : We.closest) != null && Ke.call(We, `.${Ru}`)) return;
    const pe = ee.currentTarget.getBoundingClientRect(), le = ee.clientX - pe.left, $e = ee.clientY - pe.top;
    if (se.length && ue && pb(ue.rect, ue.place, le, $e)) return;
    const Re = Ti(ve, le, $e);
    Se((Re == null ? void 0 : Re.itemId) || null);
  }, ie = (ee) => {
    if (ee.pointerType === "mouse") return;
    te(!0);
    const pe = ee.currentTarget.getBoundingClientRect(), le = Ti(
      ve,
      ee.clientX - pe.left,
      ee.clientY - pe.top
    );
    Se((le == null ? void 0 : le.itemId) || null);
  }, de = (ee) => {
    !Number.isFinite(ee) || ee <= 0 || Math.abs(L.current - ee) < 1e-3 || (L.current = ee, F(ee), l == null || l(e, ee));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: q,
      [Oe]: e,
      [De]: r,
      [to]: ne,
      className: Zs,
      onPointerMoveCapture: Me,
      onPointerDown: ie,
      onDoubleClick: (ee) => {
        const pe = y == null ? void 0 : y.zoomBlock;
        !pe || y != null && y.pointerTaken || !ge || qe(ge.highlight.region) === "figure" && (ee.preventDefault(), pe(ge.itemId));
      },
      onPointerLeave: (ee) => {
        ee.pointerType === "mouse" && Se(null);
      },
      style: {
        width: t,
        height: re,
        minHeight: re
      },
      children: [
        o ? /* @__PURE__ */ h(
          tm,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !E,
            customTextRenderer: N,
            renderAnnotationLayer: !1,
            className: Xl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Ur,
                style: { width: t, height: ne }
              }
            ),
            onLoadSuccess: (ee) => {
              try {
                const pe = ee.getViewport({ scale: 1 });
                if (pe.width > 0) {
                  const le = pe.height / pe.width;
                  de(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Ro(X.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Ur,
            style: { width: t, height: ne },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: X, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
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
          ub,
          {
            layoutPage: p,
            pageState: m,
            width: t,
            height: ne
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(fb, { targets: ve, edits: T, width: t, excludeId: we == null ? void 0 : we.itemId }) : null,
        o && we && k ? /* @__PURE__ */ h(
          kb,
          {
            target: we,
            page: { width: t, height: ne },
            edit: k,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ve.filter((ee) => g.has(ee.itemId)).map((ee) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": ee.itemId,
            style: { left: ee.rect.left, top: ee.rect.top, height: ee.rect.height }
          },
          ee.itemId
        )) }) : null,
        o && P && E ? /* @__PURE__ */ h(
          la,
          {
            source: P.source,
            page: e,
            width: t,
            height: ne,
            fontFamily: P.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (me = y == null ? void 0 : y.pageLayers) == null ? void 0 : me.map((ee) => /* @__PURE__ */ h(Jr, { children: ee.render({ page: e, width: t, height: ne, pane: I, active: o }) }, ee.id)),
        /* @__PURE__ */ h(Qy, { blocks: Y, targets: ve, page: j }),
        /* @__PURE__ */ h(
          Yy,
          {
            target: W,
            pane: H,
            words: se,
            rect: ue == null ? void 0 : ue.rect,
            place: ue == null ? void 0 : ue.place,
            touch: Ie,
            revisedCount: ge && (g == null ? void 0 : g.get(ge.itemId)) || 0,
            sourceShown: !!(W && Y.shown.has(W.itemId)),
            onSource: Y.toggle,
            onEdit: M,
            onZoom: y == null ? void 0 : y.zoomBlock
          }
        )
      ]
    }
  );
}
const Fb = mn(Bb);
function zb(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Ro(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const _u = 2 * 1024 * 1024, Hb = [500, 2e3];
function $u(e, { onFailure: t, retryDelays: n = Hb } = {}) {
  const r = new Xn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
const Po = 5, Ub = "120% 0px", jb = 120, qb = "25% 0px";
let Ni = 1;
const Ii = /* @__PURE__ */ new WeakMap();
function Wb(e) {
  if (!e) return 0;
  const t = Ii.get(e);
  if (t) return t;
  const n = Ni;
  return Ni += 1, Ii.set(e, n), n;
}
function Kb() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Vb = Jf(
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
    onMissingPart: p,
    onLoadError: m,
    onNumPagesChange: v,
    activeRegion: w = null,
    regions: y = [],
    readerMetadata: g = null,
    hoveredRegionId: k = null,
    onHoverRegion: T,
    liveTranslation: M,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: I = "",
    paneAction: P
  }, E) {
    du();
    const { file: x, loading: N, error: L } = Om(n, r), D = `${n}\0${Wb(x)}`, F = _(D);
    F.current = D;
    const [z, U] = A(null), q = K(() => {
      const J = Im(x);
      if (!J) return null;
      if ("ranged" in J) {
        const ke = $u(J.ranged, {
          onFailure: () => U({ identity: D, retry: ke.retry })
        });
        return { range: ke };
      }
      return J;
    }, [x, n]), X = (z == null ? void 0 : z.identity) === D ? z : null, [Z, ne] = A(0), re = Z > 0;
    O(() => {
      if (!(!X || !p))
        return p(t, { opened: re, retry: () => {
          U(null), X.retry();
        } }), () => p(t, null);
    }, [X, p, re, t]);
    const [be, ve] = A(""), [fe, Ae] = A(null), [ae, ce] = A(480), Se = _(null), ge = _(0), Ee = K(() => Kb(), []), we = K(() => ({
      cMapUrl: dn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: dn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: _u,
      disableAutoFetch: !0
    }), []);
    Hs(E, () => fe, [fe]), O(() => {
      const J = (Q) => {
        ge.current = Q, ce(Q);
      }, ke = (Q) => {
        const he = Pp(Q, ge.current);
        if (he !== "ignore") {
          if (Se.current && clearTimeout(Se.current), he === "immediate") {
            J(Q);
            return;
          }
          Se.current = setTimeout(() => J(Q), na);
        }
      }, Te = !!(c && c >= 80);
      ke(Te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const oe = !Te && i && typeof ResizeObserver < "u" ? new ResizeObserver((Q) => {
        var he, Pe;
        ke(((Pe = (he = Q[0]) == null ? void 0 : he.contentRect) == null ? void 0 : Pe.width) ?? i.clientWidth);
      }) : null;
      return oe && i && oe.observe(i), () => {
        oe == null || oe.disconnect(), Se.current && clearTimeout(Se.current);
      };
    }, [c, i, s]);
    const Ie = K(
      () => Zl(ae, o),
      [ae, o]
    ), [te, B] = A(() => /* @__PURE__ */ new Map()), [W, H] = A(() => /* @__PURE__ */ new Set()), [j, Y] = A(() => /* @__PURE__ */ new Set()), se = _(/* @__PURE__ */ new Map()), ue = _(null), Me = _(null), [ie, de] = A(() => /* @__PURE__ */ new Set()), ye = _(/* @__PURE__ */ new Map()), me = $((J, ke) => {
      B((Te) => {
        if (Te.get(J) === ke) return Te;
        const V = new Map(Te);
        return V.set(J, ke), V;
      });
    }, []), ee = $((J, ke) => {
      const Te = se.current, V = Te.get(J), oe = [ue.current, Me.current];
      if (V)
        for (const Q of oe)
          try {
            Q == null || Q.unobserve(V);
          } catch {
          }
      if (ke) {
        Te.set(J, ke);
        for (const Q of oe)
          try {
            Q == null || Q.observe(ke);
          } catch {
          }
      } else
        Te.delete(J);
    }, []), pe = _(/* @__PURE__ */ new Map()), le = $((J) => {
      const ke = pe.current;
      let Te = ke.get(J);
      return Te || (Te = (V) => ee(J, V), ke.set(J, Te)), Te;
    }, [ee]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const J = ye.current, ke = new IntersectionObserver(
        (Te) => {
          const { entering: V, leaving: oe } = my(Te, (Q) => se.current.get(Q));
          if ((V.length || oe.length) && H((Q) => {
            let he = null;
            for (const Pe of V)
              Q.has(Pe) || (he = he || new Set(Q), he.add(Pe));
            for (const Pe of oe)
              Q.has(Pe) && (he = he || new Set(Q), he.delete(Pe));
            return he || Q;
          }), V.length) {
            for (const Q of V) {
              const he = J.get(Q);
              he && (clearTimeout(he), J.delete(Q));
            }
            Y((Q) => {
              let he = null;
              for (const Pe of V)
                Q.has(Pe) || (he = he || new Set(Q), he.add(Pe));
              return he || Q;
            });
          }
          for (const Q of oe)
            J.has(Q) || J.set(Q, setTimeout(() => {
              J.delete(Q), Y((he) => {
                if (!he.has(Q)) return he;
                const Pe = new Set(he);
                return Pe.delete(Q), Pe;
              });
            }, jb));
        },
        { root: i, rootMargin: Ub, threshold: 0 }
      );
      ue.current = ke;
      for (const Te of se.current.values())
        try {
          ke.observe(Te);
        } catch {
        }
      return () => {
        ke.disconnect(), ue.current === ke && (ue.current = null);
        for (const Te of J.values()) clearTimeout(Te);
        J.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const J = new IntersectionObserver(
        (ke) => {
          de((Te) => {
            let V = null;
            for (const oe of ke) {
              const Q = no(oe.target);
              !Number.isFinite(Q) || oe.isIntersecting === Te.has(Q) || (V = V || new Set(Te), oe.isIntersecting ? V.add(Q) : V.delete(Q));
            }
            return V || Te;
          });
        },
        { root: i, rootMargin: qb, threshold: 0 }
      );
      Me.current = J;
      for (const ke of se.current.values())
        try {
          J.observe(ke);
        } catch {
        }
      return () => {
        J.disconnect(), Me.current === J && (Me.current = null);
      };
    }, [i]);
    const $e = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      ne(0), ve(""), H(/* @__PURE__ */ new Set()), Y(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), se.current.clear();
      const J = ye.current;
      for (const ke of J.values()) clearTimeout(ke);
      J.clear(), v == null || v(0, t);
    }, [D, v, t]);
    const Re = $(
      (J) => {
        if (F.current !== D) return;
        const ke = J.numPages;
        ne(ke), ve(""), v == null || v(ke, t), f == null || f({ numPages: ke, pane: t }), S && typeof J.getPage == "function" && S(J, t), b && typeof J.getOutline == "function" && fy(J).then((Te) => {
          F.current === D && b(Te, t);
        }, () => {
        });
      },
      [D, f, b, S, v, t]
    ), He = $(
      (J) => {
        if (F.current !== D) return;
        const ke = (J == null ? void 0 : J.message) || "PDF 解析失败";
        ve(ke), ne(0), v == null || v(0, t), m == null || m(J, t);
      },
      [D, m, v, t]
    ), Ue = K(
      () => Z > 0 ? Array.from({ length: Z }, (J, ke) => ke + 1) : [],
      [Z]
    );
    O(() => {
      typeof IntersectionObserver < "u" || Y(new Set(Ue));
    }, [Ue]);
    const We = K(
      () => et(w, g, t),
      [w, g, t]
    ), Ke = K(() => {
      const J = /* @__PURE__ */ new Map();
      for (const ke of y) {
        const Te = et(ke, g, t);
        if (!Te) continue;
        const V = J.get(Te.box.page) || [];
        V.push(Te), J.set(Te.box.page, V);
      }
      return J;
    }, [t, g, y]), bt = K(() => {
      const J = /* @__PURE__ */ new Set();
      if (!k) return J;
      for (const [ke, Te] of Ke)
        Te.some((V) => V.itemId === k) && J.add(ke);
      return J;
    }, [k, Ke]), nt = K(() => {
      if (Z === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ue);
      if (W.size === 0) {
        const V = Math.min(Z, Po * 2 + 1);
        return new Set(Array.from({ length: V }, (oe, Q) => Q + 1));
      }
      const ke = /* @__PURE__ */ new Set(), Te = l === "off" ? Po : Po * 2;
      for (const V of W)
        for (let oe = -Te; oe <= Te; oe++) {
          const Q = V + oe;
          Q >= 1 && Q <= Z && ke.add(Q);
        }
      return ke;
    }, [Z, Ue, i, s, W, l]), Gt = !n || !!L || !!be, ut = n && (L || be) || a;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: Ae,
        className: `reader-panel ${lt}${s ? "" : " is-hidden"}`,
        [De]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (M == null ? void 0 : M.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          P ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: P }) : null,
          I ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: I })
          ] }) : null,
          Gt && !N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: ut }) : null,
          N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          q && !L ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${Ie}px` },
              children: /* @__PURE__ */ h(
                nm,
                {
                  file: q,
                  loading: null,
                  error: null,
                  options: we,
                  onLoadSuccess: Re,
                  onLoadError: He,
                  className: "reader-react-pdf-document",
                  children: Ue.map((J) => {
                    if (nt.has(J))
                      return /* @__PURE__ */ h(
                        Fb,
                        {
                          pane: t,
                          pageNumber: J,
                          width: Ie,
                          devicePixelRatio: Ee,
                          active: j.has(J),
                          textLayer: !$e || ie.has(J),
                          syncedMinHeight: (u == null ? void 0 : u.get(J)) || 0,
                          onMetrics: d,
                          cachedAspect: te.get(J),
                          onAspectChange: me,
                          sentinelRef: le(J),
                          regionHighlight: (We == null ? void 0 : We.box.page) === J ? We : null,
                          regionTargets: Ke.get(J),
                          hoveredRegionId: k && bt.has(J) ? k : null,
                          onHoverRegion: T,
                          liveTranslationLayout: M == null ? void 0 : M.layoutByPage.get(J - 1),
                          liveTranslationPage: M == null ? void 0 : M.pagesByPage.get(J - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Dg(M, J - 1)
                        },
                        `${t}-${J}`
                      );
                    const Te = te.get(J) ?? Au, V = Math.max(120, Math.floor(Ie * Te)), oe = Math.max(V, Math.ceil((u == null ? void 0 : u.get(J)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: le(J),
                        [Oe]: J,
                        [De]: t,
                        [to]: V,
                        className: `${Zs} is-placeholder`,
                        style: {
                          width: Ie,
                          height: oe,
                          minHeight: oe
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Ur,
                            style: { width: Ie, height: V },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${J}`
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
), Ai = mn(Vb), Xb = 2e3, Yb = 6, Jb = 500, _i = "reader-react-resizing";
function Gb(e, t, n = null, r = "") {
  const o = _({ basis: null, fit: null, layout: "" }), s = _(null);
  _e(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const c = s.current;
    c == null || c.stop();
    let l = c ? { pane: c.pane, progress: c.progress, started: c.started } : null;
    if (!l) {
      const M = Zb(e), R = Dn(e, M);
      if (!R) return;
      l = { pane: M, progress: R, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = l;
    let b = 0, S = null, p = e.scrollHeight, m = p, v = 0, w = f;
    const y = /* @__PURE__ */ new WeakMap(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver((M) => {
      let R = !1;
      for (const I of M) {
        const P = Math.round(I.contentRect.height);
        y.has(I.target) && y.get(I.target) !== P && (R = !0), y.set(I.target, P);
      }
      R && fn(e, d, "auto", u);
    }), k = () => {
      var M;
      S && clearTimeout(S), cancelAnimationFrame(b), g == null || g.disconnect(), e.classList.remove(_i);
      for (const R of $i) e.removeEventListener(R, k);
      ((M = s.current) == null ? void 0 : M.stop) === k && (s.current = null);
    }, T = () => {
      fn(e, d, "auto", u);
      const M = e.scrollHeight;
      v = M === m ? v + 1 : 0, m = M;
      const R = performance.now() - w;
      v >= Yb && (M !== p || R > Jb) || R > Xb ? k() : b = requestAnimationFrame(T);
    };
    for (const M of $i) e.addEventListener(M, k, { passive: !0 });
    for (const M of Array.from(e.children)) g == null || g.observe(M);
    e.classList.add(_i), s.current = { ...l, stop: k }, S = setTimeout(() => {
      S = null, w = performance.now(), p = e.scrollHeight, m = p, v = 0, b = requestAnimationFrame(T);
    }, na);
  }, [e, t, n, r]), O(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function Zb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Oe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(De) || null;
  }
  return null;
}
const $i = ["wheel", "touchstart", "keydown", "pointerdown"], Qb = 3;
function Lu(e, t) {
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
      if (Math.hypot(l, u) < Qb) return;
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
function ew(e) {
  O(() => {
    if (e)
      return Lu(e, (t) => {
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
function tw(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function nw(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(lt)) && ((n = e.hasAttribute) != null && n.call(e, De)));
}
function rw(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!nw(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${lt}[${De}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = tw(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ow(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function sw(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Li = 12;
function ua(e) {
  return Array.from(e.querySelectorAll(`.${lt}[${De}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function aw(e) {
  const t = e.getBoundingClientRect();
  return ua(e).map((n) => {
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
function iw(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function cw(e, t) {
  return e ? ua(e).find((n) => n.getAttribute(De) === t) ?? null : null;
}
function lw({ shellEl: e }) {
  const [t, n] = A([]), r = _(0), o = $(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = aw(e);
      n((i) => iw(i, a) ? i : a);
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
        for (const d of ua(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(uw, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function uw({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Li * 2), r = ow(e, n), o = _(null);
  if (!r) return null;
  const s = (f) => {
    const b = cw(t, e.pane);
    b && (b.scrollLeft = f);
  }, a = (f) => {
    var b, S;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (S = (b = f.currentTarget).setPointerCapture) == null || S.call(b, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const b = o.current;
    !b || b.pointerId !== f.pointerId || s(b.startScroll + sw(e, n, r.size, f.clientX - b.startX));
  }, c = (f) => {
    var b, S, p;
    ((b = o.current) == null ? void 0 : b.pointerId) === f.pointerId && (o.current = null, (p = (S = f.currentTarget).releasePointerCapture) == null || p.call(S, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const b = f.currentTarget.getBoundingClientRect(), S = f.clientX - b.left, p = e.width * 0.8;
    s(e.scrollLeft + (S < r.offset ? -p : p));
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
      style: { left: e.left + Li, width: n },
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
function Cu(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function dw(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function fw({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Cu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Zo, { ...Le, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(yh, { ...Le, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(Zo, { ...Le, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ C(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(Pt, { ...Le, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ci({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = dw(t), s = [e === "compare" ? "对比" : "正在读", r, Cu(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function hw({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return _e(() => {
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
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Ci, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Ci, { role: "reading", ...n }) }) : null
  ] });
}
const mw = () => () => {
}, Oi = () => null;
function pw({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Ou(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function gw(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function yw(e) {
  const t = Xe(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: c
  } = e, l = (c == null ? void 0 : c.visibleMode) ?? e.mode ?? "compare", u = (c == null ? void 0 : c.compareMode) ?? e.compareMode ?? l === "compare", d = (c == null ? void 0 : c.showSource) ?? e.showSource ?? !0, f = (c == null ? void 0 : c.showTranslated) ?? e.showTranslated ?? (l === "compare" || l === "translated"), b = (c == null ? void 0 : c.overlayOnSource) ?? e.overlayOnSource ?? !1, S = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Dt, v = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", w = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, y = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, k = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, T = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, M = (t == null ? void 0 : t.compareVersion) ?? null, R = (M == null ? void 0 : M.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", I = (t == null ? void 0 : t.translatedLayout) ?? null, P = I ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", E = M ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, x = I ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, N = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), L = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), D = t == null ? void 0 : t.onPdfOutline, F = t == null ? void 0 : t.onPdfDocument, z = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], q = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), X = (t == null ? void 0 : t.regionHover) ?? null, [Z, ne] = A(null), re = Vt(
    X ? X.subscribe : mw,
    X ? () => X.get().itemId : Oi,
    X ? () => X.get().itemId : Oi
  ), be = X ? re : Z, ve = $((we) => {
    X ? X.set(we, "pdf") : ne(we);
  }, [X]), fe = pw({
    mode: l,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: b
  }), ae = Number.isFinite(w) && w > 0 ? Ou(
    w,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !fe.compareMode && v === "off",
    typeof document > "u" ? w * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    l !== "compare" && v === "off" ? s : 0
  ) : null;
  Gb(p, ae, a, `${fe.mode}:${v}`), rw(p, fe.compareMode), ew(p);
  const [ce, Se] = A({}), ge = $((we, Ie) => {
    Se((te) => ({ ...te, [we]: Ie }));
  }, []), Ee = [fe.showSource && ce.source, fe.showTranslated && ce.translated].filter((we) => !!we);
  return /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: S,
        className: Gs,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(Gr).length,
        "data-reader-metadata-ready": q ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${Js} reader-mode-${fe.mode}`,
              "data-reader-mode": fe.compareMode ? l : n ? "markdown-split" : r ? "assistant-split" : l,
              children: [
                g ? /* @__PURE__ */ h(
                  Ai,
                  {
                    pane: "source",
                    url: R,
                    preloadedFile: E,
                    userZoom: m,
                    visible: fe.showSource,
                    scrollRoot: p,
                    pageWidthOverride: ae,
                    spread: v,
                    rowHeights: fe.compareMode ? y : void 0,
                    onMetrics: N,
                    emptyLabel: T ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: L,
                    onOutline: M ? void 0 : D,
                    onDocument: M ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: z,
                    regions: (M == null ? void 0 : M.regions) ?? U,
                    readerMetadata: q,
                    hoveredRegionId: be,
                    onHoverRegion: ve,
                    liveTranslation: b ? i : void 0,
                    showLiveTranslation: b,
                    liveTranslationPendingLabel: b ? gw(i) : "",
                    paneAction: b && fe.showTranslated ? /* @__PURE__ */ C(Ne, { children: [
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
                k ? /* @__PURE__ */ h(
                  Ai,
                  {
                    pane: "translated",
                    url: P,
                    preloadedFile: x,
                    userZoom: m,
                    visible: fe.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: ae,
                    spread: v,
                    rowHeights: fe.compareMode ? y : void 0,
                    onMetrics: N,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: L,
                    onOutline: I ? void 0 : D,
                    onDocument: I ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: z,
                    regions: U,
                    readerMetadata: q,
                    hoveredRegionId: be,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  I ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(lw, { shellEl: p }),
          M ? /* @__PURE__ */ h(hw, { shellEl: p, left: M.left, right: M.right }) : null
        ]
      }
    ),
    Ee.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Ee.every((we) => we.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => Ee.forEach((we) => we.retry()), children: "重试" })
    ] }) : null
  ] });
}
const bw = 72, mr = 1500, ww = 2e3, vw = 1200;
function kw(e, t) {
  return e - t < bw;
}
function Sw(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Tw(e, t) {
  const [n, r] = A(!0), o = _(null), s = _(!1), a = _(!1), i = $(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = $((u) => {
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
    }, b = (k) => {
      k.pointerType !== "touch" && (kw(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(mr)));
    }, S = () => {
      s.current && (s.current = !1, c(mr));
    }, p = (k) => {
      a.current = k.target instanceof Element && Sw(k.target), a.current && (i(), r(!0));
    }, m = (k) => {
      var R;
      const T = k.relatedTarget;
      if (T instanceof Node && ((R = e.current) != null && R.contains(T))) return;
      const M = a.current;
      a.current = !1, M && !s.current && c(mr);
    }, v = () => {
      s.current || (r(!0), c(mr));
    }, w = () => {
      a.current = !1;
    }, y = e.current;
    return c(ww), y == null || y.addEventListener("focusin", p), y == null || y.addEventListener("focusout", m), y == null || y.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", b, { passive: !0 }), u.addEventListener("pointerleave", S), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", p), y == null || y.removeEventListener("focusout", m), y == null || y.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", b), u.removeEventListener("pointerleave", S), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = _(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(vw)));
  }, [t, c]), n;
}
const Ew = [
  { id: "source", label: "原文", Icon: bh },
  { id: "compare", label: "对照", Icon: wh },
  { id: "translated", label: "译文", Icon: vh }
];
function Mw(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function xw(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Rw({ state: e, busy: t, error: n }) {
  return n || (t ? "正在换过去…" : e === "making" ? "学习版正在生成" : e === "none" ? "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱" : "学习版：译文里夹着英文词，点词看意思");
}
function Pw({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = Ew.map(({ id: c, label: l, Icon: u }) => {
    const d = xw({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: Qo,
    active: a,
    disabled: s.busy,
    title: Rw(s),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Nw({ study: e, onRead: t }) {
  const { state: n, error: r } = e;
  return n === "making" ? /* @__PURE__ */ C("span", { className: "reader-live-translation-toggle is-connecting", role: "status", children: [
    /* @__PURE__ */ h(Qo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "正在生成学习版…" })
  ] }) : n !== "failed" && n !== "fresh" ? null : /* @__PURE__ */ C(G, { className: "reader-live-translation-toggle", title: n === "failed" ? "再生成一次" : "换到学习版，停在这一页", onClick: t, children: [
    /* @__PURE__ */ h(Qo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n === "failed" ? `${r.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读" })
  ] });
}
function Iw({ liveTranslation: e = null, completion: t = null, study: n = null, onModeChange: r }) {
  if (e) {
    const o = Mw(e.state);
    return /* @__PURE__ */ C("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ C(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${o}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(kh, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: o })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ C(
        G,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Sh, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return n && ["making", "failed", "fresh"].includes(n.state) ? /* @__PURE__ */ h("div", { className: "reader-live-strip", "data-quiet": n.state === "making" ? void 0 : "true", children: /* @__PURE__ */ h(Nw, { study: n, onRead: () => {
    n.choose(!0), r("translated");
  } }) }) : t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
    G,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Th, { ...xe, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Aw(e) {
  var c;
  const t = Xe(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = _(null), i = Tw(a, `${n} ${((c = e.study) == null ? void 0 : c.state) ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Pw({ ...e, sourceViewOnly: s }).map(({ key: l, label: u, Icon: d, active: f, disabled: b, title: S, pick: p }) => /* @__PURE__ */ C(Jr, { children: [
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
              onClick: p,
              children: /* @__PURE__ */ h(d, { ...xe, "aria-hidden": !0 })
            }
          ),
          l === "compare" ? e.compareExtra : null
        ] }, l)) }),
        /* @__PURE__ */ h(Iw, { liveTranslation: r, completion: o, study: e.study, onModeChange: e.onModeChange })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function _w({ children: e }) {
  const [t, n] = A(!1), r = _(null), o = () => n(!1);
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
  }, [t]), /* @__PURE__ */ C("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(El, { ...xe, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function $t({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ C(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ C("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const Du = [];
function $w() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Du;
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
function Di(e, t) {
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
function Lw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Cw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Ow(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Dw(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Bw(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Fw(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function zw(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const io = Kt(null), Bu = Kt(null);
function Hw({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(io.Provider, { value: r, children: n });
}
function je() {
  const e = Mt(io);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Uw = () => () => {
}, Bi = () => Du;
function jw(e) {
  return Vt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Xt() {
  var t;
  const e = (t = Mt(io)) == null ? void 0 : t.store;
  return Vt((e == null ? void 0 : e.subscribe) ?? Uw, (e == null ? void 0 : e.getSnapshot) ?? Bi, (e == null ? void 0 : e.getSnapshot) ?? Bi);
}
function ot(e) {
  var s;
  const t = (s = Mt(io)) == null ? void 0 : s.store, n = Mt(Bu);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class qw extends Gf {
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
const Ww = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ne, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(qw, { id: n, children: /* @__PURE__ */ h(Kw, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Kw({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Bu.Provider, { value: r, children: n });
}
const Vw = "a, sup.note-cite";
function co({ body: e, onCite: t }) {
  return /* @__PURE__ */ h(Xh, { className: "reader-note-body", markdown: e, katexStylesheetUrl: Vs() || void 0, onCite: t });
}
function Xw({ old: e, now: t }) {
  return /* @__PURE__ */ h(Yh, { className: "reader-note-body", old: e, now: t, katexStylesheetUrl: Vs() || void 0 });
}
function da(e) {
  return /* @__PURE__ */ h(Vh, { katexStylesheetUrl: Vs() || void 0, ...e });
}
const Bn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Fu(e, t) {
  const n = Bn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Bn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function zu(e) {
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
function Yw({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((a) => {
    var c;
    const i = t.find((l) => !r.has(l.id) && Fu(l, a)) ?? null;
    return i && r.add(i.id), {
      key: `highlight:${a.id}`,
      kind: "highlight",
      page: a.page,
      pane: a.pane,
      y: ((c = a.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: Bn(a.text),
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
      quote: Bn(a.anchor.selectedText),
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
      quote: Bn(a.text),
      body: "",
      important: !1,
      highlight: null,
      note: null,
      favorite: a
    });
  return o.sort((a, i) => a.page - i.page || a.y - i.y || ms(a).localeCompare(ms(i)));
}
const ms = ({ highlight: e, note: t, favorite: n }) => (e == null ? void 0 : e.createdAt) || (t == null ? void 0 : t.createdAt) || (n == null ? void 0 : n.createdAt) || "";
function Jw(e, t = "") {
  const n = t.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((r) => {
    const o = `${r.quote}
${r.body}`.toLowerCase();
    return n.every((s) => o.includes(s));
  });
}
function Gw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Zw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
const No = "零一二三四五六七八九";
function Qw(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? No.indexOf(n) : 1) * 10 + (o ? No.indexOf(o) : 0)) : n && !o ? String(No.indexOf(n)) : "";
}
const ev = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function tv(e) {
  const t = e.trim();
  for (const n of ev) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Qw(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Hu(e, t = []) {
  for (const n of e)
    t.push(n), Hu(n.children, t);
  return t;
}
const nv = 24, Nn = 28, Fi = 15;
function Uu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const zi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Hi(e, t) {
  const n = zi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = zi(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function rv(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!tv(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function ov(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Hi(a, t),
      page: a.page,
      depth: 1,
      children: Hu(a.children).map((i) => ({ id: i.id, title: Hi(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = rv(t);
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
function sv(e, t) {
  const n = Uu(e) > nv, r = Math.max(1, Math.ceil(e.length / Nn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Nn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Nn / 2)), o.length - Nn);
  return o.slice(a, a + Nn);
}
function av(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function iv(e, t) {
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
function cv(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    at: ms(s),
    annotation: s
  })), o = t.map(({ key: s, kind: a, page: i, pane: c, y: l, title: u, at: d = "" }) => ({ key: s, kind: a, page: i, pane: c, y: l, title: u, important: !1, at: d, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const ps = (e, t, n) => Math.min(n, Math.max(t, e));
function $r(e, t, n) {
  return n > 0 ? ps((e - 1 + ps(t, 0, 1)) / n, 0, 1) : 0;
}
const Tt = 7, lv = 4, ju = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor($r(e, t, n) * r));
function uv(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = ju(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(lv, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const Ln = 20;
function dv(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = ju(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * Tt < Ln ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function fv(e, t, n) {
  const r = n > 0 ? Tt / n : 0, o = (s) => ps(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const hv = 5, Ui = { note: 0, ask: 1, quiz: 2, highlight: 3 };
function gs(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || Ui[s.entry.kind] - Ui[a.entry.kind] || s.index - a.index).slice(0, hv).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function mv(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function qu(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(Jw(e.flatMap(({ annotation: s }) => s ?? []), n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function pv(e, t) {
  const { nodeId: n } = lo(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function rI(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, lo(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
const gv = { ask: "问过", quiz: "做过的题" };
function oI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Gw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const { kind: s, title: a, annotation: i } of o) n.push(i ? Zw(i) : `${gv[s]}：${a}`);
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
function yv(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e);
  if (!e || Number.isNaN(n.getTime())) return "";
  const r = (s) => new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime(), o = Math.round((r(t) - r(n)) / 864e5);
  return o === 0 || o === 1 ? o ? "昨天" : "今天" : `${n.getFullYear() === t.getFullYear() ? "" : `${n.getFullYear()} 年 `}${n.getMonth() + 1} 月 ${n.getDate()} 日`;
}
const bv = 150, Io = (e) => e instanceof Error ? e.message : String(e);
function wv(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e), r = yv(e, t);
  return r ? `${r} ${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}` : "";
}
function Wu(e, t, { writing: n = !1, now: r = !1 } = {}) {
  const [o, s] = A(!1), [a, i] = A(null), [c, l] = A(null), [u, d] = A(!1), [f, b] = A(""), S = _(void 0), p = _(0), m = _(null), v = !!(e != null && e.revision && (t != null && t.versions)), w = `${(e == null ? void 0 : e.id) ?? ""}:${(e == null ? void 0 : e.revision) ?? ""}`;
  O(() => (p.current += 1, m.current = null, s(!1), i(null), l(null), d(!1), b(""), () => {
    p.current += 1, clearTimeout(S.current);
  }), [w]), O(() => {
    n && s(!1);
  }, [n]);
  const y = () => {
    if (!e || !v || m.current) return m.current;
    const M = p.current, R = t.versions(e);
    return m.current = R, R.then((I) => {
      M === p.current && i(I);
    }, () => {
      M === p.current && (m.current = null);
    }), R;
  };
  if (O(() => {
    var M;
    r && ((M = y()) == null || M.catch(() => {
    }));
  }, [r, w]), !e || !(t != null && t.versions)) return null;
  const g = (M) => {
    if (b(""), l(M ? { id: M, body: null } : null), !M) return;
    const R = p.current;
    t.version(e, M).then(
      (I) => {
        R === p.current && l((P) => (P == null ? void 0 : P.id) === M ? { id: M, body: I } : P);
      },
      (I) => {
        R === p.current && b(`这一份没读出来：${Io(I)}`);
      }
    );
  }, k = () => {
    var R;
    if (o) {
      s(!1);
      return;
    }
    const M = p.current;
    s(!0), b(""), (R = y()) == null || R.then((I) => {
      M === p.current && I[0] && g(I[0].id);
    }, (I) => {
      M === p.current && b(`旧的没读出来：${Io(I)}`);
    });
  }, T = () => {
    if ((c == null ? void 0 : c.body) == null || u) return;
    const M = p.current;
    d(!0), b(""), t.restore(e, c.body).then(
      () => {
        M === p.current && (d(!1), s(!1));
      },
      (R) => {
        M === p.current && (d(!1), b(`没换成：${Io(R)}`));
      }
    );
  };
  return {
    open: o && !n,
    toggle: k,
    close: () => s(!1),
    blocked: v ? a && !a.length ? "还没有旧的：改掉的字会留一份" : "" : "后端版本太旧，看不了旧的",
    list: a,
    picked: c,
    pick: g,
    restore: T,
    busy: u,
    error: f,
    warm: {
      onPointerEnter: () => {
        clearTimeout(S.current), S.current = setTimeout(() => {
          var M;
          return void ((M = y()) == null ? void 0 : M.catch(() => {
          }));
        }, bv);
      },
      onPointerLeave: () => clearTimeout(S.current),
      onFocus: () => {
        var M;
        return void ((M = y()) == null ? void 0 : M.catch(() => {
        }));
      }
    }
  };
}
const Lt = "draft", Ao = (e, t) => e.trim() === t.trim(), vv = (e, t, n) => Jh(e, t, n).catch(() => ({ body: `${n.trim()}

${t.trim()}`, mix: "both" }));
function pr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
const kv = (e) => e.replace(/^[#>*\-\s]+/, "").replace(/^\[[ xX]\]\s+/, "").replace(/^\[!\w+\]\s*/, "").replace(/\[\[[^\]]*\]\]|<br\s*\/?>/g, "").replace(/[*_`$]/g, "").trim();
function uo(e, t = 40) {
  const n = e.split(`
`).map(kv).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Sv({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [s, a] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [b, S] = A(0), [p, m] = A({}), v = $(() => S((L) => L + 1), []), w = _(t);
  w.current = t;
  const y = _(r);
  y.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), m({}), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let L = !0;
    return e.list(t).then(
      (D) => {
        L && (o(pr(D)), f({ status: "ready", message: "" }));
      },
      (D) => {
        if (!L) return;
        const F = D instanceof Error ? D.message : String(D);
        u(F), f({ status: "failed", message: F });
      }
    ), () => {
      L = !1;
    };
  }, [e, t, n, b]);
  const g = (L) => {
    throw u(L instanceof Error ? L.message : String(L)), L;
  }, k = $(async (L, D, F, z = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const U = await e.create({ documentId: t, anchor: L, body: D, ...F ? { source: F } : {}, ...z ? { important: z } : {} }).catch(g);
    return w.current === t && o((q) => pr([...q.filter((X) => X.id !== U.id), U])), U;
  }, [e, t]), T = $(async (L, D, F = L.body) => {
    if (!e) return null;
    u("");
    let z = w.current === t && y.current.find((U) => U.id === L.id) || L;
    for (let U = 3; ; U -= 1) {
      const q = !Ao(z.body, F) && !Ao(z.body, D), { body: X, mix: Z } = q ? await vv(F, D, z.body) : { body: D, mix: null };
      try {
        const ne = Ao(X, z.body) ? z : await e.update(t, L.id, { body: X, ...z.revision ? { expectedRevision: z.revision } : {} });
        return w.current === t && (y.current = pr(y.current.map((re) => re.id === ne.id ? ne : re)), o(y.current), m(({ [ne.id]: re, ...be }) => Z ? { ...be, [ne.id]: Z } : be)), ne;
      } catch (ne) {
        const re = ne.current;
        if (!re || !U) return g(ne);
        z = re;
      }
    }
  }, [e, t]), M = $(async (L, D) => {
    if (!e) return;
    if (L === Lt) {
      if (!i) return;
      const z = await k(i, D);
      c(null), a({ id: z.id, editing: !1 });
      return;
    }
    const F = y.current.find((z) => z.id === L);
    F && await T(F, D), a({ id: L, editing: !1 });
  }, [e, i, k, T]), R = $(async (L) => {
    if (L === Lt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, L).catch(g), o((D) => D.filter((F) => F.id !== L)), a((D) => (D == null ? void 0 : D.id) === L ? null : D));
  }, [e, t]), I = $(async (L, D) => {
    const F = y.current.find((U) => U.id === L);
    if (!e || !F) return;
    const z = (U) => o((q) => pr(q.map((X) => X.id === L ? { ...X, anchor: U } : X)));
    u(""), z(D);
    try {
      await e.update(t, L, { anchor: D });
    } catch (U) {
      if (w.current !== t) return;
      z(F.anchor), u(`便签没挪成：${U instanceof Error ? U.message : String(U)}`);
    }
  }, [e, t]), P = $(async (L, D) => {
    if (!e) return;
    const F = (z) => o((U) => U.map((q) => q.id === L ? { ...q, important: z } : q));
    F(D);
    try {
      await e.update(t, L, { important: D });
    } catch (z) {
      throw F(!D), z;
    }
  }, [e, t]), E = $((L) => {
    c(L), a({ id: Lt, editing: !0 });
  }, []), x = K(() => {
    const { versions: L, version: D } = e ?? {};
    return {
      mixed: p,
      versions: L && D ? (F) => L(F.documentId, F.id) : null,
      version: async (F, z) => D ? D(F.documentId, F.id, z) : "",
      restore: (F, z) => T(F, z)
    };
  }, [e, p, T]), N = $(() => {
    a(null), c(null);
  }, []);
  return K(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: v,
      create: k,
      save: M,
      updateBody: T,
      move: I,
      setImportant: P,
      remove: R,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: R,
      startDraft: E,
      close: N,
      history: x
    }),
    [e, r, s, i, l, d, v, k, M, T, I, P, R, E, N, x]
  );
}
function Ku({ note: e, versions: t, canWrite: n = !0, onCite: r }) {
  const { list: o, picked: s, pick: a, restore: i, close: c, busy: l, error: u } = t, d = (s == null ? void 0 : s.body) != null;
  return /* @__PURE__ */ C("div", { className: "reader-note-versions", children: [
    d ? /* @__PURE__ */ h(Xw, { old: s.body, now: e.body }) : /* @__PURE__ */ h(co, { body: e.body, onCite: r }),
    o != null && o.length ? /* @__PURE__ */ C("ul", { className: "reader-note-versions-list", "aria-label": "留着的旧的", children: [
      /* @__PURE__ */ h("li", { children: /* @__PURE__ */ h(G, { className: "reader-note-version", "aria-pressed": !s, onClick: () => a(null), children: "现在的" }) }),
      o.map((f) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(G, { className: "reader-note-version", "aria-pressed": (s == null ? void 0 : s.id) === f.id, onClick: () => a(f.id), children: [
        /* @__PURE__ */ C("span", { children: [
          wv(f.replacedAt),
          " 换下的"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-note-version-line", children: uo(f.preview, 60) })
      ] }) }, f.id))
    ] }) : /* @__PURE__ */ h("p", { className: "reader-note-versions-hint", children: o ? "还没有旧的：改掉的字会留一份" : u ? null : "正在读…" }),
    u ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: u }) : null,
    /* @__PURE__ */ C("div", { className: "reader-note-versions-words", children: [
      n && s ? /* @__PURE__ */ h(G, { className: "reader-note-versions-word", disabled: !d || l, onClick: i, children: "换回这一份" }) : null,
      /* @__PURE__ */ h(G, { className: "reader-note-versions-word", onClick: c, children: "收起" })
    ] }),
    d ? /* @__PURE__ */ h("p", { className: "reader-note-versions-hint", children: "划掉的是现在有、那时没有的；灰底的是那时有、现在没有的。" }) : null
  ] });
}
function Tv({ versions: e }) {
  return /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: !!e.blocked, "aria-expanded": e.open, "aria-label": "看旧的", title: e.blocked || "看旧的", onClick: e.toggle, children: /* @__PURE__ */ h(Tl, { ...Le, "aria-hidden": !0 }) });
}
function Vu({ mix: e, versions: t }) {
  return !e || t != null && t.open ? null : /* @__PURE__ */ C("p", { className: "reader-note-mixed", role: "status", children: [
    e === "both" ? "同一段两边都改过，上下都留着" : "别处也改过，合在一起了",
    t && !t.blocked ? /* @__PURE__ */ h(G, { className: "reader-note-versions-word", onClick: t.toggle, children: "看旧的" }) : null
  ] });
}
function ys({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? Lt, [c, l] = A((e == null ? void 0 : e.body) ?? ""), u = Wu(e, r.history, { writing: n, now: !0 }), [d, f] = A(!1);
  O(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const b = async (p) => {
    f(!0);
    try {
      await p();
    } catch {
    } finally {
      f(!1);
    }
  }, S = () => {
    c.trim() && b(() => r.save(i, c.trim()));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${uo(e.body)}` : "记一笔",
      onPointerDown: (p) => p.stopPropagation(),
      onKeyDown: (p) => {
        p.key === "Escape" && (p.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Ml, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(Pt, { ...Le, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (p) => {
          p.preventDefault(), S();
        }, children: [
          /* @__PURE__ */ h(
            da,
            {
              autoFocus: !0,
              rows: 5,
              value: c,
              placeholder: "记点什么",
              label: "笔记正文",
              onChange: l,
              onSubmit: S,
              onEscape: () => {
                c.trim() && c !== ((e == null ? void 0 : e.body) ?? "") ? S() : r.close();
              }
            }
          ),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(G, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(G, { type: "submit", variant: "primary", size: "sm", pending: d, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e && (u != null && u.open) ? /* @__PURE__ */ h(Ku, { note: e, versions: u, onCite: a }) : e ? /* @__PURE__ */ C(Ne, { children: [
          /* @__PURE__ */ h(co, { body: e.body, onCite: a }),
          /* @__PURE__ */ h(Vu, { mix: r.history.mixed[e.id], versions: u }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ C(G, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(js, { ...Le, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(sr, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(Vn, { ...Le, "aria-hidden": !0 }) }) : null,
            u ? /* @__PURE__ */ h(Tv, { versions: u }) : null,
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: d, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void b(() => r.remove(e.id)), children: /* @__PURE__ */ h(Zr, { ...Le, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(xl, { ...Le, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
const Ev = 4e3, Xu = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function an(e, t = Ev) {
  const n = `${e || ""}`.trim();
  return n.length > t ? `${n.slice(0, t)}…` : n;
}
function qr(e, t) {
  const n = e.sentences;
  if (!n) return `这一块的${t}：`;
  const r = n.from === n.to ? `第 ${n.from} 句` : `第 ${n.from}–${n.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${n.count} 句，只带了这几句）：` : "这几句的译文：";
}
function Yu(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function Mv(e, t, n = "") {
  const r = [], o = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${n ? `《${n}》` : "一本书"}，${o}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", an(e.selection)), e.sourceText && r.push("", qr(e, "原文"), an(e.sourceText)), e.translatedText && r.push("", qr(e, "译文"), an(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${Yu(e)}，第 ${e.page} 页）`), r.push(Xu), r.join(`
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
      Xu
    ].join(`
`)
  };
}
function xv(e) {
  return e.map((t, n) => {
    const r = [`另外一处（${n + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", an(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(qr(t, "原文"), an(t.sourceText)), t.translatedText && r.push(qr(t, "译文"), an(t.translatedText))), t.itemId && r.push(`（${Yu(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function aI(e, t, n = "", r, o = [], s) {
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
    preamble: Mv(e, t, n),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...o.length ? { extra: xv(o) } : {},
    ...s ? { key: s } : {}
  };
}
function iI(e, t, n) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (o, s) => e.openSession({ ...o, jobId: t, ...n ? { conversationId: n.id } : {} }, s),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...n && r ? { conversationPreamble: () => r.contextText(n.id, n.documentId) } : {},
    ...n && r && e.openLive ? { live: e.openLive({ conversationId: n.id, documentId: n.documentId, jobId: t }) } : {}
  };
}
function Ju(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Rv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Gu = 34, Wr = 222, Zu = 372, Qu = 60, Pv = 10, Fn = { from: 44, least: 96, most: 150 }, bs = Fn.from + Fn.least, Nv = 600, Gn = (e) => e === "wide" || e === "split";
function Iv(e, t) {
  const n = Math.floor(e) - Fn.from, r = t ? e - Qu >= Wr ? Math.min(Zu, Math.max(Wr, Math.floor(e) - bs)) : Gu : 0;
  return n - r >= Fn.least ? Math.min(Fn.most, n - r) : 0;
}
function Lr(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - bs >= Wr ? bs : Qu, o = Math.min(Zu, Math.floor(e) - r);
  return o >= Wr ? { room: "wide", side: t, width: o } : Math.floor(e) - Pv >= Gu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function fo(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${lt}`);
  if (!e || !n) return Lr(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= Nv && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? Lr(o.left - s.left, "left") : Lr(s.right - o.right, "right", t);
}
function Av(e) {
  const t = e.getBoundingClientRect(), n = /* @__PURE__ */ new Set();
  for (const r of e.querySelectorAll('.reader-margin[data-room="wide"] [data-margin-key]')) {
    const { top: o, bottom: s } = r.getBoundingClientRect();
    s > t.top && o < t.bottom && n.add(r.dataset.marginKey);
  }
  return n;
}
function ji(e, t = null) {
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
function _v(e, { at: t, gap: n, open: r }) {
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
function $v(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Lv(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const Cv = 16;
function Ov({ shellEl: e, comparing: t, pinned: n, fits: r }, { page: o, pane: s }) {
  var c;
  if (!e || (c = e.closest(".reader-stage")) != null && c.querySelector(":scope > .reader-book")) return !1;
  const a = e.querySelector(xt(o, t && n ? "translated" : s)) ?? (t ? null : e.querySelector(xt(o)));
  if (!a) return !1;
  if (Gn(fo(a).room)) return !0;
  const i = a.closest(`.${lt}`);
  return t || !r || !i || a.closest("[data-reader-spread]") ? !1 : i.clientWidth - a.getBoundingClientRect().width >= Wl + Cv;
}
const zn = "ask:live", Dv = 3 * 6e4, Bv = 1200, gr = (e) => `margin:${e}`, qi = { running: !1, failed: !1, question: "", draft: "" };
function Fv({ ask: e, view: t, open: n, setOpen: r, resetKey: o, activePanel: s }) {
  const [a, i] = A(null), [c, l] = A(!1), [u, d] = A(qi), [f, b] = A(null), S = _(0), p = _(/* @__PURE__ */ new Map()), m = _({ ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f });
  m.current = { ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f };
  const v = $((U, q, X = []) => {
    var Ae;
    const { ask: Z, view: ne, docked: re } = m.current;
    if (re || ((Ae = Z.view.conversation) == null ? void 0 : Ae.kind) === "side" || !Ov(ne, U)) return null;
    const be = ++S.current, ve = q[0] ? { x: q[0].x, y: q[0].y } : U.point, fe = (ae) => {
      const ce = { ...ae, point: ve };
      return p.current.set(gr(be), ce), ce;
    };
    return i({ serial: be, anchor: fe(U), rects: q, before: X, stored: X.flatMap(({ messageId: ae }) => ae ?? []), asked: !1, unsaved: !1 }), Z.setPending(null), r(zn), Z.openMain(), (ae) => i((ce) => (ce == null ? void 0 : ce.serial) === be ? { ...ce, anchor: fe(ae) } : ce);
  }, [r]), w = $(async () => {
    l(!0), await m.current.ask.openMain();
  }, []), y = $(() => {
    const { ask: U, live: q } = m.current;
    q && U.setPending(q.anchor), i((X) => X != null && X.unsaved ? X : null), r(null), l(!0);
  }, [r]), g = $(() => {
    l(!1), m.current.ask.setPending(null), m.current.progress.running || m.current.ask.close();
  }, []), k = $(() => r(null), [r]), T = _(s);
  O(() => {
    const U = s !== null && T.current === null;
    T.current = s, U && m.current.docked && g();
  }, [s, g]), O(() => {
    i(null), p.current.clear();
  }, [o]);
  const M = n === zn;
  O(() => {
    if (!(a != null && a.serial)) return;
    const U = setTimeout(() => {
      m.current.open === zn && !m.current.host && !m.current.docked && y();
    }, Bv);
    return () => clearTimeout(U);
  }, [a == null ? void 0 : a.serial, y]);
  const { running: R, failed: I, draft: P } = u, E = a !== null && (a.asked ? !a.unsaved || I : !P);
  O(() => {
    E && !M && !R && i(null);
  }, [E, M, R]);
  const x = e.visible && !c && !a && !R, { close: N } = e;
  O(() => {
    if (!x) return;
    const U = setTimeout(N, Dv);
    return () => clearTimeout(U);
  }, [x, N]), O(() => {
    e.visible || d(qi);
  }, [e.visible]);
  const L = a ? gr(a.serial) : null, D = $((U) => {
    i((q) => q && U.key === gr(q.serial) ? { ...q, asked: !0, unsaved: !0 } : q);
  }, []), F = $((U, q) => {
    var Z, ne;
    const X = (Z = q == null ? void 0 : q.context) == null ? void 0 : Z.key;
    return X ? (i((re) => re && gr(re.serial) === X ? { ...re, unsaved: !1, stored: [...re.stored, ...U.filter(({ role: be }) => be === "user").map(({ message_id: be }) => be)] } : re), ((ne = p.current.get(X)) == null ? void 0 : ne.point) ?? null) : null;
  }, []), z = K(
    () => c ? null : { host: f, serial: S.current, onExpand: y },
    [c, f, y, a == null ? void 0 : a.serial]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live: a,
    mark: L,
    margin: z,
    progress: u,
    setProgress: d,
    setHost: b,
    docked: c,
    opened: M && !c,
    start: v,
    openDock: w,
    expand: y,
    closeDock: g,
    collapse: k,
    onAsked: D,
    onStored: F
  };
}
const Cr = (e) => ({ text: e, quiet: e ? "" : "这一问没有留下回答", settled: !!e });
function ed({ text: e, status: t, error: n }) {
  return t === "streaming" ? { text: e, quiet: "还在答，「展开到右边」能看着它写", settled: !1 } : t === "failed" || t === "interrupted" ? { text: e, quiet: Wh(t, n), settled: !0 } : t === "cancelled" ? { text: e, quiet: Kh(t, !!e), settled: !0 } : Cr(e);
}
async function zv(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return Cr(((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "");
  }
  if (!n.stored || !e.conversations) return Cr("");
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? ed(a) : Cr("");
}
const td = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim();
function Hv(e) {
  var o;
  const t = [], n = /* @__PURE__ */ new Map(), r = [...e].sort((s, a) => {
    var i, c;
    return (((i = s.stored) == null ? void 0 : i.seq) ?? 0) - (((c = a.stored) == null ? void 0 : c.seq) ?? 0);
  });
  for (const s of r) {
    const a = (o = s.stored) == null ? void 0 : o.conversationId, i = a ? n.get(a) : void 0, c = i == null ? void 0 : i[0].anchor;
    if (i && c && (c.itemId || c.selection) && Ju(c, s.anchor)) {
      i.push(s);
      continue;
    }
    const l = [s];
    t.push(l), a && n.set(a, l);
  }
  return t;
}
const Or = /* @__PURE__ */ new Map(), nd = (e, t) => `${e}:${t.messageId ?? t.threadId ?? t.key}`;
function Uv(e, t, n) {
  const r = ed(n);
  r.settled && Or.set(nd(e, { messageId: t, key: 0 }), r);
}
function rd({ mark: e, port: t, documentId: n, onCite: r }) {
  const o = nd(n, e), [s, a] = A(() => Or.get(o) ?? null), [i, c] = A("");
  return O(() => {
    if (Or.has(o)) return;
    let l = !0;
    return zv(t, n, e).then(
      (u) => {
        u.settled && Or.set(o, u), l && a(u);
      },
      (u) => {
        l && c(u instanceof Error ? u.message : String(u));
      }
    ), () => {
      l = !1;
    };
  }, [o]), /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: td(e) }),
    s != null && s.text ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(co, { body: s.text, onCite: r ?? void 0 }) }) : null,
    i || s != null && s.quiet ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: i ? `回答没读出来：${i}` : s == null ? void 0 : s.quiet }) : null
  ] });
}
function jv({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onFollow: i, onCite: c }) {
  return Hv(e).map((l) => {
    var g;
    const [u] = l, { page: d, pane: f, itemId: b, point: S, selection: p } = u.anchor, m = `ask:${u.messageId ?? u.threadId ?? u.key}`, v = td(u), w = p.trim(), y = () => {
      s(null), a(l[l.length - 1]);
    };
    return {
      key: m,
      kind: "ask",
      page: d,
      pane: f,
      y: ((g = S ?? t(b, f, d)) == null ? void 0 : g.y) ?? 0,
      title: v,
      ...l.length > 1 ? { meta: `问了 ${l.length} 句` } : {},
      label: `问过：${v.slice(0, 80)}`,
      ...l[l.length - 1].at ? { at: l[l.length - 1].at } : {},
      open: o === m,
      toggle: (k) => s(k ? m : null),
      body: () => /* @__PURE__ */ C(Ne, { children: [
        w ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: w }) : null,
        l.map((k) => /* @__PURE__ */ h(rd, { mark: k, port: n, documentId: r, onCite: c }, k.key)),
        /* @__PURE__ */ C("div", { className: "reader-margin-words", children: [
          u.threadId ? null : /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => i(l), children: "接着问" }),
          /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "在右边那一栏看整段对话，滚到这一问", onClick: y, children: "展开到右边" })
        ] })
      ] }),
      away: y
    };
  });
}
function qv({ place: e, setOpen: t, port: n, documentId: r, onCite: o }) {
  const { live: s, progress: a, opened: i, expand: c, setHost: l, docked: u } = e;
  if (!s) return [];
  const { page: d, pane: f, point: b } = s.anchor, S = s.rects[s.rects.length - 1], p = (s.asked ? a.question : a.draft) || "在这里提问";
  return [{
    key: zn,
    kind: "ask",
    page: d,
    pane: f,
    y: (b == null ? void 0 : b.y) ?? 0,
    ...S ? { foot: { x: S.x, y: S.y + S.h } } : {},
    title: p,
    ...a.running && s.asked ? { meta: "在答" } : s.asked ? {} : { meta: "没发" },
    label: `正在问：${p.slice(0, 80)}`,
    fresh: !s.asked,
    stays: !0,
    open: i,
    // 右边那一栏开着时就在那里，点了不动。
    toggle: (m) => {
      u || t(m ? zn : null);
    },
    body: () => /* @__PURE__ */ C(Ne, { children: [
      s.before.map((m) => /* @__PURE__ */ h(rd, { mark: m, port: n, documentId: r, onCite: o }, m.key)),
      /* @__PURE__ */ h("div", { className: "reader-margin-live", ref: l })
    ] }),
    away: c
  }];
}
function Wv({ live: e, page: t, pane: n, width: r, height: o }) {
  if (e.anchor.page !== t || e.anchor.pane !== n || !e.rects.length) return null;
  const { selection: s, itemId: a } = e.anchor, i = !s && a ? "" : void 0;
  return /* @__PURE__ */ h("div", { className: "reader-ask-spot", "aria-hidden": !0, children: e.rects.map((c, l) => /* @__PURE__ */ h("span", { "data-block": i, style: { left: c.x * r, top: c.y * o, width: c.w * r, height: c.h * o } }, l)) });
}
const Kv = "retainpdf:reader:favorites:v1:", Vv = 500, fa = 2e3;
function ha() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function od(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Kv}${t}` : "";
}
function Xv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, fa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Hn(e, t = ha()) {
  const n = od(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Xv(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const ws = /* @__PURE__ */ new Set();
function Yv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ws.add(n), () => {
    ws.delete(n);
  };
}
function sd(e, t, n) {
  const r = od(e), o = t.slice(0, Vv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...ws]) s(e);
  return o;
}
function Jv(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, fa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Gv(e, t, { storage: n = ha(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Qv } = {}) {
  const s = Hn(e, n), a = `${t.text || ""}`.trim().slice(0, fa), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Jv(s, a, i) ? s : sd(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Zv(e, t, n = ha()) {
  return sd(e, Hn(e, n).filter((r) => r.id !== t), n);
}
function Qv() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function e0(e) {
  const [t, n] = A(() => Hn(e));
  O(() => (n(Hn(e)), Yv(e, () => n(Hn(e)))), [e]);
  const r = $(
    (s) => n(Gv(e, s)),
    [e]
  ), o = $((s) => n(Zv(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const In = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function t0(e, t) {
  const [n, r] = A([]), [o, s] = A(""), [a, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = $(() => l((p) => p + 1), []), d = _(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let p = !1;
    return e.list(t).then(
      (m) => {
        p || (r(m), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (m) => {
        if (p) return;
        const v = (m == null ? void 0 : m.status) === 404;
        i(v ? { status: "ready", message: "" } : { status: "failed", message: In(m) }), v || s(`高亮没读出来：${In(m)}`);
      }
    ), () => {
      p = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const p = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(p);
  }, [o]);
  const f = $(async (p) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...p, important: p.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((v) => [...v, m]);
    try {
      const v = await e.create(t, p);
      return r((w) => w.map((y) => y.id === m.id ? v : y)), v;
    } catch (v) {
      return r((w) => w.filter((y) => y.id !== m.id)), s(In(v)), null;
    }
  }, [e, t]), b = $(async (p, m) => {
    if (!e || !t || p.startsWith("pending-")) return !1;
    const v = (w) => r((y) => y.map((g) => g.id === p ? { ...g, important: w } : g));
    v(m);
    try {
      return await e.update(t, p, { important: m }), !0;
    } catch (w) {
      return v(!m), s(In(w)), !1;
    }
  }, [e, t]), S = $(async (p) => {
    if (!e || !t || p.startsWith("pending-")) return !1;
    let m;
    r((v) => (m = v.find((w) => w.id === p), v.filter((w) => w.id !== p)));
    try {
      return await e.remove(t, p), !0;
    } catch (v) {
      return (v == null ? void 0 : v.missing) === "highlight" ? !0 : (m && r((w) => [...w, m]), s(In(v)), !1);
    }
  }, [e, t]);
  return K(() => ({ highlights: n, add: f, setImportant: b, remove: S, error: o, load: a, reload: u }), [n, f, b, S, o, a, u]);
}
const cI = "page", n0 = "retainpdf:reader:annotation-draft:v1:", Wi = /* @__PURE__ */ new Map();
function r0(e) {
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
function o0(e) {
  const t = Wi.get(e);
  if (t) return t;
  const n = `${n0}${e}:`, r = e ? r0(n) : /* @__PURE__ */ new Map(), o = {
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
  return Wi.set(e, o), o;
}
const yr = (e, t) => e.trim() === t.trim();
function s0({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = o0(e), b = _({ documentId: e, annotations: n, notesLoad: r });
  b.current = { documentId: e, annotations: n, notesLoad: r };
  const S = _(/* @__PURE__ */ new Map()), p = _(/* @__PURE__ */ new Map()), m = _(/* @__PURE__ */ new Map()), v = _(/* @__PURE__ */ new Set()), w = $((T) => {
    const { key: M } = T, R = () => p.current.has(M) ? p.current.get(M) : (b.current.annotations.find((x) => x.key === M) ?? T).note, I = async () => {
      const x = f.get(M);
      if (!x || v.current.has(M)) return;
      const N = R(), L = (N == null ? void 0 : N.body) ?? "", D = x.text.trim(), F = m.current.get(M), z = F !== void 0 && yr(L, F) ? L : x.base, U = !yr(L, z);
      let q = L;
      if (!yr(D, z)) {
        if (N && D) {
          const Z = await a(N, D, z);
          p.current.set(M, Z), q = (Z == null ? void 0 : Z.body) ?? D;
        } else if (N)
          T.highlight && !U && (await i(N), p.current.set(M, null));
        else if (D && T.highlight) {
          const { status: Z } = b.current.notesLoad;
          if (b.current.documentId === e && Z !== "ready") throw new Error(Z === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          p.current.set(M, await s(zu(T.highlight), D)), q = D;
        }
        m.current.set(M, D);
      }
      const X = f.get(M);
      if (X && X.text !== x.text) {
        f.set(M, { text: X.text, base: D });
        return;
      }
      f.set(M, null), !yr(q, D) && (D || U) && d((Z) => ({ ...Z, [M]: (Z[M] ?? 0) + 1 }));
    }, P = (S.current.get(M) ?? Promise.resolve()).catch(() => {
    }).then(I).then(
      () => l((x) => {
        if (!(M in x)) return x;
        const { [M]: N, ...L } = x;
        return L;
      }),
      (x) => {
        throw l((N) => ({ ...N, [M]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    S.current.set(M, P);
    const E = () => {
      S.current.get(M) === P && (S.current.delete(M), p.current.delete(M));
    };
    return P.then(E, E), P;
  }, [e, f, s, a, i]), y = $(async (T) => {
    v.current.add(T.key);
    const M = S.current.get(T.key);
    if (!M) return T.note;
    let R = T.note;
    return await M.catch(() => {
    }).then(() => {
      p.current.has(T.key) && (R = p.current.get(T.key));
    }), R;
  }, []), g = $((T, M) => {
    if (!M) {
      v.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: R, ...I }) => I);
  }, [f]), k = t && o && r.status === "ready";
  return O(() => {
    if (k)
      for (const T of f.keys()) {
        const M = b.current.annotations.find((R) => R.key === T);
        M && w(M).catch(() => {
        });
      }
  }, [k, f]), K(() => ({ drafts: f, failures: c, merges: u, flush: w, close: y, closed: g }), [f, c, u, w, y, g]);
}
function a0(e) {
  const [t, n] = A(() => us(e));
  return O(() => (n(us(e)), qy((r) => n(jy(e, r)))), [e]), t;
}
const i0 = 6e3;
function c0(e) {
  const [t, n] = A(null), r = _(0), o = _(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), i0);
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
const gt = "annotations", Ki = { query: "", filter: "all" }, ad = Kt(null);
function yt() {
  const e = Mt(ad);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function l0() {
  var e;
  try {
    const t = tt();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function u0({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = je(), a = K(l0, []), i = t0(a.highlights, t), c = Sv({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = e0(n), f = K(
    () => Yw({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), b = a0(n), [S, p] = A(Ki), m = o === gt;
  O(() => {
    m || p(Ki);
  }, [m, n]);
  const v = _(0), w = _({}), [y, g] = A(null), [k, T] = A(null), [M, R] = A(null), { removed: I, offerUndo: P, undo: E } = c0(n), [x, N] = A(""), [L, D] = A(null), [F, z] = A(!1), U = K(() => ({ host: L, setHost: D, taken: F, setTaken: z }), [L, F]);
  O(() => {
    g(null), T(null), R(null), N("");
  }, [n]), O(() => {
    if (!x) return;
    const ie = setTimeout(() => N(""), 4e3);
    return () => clearTimeout(ie);
  }, [x]);
  const q = $((ie, de) => {
    v.current += 1, g({ key: ie, from: de, serial: v.current });
  }, []), { close: X, open: Z } = c, ne = $((ie) => {
    R(ie), ie && (X(), T(null));
  }, [X]);
  O(() => {
    (Z || k) && R(null);
  }, [Z, k]);
  const re = K(() => ({ open: M, setOpen: ne }), [M, ne]), be = $((ie) => {
    var me;
    const de = `highlight:${ie.id}`;
    X(), T(de);
    const ye = (me = s == null ? void 0 : s.closest(".reader-stage")) != null && me.querySelector(":scope > .reader-book") ? null : s;
    !m && ye && Gn(fo(ye.querySelector(xt(ie.page, ie.pane))).room) || (q(de, "page"), r(gt));
  }, [r, q, m, s, X]), ve = !!(a.notes && t), { create: fe, updateBody: Ae, setImportant: ae, remove: ce } = c, Se = $(async (ie) => {
    await ce(ie.id);
    const de = i.highlights.some((ye) => Fu(ie, ye)) ? "批注" : "笔记";
    P(de, async () => {
      await fe(ie.anchor, ie.body, ie.source, ie.important);
    });
  }, [i.highlights, ce, fe, P]), ge = s0({
    documentId: t,
    canWrite: ve,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: fe,
    updateBody: Ae,
    removeNote: Se
  }), { add: Ee, setImportant: we, remove: Ie } = i, te = $(async ({ highlight: ie, note: de }, ye) => {
    ie && ie.important !== ye && !await we(ie.id, ye) || !de || de.important === ye || ie && ye || await ae(de.id, ye).catch((me) => N(`没标成：${me instanceof Error ? me.message : String(me)}`));
  }, [we, ae]), { drafts: B, close: W, closed: H } = ge, j = $(async (ie) => {
    var pe;
    const { key: de, highlight: ye, favorite: me } = ie;
    if (me) {
      d(me.id), P("收藏", async () => u(me));
      return;
    }
    let ee = !1;
    try {
      const le = await W(ie);
      if (!ye) {
        le && await Se(le), ee = !0;
        return;
      }
      const $e = ((pe = B.get(de)) == null ? void 0 : pe.text.trim()) || (le == null ? void 0 : le.body) || "";
      le && await ce(le.id);
      const Re = (le == null ? void 0 : le.anchor) ?? zu(ye);
      ee = await Ie(ye.id);
      let He = !ee;
      if (!ee && !le) return;
      P(ee ? "高亮" : "批注", async () => {
        const { id: Ue, createdAt: We, ...Ke } = ye;
        if (!He && !await Ee(Ke)) throw new Error("高亮没存成");
        He = !0, $e && await fe(Re, $e, le == null ? void 0 : le.source, le == null ? void 0 : le.important);
      });
    } catch (le) {
      throw N(`没删成：${le instanceof Error ? le.message : String(le)}`), le;
    } finally {
      H(de, ee);
    }
  }, [d, u, Se, Ie, ce, Ee, fe, P, B, W, H]), Y = $(async (ie) => {
    const de = f.find(({ note: ye }) => (ye == null ? void 0 : ye.id) === ie);
    de != null && de.note ? de.highlight ? await Se(de.note) : await j(de) : await ce(ie);
  }, [f, ce, Se, j]), se = K(() => ({ ...c, remove: Y }), [c, Y]), ue = !!(a.highlights && t), Me = K(
    () => ({ canHighlight: ue, canWrite: ve, highlights: i, notes: se, annotations: f, focus: y, point: q, find: S, setFind: p, copies: b, editing: k, setEditing: T, annotate: be, saver: ge, setImportant: te, remove: j, removed: I, undo: E, offerUndo: P, top: U, margin: re, problem: x, bridge: w }),
    [ue, ve, i, se, f, y, q, S, b, k, be, ge, te, j, I, E, P, U, re, x]
  );
  return /* @__PURE__ */ h(ad.Provider, { value: Me, children: e });
}
const d0 = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(u0, { children: /* @__PURE__ */ h(Ww, { extensions: t }) });
});
function id([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function f0(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function cd(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => id(o, t));
}
function h0(e, t, n = 0.06) {
  var S, p;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (S = e.sentenceBoxes) != null && S.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, v) => m - v), a = (p = e.sentenceBoxes) != null && p.length ? s[Math.floor(s.length / 2)] : 0;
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
function m0(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const p0 = 4200, g0 = 314, y0 = 1.1;
function b0(e) {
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
function w0({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? h0(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(g0, Math.round(s.width * r.width * y0));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(wn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    cd(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: m0(i, s) }, c))
  ] });
}
function v0({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = _(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function k0({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = _(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = _(/* @__PURE__ */ new Map()), f = _(() => null);
  f.current = (w) => {
    var g, k;
    const y = w.itemId ? n.find((T) => T.itemId === w.itemId) : null;
    return ((g = et(y, r, "source")) == null ? void 0 : g.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((T) => T.page === w.page)) ?? null;
  };
  const b = _(() => null);
  b.current = (w, y) => {
    const g = w.itemId ? n.find((M) => M.itemId === w.itemId) : null, k = et(g, r, "translated"), T = k && k.box.page === y ? Qe(k, 1, 1) : null;
    return T ? [T] : null;
  };
  const S = $(async (w) => {
    const y = f.current(w);
    if (y || !w.page || !s) return y;
    const g = w.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  O(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), p0);
    return () => clearTimeout(w);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const p = $((w) => {
    const y = f0(w, a);
    if (!y) return;
    const { pane: g, page: k } = y;
    o(k, g, "出处");
    const T = Date.now();
    if (g === "translated") {
      const M = b.current(w, k);
      M ? l({ pane: g, page: k, boxes: M, serial: T }) : S(w).then((R) => l({ pane: g, page: k, boxes: R && w.blockBox ? [id(w.blockBox, R)] : [], serial: T }));
      return;
    }
    S(w).then((M) => l({ pane: g, page: k, boxes: cd(w, M), serial: T }));
  }, [o, S, a]), m = $(async (w) => {
    let y = i.current.get(w);
    !y && u && t && ([y] = await u(t, [w]).catch(() => []), y && i.current.set(w, y)), y && p(y);
  }, [u, t, p]);
  return { citations: K(() => u && t ? {
    resolve: async (w) => {
      const y = await u(t, w);
      for (const g of y) i.current.set(g.ref, g);
      return y.map(b0);
    },
    open: (w) => {
      const y = i.current.get(w.ref);
      y && p(y);
    },
    preview: s ? (w) => {
      const y = i.current.get(w.ref);
      return y != null && y.page ? /* @__PURE__ */ h(w0, { pdf: s, citation: y, sizeOf: S }) : null;
    } : void 0
  } : void 0, [u, t, p, s, S]), flash: c, openRef: u && t ? m : null };
}
const S0 = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Vi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function T0(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(S0, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => E0(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function E0(e) {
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
    t += Vi.test(o) || Vi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const M0 = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Xi(e) {
  return M0.test(e);
}
function x0(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function R0(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Xi(c.text) || x0(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Xi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function P0(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Yi(a) : null;
    i && N0(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Yi(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function Yi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function N0(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const vs = ".textLayer, .reader-layout-page, .reader-html-page", br = ".reader-layout-page", Ji = "svg.reader-layout-math";
function ks(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function I0(e) {
  var t, n;
  return ((t = ks(e.startContainer)) == null ? void 0 : t.closest(vs)) ?? ((n = ks(e.endContainer)) == null ? void 0 : n.closest(vs)) ?? null;
}
const A0 = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, _0 = /^[\p{Script=Latin}\p{N}(\[$]/u;
function $0(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ji}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, b;
    if (l.matches(Ji))
      u = `$${l.getAttribute("data-tex") || ""}$`, b = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const p = l.textContent || "", m = l.firstChild;
      let v = 0, w = p.length;
      m && m === e.startContainer && (v = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = p.slice(v, w), b = l.getAttribute("y");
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
      const p = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > p * 0.2 && A0.test(n) && _0.test(u) && (n += " ");
    }
    n += u, r = b, o = S, s = f;
  }
  return n;
}
function L0(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ks(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(br)) ?? (n != null && n.querySelector(br) ? n : null);
  if (r) {
    const o = r.matches(br) ? [r] : [...r.querySelectorAll(br)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => $0(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function ld(e) {
  return T0(L0(e));
}
const C0 = 4e3;
function O0(e, t, n) {
  if (e.length) {
    const o = hy(e, n), s = o ? aa(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Gi(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Oe}]`)) ?? null;
  return r ? { text: ld(e).slice(0, C0), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function ho(e, t, n, r, o) {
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
function D0({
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
  const l = e.getAttribute(De) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, b = (r ? s.find((S) => S.itemId === r) ?? null : null) ?? (d ? ho(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (b == null ? void 0 : b.itemId) ?? null,
    selection: o,
    sourceText: `${(b == null ? void 0 : b.source.text) || (b == null ? void 0 : b.markdown) || ""}`.trim(),
    translatedText: `${(b == null ? void 0 : b.translatedBlockText) || (b == null ? void 0 : b.translated.text) || ""}`.trim(),
    section: O0(a, s, (b == null ? void 0 : b.source.page) ?? c),
    point: d
  };
}
const B0 = 50, Ss = 1, F0 = 200;
function z0(e, t) {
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
function Zi(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Qi(e, t, n) {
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
const H0 = 8;
function ec(e, t) {
  const n = Zi(e), r = Zi(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Qi(n.chars, r, !1), a = Qi(n.chars, r, !0), i = Math.min(H0, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function tc(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function U0(e, t, n, r, o, s = 0) {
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
      const p = i < f ? f - i : i > S ? i - S : 0, m = a < d ? d - a : a > b ? a - b : 0, v = p * 4 + m;
      (!c || v < c.distance) && (c = { index: u.index, distance: v });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function j0(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Ss), s = Math.min(r, n[1] + Ss);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function q0(e, t, n) {
  if (e.selection) {
    const a = ec(e.sourceText, e.selection);
    if (a) return tc(t, a, "source");
    const i = t.every((c) => c.translated) ? ec(e.translatedText, e.selection) : null;
    return i ? tc(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = U0(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const W0 = 1200;
function nc(e, t, n = W0) {
  return Promise.race([K0(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function K0(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < F0) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Gr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Ss || i > B0 || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (S, p) => `${e.itemId}#${p + 1}`), l = z0(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((S) => ({ ...S, translated: null })), d = et(s, o, e.pane), f = d ? Qe(d, 1, 1) : null, b = q0(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return b ? j0(e, u, b) : e;
  } catch {
    return e;
  }
}
async function ma(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return Eb(s, t, r);
  const a = o ?? document.querySelector(`[${De}="${n}"] [${Oe}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Mb(a, r);
}
function V0(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Oe}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Oe)) || 0, i = (o.closest(`[${De}]`) ?? o).getAttribute(De) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function ud({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), s = _(null), a = _(null);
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
      return V0(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ C(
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
        const f = Tb(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ C("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
function X0({ pdfDocuments: e, loadTranslatedPdf: t, currentPage: n, visibleMode: r, pending: o, anchorAt: s, openAsk: a, openDock: i }) {
  const c = _(e);
  c.current = e;
  const l = _(t);
  l.current = t;
  const u = $(async ({ page: R, pane: I, region: P, canvas: E }) => {
    const x = await ma({ ...c.current, loadTranslated: () => {
      var N;
      return ((N = l.current) == null ? void 0 : N.call(l)) ?? Promise.resolve(null);
    } }, { page: R, pane: I, region: P, canvas: E });
    return new File([x], xb(R, P), { type: "image/png" });
  }, []), [d, f] = A(null), b = _(o);
  b.current = o;
  const S = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Eh, { ...Le, "aria-hidden": !0 }),
    run: () => {
      const R = b.current, I = (R == null ? void 0 : R.pane) || (r === "translated" ? "translated" : "source");
      return u({ page: (R == null ? void 0 : R.page) || n() || 1, pane: I, region: ao });
    }
  }], [u, n, r]), [p, m] = A(!1), [v, w] = A(""), y = $(async (R) => {
    m(!1), w("");
    try {
      const I = await u(R), P = s(R.point.target, R.point.x, R.point.y, "");
      f((D) => ({ id: ((D == null ? void 0 : D.id) || 0) + 1, files: [I] }));
      const { left: E, top: x, width: N, height: L } = R.region;
      P ? a({ ...P, itemId: null, sourceText: "", translatedText: "" }, [{ x: E, y: x, w: N, h: L }]) : i();
    } catch (I) {
      w(I instanceof Error ? I.message : String(I));
    }
  }, [u, s, a, i]), g = $(() => m(!1), []), k = $(() => {
    w(""), m((R) => !R);
  }, []), T = $(() => {
    w(""), m(!0);
  }, []);
  return { attachTools: S, attachRequest: d, cropping: p, startCrop: T, toggleCrop: k, cropOverlay: p || v ? /* @__PURE__ */ C(Ne, { children: [
    p ? /* @__PURE__ */ h(ud, { onDone: (R) => void y(R), onCancel: g }) : null,
    v ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => w(""), children: [
      "截图没成：",
      v
    ] }) : null
  ] }) : null };
}
const rc = 5e4, Y0 = 2e4;
function _o(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function lI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function J0(e, t = null) {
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
function G0(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function dd(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function uI(e, t) {
  var r;
  const n = dd(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function dI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Z0(e, { edited_from: t, text: n }) {
  var a;
  if (!t) return;
  const r = e.findIndex((i) => i.message_id === t);
  if (r < 0) return;
  const o = ((a = e[r + 1]) == null ? void 0 : a.role) === "assistant" ? e[r + 1] : null;
  if (e[r].text === n && (o != null && o.status) && o.status !== "complete") return;
  const s = o ? Q0(o.text) : "";
  return { question: e[r].text, ...s ? { answer: s } : {} };
}
function Q0(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function $o(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    var a;
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const i = Z0(e, o);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: G0(o.selection, n),
        ...i ? { marks: { rewrote: i } } : {}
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
      // 后端托管的会话存的（2026-12-26）：答到哪一步、按顺序的内容块（工具卡片照画）、没答完的原因。
      ...o.status && o.status !== "complete" ? { status: o.status } : {},
      ...(a = o.blocks) != null && a.length ? { blocks: o.blocks } : {},
      ...o.error ? { error: o.error } : {},
      ...s.compactedBefore ? { marks: s } : {}
    };
  });
}
function oc(e, t) {
  const n = t[0], r = t[t.length - 1];
  return !n || !r ? [...e] : e.length && e[e.length - 1].seq < n.seq - 1 ? [...t] : [...e.filter(({ seq: o }) => o < n.seq), ...t, ...e.filter(({ seq: o }) => o > r.seq)];
}
function ek(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: _o(e.question.text, rc), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: _o(e.answer.text, rc),
      thought: e.answer.thought ? _o(e.answer.thought, Y0) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function tk(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function nk(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function rk(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function ok(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
function sk(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Map()), r = _(/* @__PURE__ */ new Set()), o = $(async (s, { memoryIds: a, startedAt: i, answerId: c }) => {
    for (const u of a) r.current.add(u);
    if (a.length || !e || !i) return a;
    const l = nk(
      await e.list({ source_conversation_id: s, created_after: tk(i) }).catch(() => []),
      r.current
    );
    for (const u of l) r.current.add(u.id);
    return l.length && c && n((u) => new Map(u).set(c, l)), l.map((u) => u.id);
  }, [e]);
  return { notices: t, turnMemories: o, clearNotices: $(() => n(/* @__PURE__ */ new Map()), []) };
}
const sc = 50, fd = 2, Lo = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function ak() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ac(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function ik({ port: e, book: t, onAppended: n, onSuperseded: r }) {
  const o = (e == null ? void 0 : e.conversations) ?? null, s = !!(o && (e != null && e.openLive)), [a, i] = A(!1), [c, l] = A(Lo), [u, d] = A(!1), [f, b] = A(""), [S, p] = A("idle"), [m, v] = A(null), [w, y] = A(0), [g, k] = A([]), T = $((B) => {
    v(B), k([]);
  }, []), M = $((B) => k((W) => [...W, B].slice(-fd)), []), { notices: R, turnMemories: I, clearNotices: P } = sk((e == null ? void 0 : e.memories) ?? null), E = _(/* @__PURE__ */ new Map()), x = (B) => {
    if (!B) return null;
    const W = E.current.get(B);
    return W || (s ? B.startsWith("msg-") ? B : null : N.current.records.some((H) => H.message_id === B) ? B : null);
  }, N = _(c);
  N.current = c;
  const L = _(t);
  L.current = t;
  const D = _(0), F = $(async (B, W, H, j = []) => {
    if (!o) return;
    const Y = await o.messages(B.conversation_id, { limit: sc, ...H ? { beforeSeq: H } : {} }), se = H && s ? oc(N.current.records, Y.messages) : [...Y.messages, ...j];
    D.current += 1;
    const ue = {
      conversation: B,
      main: W ?? B,
      records: se,
      compactions: Y.compactions || [],
      hasMore: Y.has_more,
      key: s ? B.conversation_id : `${B.conversation_id}:${D.current}`,
      initial: $o(se, Y.compactions || [], L.current.documentId)
    };
    N.current = ue, l(ue);
  }, [o, s]), z = $(async () => {
    var ie, de, ye;
    const B = N.current.conversation;
    if (!o || !B) return;
    const W = B.conversation_id, [H, j] = await Promise.all([
      o.messages(W, { limit: sc }),
      // 结束了的副对话接着问，后端已经再开了。
      B.kind === "side" && B.status !== "open" ? o.get(W) : B
    ]), Y = N.current;
    if (((ie = Y.conversation) == null ? void 0 : ie.conversation_id) !== W) return;
    const se = oc(Y.records, H.messages), ue = H.compactions || [], Me = {
      ...Y,
      conversation: j,
      records: se,
      compactions: ue,
      hasMore: ((de = se[0]) == null ? void 0 : de.seq) === ((ye = H.messages[0]) == null ? void 0 : ye.seq) ? H.has_more : Y.hasMore,
      initial: $o(se, ue, L.current.documentId)
    };
    N.current = Me, l(Me);
  }, [o]), U = $(() => void z().catch(() => {
  }), [z]), q = $(async () => {
    i(!0);
    const B = N.current.conversation;
    if (!o || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived") {
      s && U();
      return;
    }
    d(!0), b("");
    try {
      const W = await o.main(L.current.documentId || void 0);
      await F(W, W);
    } catch (W) {
      b(W instanceof Error ? W.message : String(W));
    } finally {
      d(!1);
    }
  }, [o, s, F, U]), X = $((B) => {
    T(B), q();
  }, [q]), Z = _(t.documentId);
  O(() => {
    Z.current !== t.documentId && (Z.current = t.documentId, N.current = Lo, l(Lo), T(null), P(), E.current.clear(), a && q());
  }, [t.documentId, a, q, P]);
  const ne = $(async () => {
    const B = N.current, W = B.records[0];
    if (!(!B.conversation || !W || !B.hasMore)) {
      d(!0);
      try {
        await F(B.conversation, B.main, W.seq, B.records);
      } finally {
        d(!1);
      }
    }
  }, [F]), re = $(async (B) => {
    const W = () => N.current.records.some((H) => H.message_id === B);
    for (let H = 0; H < 20 && !W() && N.current.hasMore; H += 1) await ne();
    for (const [H, j] of E.current) if (j === B) return H;
    return W() ? B : null;
  }, [ne]), be = $(async (B) => {
    const W = N.current.conversation;
    if (!W) return;
    I(W.conversation_id, B), await z().catch(() => {
    });
    const H = N.current.records.filter(({ message_id: j }) => j === B.questionId || j === B.answerId);
    H.length && (n == null || n(H, B));
  }, [z, I, n]), ve = $(() => {
    const B = N.current.conversation;
    o && (B == null ? void 0 : B.kind) === "main" && o.compact(B.conversation_id).then(U, () => {
    });
  }, [o, U]), fe = $(async (B) => {
    const H = N.current.conversation;
    if (!o || !H) return;
    const j = await I(H.conversation_id, B), Y = ek({ ...B, memoryIds: j }, L.current.documentId, ak(), x(B.editedFrom));
    let se;
    try {
      se = await o.append(H.conversation_id, Y);
    } catch (ie) {
      if (H.kind !== "side" || !/ask_conversation_not_open/.test(ac(ie))) throw ie;
      await o.reopen(H.conversation_id), se = await o.append(H.conversation_id, Y);
    }
    const [ue, Me] = se.messages;
    B.questionId && ue && E.current.set(B.questionId, ue.message_id), B.answerId && Me && E.current.set(B.answerId, Me.message_id), l((ie) => {
      var de;
      return ((de = ie.conversation) == null ? void 0 : de.conversation_id) === H.conversation_id ? { ...ie, conversation: se.conversation, records: [...ie.records, ...se.messages] } : ie;
    }), n == null || n(se.messages, B), se.compaction_due && H.kind === "main" && o.compact(H.conversation_id).then(() => y((ie) => ie + 1), () => {
    });
  }, [o, I, n]), Ae = $(async (B) => {
    var ie;
    const W = N.current.conversation, H = x(B);
    if (!o || !W || !H) return null;
    try {
      await o.supersede(W.conversation_id, H);
    } catch (de) {
      if (!/ask_message_superseded/.test(ac(de))) throw de;
    }
    const j = N.current, Y = j.records.findIndex((de) => de.message_id === H), se = Y >= 0 ? j.records.slice(Y) : [], ue = [...j.records.slice(0, j.records.length - se.length), ...se.map((de) => de.superseded_at ? de : { ...de, superseded_at: "now" })], Me = { ...j, records: ue, ...s ? { initial: $o(ue, j.compactions, L.current.documentId) } : {} };
    return N.current = Me, l(Me), r == null || r([H, ...se.map(({ message_id: de }) => de)]), ((ie = se[0]) == null ? void 0 : ie.selection) ?? null;
  }, [o, s, r]), ae = $((B) => {
    fe(B).catch((W) => b(`这一轮没存上：${W instanceof Error ? W.message : String(W)}`));
  }, [fe]), ce = $(async (B) => {
    var j;
    const W = N.current, H = W.main;
    if (!(!o || !H || ((j = W.conversation) == null ? void 0 : j.kind) !== "main")) {
      b("");
      try {
        const Y = x(B.id) ?? rk(W.records, B), se = await o.fork({
          parent_id: H.conversation_id,
          ...Y ? { forked_from_message_id: Y } : {},
          title: ok(B.text),
          ...L.current.documentId ? { document_id: L.current.documentId } : {}
        });
        await F(se, H);
      } catch (Y) {
        b(`开不了副对话：${Y instanceof Error ? Y.message : String(Y)}`);
      }
    }
  }, [o, F]), Se = $(async (B) => {
    const W = N.current.main;
    if (o)
      try {
        await F(await o.get(B), W);
      } catch (H) {
        b(`打不开副对话：${H instanceof Error ? H.message : String(H)}`);
      }
  }, [o, F]), ge = $(async () => {
    const B = N.current.main;
    B && await F(B, B).catch(() => {
    });
  }, [F]), Ee = $(async () => {
    const B = N.current.conversation;
    if (!(!o || (B == null ? void 0 : B.kind) !== "side")) {
      p("busy");
      try {
        await o.close(B.conversation_id), p("idle"), await ge();
      } catch {
        p("failed");
      }
    }
  }, [o, ge]), we = $(async () => o != null && o.archived ? o.archived(L.current.documentId) : [], [o]), Ie = $(async (B) => {
    b(""), T(null);
    try {
      await F(B, N.current.main);
    } catch (W) {
      b(`打不开这个对话：${W instanceof Error ? W.message : String(W)}`);
    }
  }, [F, T]), te = $(async () => {
    const B = N.current.main;
    if (!o || !B) return;
    await o.archive(B.conversation_id);
    const W = await o.main(L.current.documentId || void 0);
    await F(W, W);
  }, [o, F]);
  return {
    visible: a,
    view: c,
    loading: u,
    error: f,
    pending: m,
    compacted: w,
    setPending: T,
    extras: g,
    addExtra: M,
    closingSide: S,
    notices: R,
    persistent: !!o,
    openMain: q,
    ask: X,
    close: $(() => i(!1), []),
    loadEarlier: ne,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ae,
    /** 后端托管的会话才有的三样（不用 onTurn）。 */
    live: s ? { onSettled: be, onStale: U, onCompactionDue: ve } : null,
    rewrite: Ae,
    fork: ce,
    openSide: Se,
    backToMain: ge,
    closeSide: Ee,
    archiveMain: te,
    listArchived: we,
    viewArchived: Ie,
    forgetMemory: o ? o.forgetMemory : void 0
  };
}
function ic(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = J0({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text, at: e.created_at, stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function ck({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = A([]), a = _(0), i = _(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var S, p;
    if (s([]), !e || !t) return;
    let f = !1;
    const b = (m) => {
      !f && m.length && s((v) => [...v, ...m]);
    };
    return (S = e.threads) == null || S.list(t).then(
      (m) => b(m.map((v) => ({ key: c(), anchor: v.anchor, threadId: v.threadId, title: v.title, at: v.updatedAt }))),
      () => {
      }
    ), (p = e.conversations) == null || p.bookMessages(t).then(
      (m) => b(m.map((v) => ic(v, c(), i.current)).filter((v) => !!v)),
      () => {
      }
    ), () => {
      f = !0;
    };
  }, [e, t, n]);
  const l = $((f, b = null) => {
    const S = f.filter((p) => !p.document_id || p.document_id === t).map((p) => ic(p, c(), i.current)).filter((p) => !!p).map((p) => b ? { ...p, anchor: { ...p.anchor, point: b } } : p);
    S.length && s((p) => [...p.filter((m) => !S.some((v) => v.messageId === m.messageId)), ...S]);
  }, [t]), u = $((f) => s((b) => b.filter((S) => S.key !== f)), []), d = $((f) => s((b) => b.some(({ messageId: S }) => S && f.includes(S)) ? b.filter(({ messageId: S }) => !S || !f.includes(S)) : b), []);
  return { marks: o, addRecords: l, removeMark: u, removeMessages: d };
}
function hd(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : md(e.getRangeAt(0));
}
function md(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(vs);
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
  return P0(r);
}
const wr = (e) => Math.min(1, Math.max(0, e));
function pd(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = wr((r.left - a.left) / a.width), c = wr((r.top - a.top) / a.height), l = { x: i, y: c, w: wr((r.right - a.left) / a.width) - i, h: wr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Ht(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(to)) || 0;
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
  const n = hd(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Oe}][${De}]`)) {
    const s = Ht(o);
    s && r.push(s);
  }
  return pd(n, r);
}
function lk(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function uk(e, t, n) {
  var o;
  const r = dd(e);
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
function dk({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(ar, { ...Le, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function fk({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h(ar, { ...Le, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const hk = pn(() => import("./ReaderAskPanel-B25TPvNa.js"));
function mk({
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
  loadTranslatedPdf: p,
  currentPage: m,
  visibleMode: v,
  activePanel: w = null,
  panelHost: y = null,
  marginView: g,
  margin: k,
  bridge: T
}) {
  var ke, Te;
  const M = K(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), R = $((V, oe, Q) => {
    const he = V ? s.find((wt) => wt.itemId === V) : null, Pe = he ? et(he, a, oe) : null, rt = Pe && Pe.box.page === Q ? Qe(Pe, 1, 1) : null;
    return rt ? { x: rt.left, y: rt.top } : null;
  }, [s, a]), I = ck({ port: e, documentId: n, resetKey: l, pointOf: R }), P = _(null), E = ik({ port: e, book: M, onSuperseded: I.removeMessages, onAppended: (V, oe) => {
    var Pe;
    const [Q, he] = V;
    Q && he && Uv(n, Q.message_id, he), I.addRecords(V, (Pe = P.current) == null ? void 0 : Pe.call(P, V, oe));
  } }), x = Fv({ ask: E, view: g, open: k.open, setOpen: k.setOpen, resetKey: l, activePanel: w });
  P.current = x.onStored;
  const N = k0({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: S.source, visibleMode: v }), [L, D] = A(null), [F, z] = A(null), U = $(
    (V, oe, Q, he) => D0({
      pageElement: (V == null ? void 0 : V.closest(`[${Oe}]`)) ?? null,
      clientX: oe,
      clientY: Q,
      itemId: c(),
      selection: he,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), q = $(() => {
    var oe;
    const V = Gi(((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null);
    return !V.text || !V.element || !V.rect ? null : U(V.element, V.rect.left + V.rect.width / 2, V.rect.top + V.rect.height / 2, V.text);
  }, [U]), X = $((V) => {
    var Pe;
    if (V.selection) return ((Pe = cr().find(({ page: rt, pane: wt }) => rt === V.page && wt === V.pane)) == null ? void 0 : Pe.rects) ?? [];
    const oe = V.itemId ? s.find((rt) => rt.itemId === V.itemId) : null, Q = oe ? et(oe, a, V.pane) : null, he = Q && Q.box.page === V.page ? Qe(Q, 1, 1) : null;
    return he ? [{ x: he.left, y: he.top, w: he.width, h: he.height }] : [];
  }, [s, a]), [Z, ne] = A(null), [re, be] = A(null), ve = _({ visible: x.docked, pending: E.pending, legacy: F });
  ve.current = { visible: x.docked, pending: E.pending, legacy: F };
  const fe = _(0), Ae = $((V, oe) => {
    var rt, wt;
    const Q = ++fe.current, he = oe ?? X(V), Pe = F ? null : x.start(V, he);
    if (Pe) {
      (wt = (rt = globalThis.getSelection) == null ? void 0 : rt.call(globalThis)) == null || wt.removeAllRanges(), nc(V, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then(Pe);
      return;
    }
    nc(V, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((vn) => {
      Q === fe.current && ae(vn);
    });
  }, [e, r, s, a, E.ask, x.start, F, X]), ae = (V) => {
    const { visible: oe, pending: Q, legacy: he } = ve.current;
    if (oe && !he && Q && !Ju(Q, V)) {
      ne(V);
      return;
    }
    ne(null), z(null), E.setPending(V), x.openDock();
  };
  O(() => {
    (!E.pending || !x.docked) && ne(null);
  }, [E.pending, x.docked]);
  const ce = K(() => Z ? {
    label: Rv(Z),
    replace: () => {
      ne(null), E.setPending(Z);
    },
    ...E.extras.length < fd ? {
      add: () => {
        ne(null), E.addExtra(Z);
      }
    } : {},
    dismiss: () => ne(null)
  } : null, [Z, E.extras.length, E.setPending, E.addExtra]);
  O(() => {
    if (!e) return;
    const V = (oe) => {
      var Pe;
      if (oe.key !== "?" || oe.metaKey || oe.ctrlKey || oe.altKey || oe.defaultPrevented) return;
      const Q = oe.target;
      if ((Pe = Q == null ? void 0 : Q.closest) != null && Pe.call(Q, "input, textarea, select, [contenteditable='true']")) return;
      const he = q();
      he && (oe.preventDefault(), oe.stopImmediatePropagation(), Ae(he));
    };
    return window.addEventListener("keydown", V, !0), () => window.removeEventListener("keydown", V, !0);
  }, [e, q, Ae]);
  const { attachTools: Se, attachRequest: ge, cropping: Ee, startCrop: we, toggleCrop: Ie, cropOverlay: te } = X0({
    pdfDocuments: S,
    loadTranslatedPdf: p,
    currentPage: m,
    visibleMode: v,
    anchorAt: U,
    openAsk: Ae,
    pending: x.docked ? E.pending : ((ke = x.live) == null ? void 0 : ke.anchor) ?? null,
    openDock: x.openDock
  }), B = $(async (V) => {
    if (V.threadId && (e != null && e.threads) && n) {
      try {
        const oe = await e.threads.get(n, V.threadId);
        z({ anchor: oe.anchor || V.anchor, messages: oe.messages || [], mark: V });
      } catch {
        z({ anchor: V.anchor, messages: [], mark: V });
      }
      return;
    }
    await W(V.messageId);
  }, [e, n]), W = async (V) => {
    z(null), await x.openDock();
    const oe = V ? await E.locate(V) : null;
    oe && be((Q) => ({ id: oe, serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 }));
  }, H = _(W);
  H.current = W;
  const j = $((V) => {
    const oe = V[V.length - 1];
    if (!oe) return;
    const { anchor: Q } = oe;
    x.start({ ...Q, point: V[0].anchor.point ?? R(Q.itemId, Q.pane, Q.page) }, Q.selection ? [] : X(Q), V) || (k.setOpen(null), H.current(oe.messageId));
  }, [x.start, R, X, k.setOpen]), Y = $((V) => {
    var oe;
    return void H.current((oe = V.source) == null ? void 0 : oe.messageId);
  }, []), se = K(() => t.enabled ? dk({
    anchorOf: (V) => uk(V, R, v === "translated" ? "translated" : "source"),
    sourceOf: (V) => {
      var he;
      const oe = (he = E.view.conversation) == null ? void 0 : he.conversation_id, Q = V ? E.storedIdOf(V) : null;
      return oe && Q ? { conversationId: oe, messageId: Q } : null;
    },
    save: (V, oe, Q) => {
      t.create(V, oe, Q).then(
        (he) => D((Pe) => ({ note: he, error: "", serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 })),
        (he) => D((Pe) => ({ note: null, error: he instanceof Error ? he.message : String(he), serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, R, v, E.view.conversation, E.storedIdOf]), ue = $((V) => {
    u(V.anchor.page, V.anchor.pane, "笔记"), t.setOpen({ id: V.id, editing: !1 }), D(null);
  }, [u, t.setOpen]), Me = $((V) => {
    var he;
    if (!e) return [];
    const oe = Gi(((he = globalThis.getSelection) == null ? void 0 : he.call(globalThis)) ?? null), Q = U(V.target, V.clientX, V.clientY, oe.element ? oe.text : "");
    return Q ? [{
      key: "ask",
      label: Q.selection ? "问这段" : "在这里提问",
      hint: Q.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Q.selection ? "提问" : void 0,
      onSelect: () => Ae(Q)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: we
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Q.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(lk(Q, o))
    }] : []] : [];
  }, [e, U, Ae, we, t.enabled, t.startDraft, o]), ie = F ? {
    anchor: F.anchor,
    messages: F.messages,
    onClose: () => z(null),
    onDelete: e != null && e.threads && F.mark.threadId ? () => {
      e.threads.remove(n, F.mark.threadId).catch(() => {
      }), I.removeMark(F.mark.key), z(null);
    } : void 0
  } : null, de = K(() => f ? (V, oe) => {
    f(V, oe ?? void 0), requestAnimationFrame(() => b(V, "translated"));
  } : null, [f, b]), ye = $((V) => hu(s, V), [s]), [me, ee] = A(0), pe = $(({ mode: V, width: oe }) => {
    ee(V === "dock" ? Math.round(oe) : 0);
  }, []), le = !E.persistent || !!E.view.conversation || !!E.error, $e = x.docked && E.visible && le || !!F, [Re, He] = A(0);
  O(() => {
    if (!$e) return;
    He(m());
    let V = 0;
    const oe = () => {
      window.clearTimeout(V), V = window.setTimeout(() => He(m()), 200);
    };
    return document.addEventListener("scroll", oe, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", oe, { capture: !0 }), window.clearTimeout(V);
    };
  }, [$e, m]);
  const Ue = x.docked ? E.pending : ((Te = x.live) == null ? void 0 : Te.anchor) ?? null, We = K(() => {
    var oe, Q;
    const V = Ue && ((Q = (oe = T.current).quiz) == null ? void 0 : Q.call(oe, Ue));
    return V ? [{ key: "quiz", label: "考考我", title: "就这一段出几道题", run: () => {
      x.docked ? E.setPending(null) : x.collapse(), V();
    } }] : [];
  }, [Ue, x.docked, x.collapse, E.setPending, T]), Ke = e && (E.visible && le || F) ? /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(
    hk,
    {
      port: e,
      jobId: r,
      book: M,
      ask: E,
      legacy: ie,
      onShowSelection: ({ page: V, pane: oe }) => u(V, oe, "提问"),
      onJumpToPage: (V) => u(V, void 0, "提问"),
      pageCount: d,
      onLayout: pe,
      dockHost: y,
      place: x,
      starters: We,
      onEditBlock: de,
      canEditBlock: ye,
      attachTools: Se,
      attachRequest: ge,
      reading: Re > 0 ? { page: Re, pane: v === "translated" ? "translated" : "source" } : null,
      contextOffer: ce,
      focusMessage: re,
      extraAnswerActions: se ? [se] : void 0,
      citations: N.citations
    }
  ) }) : null, bt = $(() => D(null), []), nt = te || L ? /* @__PURE__ */ C(Ne, { children: [
    te,
    /* @__PURE__ */ h(fk, { saved: L, onShow: ue, onDone: bt })
  ] }) : null, { closeDock: Gt, openDock: ut } = x, J = $(() => {
    if ($e) {
      z(null), Gt();
      return;
    }
    ut();
  }, [$e, Gt, ut]);
  return { marks: I.marks, pointOf: R, onMark: B, onFollow: j, place: x, menuItems: Me, panel: Ke, overlay: nt, cropping: Ee, toggleCrop: Ie, toggle: J, showing: $e, reserveRight: $e ? me : 0, enabled: !!e, backToConversation: Y, citationFlash: N.flash, openCitation: N.openRef };
}
const pk = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function gk() {
  const e = je(), t = K(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = yt(), { shellEl: s, notesPin: a, visibleMode: i } = e, c = K(() => ({ shellEl: s, comparing: i === "compare", pinned: !!(a != null && a.on), fits: !!(a != null && a.fits) }), [s, i, a == null ? void 0 : a.on, a == null ? void 0 : a.fits]), l = mk({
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
  }), { marks: u, pointOf: d, onMark: f, onFollow: b, place: S, menuItems: p, panel: m, overlay: v, cropping: w, toggleCrop: y, enabled: g, toggle: k, showing: T, reserveRight: M, backToConversation: R, citationFlash: I, openCitation: P } = l;
  O(() => {
    if (g)
      return Object.assign(r.current, { backToConversation: R, openCitation: P }), () => {
        Object.assign(r.current, { backToConversation: void 0, openCitation: void 0 });
      };
  }, [r, g, R, P]);
  const { documentId: E } = e, { live: x } = S, N = K(() => {
    if (!t) return [];
    const F = x ? u.filter(({ messageId: z }) => !z || !x.stored.includes(z)) : u;
    return [
      ...qv({ place: S, setOpen: o.setOpen, port: t, documentId: E, onCite: P }),
      ...jv({ marks: F, pointOf: d, port: t, documentId: E, open: o.open, setOpen: o.setOpen, onMark: f, onFollow: b, onCite: P })
    ];
  }, [u, x, S.progress, S.opened, S.docked, d, t, E, o, f, b, P]), L = S.opened ? x : null, D = K(() => g ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: js,
      pressed: T,
      onClick: k
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Mh,
      place: "bottom",
      pressed: w,
      onClick: y
    }],
    menuItems: p,
    margin: N,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: I || L ? ({ page: F, width: z, height: U, pane: q }) => /* @__PURE__ */ C(Ne, { children: [
      L ? /* @__PURE__ */ h(Wv, { live: L, page: F, pane: q, width: z, height: U }) : null,
      /* @__PURE__ */ h(v0, { flash: I, page: F, pane: q, width: z, height: U })
    ] }) : void 0,
    shortcuts: pk,
    reserveRight: M,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: w
  } : {}, [g, p, N, k, T, M, w, y, I, L]);
  return ot(D), /* @__PURE__ */ C(Ne, { children: [
    m,
    v
  ] });
}
const yk = { id: "ask", title: "提问", Component: gk };
function bk({ entry: e, saver: t, focused: n, at: r, onDone: o }) {
  const { drafts: s, flush: a } = t, i = t.failures[e.key], [c, l] = A(() => {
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
  return O(() => () => {
    u.current.flush(u.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      da,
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
    i ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      i
    ] }) : null
  ] });
}
function wk({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var v;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u, history: d } = r, f = Wu(e.note ?? null, d, { writing: t, now: !0 }), b = (w) => {
    var y, g;
    return (g = (y = l.current).openCitation) == null ? void 0 : g.call(y, w);
  }, S = (v = e.note) != null && v.source && l.current.backToConversation ? e.note : null, p = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null, m = _(null);
  return O(() => {
    u && Gh();
  }, [u]), t ? /* @__PURE__ */ C(Ne, { children: [
    p,
    /* @__PURE__ */ h(bk, { entry: e, saver: s, focused: n, at: m.current, onDone: () => {
      m.current = null, o();
    } }, s.merges[e.key] ?? 0)
  ] }) : f != null && f.open && e.note ? /* @__PURE__ */ C(Ne, { children: [
    p,
    /* @__PURE__ */ h(Ku, { note: e.note, versions: f, canWrite: u, onCite: b })
  ] }) : /* @__PURE__ */ C(Ne, { children: [
    p,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (w) => {
          var y, g;
          !u || w.target.closest(Vw) || ((g = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : g.isCollapsed) === !1 || (m.current = { x: w.clientX, y: w.clientY }, a(e.key));
        },
        children: /* @__PURE__ */ h(co, { body: e.body, onCite: b })
      }
    ),
    e.note ? /* @__PURE__ */ h(Vu, { mix: d.mixed[e.note.id], versions: f }) : null,
    /* @__PURE__ */ C("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      f ? /* @__PURE__ */ h(G, { className: "reader-margin-word", disabled: !!f.blocked, title: f.blocked || void 0, onClick: f.toggle, children: "旧的" }) : null,
      S ? /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var w, y;
        return (y = (w = l.current).backToConversation) == null ? void 0 : y.call(w, S);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function vk({ notes: e }) {
  const [t, n] = A(""), r = _(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Lt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      da,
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
    e.error ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function kk() {
  const { activePanel: e } = je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = yt(), { open: u, draft: d, setOpen: f, close: b } = n, S = e === gt;
  return K(() => {
    var y;
    if (!l) return [];
    const p = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l, history: n.history }, m = (g) => {
      var k, T;
      return (T = (k = c.current).backToConversation) == null ? void 0 : T.call(k, g);
    }, v = (g) => {
      var k, T;
      return (T = (k = c.current).openCitation) == null ? void 0 : T.call(k, g);
    }, w = t.flatMap((g) => {
      var z;
      const { key: k, note: T, page: M, pane: R, y: I } = g, P = !S && r === k, E = !S && !!s.failures[k], x = P || E;
      if (!T && !x) return [];
      const N = x || !!(T && (u == null ? void 0 : u.id) === T.id), L = () => {
        o((U) => U === k ? null : U), b();
      }, D = T ? uo(T.body, 80) : "正在写", F = (z = g.highlight) == null ? void 0 : z.rects.at(-1);
      return [{
        key: k,
        kind: "note",
        page: M,
        pane: R,
        y: I,
        title: D,
        ...F ? { foot: { x: F.x, y: F.y + F.h } } : null,
        label: `${T ? "笔记" : "批注"}：${D}`,
        open: N,
        toggle: (U) => {
          U ? T && (o(null), f({ id: T.id, editing: !1 })) : L();
        },
        body: (U) => {
          const q = /* @__PURE__ */ h(
            wk,
            {
              entry: g,
              writing: x,
              focused: P,
              state: p,
              onDone: () => o((X) => X === k ? null : X)
            }
          );
          return U ? T && !x ? /* @__PURE__ */ h(ys, { note: T, anchor: T.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void a(g, !g.important) }, onBack: c.current.backToConversation ? m : void 0, onCite: v }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: q }) : q;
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
      toggle: (g) => {
        g || b();
      },
      body: (g) => g ? /* @__PURE__ */ h(ys, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(vk, { notes: n })
    }), w;
  }, [t, n, u, d, f, b, r, o, s, a, i, c, l, S]);
}
function Sk({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
const Un = ({ kind: e }) => e !== "ref", pa = (e) => e.flatMap(({ contribution: t }) => t.margin ?? []), ga = (e) => pa(e).some(Un);
function Tk(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function Ek(e, t) {
  const n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  for (const o of [...e].filter(Un).sort((s, a) => s.y - a.y)) {
    const s = t ? `${o.page}` : `${o.page}:${o.pane}`, a = (n.get(s) ?? 0) + 1;
    n.set(s, a), r.set(o.key, a);
  }
  return r;
}
const Mk = "(max-width: 899px)", xk = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, Mk).matches);
};
function gd() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = je();
  return $((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Rk = (e) => (e.kind === "ask" || e.kind === "quiz") && !e.fresh;
function yd() {
  const { visibleMode: e, notesPin: t } = je(), { annotations: n } = yt(), r = Xt(), o = e !== "compare" || !!(t != null && t.on);
  return K(() => {
    const s = pa(r);
    return {
      entries: cv(n, s.filter(Rk), (a) => uo(a, 80)),
      margin: new Map(s.map((a) => [a.key, a])),
      numbers: Ek(s, o)
    };
  }, [n, r, o]);
}
function Pk() {
  const { point: e, margin: t } = yt(), n = gd(), { setOpen: r } = t;
  return $((o) => {
    n(o.page, o.pane, o.kind === "ask" ? "提问" : o.kind === "quiz" ? "复习" : "批注"), e(o.key, "list"), o.annotation || r(o.key);
  }, [n, e, r]);
}
function ya(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const Nk = pn(() => import("./AnnotationsPanel-AHcsAwG3.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), bd = { id: gt, label: "笔记", short: "笔记", Icon: ar, needsJob: !1, outside: !0, width: 340 };
function Ik() {
  const e = je(), t = e.activePanel === bd.id;
  if (!ya(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(Nk, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function Ak() {
  const { activePanel: e, versionId: t, openPanel: n } = je(), { removed: r, undo: o, problem: s, canWrite: a, notes: i, focus: c, bridge: l, point: u, setFind: d, margin: f } = yt(), { entries: b } = yd(), S = kk(), p = _(b);
  p.current = b;
  const m = e === gt, { setOpen: v } = f, w = $((k) => {
    u(k, "page"), v(p.current.some((T) => T.key === k && !T.annotation) ? k : null);
  }, [u, v]), y = K(() => ({
    open: m,
    point: w,
    count: (k) => qu(p.current, "all", k).length,
    search: (k) => {
      d({ query: k, filter: "all" }), n(gt);
    }
  }), [m, w, d, n]), g = K(() => a ? {
    noteList: y,
    margin: S,
    book: {
      notes: {
        state: i,
        versionId: t,
        pointed: (c == null ? void 0 : c.from) === "list" && c.key.startsWith("note:") ? { id: c.key.slice(5), serial: c.serial } : null,
        onBack: (k) => {
          var T, M;
          return (M = (T = l.current).backToConversation) == null ? void 0 : M.call(T, k);
        },
        onCite: (k) => {
          var T, M;
          return (M = (T = l.current).openCitation) == null ? void 0 : M.call(T, k);
        }
      }
    }
  } : { noteList: y }, [a, y, S, i, t, c, l]);
  return ot(g), /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h(Ik, {}),
    /* @__PURE__ */ h(Sk, { removed: r, onUndo: o }),
    s && e !== gt ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: s }) : null
  ] });
}
const _k = {
  id: "annotations",
  title: "笔记",
  Component: Ak,
  panels: [bd]
};
function Ct() {
  try {
    return tt().translationVersions ?? null;
  } catch {
    return null;
  }
}
function $k(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Lk(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function wd(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function Ck({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, s] = A(null), [a, i] = A(null), [c, l] = A(!1);
  O(() => {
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
  const u = a != null && a.jobIds.includes(t) ? a.versionId : Lk(n, t, o);
  return K(() => ({ versions: n, readingVersionId: u, currentVersionId: o, study: a, loaded: c }), [n, u, o, a, c]);
}
function Ok({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = A(null), [a, i] = A(""), [c, l] = A(""), u = _(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = $((S) => {
    const p = Ct(), m = n.find((w) => w.versionId === S);
    if (!p || !m || !e) return;
    const v = ++u.current;
    i(S), l(""), (async () => {
      const w = tt(), y = await p.resolveJob(e, S);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const g = await w.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: S, name: m.name, jobId: y, url: k, regions: $k(kl(g.regionsPayload)) };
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
    const p = (m = globalThis.location) == null ? void 0 : m.href;
    p && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", wd(p, o.jobId))), s(null);
  }, [o, e]);
  return K(() => ({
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
function Dk(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: xh,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(fw, { compare: e, onDone: t })
  } : null;
}
function Bk(e) {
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
function Fk() {
  var i;
  const e = je(), t = Ok({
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
  const a = K(() => {
    const c = Dk(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Bk(t) };
  }, [t]);
  return ot(a), null;
}
const zk = { id: "compare", title: "对比版本", Component: Fk };
function zt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = I0(n);
  if (!r) return null;
  const o = ld(e);
  if (!o) return null;
  const s = r.closest(`[${Oe}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Oe)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(De)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Hk(e) {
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
async function ba({ text: e, page: t, pane: n }) {
  const r = await Hk(e);
  return r && so({ text: e, page: t, pane: n }), r;
}
const vd = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Uk() {
  const e = zt();
  return e ? [{ key: "copy", label: "复制", hint: vd ? "⌘C" : "Ctrl+C", onSelect: () => {
    ba(e);
  } }] : [];
}
const Ts = "data-page-surface", Es = /* @__PURE__ */ new WeakMap();
function jk(e, t) {
  return Es.set(e, t), e.setAttribute(Ts, ""), () => {
    Es.delete(e), e.removeAttribute(Ts);
  };
}
function Ut(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Ts}]`);
  return t ? Es.get(t) ?? null : null;
}
function Zn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ut(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function An(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Co(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function qk(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Wk = 4e3, cc = 146;
function kd(e, t) {
  const n = zt();
  if (!n) return null;
  const r = cr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Wk), s = r.map((i) => qk(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const b = d.pane;
      if (s[f]) return s[f];
      const S = d.rects[0], p = ho(e.regions, e.metadata, b, d.page, { x: S.x + Math.min(S.w, 0.01), y: S.y + S.h / 2 });
      return t.add({
        page: d.page,
        pane: b,
        versionId: b === "translated" ? e.versionId : null,
        itemId: (p == null ? void 0 : p.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || u.removeAllRanges(), c;
  }, sames: s, done: s.every(Boolean) };
}
function Kk(e, t, n = null) {
  const r = kd(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((l) => l == null ? void 0 : l.important);
  let c = [];
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Rh,
    onSelect: () => {
      o || (c = s());
    },
    // 浮条上先高亮，原地再问一声要不要标成重点；划过的那段浮条上直接是「重点」。
    then: {
      label: "重点",
      icon: Vn,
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
    icon: i ? sr : Vn,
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
function Vk({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = _(null), a = _(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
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
function Xk({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = A(!1);
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        n ? /* @__PURE__ */ C(G, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(ar, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(G, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(sr, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(Vn, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ C(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ba(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Rl, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Zr, { ...Le, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Yk() {
  const e = je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = yt(), [u, d] = A(null), f = _(0), b = _(!1);
  b.current = !!u;
  const { shellEl: S, versionId: p } = e;
  O(() => {
    if (!S || !r) return;
    const P = S.closest(".reader-stage") ?? S, E = (L) => {
      var X, Z, ne, re;
      if (L.button !== 0 || ((Z = (X = globalThis.getSelection) == null ? void 0 : X.call(globalThis)) == null ? void 0 : Z.isCollapsed) === !1) return;
      const D = Zn(L), F = (re = (ne = D.target) == null ? void 0 : ne.closest) == null ? void 0 : re.call(ne, `[${Oe}][${De}]`), z = F ? Ht(F) : null;
      if (!z) {
        Ut(D.target) && d(null);
        return;
      }
      const U = An(t.highlights, z.page, z.pane, p), q = Co(U, (D.clientX - z.left) / z.width, (D.clientY - z.top) / z.height);
      d(q ? { highlight: q, left: Math.max(cc, Math.min(L.clientX, globalThis.innerWidth - cc)), top: Math.max(8, L.clientY - 42) } : null), q && a(`highlight:${q.id}`, "page");
    }, x = () => d(null), N = (L) => {
      L.key !== "Escape" || !b.current || (L.stopPropagation(), x());
    };
    return P.addEventListener("click", E), P.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", N), () => {
      P.removeEventListener("click", E), P.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", N);
    };
  }, [S, r, t.highlights, p, a]);
  const { highlights: m, add: v, setImportant: w, remove: y } = t, { regions: g, metadata: k } = e, T = $((P) => {
    var z, U;
    const E = Kk({ regions: g, metadata: k, versionId: p }, { highlights: m, add: v, setImportant: w }, o ? i : null);
    if (E.length) return E;
    const x = Zn(P), N = (U = (z = x.target) == null ? void 0 : z.closest) == null ? void 0 : U.call(z, `[${Oe}][${De}]`), L = N ? Ht(N) : null, D = L ? Co(An(m, L.page, L.pane, p), (x.clientX - L.left) / L.width, (x.clientY - L.top) / L.height) : null, F = D ? n.find(({ highlight: q }) => (q == null ? void 0 : q.id) === D.id) : null;
    return F ? [{
      key: "important",
      label: F.important ? "取消重点" : "标为重点",
      icon: F.important ? sr : Vn,
      onSelect: () => void c(F, !F.important)
    }] : [];
  }, [g, k, p, m, v, w, o, i, n, c]), M = K(() => ({
    mark: async () => {
      const P = kd({ regions: g, metadata: k, versionId: p }, { highlights: m, add: v });
      return P ? (await Promise.all(P.mark())).filter((x, N) => !!x && !P.sames[N]) : [];
    },
    at: (P, E, x, N) => Co(An(m, P, E, p), x, N),
    erasable: ({ id: P }) => !P.startsWith("pending-") && !n.some(({ highlight: E, note: x }) => (E == null ? void 0 : E.id) === P && x),
    remove: ({ id: P }) => y(P),
    restore: ({ id: P, createdAt: E, ...x }) => v(x)
  }), [g, k, p, m, v, y, n]), R = K(() => r ? {
    menuItems: T,
    pageLayer: ({ page: P, pane: E, width: x, height: N, active: L }) => L && E !== "compare" ? /* @__PURE__ */ h(Vk, { highlights: An(m, P, E, p), width: x, height: N, focus: s, shown: f }) : null,
    book: {
      marker: M,
      paint: (P, E) => An(m, P, E, p).map(({ id: x, rects: N }) => ({
        kind: "highlight",
        id: x,
        rects: N,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, T, m, p, s, M]);
  ot(R);
  const I = u ? n.find(({ highlight: P }) => (P == null ? void 0 : P.id) === u.highlight.id) : null;
  return /* @__PURE__ */ C(Ne, { children: [
    u ? /* @__PURE__ */ h(
      Xk,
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
const Jk = { id: "highlights", title: "高亮", Component: Yk }, Gk = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', vr = 1.5;
function Zk(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Qk(e) {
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
function eS({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = K(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((b, S) => (b.readingOrder ?? 0) - (S.readingOrder ?? 0));
    for (const b of d) {
      const S = Zk(b, s);
      if (!S) continue;
      const p = et(b, o, "source");
      if (!p || p.box.page !== e) continue;
      const m = Qe(p, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: b.itemId,
          translatedText: S.content,
          status: "html",
          kind: S.kind,
          sourceText: b.source.text || "",
          typography: s === "source" && S.kind !== "display_formula" ? { font_family: Gk } : void 0,
          rect: {
            left: m.left - vr,
            top: m.top - vr,
            width: m.width + vr * 2,
            height: m.height + vr * 2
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
      children: /* @__PURE__ */ h(ia, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
async function Sd(e, t) {
  du();
  const n = await Xs(Ks(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = dn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: _u,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Xn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Xn.getDocument({ ...o, range: $u(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
const tS = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], lc = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function nS() {
  var T;
  const e = je(), [t, n] = A(null), [r, o] = A(0), [s, a] = A(!1), i = K(() => Qk(e.regions), [e.regions]), c = Qm(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", b = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [S, p] = A(null);
  O(() => {
    if (p(null), !b) return;
    const M = new AbortController();
    return Sd(b, M.signal).then((R) => {
      !M.signal.aborted && R && p(R);
    }).catch((R) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => M.abort();
  }, [b]);
  const m = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: y, translatedPane: g } = e, k = K(() => {
    const M = (R) => {
      n(R), o(Date.now()), R && w === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Ph,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          tS.filter((I) => I.value !== "translated" || m).map((I) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === I.value,
              title: I.hint,
              onClick: () => {
                M(I.value), R();
              },
              children: I.label
            },
            I.label
          )),
          t === "translated" && d ? /* @__PURE__ */ C(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              lc[d.reason] || lc.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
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
          t === "translated" && f ? /* @__PURE__ */ C(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ C(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ C(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((I) => !I), t || M("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: I, height: P, pane: E, active: x }) => !x || E !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        la,
        {
          source: l.source,
          page: R,
          width: I,
          height: P,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: S
        }
      ) : /* @__PURE__ */ h(
        eS,
        {
          page: R,
          width: I,
          height: P,
          regions: i.get(R) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, m, w, y, l, s, d, f, u, S, g]);
  return ot(k), null;
}
const rS = { id: "html-page", title: "HTML 页", Component: nS };
function Td(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Ms(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Td(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const mo = ["danger", "accent", "ok"], Ed = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function po(e) {
  return e != null && e.tool ? e.tool === "pen" ? mo.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Md(e, t) {
  !t || t === po(e) ? e.setTool(null) : mo.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const xd = (e, t) => mo.includes(e) ? Ms(`var(--${e})`, t) : [0, 0, 0];
function oS({ tool: e, picture: t }) {
  const n = _(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", xd(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Rd({ ink: e, titles: t, onPick: n }) {
  const r = po(e);
  return /* @__PURE__ */ h(Ne, { children: Ed.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Md(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(oS, { tool: o, picture: s })
    },
    o
  )) });
}
function sS(e) {
  const t = po(e), [n, r] = A(null);
  return O(() => {
    var a;
    const o = (a = Ed.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, xd(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function aS(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function iS({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h(Rd, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Pl, { ...xe, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Zr, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function uc({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(iS, { ink: e, page: t, onPick: n }) });
}
function cS(e) {
  const t = _(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (aS(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const lS = "danger", xs = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Pd(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const dc = 0.015, Rs = "retainpdf.reader.ink.v1:";
function fc(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Rs + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function uS(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Rs + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Rs + e);
    } catch {
    }
}
function Nd(e, t, n, r, o, s) {
  const a = dc * dc;
  return e.filter((i) => wa(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function wa(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Id(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function dS(e) {
  const [t, n] = A(null), [r, o] = A(lS), [s, a] = A(() => fc(e)), i = _(s), c = _([]);
  O(() => {
    const m = fc(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = $((m) => {
    i.current = m, a(m), uS(e, m);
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
  }, [u]), p = $(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return K(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: b, undo: p, clearPage: S }),
    [t, r, s, d, f, b, p, S]
  );
}
const fS = "reader-ink-layer";
function hS(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function hc({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: hS(e.points, t, n),
      style: { stroke: Pd(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function mS({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = A(null), c = _(!1), l = o.strokes.filter((v) => wa(v, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (v) => {
    const w = v.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (v.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (v.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, b = (v, w) => o.erase(Nd(o.strokes, e, t, v, w, r / Math.max(1, n))), S = (v) => {
    if (!o.tool || v.button !== 0) return;
    v.preventDefault(), v.stopPropagation(), v.currentTarget.setPointerCapture(v.pointerId), c.current = !0;
    const [w, y] = f(v);
    o.tool === "eraser" ? b(w, y) : i([[w, y]]);
  }, p = (v) => {
    if (!c.current || !o.tool) return;
    v.stopPropagation();
    const [w, y] = f(v);
    o.tool === "eraser" ? b(w, y) : i((g) => g ? Id(g, w, y) : [[w, y]]);
  }, m = (v) => {
    c.current && (c.current = !1, v.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: xs[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: fS,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: S,
      onPointerMove: p,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((v) => /* @__PURE__ */ h(hc, { stroke: v, width: n, height: r }, v.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(hc, { stroke: { tool: o.tool, color: d, width: xs[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const pS = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function gS(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Ya,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Ya, { ...xe }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Pd(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(uc, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(uc, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(mS, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => wa(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: pS
  };
}
function yS() {
  const e = je(), t = dS(e.resetKey);
  cS(t);
  const n = sS(t), r = K(() => gS(t, n), [t, n]);
  return ot(r), null;
}
const bS = { id: "ink", title: "画笔", Component: yS }, wS = pn(() => import("./ReaderMarkdownPanel-B-eQ7yW9.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Ad = { id: "markdown", label: "Markdown", short: "MD", Icon: Nh, needsJob: !0 };
function vS() {
  const e = je(), t = e.activePanel === Ad.id;
  if (!ya(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(wS, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const kS = {
  id: "markdown",
  title: "Markdown",
  Component: vS,
  panels: [Ad]
}, SS = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), TS = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), _d = (e) => `${e.subType || ""}`.toLowerCase();
function $d(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${Sl(r)}$$` : r;
}
function mc(e, t) {
  return e.flatMap((n) => {
    const r = _d(n);
    if (SS.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = $d(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...TS.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function fI(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: _d(t) || (t.headingLevel ? "heading" : t.regionType), text: $d(t, "source") }));
}
function Ld(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function ES(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Ld(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function va(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Ld(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function MS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = va(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function hI(e, t, n) {
  const r = e.length ? aa(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
let kr = null;
function xS() {
  return kr || (kr = import("marked").catch((e) => {
    throw kr = null, e;
  })), kr;
}
function RS(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function PS(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, RS(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function NS(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await xS(), { text: a, slots: i } = Ol(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Dl(c, i) : c;
        o && PS(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
function IS({ body: e, inline: t = !1, className: n = "" }) {
  const r = _(null);
  return NS(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const AS = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function _S({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ C(Ne, { children: [
    e.map((r, o) => /* @__PURE__ */ C("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(IS, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function $S({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: AS(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      at: c.map(({ createdAt: d }) => d).sort().at(-1),
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(_S, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function LS({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const Sr = { questions: [], attempts: [] }, Oo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Qt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function CS(e, t, n) {
  const [r, o] = A(Sr), [s, a] = A("loading"), [i, c] = A(""), l = _(Sr), u = _(null), d = _(t);
  d.current = t;
  const f = $(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((T) => Qt(k, T)), a("ready"), c("");
      } catch (k) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${Oo(k)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(Sr), c(""), f();
  }, [f]);
  const b = $(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = Sr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), b();
    }, (T) => {
      u.current = null, l.current = Qt(k, l.current), c(`没存下来：${Oo(T)}`);
    }));
  }, [e]), S = $((k) => {
    o((T) => Qt(T, k)), l.current = Qt(l.current, k), b();
  }, [b]), p = _(r);
  p.current = r;
  const m = $((k) => {
    const T = new Set(k), M = (P) => ({ questions: P.questions.filter(({ id: E }) => !T.has(E)), attempts: P.attempts.filter(({ questionId: E }) => !T.has(E)) }), R = { questions: p.current.questions.filter(({ id: P }) => T.has(P)), attempts: p.current.attempts.filter(({ questionId: P }) => T.has(P)) };
    if (!e || !R.questions.length) return;
    const I = t;
    l.current = M(l.current), o(M), (async () => {
      try {
        await u.current;
        for (const P of k) await e.remove(P);
      } catch (P) {
        if (d.current !== I) return;
        o((E) => Qt(E, R)), c(`没删成：${Oo(P)}`);
        return;
      }
      d.current === I && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === I && o((P) => Qt(R, P));
      });
    })();
  }, [e, t, n]), v = $(() => {
    s === "failed" && f(), b();
  }, [s, f, b]), w = $((k) => S({ questions: [...k] }), [S]), y = $((k) => S({ attempts: [k] }), [S]), g = K(() => rm(r.attempts), [r.attempts]);
  return K(() => ({ ...r, status: s, records: g, problem: i, retry: v, add: w, record: y, remove: m }), [r, s, g, i, v, w, y, m]);
}
const pc = 12, OS = (e, t, n) => Math.max(t, Math.min(e, n));
function mI({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = OS(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + pc;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - pc - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function DS({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const BS = /[\p{L}\p{N}]/u;
function Cd(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) BS.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function FS(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Cd(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function zS(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Cd(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const Tr = 12;
function Do(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < Tr * 2) return null;
  const o = e.indexOf(t.slice(0, Tr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-Tr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + Tr] : null;
}
function HS(e, t, n = () => !0) {
  const r = zS(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = FS(e), [a, ...i] = r;
  for (let c = 0, l = Do(o, a, c); l; c = l[0] + 1, l = Do(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const b = Do(o, f, u);
      b && b[0] - u < 160 && (u = b[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const gc = 30, US = 120, Od = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function jS(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Dd(e, t) {
  var r;
  const n = Od(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${xt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(xt(t.page, t.pane))) ?? null;
}
const yc = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ut(e);
  return o ? o.project(r) : r;
};
function bc(e, t, n = []) {
  const r = t && Dd(e, t), o = r && Ht(r), s = o && yc(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => yc(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function qS(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = pd(md(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = HS(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function WS(e) {
  const t = _(e);
  t.current = e;
  const [n, r] = A([]), o = _(0), s = $(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = $(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((S) => va(S, t.current)), [d] = u;
    if (!d) return;
    bc(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (S) => {
      var y, g, k;
      const { shellEl: p } = t.current, m = Od(t.current), v = (y = bc(t.current, d, S)) == null ? void 0 : y.source;
      if (!p || !m || !v || m.querySelector(":scope > .reader-book")) return;
      const w = DS({ room: jS(m), source: v, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      w && ((k = p.scrollTo) == null || k.call(p, { top: p.scrollTop + w, behavior: "smooth" }));
    }, b = u.map(() => null);
    for (let S = 0; S <= gc; S += 1) {
      const p = S === gc;
      if (u.forEach((m, v) => {
        if (b[v]) return;
        const w = Dd(t.current, m), y = m.quote && w ? qS(w, m) : m.quote ? null : [];
        if (y === null && !p) return;
        const g = y != null && y.length ? y : m.box ? [m.box] : [], k = w != null && w.closest(".reader-book") ? w.getAttribute(De) : m.pane;
        b[v] = { page: m.page, pane: k, rects: g }, v === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(b.filter((m) => !!(m != null && m.rects.length))), b.every(Boolean) || (S === 0 && f([]), await new Promise((m) => setTimeout(m, US)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), K(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const KS = pn(() => import("./QuizCard-DVR1R56w.js")), VS = pn(() => import("./QuizReview-DMCnJYzu.js")), XS = "(max-width: 899px)";
function YS() {
  try {
    const e = tt();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? om() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function JS() {
  const e = je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l, bridge: u } = yt(), d = K(YS, []), f = CS(d.learning, t, i), b = WS(e), [S, p] = A(null), m = _(0);
  O(() => p(null), [n]);
  const v = $((F) => {
    m.current += 1, p({ ...F, serial: m.current });
  }, []), w = $(() => p(null), []), y = $((F) => {
    const z = zt(), U = z ? cr() : [], q = F.target.closest(`[${Oe}]`), X = q && Ht(q), Z = (z == null ? void 0 : z.pane) ?? ((X == null ? void 0 : X.pane) === "translated" ? "translated" : "source");
    let ne = z ? ES(r, o, U) : [];
    if (!ne.length && X) {
      const re = ho(r, o, Z, X.page, { x: (F.clientX - X.left) / X.width, y: (F.clientY - X.top) / X.height });
      ne = re ? [re.itemId] : [];
    }
    return Ja(mc(r, Z), ne, { pane: Z, selection: z == null ? void 0 : z.text });
  }, [r, o]), { questions: g, records: k, status: T } = f, M = !!d.learning, R = $((F) => {
    const z = new Set(F == null ? void 0 : F.focus), U = g.filter((Z) => Z.focus.some((ne) => z.has(ne))), q = [...U.filter(({ id: Z }) => {
      var ne;
      return ((ne = k.get(Z)) == null ? void 0 : ne.last) !== "right";
    }), ...U.filter(({ id: Z }) => {
      var ne;
      return ((ne = k.get(Z)) == null ? void 0 : ne.last) === "right";
    })].map(({ id: Z }) => Z);
    return {
      why: t ? r.length ? F ? T === "loading" ? "题库还没读好，等一下" : !q.length && !d.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存",
      run: () => {
        var ne, re;
        if (!F) return;
        const Z = F.blocks.find((be) => be.ref === F.focus[0]);
        (re = (ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) == null || re.removeAllRanges(), v({ kind: "ask", ids: q, material: F, spot: Z ? va({ ref: Z.ref, page: Z.page, quote: "", pane: F.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    };
  }, [t, r, o, s, g, k, T, d, v]), I = $((F) => {
    if (!M || !F.target.closest(`[${Oe}]`)) return [];
    const { why: z, run: U } = R(r.length ? y(F) : null);
    return [{ key: "quiz", label: "考考我", icon: Ih, disabled: z || void 0, onSelect: U }];
  }, [M, r, y, R]);
  O(() => {
    if (!M) return;
    const F = u.current;
    return F.quiz = ({ itemId: z, pane: U, selection: q }) => {
      const { why: X, run: Z } = R(z ? Ja(mc(r, U), [z], { pane: U, selection: q || void 0 }) : null);
      return X ? null : Z;
    }, () => {
      F.quiz = void 0;
    };
  }, [M, r, R, u]);
  const P = K(() => MS(g, (F) => {
    const z = k.get(F);
    return z ? z.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [g, k, r, o, s]), E = $((F) => v({ kind: "review", ids: F.ids, material: null, spot: null }), [v]), x = K(() => $S({ dots: P, questions: g, open: l.open, setOpen: l.setOpen, onOpen: E }), [P, g, l, E]), { marks: N } = b, L = K(() => ({
    menuItems: I,
    margin: x,
    ...N.length ? {
      pageLayer: ({ page: F, pane: z, width: U, height: q, active: X }) => X ? /* @__PURE__ */ h(LS, { marks: N.filter((Z) => Z.page === F && Z.pane === z), width: U, height: q }) : null
    } : {},
    ...N.length ? {
      book: { paint: (F, z) => N.filter((U) => U.page === F && U.pane === z).map(({ rects: U }, q) => ({ kind: "highlight", id: `quiz-${q}`, rects: U })) }
    } : {}
  }), [I, N, x]);
  ot(L);
  const D = $((F) => {
    var z;
    (z = globalThis.matchMedia) != null && z.call(globalThis, XS).matches && a(), v({ kind: "review", ids: F, material: null, spot: null });
  }, [v, a]);
  return /* @__PURE__ */ C(or, { fallback: null, children: [
    S ? /* @__PURE__ */ h(KS, { session: S, book: f, port: d.ask, source: b, onClose: w }, S.serial) : null,
    c.host && M && t ? yn(/* @__PURE__ */ h(VS, { book: f, onStart: D, onTaken: c.setTaken }), c.host) : null
  ] });
}
const GS = { id: "quiz", title: "考考我", Component: JS }, Bd = "reader-xref", Ps = "data-xref", Cn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, ZS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Cn})`), QS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Ns(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function eT(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function tT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function nT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = qe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function rT(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function oT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = tT(r);
    if (s === "formula") {
      for (const S of a.matchAll(QS)) {
        const p = Ns(S[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = ZS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = eT(i[1]), u = Ns(i[2]), d = nT(e, o, l), f = [...d.map((S) => S.itemId), r.itemId], b = new Map(e.map((S, p) => [S.itemId, p]));
    f.sort((S, p) => (b.get(S) ?? 0) - (b.get(p) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: rT(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const sT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Cn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Cn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Cn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Cn})\s*[）)]`, "g"), kind: () => "equation" }
];
function aT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of sT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Ns(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function iT(e, t) {
  return aT(e, t).map((n) => ({ start: n.start, end: n.end, className: Bd, attrs: { [Ps]: n.key } }));
}
const cT = { figure: "图", table: "表", equation: "式" };
function wc(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${cT[e.kind]} ${e.label}`;
}
const vc = { figure: "图", table: "表", formula: "公式", text: "文字" }, Nt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ka(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Su({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function lT(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? Qe(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Su({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function uT(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function dT(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function fT({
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
  const c = t.find((E) => E.itemId === e) ?? null, l = K(() => c ? dT(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(Nt.indexOf(1)), b = Nt[d], S = _(null), [p, m] = A(0);
  _e(() => {
    const E = S.current;
    if (!E) return;
    const x = () => m(E.clientWidth);
    x();
    const N = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return N == null || N.observe(E), () => N == null ? void 0 : N.disconnect();
  }, []);
  const v = $((E) => {
    const x = l[u + E];
    x && a(x.itemId);
  }, [l, u, a]);
  O(() => {
    const E = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), v(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), v(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((N) => Math.min(Nt.length - 1, N + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((N) => Math.max(0, N - 1));
      else if (x.key === "0")
        x.preventDefault(), f(Nt.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, v]), O(() => {
    const E = S.current;
    if (!E) return;
    const x = (N) => {
      !N.ctrlKey && !N.metaKey || (N.preventDefault(), f((L) => Math.max(0, Math.min(Nt.length - 1, L + (N.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", x, { passive: !1 }), () => E.removeEventListener("wheel", x);
  }, []);
  const w = _(null);
  if (!c) return null;
  const y = qe(c), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && s ? r.source : r[E]) ?? null,
    where: ka(c, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, T = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, T * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), R = g.length ? uT(Math.max(120, (p - k * (g.length - 1) - 32) / g.length), M, g.map((E) => E.where.aspect)) : 0, I = ((P = g[0]) == null ? void 0 : P.where.page) ?? c.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${vc[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          vc[y] ?? "这一块",
          " · 第 ",
          I,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ h(qs, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => v(1), children: /* @__PURE__ */ h(Nl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(Il, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Nt.indexOf(1)), children: [
            Math.round(b * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Nt.length - 1, onClick: () => f((E) => Math.min(Nt.length - 1, E + 1)), children: /* @__PURE__ */ h(Al, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: S,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const x = S.current;
            !x || E.button !== 0 || (w.current = { x: E.clientX, y: E.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const x = S.current, N = w.current;
            !x || !N || (x.scrollLeft = N.left - (E.clientX - N.x), x.scrollTop = N.top - (E.clientY - N.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: g.length && p ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: g.map(({ pane: E, pdf: x, where: N }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && s ? /* @__PURE__ */ h(Fd, { layout: s, pdf: x, where: N, cssWidth: R * b }) : /* @__PURE__ */ h(
              wn,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: N.page,
                region: N.fraction,
                cssWidth: R * b,
                label: `${E === "source" ? "原文" : "译文"}第 ${N.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Fd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          la,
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
const hT = 380, mT = 320, en = 8;
function zd(e, t, n) {
  const r = Math.max(en, Math.min(e.left, n.width - t.width - en)), o = e.bottom + en, s = o + t.height <= n.height - en ? o : Math.max(en, e.top - en - t.height);
  return { left: r, top: s };
}
function pT({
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
    const S = b === "translated" && !r.translated ? o : null, p = S ? r.source : r[b], m = p ? lT(s, n, b) : null;
    if (p && m) {
      i = { pdf: p, where: m, layout: S };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(hT, mT / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = zd(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: wc(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Fd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: wc(e.target) })
  ] });
}
const Hd = "reader-ref", Ud = "data-ref", kc = /^\s*[[［]\s*(\d{1,4})\s*[\]］]\s*(\S[\s\S]*)$/, gT = /[[［]\s*(\d{1,4}(?:\s*[-–—~,，、;；]\s*\d{1,4})*)\s*[\]］]/g, yT = 3, bT = 0.05, wT = 12;
function vT(e) {
  const t = [];
  e.forEach((o, s) => {
    const a = kc.exec(o.source.text || "");
    if (!a) return;
    const i = /reference|bibliograph/i.test(`${o.subType ?? ""} ${o.regionType ?? ""}`), c = [e[s - 1], e[s + 1]].some((l) => {
      var d;
      const u = Number((d = kc.exec((l == null ? void 0 : l.source.text) || "")) == null ? void 0 : d[1]);
      return Math.abs(u - Number(a[1])) === 1;
    });
    (i || c) && t.push({ number: Number(a[1]), itemId: o.itemId, page: o.source.page, text: a[2].replace(/\s+/g, " ").trim() });
  });
  const n = /* @__PURE__ */ new Map();
  for (const { number: o } of t) n.set(o, (n.get(o) ?? 0) + 1);
  const r = [...n.values()].filter((o) => o > 1).length;
  return t.length < yT || r > n.size * bT ? /* @__PURE__ */ new Map() : new Map(t.filter(({ number: o }) => n.get(o) === 1).map((o) => [o.number, o]));
}
function kT(e, t) {
  const n = [];
  for (const r of e.split(/\s*[,，、;；]\s*/)) {
    const [o, s = o] = r.split(/\s*[-–—~]\s*/).map(Number);
    if (!(s >= o) || s - o >= wT) return [];
    for (let a = o; a <= s; a += 1) n.push(a);
  }
  return n.every((r) => t.has(r)) ? [...new Set(n)] : [];
}
function ST(e, t, n) {
  return n.size ? [...e.matchAll(gT)].flatMap((r) => {
    const o = kT(r[1], n), s = o.length === 1 && !e.slice(0, r.index).trim() && n.get(o[0]).page === t;
    return !o.length || s ? [] : [{ start: r.index, end: r.index + r[0].length, className: Hd, attrs: { [Ud]: o.join(",") } }];
  }) : [];
}
const Er = "ref", Sc = { width: 340, height: 160 };
function Tc({ refs: e, onJump: t }) {
  return /* @__PURE__ */ h(Ne, { children: e.map((n) => /* @__PURE__ */ C("p", { className: "reader-ref-entry", children: [
    "[",
    n.number,
    "] ",
    n.text,
    " ",
    /* @__PURE__ */ C(G, { className: "reader-margin-word", title: "翻到参考文献里的这一条", onClick: () => t(n), children: [
      "第 ",
      n.page,
      " 页"
    ] })
  ] }, n.number)) });
}
function TT() {
  const { shellEl: e, regions: t, jumpToBlock: n, resetKey: r, visibleMode: o } = je(), { open: s, setOpen: a } = yt().margin, i = K(() => vT(t), [t]), [c, l] = A(null), u = s === Er ? c : null, d = $(() => a(null), [a]);
  O(() => l(null), [r]), O(() => {
    if (!e || !i.size) return;
    const m = (v) => {
      var E, x, N;
      const w = (x = (E = v.target) == null ? void 0 : E.closest) == null ? void 0 : x.call(E, `.${Hd}`);
      if (!w || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) || ""}`.trim()) return;
      const y = w.closest(`[${Oe}]`), g = (w.getAttribute(Ud) || "").split(",").flatMap((L) => i.get(Number(L)) ?? []);
      if (!y || !g.length) return;
      v.preventDefault(), v.stopPropagation();
      const k = y.getBoundingClientRect(), { left: T, top: M, right: R, bottom: I } = w.getBoundingClientRect(), P = {
        refs: g,
        page: Number(y.getAttribute(Oe)),
        pane: y.getAttribute(De) === "source" ? "source" : "translated",
        y: k.height > 0 ? (M - k.top) / k.height : 0,
        anchor: Gn(fo(y).room) ? null : { left: T, top: M, right: R, bottom: I }
      };
      l(P), a(Er);
    };
    return e.addEventListener("click", m, !0), () => e.removeEventListener("click", m, !0);
  }, [e, i, a]);
  const f = !!(u != null && u.anchor);
  O(() => {
    if (!u) return;
    const m = (w) => {
      var y, g;
      (g = (y = w.target) == null ? void 0 : y.closest) != null && g.call(y, `.reader-ref-card, [data-margin-key="${Er}"], .reader-split`) || d();
    }, v = (w) => {
      w.key === "Escape" && (w.stopPropagation(), d());
    };
    return document.addEventListener("pointerdown", m), document.addEventListener("keydown", v, !0), f && (e == null || e.addEventListener("scroll", d, { passive: !0 })), () => {
      document.removeEventListener("pointerdown", m), document.removeEventListener("keydown", v, !0), e == null || e.removeEventListener("scroll", d);
    };
  }, [u, f, e, d]);
  const b = $((m) => {
    d(), n(m.itemId, o === "source" ? "source" : void 0, "文献");
  }, [d, n, o]), S = K(() => ({
    // 一条都认不出就不改文字层。
    textMarks: i.size ? (m, { page: v }) => ST(m, v, i) : void 0,
    ...u && !u.anchor ? {
      margin: [{
        key: Er,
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
        body: () => /* @__PURE__ */ h(Tc, { refs: u.refs, onJump: b })
      }]
    } : {}
  }), [i, u, d, b]);
  if (ot(S), !(u != null && u.anchor)) return null;
  const p = zd(u.anchor, Sc, { width: window.innerWidth, height: window.innerHeight });
  return /* @__PURE__ */ h("div", { className: "reader-ref-card reader-floating-surface", role: "group", "aria-label": "文献", style: { ...p, width: Sc.width }, children: /* @__PURE__ */ h(Tc, { refs: u.refs, onJump: b }) });
}
const ET = { id: "refs", title: "文献号（「[12]」）", Component: TT };
function MT(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function xT({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = K(() => iv(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = _(null);
  return O(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ C("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Ws, { ...Le, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: c, section: l, open: u, current: d }) => /* @__PURE__ */ C(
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
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: MT(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const RT = [];
function jd(e) {
  var n;
  const t = ((n = Xe()) == null ? void 0 : n.regions) ?? RT;
  return K(() => ov(e, vy(t)), [e, t]);
}
function Ec({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var I;
  const a = ((I = bn()) == null ? void 0 : I.currentPage) ?? 1, i = jd(e), c = K(() => lo(i, a), [i, a]), l = K(() => sv(i, c), [i, c]), u = Uu(i), [d, f] = A(""), b = K(() => av(i, d), [i, d]), [S, p] = A(() => /* @__PURE__ */ new Set()), m = _(null), v = _(!1), w = () => {
    c.chapterId && !S.has(c.chapterId) && p((P) => new Set(P).add(c.chapterId)), v.current = !0;
  };
  if (O(() => {
    r && !o && w();
  }, [r, o]), _e(() => {
    var P, E, x;
    v.current && (v.current = !1, (x = (E = (P = m.current) == null ? void 0 : P.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || x.call(E, { block: "center" }));
  }), !i.length) return null;
  const y = (P) => p((E) => {
    const x = new Set(E);
    return x.has(P) ? x.delete(P) : x.add(P), x;
  }), g = (P, E) => {
    p((x) => x.has(E) ? x : new Set(x).add(E)), P.itemId ? n(P.itemId) : P.page !== null && t(P.page);
  }, k = !!d.trim(), T = (P, E) => /* @__PURE__ */ C(
    G,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(P.depth, 3),
      "aria-current": P.id === c.nodeId ? "location" : void 0,
      disabled: !P.itemId && P.page === null,
      title: P.page === null ? "这条书签没有指到页" : `${P.title}（第 ${P.page} 页）`,
      onClick: () => g(P, E),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: P.title }),
        P.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          P.page
        ] }) : null
      ]
    }
  ), M = r ? "取消固定" : "固定在左边", R = /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Ws, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ah, { ...Le, "aria-hidden": !0 }) })
    ] }),
    u > Fi ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(_l, { ...Le, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        eo,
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
      d ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(Pt, { ...Qr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: m, children: b.length ? b.map((P) => {
      const E = k || S.has(P.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          P.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${P.title}」`,
              onClick: () => y(P.id),
              children: E ? /* @__PURE__ */ h(es, { ...Fr, "aria-hidden": !0 }) : /* @__PURE__ */ h(_h, { ...Fr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(P, P.id)
        ] }),
        E ? P.children.map((x) => /* @__PURE__ */ h("div", { children: T(x, P.id) }, x.id)) : null
      ] }, P.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(xT, { chapters: i, page: a, onJump: (P) => g(P, P.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ C(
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
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Fi ? "true" : void 0, children: R })
      ]
    }
  );
}
const PT = 0.06, NT = 600, IT = 34;
function AT(e, t, n, r = !1) {
  return r ? t > 0 && e < n + IT : t > 0 && e + t * PT < n;
}
function _T(e, t, n = !1) {
  return qd(e, t, n).tight;
}
function qd(e, t, n = !1) {
  const [r, o] = A(!1), [s, a] = A(0), i = _(0);
  return _e(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= NT), a(0);
        return;
      }
      const b = [...l.querySelectorAll(ir())].slice(-3).map((p) => p.getBoundingClientRect()), S = Math.max(...b.map((p) => p.right));
      b.length && (o(AT(f.right - S, b[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - S))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${Js}, .${lt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
const $T = { note: "批注", highlight: "高亮", ask: "问过", quiz: "做题" };
function LT({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ C("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ C(G, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${$T[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(sr, { ...Qr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
function CT({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onList: s }) {
  var u;
  const { shown: a, more: i } = gs(e, t), c = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, l = pv(r, ((u = a[0]) == null ? void 0 : u.page) ?? t.from);
  return /* @__PURE__ */ C("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${c}的笔记`, children: [
    /* @__PURE__ */ C("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: l || c }),
      l ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: c }) : null
    ] }),
    a.map((d) => /* @__PURE__ */ h(LT, { kind: d.kind, title: d.title, page: d.page, important: d.important, onOpen: () => o(d) }, d.key)),
    i ? /* @__PURE__ */ C(G, { className: "reader-ruler-more", onClick: () => s(e.find((d) => d.page >= t.from && d.page <= t.to && !a.includes(d))), children: [
      "这几页还有 ",
      i,
      " 条"
    ] }) : a.length ? null : /* @__PURE__ */ h("div", { className: "reader-ruler-foot", children: "这里没记过" })
  ] });
}
const OT = 80, DT = 220, BT = 58, FT = /* @__PURE__ */ new Set(), Mr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function zT() {
  const [e, t] = A(null), [n, r] = A(0);
  return _e(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function HT() {
  var r;
  const { shellEl: e } = je(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(UT, { shell: e, pageCount: t }), n) : null;
}
function UT({ shell: e, pageCount: t }) {
  var W;
  const { resetKey: n, bookmarks: r, notesPin: o, trail: s, activePanel: a, openPanel: i } = je(), c = Xe(), l = ((W = bn()) == null ? void 0 : W.currentPage) ?? 1, { point: u, find: d } = yt(), { entries: f } = yd(), b = ga(Xt()), S = jd(r), p = gd(), m = Pk(), [v, w] = A(null), y = a === gt, g = y && d.filter !== "copied" && (d.filter !== "all" || !!d.query.trim()), k = K(() => g ? qu(f, d.filter, d.query) : f, [g, f, d]), T = _(null), [M, R] = zT(), { tight: I, gutter: P } = qd(T, [c == null ? void 0 : c.userZoom, c == null ? void 0 : c.spread, c == null ? void 0 : c.mountSource, c == null ? void 0 : c.mountTranslated, c == null ? void 0 : c.shellWidth].join()), E = K(() => uv(k, t, R), [k, t, R]), x = g || I || o != null && o.on ? 0 : Iv(P, b), N = K(() => x ? dv(f.filter(({ page: H }) => H !== l), t, R) : [], [x, f, l, t, R]), L = v ? fv(v.at, t, R) : null, D = K(() => v ? f.filter(({ key: H }) => !v.written.has(H)) : f, [f, v]), F = L && (gs(D, L).shown.length > 0 || !gs(f, L).shown.length), z = _(void 0), U = _(0), q = (H, j) => {
    clearTimeout(z.current), z.current = setTimeout(H, j);
  }, X = $(() => {
    clearTimeout(z.current), w(null);
  }, []);
  O(() => () => clearTimeout(z.current), []), O(() => w(null), [n]);
  const Z = !!v;
  O(() => {
    if (!Z) return;
    const H = (Y) => {
      var se;
      (se = T.current) != null && se.contains(Y.target) || X();
    }, j = (Y) => {
      Y.key === "Escape" && (Y.stopPropagation(), X());
    };
    return document.addEventListener("pointerdown", H, !0), document.addEventListener("keydown", j, !0), () => {
      document.removeEventListener("pointerdown", H, !0), document.removeEventListener("keydown", j, !0);
    };
  }, [Z, X]);
  const ne = !f.length, re = (H) => {
    const j = H.currentTarget.getBoundingClientRect();
    return j.height > 0 ? Math.min(1, Math.max(0, (H.clientY - j.top) / j.height)) : 0;
  }, be = (H) => w((j) => ne ? null : { at: H, page: l, written: (j == null ? void 0 : j.page) === l ? j.written : y ? FT : Av(e) }), ve = (H) => {
    U.current = re(H), H.pointerType !== "mouse" ? H.buttons && be(U.current) : v ? be(U.current) : q(() => be(U.current), OT);
  }, fe = (H) => {
    H.pointerType === "mouse" && q(() => w(null), DT);
  }, Ae = (H) => {
    if (H.target !== H.currentTarget) return;
    const j = (L == null ? void 0 : L.from) ?? l, Y = H.key === "ArrowDown" ? 1 : H.key === "ArrowUp" ? -1 : 0, se = Y ? mv(f, Y > 0 ? (L == null ? void 0 : L.to) ?? j : j, Y) : null;
    if (Y && se) be($r(se, 0.5, t));
    else if (H.key === "Enter") p(j, void 0, "尺子");
    else if (!Y) return;
    H.preventDefault(), H.stopPropagation();
  }, ae = $((H) => {
    m(H), xk() && X();
  }, [m, X]), ce = (H) => {
    X(), H && u(H.key, "page"), i(gt);
  }, [Se, ge] = I ? [Mr.tightShort, Mr.tightLong] : [Mr.short, Mr.long], Ee = $r(l, 0.5, t), we = s != null && s.back && s.back.page !== l && s.back.page <= t ? s.back : null, Ie = we ? $r(we.page, we.fraction, t) : 0, te = !I && P >= BT, B = (H, j) => N.some(({ row: Y }) => Math.abs((Y + 0.5) * Tt - H * R) < j);
  return /* @__PURE__ */ C(
    "aside",
    {
      ref: T,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": I ? "true" : void 0,
      "data-open": F ? "true" : void 0,
      "data-found": g ? "true" : void 0,
      onPointerEnter: () => {
        v && clearTimeout(z.current);
      },
      onPointerLeave: fe,
      onBlur: (H) => {
        !H.currentTarget.contains(H.relatedTarget) && !H.currentTarget.matches(":hover") && X();
      },
      children: [
        /* @__PURE__ */ C(
          "div",
          {
            ref: M,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${f.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (L == null ? void 0 : L.from) ?? l,
            "aria-valuetext": `第 ${(L == null ? void 0 : L.from) ?? l} 页`,
            onPointerMove: ve,
            onPointerDown: (H) => {
              var j, Y;
              H.pointerType !== "mouse" && ((Y = (j = H.currentTarget).setPointerCapture) == null || Y.call(j, H.pointerId), be(re(H)));
            },
            onClick: (H) => {
              if (H.nativeEvent.pointerType === "touch") return;
              const { top: j, height: Y } = H.currentTarget.getBoundingClientRect();
              Y > 0 && p(Math.min(t, Math.floor(Math.min(1, Math.max(0, (H.clientY - j) / Y)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: Ae,
            onWheel: (H) => {
              H.ctrlKey || e.scrollBy({ top: H.deltaY });
            },
            children: [
              E.map(({ row: H, weight: j, important: Y }) => {
                const se = v && Math.abs((H + 0.5) * Tt - v.at * R) <= Tt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": se || g ? "true" : void 0, "data-important": Y ? "true" : void 0, style: { top: H * Tt, width: g || Y ? ge : Se + Math.round((ge - Se) * j) }, "aria-hidden": !0 }, H);
              }),
              !te || B(Ee, Ln) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${Ee * 100}%` }, "aria-hidden": !0, children: l }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${Ee * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        N.map(({ entry: H, row: j, more: Y }) => /* @__PURE__ */ C(
          G,
          {
            className: "reader-ruler-name",
            title: Y ? `${H.title}（这附近还有 ${Y} 条重点）` : H.title,
            "aria-label": `重点：${H.title}，第 ${H.page} 页${Y ? `，附近还有 ${Y} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Ln, (j + 0.5) * Tt - Ln / 2)), maxWidth: x },
            onClick: () => ae(H),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: H.title }),
              Y ? /* @__PURE__ */ C("span", { className: "reader-ruler-page", children: [
                "+",
                Y
              ] }) : null
            ]
          },
          H.key
        )),
        we ? /* @__PURE__ */ C(
          G,
          {
            className: "reader-ruler-back",
            title: `回到第 ${we.page} 页（Alt+←）`,
            "aria-label": `回到第 ${we.page} 页`,
            "data-bare": !I && (!te || Math.abs(Ie - Ee) * R < 16 || B(Ie, Ln)) ? "true" : void 0,
            style: { top: Math.max(0, Math.min(R - 24, Ie * R - 12)) },
            onClick: () => {
              X(), s == null || s.goBack();
            },
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-back-page", children: we.page }),
              /* @__PURE__ */ h("svg", { viewBox: "0 0 8 9", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M7 1v7L1 4.5Z" }) })
            ]
          }
        ) : null,
        F && L ? /* @__PURE__ */ h(CT, { entries: D, spot: L, at: (v == null ? void 0 : v.at) ?? 0, chapters: S, onOpen: ae, onList: ce }) : null
      ]
    }
  );
}
function jT() {
  const e = yt().annotations.some(({ important: t }) => t);
  return ot(K(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(HT, {});
}
const qT = { id: "ruler", title: "全书的尺子", Component: jT };
function Wd(e, t, n, r) {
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
const Is = "retainpdf:reader:study-words:v1", WT = 200, KT = 1e3, Kr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Vr() {
  try {
    const e = JSON.parse(localStorage.getItem(Is) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function Kd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(Is, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(Is);
  } catch {
  }
}
function Vd(e, { clicks: t = [], seen: n = [] }) {
  const r = Vr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Kr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Kr(a)))].slice(-3e3)
  }, Kd(r);
}
function VT(e, t) {
  const n = Vr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Kr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Kr(a))) }, Kd(n);
}
let Bo = null;
function XT(e) {
  return Bo ?? (Bo = (async () => {
    for (const t of Object.keys(Vr()))
      for (; ; ) {
        const n = Vr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, WT)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, KT)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        VT(t, r);
      }
  })().finally(() => {
    Bo = null;
  })), Bo;
}
const Xd = "reader-study-word", Yd = "data-study-word", YT = 0.06, JT = 1e3, Xr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), GT = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function ZT(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function QT(e) {
  const t = [...new Set(e.map(({ word: n }) => Xr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => GT(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function eE(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: Xd,
    attrs: { [Yd]: Xr(n[0]) }
  }));
}
function tE(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Xr(s.word.word) !== Xr(n)) continue;
    const a = et(s.region, t, "translated"), i = a ? Qe(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > YT) continue;
    const l = Math.max(1, Jd(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function Jd(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function nE({ region: e, word: t }) {
  const n = Jd(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, JT);
}
const rE = 6e3, Mc = 1e3, oE = 5e3;
function As() {
  try {
    return tt().studyWords ?? null;
  } catch {
    return null;
  }
}
function sE(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function aE(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function iE({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = _(null), s = $(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = As();
    i && XT(i);
  }, []), a = $(() => {
    o.current ?? (o.current = window.setTimeout(s, oE));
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
    if (!e || !t.size || !n || !As()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + Mc : 0, c = d;
      const f = sE(), b = `${c}|${f}`;
      if (l < rE || i.has(b)) return;
      i.add(b);
      const S = aE(t, c, f);
      S.length && (Vd(e, { seen: S }), a());
    }, Mc);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const _s = 6, Fo = 8;
function cE(e, t, n) {
  const r = e.top - _s - t.height;
  return {
    left: Math.max(Fo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - Fo)),
    top: r >= Fo ? r : e.bottom + _s
  };
}
function lE({ place: { word: e }, anchor: t }) {
  const n = _(null), [r, o] = A({ left: t.left, top: t.bottom + _s });
  return _e(() => {
    const s = n.current;
    s && o(cE(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ C("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function uE() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = je(), c = K(() => ZT(e), [e]), l = K(() => new Map([...c].map(([S, p]) => [S, QT(p)])), [c]), u = iE({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = A(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const S = (v) => {
      var z, U, q;
      const w = v.target, y = Ut(w), g = Zn(v), k = (z = g.target) == null ? void 0 : z.closest(`[${Oe}]`), T = Number(k == null ? void 0 : k.getAttribute(Oe)), M = l.get(T), R = y ? null : w == null ? void 0 : w.closest(`.${Xd}`), I = R ? { text: R.getAttribute(Yd) || "", rect: R.getBoundingClientRect() } : y && (k == null ? void 0 : k.getAttribute(De)) === "translated" && M ? Wd(k, M, g.clientX, g.clientY) : null, P = k == null ? void 0 : k.getBoundingClientRect();
      if (!I || !(P != null && P.width) || !P.height || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((U = window.getSelection) == null ? void 0 : U.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = tE(c.get(T) ?? [], t, I.text, { x: (g.clientX - P.left) / P.width, y: (g.clientY - P.top) / P.height });
      if (!E || (f({ place: E, anchor: (y == null ? void 0 : y.project(I.rect)) ?? I.rect }), !r || !As())) return;
      const { word: { lemma: x, word: N, zh: L, kind: D }, region: F } = E;
      Vd(r, {
        clicks: [{
          click_id: `c_${((q = crypto.randomUUID) == null ? void 0 : q.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: N,
          zh: L,
          kind: D,
          page: T,
          block_id: F.itemId,
          sentence: nE(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, p = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", S), n.addEventListener("scroll", p, { passive: !0 }), m.addEventListener("wheel", p, { passive: !0 }), document.addEventListener("keydown", p), () => {
      m.removeEventListener("click", S), n.removeEventListener("scroll", p), m.removeEventListener("wheel", p), document.removeEventListener("keydown", p);
    };
  }, [n, c, l, t, r, o, u]);
  const b = K(() => ({
    textMarks: c.size ? (S, { page: p, pane: m }) => {
      const v = m === "translated" ? l.get(p) : null;
      return v ? eE(S, v) : [];
    } : void 0,
    book: c.size ? { words: (S, p) => p === "translated" ? l.get(S) ?? null : null } : void 0
  }), [c, l]);
  return ot(b), d ? /* @__PURE__ */ h(lE, { ...d }) : null;
}
const dE = { id: "study", title: "学习版（点词看意思）", Component: uE };
function fE() {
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
const hE = 4e3;
function mE(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Gr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? Qe(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function pE(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Oe}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(De) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Gr(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = mE(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function gE(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = ka(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return ma({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function yE(e, t, { put: n, teachBlocked: r }) {
  var f, b;
  const o = { key: "whiteboard", label: "放上白板", icon: $l }, s = zt();
  if (s) {
    const S = s.text.slice(0, hE), p = (f = cr()[0]) == null ? void 0 : f.rects[0], m = p ? ho(e.regions, e.metadata, s.pane, s.page, { x: p.x + Math.min(p.w, 0.01), y: p.y + p.h / 2 }) : null, v = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, w = (y) => {
      var g, k;
      (k = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || k.removeAllRanges(), n(y);
    };
    return [
      { ...o, onSelect: () => w({ kind: "quote", text: S, source: v }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => w({ kind: "teach", text: S, source: v }) }
    ];
  }
  const a = pE(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((b = ka(i, e.metadata, c)) == null ? void 0 : b.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => gE(e, i, c), d = qe(i) === "formula" ? Sl(ih(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const bE = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, wE = pn(() => import("./ReaderWhiteboardPanel-GZmTDUNS.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), $s = { id: "whiteboard", label: "白板", short: "白板", Icon: $l, needsJob: !1 };
function vE() {
  const e = je(), t = e.activePanel === $s.id, n = ya(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = K(() => fE(), [r]), d = K(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = $((M) => {
    u.put(M), l($s.id);
  }, [u, l]), [b, S] = A(!1), p = $(() => S(!1), []);
  O(() => {
    t || S(!1);
  }, [t]);
  const m = ({ page: M, pane: R, region: I, canvas: P }) => {
    S(!1), f({ kind: "picture", source: { page: M, pane: R }, picture: () => ma({ ...i, loadTranslated: c.loadPdf }, { page: M, pane: R, region: I, canvas: P }) });
  }, v = K(() => ({
    onCrop: () => S(!0),
    ...t && bE() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [w, y] = A(""), g = $((M) => yE({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, M, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), k = K(() => ({ menuItems: g, takesPointer: b }), [g, b]);
  if (ot(k), !n) return null;
  const T = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(wE, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: v, onUnsaved: y }) });
  return /* @__PURE__ */ C(Ne, { children: [
    e.panelHost ? yn(T, e.panelHost) : T,
    b ? /* @__PURE__ */ h(ud, { then: "放上白板", onDone: m, onCancel: p }) : null,
    w && !t ? /* @__PURE__ */ C("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      w,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const kE = {
  id: "whiteboard",
  title: "白板",
  Component: vE,
  panels: [$s]
}, SE = 250;
function TE({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = A(null), a = _(null), i = _({ index: t, primaryPane: n, follow: r });
  return i.current = { index: t, primaryPane: n, follow: r }, O(() => {
    if (!e) return;
    const c = (S) => {
      var p, m;
      return (m = (p = S.target) == null ? void 0 : p.closest) == null ? void 0 : m.call(p, `.${Bd}`);
    }, l = () => {
      a.current != null && window.clearTimeout(a.current), a.current = null;
    }, u = (S) => {
      var w;
      const p = c(S);
      if (!p) return;
      const m = i.current.index.get(p.getAttribute(Ps) || "");
      if (!m) return;
      const v = ((w = p.closest("[data-reader-pane]")) == null ? void 0 : w.getAttribute("data-reader-pane")) || i.current.primaryPane;
      l(), a.current = window.setTimeout(() => {
        const y = p.getBoundingClientRect();
        s({ target: m, pane: v, anchor: { left: y.left, top: y.top, right: y.right, bottom: y.bottom } });
      }, SE);
    }, d = (S) => {
      const p = c(S);
      !p || p.contains(S.relatedTarget) || (l(), s(null));
    }, f = (S) => {
      var w, y;
      const p = c(S);
      if (!p || S.button !== 0 || S.metaKey || S.ctrlKey || S.shiftKey || `${((w = window.getSelection) == null ? void 0 : w.call(window)) || ""}`.trim()) return;
      const m = i.current.index.get(p.getAttribute(Ps) || "");
      if (!m) return;
      S.preventDefault(), S.stopPropagation(), l(), s(null);
      const v = ((y = p.closest("[data-reader-pane]")) == null ? void 0 : y.getAttribute("data-reader-pane")) || i.current.primaryPane;
      i.current.follow(m, v);
    }, b = () => {
      l(), s(null);
    };
    return e.addEventListener("pointerover", u), e.addEventListener("pointerout", d), e.addEventListener("click", f, !0), e.addEventListener("scroll", b, { passive: !0 }), () => {
      l(), e.removeEventListener("pointerover", u), e.removeEventListener("pointerout", d), e.removeEventListener("click", f, !0), e.removeEventListener("scroll", b);
    };
  }, [e]), o;
}
const EE = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function ME() {
  const e = je(), t = K(() => oT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = $((a, i) => n(a.itemId, i, "引用"), [n]), o = TE({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => iT(a, t) : void 0,
    shortcuts: EE
  }), [t]);
  return ot(s), o ? /* @__PURE__ */ h(pT, { preview: o, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null;
}
const xE = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: ME }, xc = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Gd = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, RE = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function PE(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function zo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ct(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? PE(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ft(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Rc(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function NE(e) {
  return e.role === "reviewer" ? `审校${zo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${zo(e.range)}` : `翻译${zo(e.range)}`;
}
function IE(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Gd[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return ct({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: NE(l) }, r, o, (b) => ft(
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ct(s, r, o, (u) => ft(u, n, `${RE[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Rc(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Rc(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function AE(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function _E(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const $E = Gd, LE = 1800;
function CE() {
  let e = xc, t = [];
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
      a && t.push(s), e = IE(e, s), o();
    },
    finish() {
      e = AE(e), o();
    },
    reset(s = !0) {
      e = xc, s || (t = []), o();
    },
    recorded: () => t
  };
}
function OE(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), LE) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Zd(e, t) {
  return Vt(e.subscribe, () => e.get().pages[t]);
}
function DE(e) {
  return Vt(e.subscribe, e.get);
}
function BE({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => CE(), [r]), s = Vt(o.subscribe, () => o.get().started), [a, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = _(null), [b, S] = A("");
  O(() => {
    n && S(r);
  }, [n, r]);
  const p = b === r;
  O(() => {
    if (!e || !t || !p) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, p, o]), O(() => {
    if (!s || !t) return;
    const v = Fl();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (y) => l(new Map(y.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), O(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const m = $((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = OE(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const FE = 58, zE = 96, HE = 720;
function UE(e) {
  const [t, n] = A(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= HE ? zE : FE;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function jE({ trace: e, shellEl: t, total: n }) {
  const r = DE(e.store), o = UE(t), [s, a] = A(0);
  if (O(() => {
    r.counts.terms && a((b) => b + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const b of Object.values(r.pages))
    for (const S of Object.values(b.items)) (S.status === "done" || S.status === "skipped" || S.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return yn(
    /* @__PURE__ */ C(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: o,
        children: [
          /* @__PURE__ */ C("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${s}`),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ C(Ne, { children: [
              /* @__PURE__ */ C(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h($h, { ...Qr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(Pt, { ...Le, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const qE = 45, WE = 0.9;
function KE() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function VE(e, t = !0) {
  const n = [...e], r = !t || KE() || typeof requestAnimationFrame != "function", [o, s] = A(r ? n.length : 0), a = _(e), i = _(o);
  return O(() => {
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
      const S = c - i.current, p = Math.max(qE, S / WE);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(p * b))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Pc = {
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
function XE(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function YE({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = VE(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function JE({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(Pt, { ...Le, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function GE({ store: e, pageIdx: t }) {
  const n = Zd(e, t);
  if (!n) return null;
  const { done: r, active: o } = _E(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${$E[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function ZE({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && XE(t) ? /* @__PURE__ */ h(YE, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Pc.skipped} · ${t.note}` : Pc[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(JE, { item: t, onClose: () => o(null) }) : null
  ] });
}
function QE({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Zd(e, o), [a, i] = A(null), c = _(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(ZE, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(GE, { store: e, pageIdx: o })
  ] });
}
function eM() {
  const e = je(), t = K(() => {
    try {
      return tt().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = BE({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = K(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Lh,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: b }) => f === "source" && b ? /* @__PURE__ */ h(QE, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ot(l), o && s ? /* @__PURE__ */ h(jE, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const tM = { id: "translation-trace", title: "翻译过程", Component: eM }, go = [bS, kS, _k, zk, xE, ET, dE, Jk, yk, GS, kE, tM, rS, qT];
function Sa(e = go) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i = !1 }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i })));
}
function nM(e, t = go) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function rM(e) {
  const t = Xe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ne, { children: (e.tabs ?? Sa()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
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
function oM(e) {
  const t = Xe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Sa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ C("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: b, onClick: S }) => /* @__PURE__ */ C(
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
          /* @__PURE__ */ h(u, { ...Le, "aria-hidden": !0 }),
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
function sM(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function aM(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function iM(e) {
  return e / 100 * window.innerHeight;
}
function cM(e) {
  return e / 100 * window.innerWidth;
}
function lM(e) {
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
  const [o, s] = lM(n);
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
      r = aM(t, o);
      break;
    }
    case "em": {
      r = sM(t, o);
      break;
    }
    case "vh": {
      r = iM(o);
      break;
    }
    case "vw": {
      r = cM(o);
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
function Ls(e) {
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
function Cs(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? uM : dM
  );
}
function uM(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function dM(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Qd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ef(e, t) {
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
function fM({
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
    const { x: i, y: c } = ef(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Be(o, "No rect found"), o;
}
let xr;
function hM() {
  return xr === void 0 && (typeof matchMedia == "function" ? xr = !!matchMedia("(pointer:coarse)").matches : xr = !1), xr;
}
function tf(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = Cs(
    n,
    Array.from(t.children).filter(Qd).map((S) => ({ element: S }))
  ).map(({ element: S }) => S), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, b = [];
  {
    let S = -1;
    for (const p of s)
      p.hasAttribute("data-panel") && (S++, p.hasAttribute("data-disabled") || (d++, l === -1 && (l = S), u = S));
  }
  if (d > 1) {
    let S = -1;
    for (const p of s)
      if (p.hasAttribute("data-panel")) {
        S++;
        const m = r.find(
          (v) => v.element === p
        );
        if (m) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
            let y;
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
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (b.length) {
                case 0: {
                  y = [
                    g,
                    k
                  ];
                  break;
                }
                case 1: {
                  const T = b[0], M = fM({
                    orientation: n,
                    rects: [v, w],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  y = [
                    T,
                    M === v ? k : g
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
            for (const g of y) {
              let k = "width" in g ? g : g.element.getBoundingClientRect();
              const T = hM() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < T) {
                const R = T - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < T) {
                const R = T - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const M = S <= l || S > u;
              !i && !M && a.push({
                group: e,
                groupSize: hn({ group: e }),
                panels: [f, m],
                separator: "width" in g ? void 0 : g,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = m, b = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (v) => v.element === p
        );
        m ? b.push(m) : (f = void 0, b = []);
      } else
        c = !0;
  }
  return a;
}
var It;
class nf {
  constructor() {
    Ka(this, It, {});
  }
  addListener(t, n) {
    const r = Sn(this, It)[t];
    return r === void 0 ? Sn(this, It)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Sn(this, It)[t];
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
    Va(this, It, {});
  }
  removeListener(t, n) {
    const r = Sn(this, It)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
It = new WeakMap();
let cn = {
  cursorFlags: 0,
  state: "inactive"
};
const Ta = new nf();
function jt() {
  return cn;
}
function mM(e) {
  return Ta.addListener("change", e);
}
function pM(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, Ta.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, Ta.emit("change", {
    prev: t,
    next: e
  });
}
const gM = (e) => e, Ho = () => {
}, rf = 1, of = 2, sf = 4, af = 8, Nc = 3, Ic = 12;
let Rr;
function Ac() {
  return Rr === void 0 && (Rr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Rr = !0)), Rr;
}
function yM({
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
        if (e && Ac()) {
          const s = (e & rf) !== 0, a = (e & of) !== 0, i = (e & sf) !== 0, c = (e & af) !== 0;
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
    return Ac() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const _c = /* @__PURE__ */ new WeakMap();
function Ea(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = _c.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = yM({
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
  _c.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let mt = /* @__PURE__ */ new Map();
const cf = new nf();
function bM(e) {
  mt = new Map(mt), mt.delete(e);
}
function $c(e, t) {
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
function Ma(e, t) {
  return cf.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Rt(e, t, n) {
  const r = mt.get(e);
  mt = new Map(mt), mt.set(e, t), cf.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function lf(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Ea(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Ot(r.group.id, !0);
        Rt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Lc(e) {
  e.defaultPrevented || lf(e.currentTarget);
}
function wM(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = ef(n, s.rect);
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
function vM(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function kM(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Dc(e),
    b: Dc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Be(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Oc(Cc(n.a)),
    b: Oc(Cc(n.b))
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
const SM = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function TM(e) {
  const t = getComputedStyle(uf(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function EM(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || TM(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || SM.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Cc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Be(n, "Missing node"), EM(n)) return n;
  }
  return null;
}
function Oc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Dc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = uf(e);
  return t;
}
function uf(e) {
  const { parentNode: t } = e;
  return vM(t) ? t.host : t;
}
function MM(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function xM({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Qd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (kM(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (MM(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function xa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = tf(o), a = wM(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && xM({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function RM(e, t) {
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
        const p = e < 0 ? d : u, m = n[p];
        Be(
          m,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: y = 0
        } = m;
        if (w) {
          const g = i[p];
          if (Be(
            g != null,
            `Previous layout not found for panel index ${p}`
          ), Ye(g, v)) {
            const k = y - g;
            ht(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, m = n[p];
        Be(
          m,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: y = 0
        } = m;
        if (w) {
          const g = i[p];
          if (Be(
            g != null,
            `Previous layout not found for panel index ${p}`
          ), Ye(g, y)) {
            const k = g - v;
            ht(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, m = n[p];
      Be(
        m,
        `Panel constraints not found for index ${p}`
      );
      const v = i[p], { collapsible: w, collapsedSize: y, minSize: g } = m;
      if (w && ht(v, g) < 0)
        if (e > 0) {
          const k = g - y, T = k / 2, M = v + e;
          ht(M, g) < 0 && (e = ht(e, T) <= 0 ? 0 : k);
        } else {
          const k = g - y, T = 100 - k / 2, M = v - e;
          ht(M, g) < 0 && (e = ht(100 + e, T) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const y = i[m];
      Be(
        y != null,
        `Previous layout not found for panel index ${m}`
      );
      const g = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: y,
        size: 100
      }) - y;
      if (v += g, m += p, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), v = i[p];
      Be(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = v - m, y = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: v,
        size: w
      });
      if (!Ye(v, y) && (f += v - y, l[p] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (RM(c, l))
    return o;
  {
    const p = e < 0 ? d : u, m = i[p];
    Be(
      m != null,
      `Previous layout not found for panel index ${p}`
    );
    const v = m + f, w = sn({
      overrideDisabledPanels: a,
      panelConstraints: n[p],
      prevSize: m,
      size: v
    });
    if (l[p] = w, !Ye(w, v)) {
      let y = v - w, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const k = l[g];
        Be(
          k != null,
          `Previous layout not found for panel index ${g}`
        );
        const T = k + y, M = sn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: k,
          size: T
        });
        if (Ye(k, M) || (y -= M - k, l[g] = M), Ye(y, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const b = Object.values(l).reduce(
    (p, m) => m + p,
    0
  );
  if (!Ye(b, 100, 0.1))
    return o;
  const S = Object.keys(o);
  return l.reduce((p, m, v) => (p[S[v]] = m, p), {});
}
function qt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ht(e[n], t[n]) !== 0)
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
function df({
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
    const f = s(), b = l.findIndex((m) => m.id === t), S = b === 0, p = b === l.length - 1;
    if (p && c < f && (S || l.slice(0, b).every((m, v) => {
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
      delta: p ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [b - 1, b] : [b, b + 1],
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
      separatorToPanels: p
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: S,
      derivedPanelConstraints: d
    }), v = Wt({
      layout: m,
      panelConstraints: d
    });
    qt(S, v) || Rt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: b,
      layout: v,
      separatorToPanels: p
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
function Bc(e) {
  if (e.defaultPrevented)
    return;
  const t = Yt();
  xa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = df({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Dr(e) {
  const t = Yt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function ff({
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
      } = t(), l = Wt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (qt(i, l) || Rt(s, {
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
  const n = Dr(e), r = Ot(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Be(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Be(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = ff({ groupId: n.id }).getLayout(), c = Qn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Wt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  qt(i, l) || Rt(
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
function Fc(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Dr(t);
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
        const r = Dr(t), o = Ot(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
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
        const r = Dr(t).separators.map(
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
function zc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Yt(), n = xa(e, t), r = /* @__PURE__ */ new Map();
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
function hf({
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
    let p = 0;
    s ? f === "horizontal" ? p = (t.clientX - s.x) / d * 100 : p = (t.clientY - s.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), v = o.get(u);
    if (!m || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: y,
      groupSize: g,
      layout: k,
      separatorToPanels: T
    } = v;
    if (y && k && T) {
      const M = Qn({
        delta: p,
        initialLayout: m,
        panelConstraints: y,
        pivotIndices: l.panels.map((R) => b.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (qt(M, k)) {
        if (p !== 0 && !S)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? rf : of;
              break;
            }
            case "vertical": {
              i |= p < 0 ? sf : af;
              break;
            }
          }
      } else
        Rt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: y,
          groupSize: g,
          layout: M,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Nc : c |= i & Nc, t.movementY === 0 ? c |= a & Ic : c |= i & Ic, pM(c), Ea(e);
}
function Hc(e) {
  const t = Yt(), n = jt();
  switch (n.state) {
    case "active":
      hf({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Uc(e) {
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
      hf({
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
      const s = xa(e, n);
      s.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Ea(e.currentTarget);
      break;
    }
  }
}
function jc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function qc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || lf(e.currentTarget) && e.preventDefault();
}
function Wc(e) {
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
function PM(e, t, n) {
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
function NM(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function IM({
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
function AM(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const tn = /* @__PURE__ */ new Map();
function _M(e) {
  let t = !0;
  Be(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((S) => {
    for (const p of S) {
      const { borderBoxSize: m, target: v } = p;
      if (v === e.element) {
        if (t) {
          const w = hn({ group: e });
          if (w === 0)
            return;
          const y = Ot(e.id);
          if (!y)
            return;
          const g = Ls(e), k = y.defaultLayoutDeferred ? Wc(g) : y.layout, T = IM({
            group: e,
            nextGroupSize: w,
            prevGroupSize: y.groupSize,
            prevLayout: k
          }), M = Wt({
            layout: T,
            panelConstraints: g
          });
          if (!y.defaultLayoutDeferred && qt(y.layout, M) && NM(
            y.derivedPanelConstraints,
            g
          ) && y.groupSize === w)
            return;
          Rt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: w,
            layout: M,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        PM(e, v, m);
    }
  });
  s.observe(e.element), e.panels.forEach((S) => {
    Be(
      !r.has(S.id),
      `Panel ids must be unique; id "${S.id}" was used more than once`
    ), r.add(S.id), S.onResize && s.observe(S.element);
  });
  const a = hn({ group: e }), i = Ls(e), c = e.panels.map(({ id: S }) => S).join(",");
  let l = e.mutableState.defaultLayout;
  l && (AM(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Wc(i), d = Wt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  tn.set(
    f,
    (tn.get(f) ?? 0) + 1
  );
  const b = /* @__PURE__ */ new Map();
  return tf(e).forEach((S) => {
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
    ), o.add(S.id), S.element.addEventListener("keydown", Fc);
  }), tn.get(f) === 1 && (f.addEventListener("contextmenu", Lc, !0), f.addEventListener("dblclick", Bc, !0), f.addEventListener("pointerdown", zc, !0), f.addEventListener("pointerleave", Hc), f.addEventListener("pointermove", Uc), f.addEventListener("pointerout", jc), f.addEventListener("pointerup", qc, !0)), function() {
    t = !1, tn.set(
      f,
      Math.max(0, (tn.get(f) ?? 0) - 1)
    ), bM(e), e.separators.forEach((S) => {
      S.element.removeEventListener("keydown", Fc);
    }), tn.get(f) || (f.removeEventListener(
      "contextmenu",
      Lc,
      !0
    ), f.removeEventListener(
      "dblclick",
      Bc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      zc,
      !0
    ), f.removeEventListener("pointerleave", Hc), f.removeEventListener("pointermove", Uc), f.removeEventListener("pointerout", jc), f.removeEventListener("pointerup", qc, !0)), s.disconnect();
  };
}
function $M() {
  const [e, t] = A({}), n = $(() => t({}), []);
  return [e, n];
}
function Ra(e) {
  const t = vl();
  return `${e ?? t}`;
}
const Jt = typeof window < "u" ? _e : O;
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
function Pa(...e) {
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
function Na(e) {
  const t = _({ ...e });
  return Jt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const mf = Kt(null);
function LM(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: gM
  });
  Hs(t, () => n.current, []), Jt(() => {
    Object.assign(
      n.current,
      ff({ groupId: e })
    );
  });
}
function pf({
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
  }), p = jn((E) => {
    qt(S.current.onLayoutChange, E) || (S.current.onLayoutChange = E, c == null || c(E));
  }), m = jn(
    (E, x) => {
      qt(S.current.onLayoutChanged, E) || (S.current.onLayoutChanged = E, l == null || l(E, { isUserInteraction: x }));
    }
  ), v = Ra(i), w = _(null), [y, g] = $M(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = Pa(w, s);
  LM(v, a);
  const M = jn(
    (E, x) => {
      const N = jt(), L = $c(E), D = Ot(E);
      if (D) {
        let F = !1;
        switch (N.state) {
          case "active": {
            F = N.hitRegions.some(
              (z) => z.group === L
            );
            break;
          }
        }
        return {
          flexGrow: D.layout[x] ?? 1,
          pointerEvents: F ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), R = Na({
    defaultLayout: n,
    disableCursor: r
  }), I = K(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: M,
      id: v,
      orientation: u,
      registerPanel: (E) => {
        const x = k.current;
        return x.panels = Cs(u, [
          ...x.panels,
          E
        ]), g(), () => {
          x.panels = x.panels.filter(
            (N) => N !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const x = k.current;
        return x.separators = Cs(u, [
          ...x.separators,
          E
        ]), g(), () => {
          x.separators = x.separators.filter(
            (N) => N !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: x }) => {
        const N = k.current.panels.find(
          (F) => F.id === E
        );
        N && (N.panelConstraints.disabled = x);
        const L = $c(v), D = Ot(v);
        L && D && Rt(L, {
          ...D,
          derivedPanelConstraints: Ls(L)
        });
      },
      updateSeparatorProps: (E, {
        disabled: x,
        disableDoubleClick: N
      }) => {
        const L = k.current.separators.find(
          (D) => D.id === E
        );
        L && (L.disabled = x, L.disableDoubleClick = N);
      }
    }),
    [M, v, g, u, R]
  ), P = _(null);
  return Jt(() => {
    const E = w.current;
    if (E === null)
      return;
    const x = k.current;
    let N;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === x.panels.length) {
      N = {};
      for (const X of x.panels) {
        const Z = R.defaultLayout[X.id];
        Z !== void 0 && (N[X.id] = Z);
      }
    }
    const L = {
      disabled: !!o,
      element: E,
      id: v,
      mutableState: {
        defaultLayout: N,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    P.current = L;
    const D = _M(L), { defaultLayoutDeferred: F, derivedPanelConstraints: z, layout: U } = Ot(L.id, !0);
    !F && z.length > 0 && (p(U), m(U, !1));
    const q = Ma(v, (X) => {
      const { defaultLayoutDeferred: Z, derivedPanelConstraints: ne, layout: re } = X.next;
      if (Z || ne.length === 0)
        return;
      const be = L.panels.map(({ id: fe }) => fe).join(",");
      L.mutableState.layouts[be] = re, ne.forEach((fe) => {
        if (fe.collapsible) {
          const { layout: Ae } = X.prev ?? {};
          if (Ae) {
            const ae = Ye(
              fe.collapsedSize,
              re[fe.panelId]
            ), ce = Ye(
              fe.collapsedSize,
              Ae[fe.panelId]
            );
            ae && !ce && (L.mutableState.expandedPanelSizes[fe.panelId] = Ae[fe.panelId]);
          }
        }
      });
      const ve = jt().state !== "active";
      p(re), ve && m(re, X.isUserInteraction);
    });
    return () => {
      P.current = null, D(), q();
    };
  }, [
    o,
    v,
    m,
    p,
    u,
    y,
    R
  ]), O(() => {
    const E = P.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(mf.Provider, { value: I, children: /* @__PURE__ */ h(
    "div",
    {
      ...b,
      className: t,
      "data-group": !0,
      "data-testid": v,
      id: v,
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
pf.displayName = "Group";
function Ia() {
  const e = Mt(mf);
  return Be(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function CM(e, t) {
  const { id: n } = Ia(), r = _({
    collapse: Ho,
    expand: Ho,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Ho
  });
  Hs(t, () => r.current, []), Jt(() => {
    Object.assign(
      r.current,
      df({ groupId: n, panelId: e })
    );
  });
}
function Os({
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
  const p = !!c, m = Ra(c), v = Na({
    disabled: s
  }), w = _(null), y = Pa(w, a), {
    getPanelStyles: g,
    id: k,
    orientation: T,
    registerPanel: M,
    updatePanelProps: R
  } = Ia(), I = d !== null, P = jn(
    (L, D, F) => {
      d == null || d(L, c, F);
    }
  );
  Jt(() => {
    const L = w.current;
    if (L !== null) {
      const D = {
        element: L,
        id: m,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: I ? P : void 0,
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
      return M(D);
    }
  }, [
    i,
    n,
    r,
    o,
    I,
    m,
    p,
    l,
    u,
    P,
    M,
    v
  ]), O(() => {
    R(m, { disabled: s });
  }, [s, m, R]), CM(m, f);
  const E = () => {
    const L = g(k, m);
    if (L)
      return JSON.stringify(L);
  }, x = Vt(
    (L) => Ma(k, L),
    E,
    E
  );
  let N;
  return x ? N = JSON.parse(x) : o !== void 0 ? N = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : N = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...S,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: y,
      style: {
        ...OM,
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
            ...b,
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
Os.displayName = "Panel";
const OM = {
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
function DM({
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
    s = Wt({
      layout: Qn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Wt({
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
function gf({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Ra(s), l = Na({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, b] = A("inactive"), [S, p] = A(!1), m = _(null), v = Pa(m, o), {
    disableCursor: w,
    id: y,
    orientation: g,
    registerSeparator: k,
    updateSeparatorProps: T
  } = Ia(), M = g === "horizontal" ? "vertical" : "horizontal";
  Jt(() => {
    const P = m.current;
    if (P !== null) {
      const E = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: P,
        id: c
      }, x = k(E), N = mM(
        (D) => {
          b(
            D.next.state !== "inactive" && D.next.hitRegions.some(
              (F) => F.separator === E
            ) ? D.next.state : "inactive"
          );
        }
      ), L = Ma(
        y,
        (D) => {
          const { derivedPanelConstraints: F, layout: z, separatorToPanels: U } = D.next, q = U.get(E);
          if (q) {
            const X = q[0], Z = q.indexOf(X);
            d(
              DM({
                layout: z,
                panelConstraints: F,
                panelId: X.id,
                panelIndex: Z
              })
            );
          }
        }
      );
      return () => {
        N(), L(), x();
      };
    }
  }, [y, c, k, l]), O(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let R;
  n && !w && (R = "not-allowed");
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
        S ? I = "focus" : I = f;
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
      onBlur: () => p(!1),
      onFocus: () => p(!0),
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
gf.displayName = "Separator";
const Aa = 30, _a = 65, er = 50, BM = 100 - _a, FM = 100 - Aa;
function zM(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(_a, Math.max(Aa, t)) : er;
}
function $a(e) {
  return 100 - e;
}
function nn(e) {
  return `${e}%`;
}
const La = "reader-document", tr = "reader-assistant", yf = "retainpdf.reader.ai-split-layout.v1", HM = {
  [La]: $a(er),
  [tr]: er
};
function Ca(e) {
  const t = zM(e == null ? void 0 : e[tr]);
  return {
    [La]: $a(t),
    [tr]: t
  };
}
function UM() {
  try {
    const e = JSON.parse(localStorage.getItem(yf) || "null");
    return Ca(e);
  } catch {
    return HM;
  }
}
function jM(e) {
  try {
    localStorage.setItem(yf, JSON.stringify(Ca(e)));
  } catch {
  }
}
function Uo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Ca(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[tr]}vw`
  );
}
function qM() {
  const e = _(null), [t] = A(UM);
  _e(() => {
    const o = e.current;
    return Uo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = $((o) => {
    Uo(e.current, o);
  }, []), r = $((o, s) => {
    Uo(e.current, o), s.isUserInteraction && jM(o);
  }, []);
  return /* @__PURE__ */ C(
    pf,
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
          Os,
          {
            id: La,
            defaultSize: nn($a(er)),
            minSize: nn(BM),
            maxSize: nn(FM)
          }
        ),
        /* @__PURE__ */ h(
          gf,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Os,
          {
            id: tr,
            defaultSize: nn(er),
            minSize: nn(Aa),
            maxSize: nn(_a)
          }
        )
      ]
    }
  );
}
function WM({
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
  return /* @__PURE__ */ C("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ C("span", { className: "reader-error-notice-text", children: [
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
function KM({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(WM, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ C(Ne, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ h(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function VM(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function XM(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function YM() {
  const [e, t] = A(!1), n = vl(), r = _(null), o = Xt(), s = K(() => [...Jg, ...zw(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || VM(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(Ll, { ...xe, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ C(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ C("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: a.title }),
            /* @__PURE__ */ h("ul", { children: a.items.map((i) => /* @__PURE__ */ C("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: XM(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const JM = ["source", "sideBySide", "translated"], GM = { source: "", translated: "", sideBySide: "" };
function ZM(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Br(e.sourceUrl), n = Br(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return fm({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function QM(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? ZM(e) : GM,
    [e]
  ), o = K(
    () => JM.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = $(async (a) => {
    if (!e) return;
    const i = Br(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? dm(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await hm(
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
        mm(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const ex = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function tx(e) {
  const t = Xe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = QM(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = eh[i], l = Br(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : th(i, r);
    return /* @__PURE__ */ C(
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
          /* @__PURE__ */ h(Ch, { ...xe, "aria-hidden": !0 }),
          /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
              "下载",
              ex[i],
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
const nx = "retainpdf:reader:bookmarks:v1:", rx = 200;
function Oa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function bf(e) {
  const t = `${e || ""}`.trim();
  return t ? `${nx}${t}` : "";
}
function ox(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function qn(e, t = Oa()) {
  const n = bf(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = ox(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Ds = /* @__PURE__ */ new Set();
function sx(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ds.add(n), () => {
    Ds.delete(n);
  };
}
function Bs(e, t, n) {
  const r = bf(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, rx);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Ds]) s(e);
  return o;
}
function ax(e, t, n = "", { storage: r = Oa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = qn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Bs(e, s.filter((i) => i.page !== a), r) : Bs(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function ix(e, t, n = Oa()) {
  return Bs(e, qn(e, n).filter((r) => r.page !== t), n);
}
function wf(e, t) {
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
function yo(e, t) {
  const [n, r] = A(() => qn(e));
  O(() => (r(qn(e)), sx(e, () => r(qn(e)))), [e]);
  const o = $((a) => {
    r(ax(e, a, wf(t, a)));
  }, [e, t]), s = $((a) => r(ix(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function cx({ filled: e }) {
  return e ? /* @__PURE__ */ h(Oh, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(Dh, { ...xe, "aria-hidden": !0 });
}
function lx({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = yo(e, o);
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
      children: /* @__PURE__ */ h(cx, { filled: l })
    }
  ) });
}
const Kc = ["ask", "annotations"];
function ux(e) {
  const t = (n) => {
    const r = Kc.indexOf(n.id);
    return r < 0 ? Kc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const nr = Kt(null), dx = ["ink", "ask"];
function Wn({
  place: e,
  active: t = null,
  extensions: n = go,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? ux(n) : n, [i, c] = A(null), l = Xt(), u = Mt(nr), d = e === "compare" || u == null ? void 0 : u.part, f = (w) => !d || d === "list" || !!o || dx.includes(w) === (d === "bar"), b = (w) => {
    var y;
    return (((y = l.find((g) => g.id === w)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, S = () => c(null), p = (() => {
    if (!i) return null;
    for (const { id: w } of a)
      for (const y of b(w)) {
        if (`${w}:${y.key}:popup` === i && y.popup) return y.popup(S);
        if (`${w}:${y.key}:dropdown` === i && y.dropdown) return y.dropdown(S);
      }
    return null;
  })(), m = _(null);
  O(() => {
    if (!i) return;
    const w = (g) => {
      var k;
      (k = m.current) != null && k.contains(g.target) || S();
    }, y = (g) => {
      g.key === "Escape" && S();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const v = a.map((w) => {
    const y = b(w.id), g = e === "side" && !o ? Sa([w]).filter(({ outside: k }) => !d || d === "list" || k === (d === "bar")) : [];
    return !y.length && !g.length ? null : /* @__PURE__ */ C(Jr, { children: [
      y.map((k) => {
        var R;
        const T = `${w.id}:${k.key}`, M = k.Icon;
        return /* @__PURE__ */ C("span", { className: "reader-bar-tool-group", "data-has-dropdown": k.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            $t,
            {
              name: d && d !== "bar" ? k.label : void 0,
              note: (R = s == null ? void 0 : s[k.key]) == null ? void 0 : R.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": k.label,
              title: (s == null ? void 0 : s[k.key]) ?? (k.title || k.label),
              disabled: !!(s != null && s[k.key]),
              "aria-pressed": !!k.pressed || i === `${T}:popup`,
              "aria-expanded": k.popup ? i === `${T}:popup` : void 0,
              "data-bar-tool": k.key,
              onClick: () => {
                var I, P;
                if (k.popup) {
                  c((E) => E === `${T}:popup` ? null : `${T}:popup`);
                  return;
                }
                (I = k.onClick) == null || I.call(k), S(), (P = u == null ? void 0 : u.close) == null || P.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(es, { ...Fr, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(M, { ...xe, "aria-hidden": !0 })
            }
          ),
          k.dropdown ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${k.label}：选项`,
              title: `${k.label}的选项`,
              "aria-expanded": i === `${T}:dropdown`,
              "data-bar-tool-caret": k.key,
              onClick: () => c((I) => I === `${T}:dropdown` ? null : `${T}:dropdown`),
              children: /* @__PURE__ */ h(es, { ...Fr, "aria-hidden": !0 })
            }
          ) : null
        ] }, T);
      }),
      g.length ? /* @__PURE__ */ h(rM, { active: t, tabs: g, named: !!d && d !== "bar" }) : null
    ] }, w.id);
  }).filter(Boolean);
  return v.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    v,
    p ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: p }) : null
  ] }) : null;
}
function fx(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Vc({ close: e, ...t }) {
  var a, i;
  const n = Xe(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      $t,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: fx(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Bh, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Fh, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(zh, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function hx({ mode: e = "compare", ...t }) {
  var d;
  const n = Xe(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Dt, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Mp(r), i = s ? !s.shut && s.zoom > 0.86 : r > Yl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < ro - 1e-3, l = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : l ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(jr(r, -1)),
        children: /* @__PURE__ */ h(Il, { ...xe, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ C(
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
        onClick: () => s ? s.onZoom(1) : o(jr(r, 1)),
        children: /* @__PURE__ */ h(Al, { ...xe, "aria-hidden": !0 })
      }
    )
  ] });
}
function mx({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = A(!1), [a, i] = A(`${e}`);
  O(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(iu(l, n));
  };
  return o ? /* @__PURE__ */ C(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (l) => {
        l.preventDefault(), c();
      },
      children: [
        /* @__PURE__ */ h(
          eo,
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
        /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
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
const px = 14;
function gx(e, t, n) {
  return t + 2 * (Math.max(e, n) + px);
}
function yx(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function bx(e, t) {
  const [n, r] = A(0), o = _([]);
  _e(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = gx(c("start"), c("center"), c("end")), r(yx(n, o.current, i.clientWidth));
  }, a = _(s);
  return a.current = s, _e(() => {
    a.current();
  }), _e(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
const wx = 72, vx = 2e3, kx = 24, Xc = 0.08;
function Sx(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Xc, right: o - (o - r) * Xc }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function Tx(e) {
  return e >= kx ? !1 : e <= -40 ? !0 : null;
}
function Ex(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(ir())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return Sx({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function Mx(e) {
  const [t, n] = A(!0), [r, o] = A(""), s = _({ near: !1, keyboard: !1, since: 0 });
  return O(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = s.current;
    c.since = performance.now();
    let l = i.getBoundingClientRect().bottom;
    const u = () => {
      l = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, b = !0;
    const S = (g) => {
      b = g, n(g);
    }, p = (g) => {
      const k = g.target;
      if (!(k instanceof HTMLElement) || !k.classList.contains(Gs)) return;
      const T = { top: k.scrollTop, height: k.scrollHeight }, M = d;
      if (d = T, !M || M.height !== T.height) return;
      const R = T.top - M.top;
      f = Math.sign(R) === Math.sign(f) ? f + R : R;
      const I = Tx(f);
      I !== null && (I ? S(!0) : !c.near && !c.keyboard && performance.now() - c.since >= vx && (b && o(Ex(a, i).join(" ")), S(!1)));
    }, m = (g) => {
      g.pointerType !== "touch" && (c.near = l - g.clientY < wx, c.near && S(!0));
    }, v = () => {
      c.near = !1;
    }, w = (g) => {
      c.keyboard = g.target instanceof Element && g.target.matches(":focus-visible"), c.keyboard && S(!0);
    }, y = () => {
      c.keyboard = !1;
    };
    return a.addEventListener("focusin", w), a.addEventListener("focusout", y), a.addEventListener("pointerdown", y), i.addEventListener("scroll", p, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", v), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", w), a.removeEventListener("focusout", y), a.removeEventListener("pointerdown", y), i.removeEventListener("scroll", p, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", v), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function xx(e) {
  var p;
  const t = Xe(), n = bn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (p = e.book) != null && p.on ? e.book : null, l = _(null), u = _(null), d = bx(l, c ? "book" : "pages"), { shown: f, covering: b } = Mx(l), S = /* @__PURE__ */ h(hx, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, "data-revealed": f || c ? "true" : "false", children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", "data-fades": b.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        lx,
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
    /* @__PURE__ */ C("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(qs, { ...xe, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(mx, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Nl, { ...xe, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(Vc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? S : null
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", "data-fades": b.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(nr.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(_w, { children: (m) => /* @__PURE__ */ C(Ne, { children: [
        d > 1 ? S : null,
        /* @__PURE__ */ h(Vc, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(nr.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h($t, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var v, w;
          m(), (w = (v = u.current) == null ? void 0 : v.querySelector("button")) == null || w.click();
        }, children: /* @__PURE__ */ h(Ll, { ...xe, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(YM, {}) })
    ] })
  ] });
}
function Yc(e) {
  var t, n;
  return eu(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Rx(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Yc(Ge(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Yc(Ge(e))
    });
  }, [e]), O(() => {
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
const Fs = "download-toast";
function Px({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Nx(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Go.dismiss(Fs);
    return;
  }
  Go.custom(
    () => /* @__PURE__ */ h(Px, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Fs, duration: 1 / 0 }
  );
}
function Ix() {
  const e = $((t) => {
    t && (t.setState = Nx, t.hide = () => Go.dismiss(Fs));
  }, []);
  return /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h(hh, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Jc = { itemId: null, origin: null };
function Ax() {
  let e = Jc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Jc : { itemId: n, origin: r };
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
const Gc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, _x = [];
function $x({
  open: e,
  onToggle: t,
  children: n
}) {
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ h(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: "在全文搜索，书签（⌘F）", onClick: t, children: /* @__PURE__ */ h(_l, { ...xe, "aria-hidden": !0 }) }),
    n
  ] });
}
function Lx({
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
  const S = ((P = Xe()) == null ? void 0 : P.regions) ?? _x, p = K(() => Ty(S, a), [S, a]), m = a && b ? b.count(a) : 0, [v, w] = A(-1);
  O(() => w(-1), [a]);
  const y = _(null), g = _(null), k = _(n);
  k.current = n, O(() => {
    if (c) return;
    const E = (N) => {
      var D, F;
      const L = N.target;
      !L || (D = g.current) != null && D.contains(L) || (F = L.closest) != null && F.call(L, ".reader-finder-toggles, [data-finder-toggle]") || k.current();
    }, x = (N) => {
      N.key === "Escape" && k.current();
    };
    return document.addEventListener("pointerdown", E, !0), document.addEventListener("keydown", x), () => {
      document.removeEventListener("pointerdown", E, !0), document.removeEventListener("keydown", x);
    };
  }, [c]);
  const T = _(null);
  O(() => {
    var E;
    e === "search" && ((E = y.current) == null || E.focus());
  }, [e, i]), O(() => {
    var E, x, N;
    e === "search" && v >= 0 && ((N = (x = (E = T.current) == null ? void 0 : E.querySelector('[aria-current="true"]')) == null ? void 0 : x.scrollIntoView) == null || N.call(x, { block: "nearest" }));
  }, [e, v]);
  const M = (E) => {
    const x = p[E];
    x && (w(E), r(x.itemId));
  }, R = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], I = R.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: g, className: "reader-finder", "data-finder-tab": I, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Gc[I]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: R.map((E) => /* @__PURE__ */ C(G, { className: "reader-finder-tab", role: "tab", "aria-selected": I === E, onClick: () => t(E), children: [
        Gc[E],
        E === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, E)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 }) })
    ] }),
    I === "bookmarks" ? l : I === "visited" ? u : I === "issues" ? d : null,
    I !== "search" ? null : /* @__PURE__ */ C(Ne, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          eo,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (E) => s(E.target.value),
            onKeyDown: (E) => {
              xu(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), M(Ey(v, p.length, E.shiftKey))) : E.key === "Escape" && (E.preventDefault(), c ? E.currentTarget.blur() : n())), E.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: p.length === 0 ? "没有找到" : `${v >= 0 ? `第 ${v + 1} / ` : ""}${p.length >= 200 ? "200+ 处，只列前 200 处" : `${p.length} 处`}${v < 0 ? "，回车跳到第一处" : ""}` }) : null,
        m ? /* @__PURE__ */ C(G, { className: "reader-finder-notes", onClick: () => b == null ? void 0 : b.open(a), children: [
          "笔记里有 ",
          m,
          " 处"
        ] }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: T, className: "reader-finder-list", children: p.map((E, x) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": x === v ? "true" : void 0, onClick: () => M(x), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          E.snippet.slice(0, E.at),
          /* @__PURE__ */ h("mark", { children: E.snippet.slice(E.at, E.at + E.length) }),
          E.snippet.slice(E.at + E.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: E.page })
      ] }) }, E.itemId)) })
    ] })
  ] });
}
const Cx = { part: "bar" };
function Ox({ active: e, margins: t = !1, issues: n }) {
  const r = Xe(), o = _(null), s = ga(Xt()), a = _T(o, [r == null ? void 0 : r.userZoom, r == null ? void 0 : r.spread, r == null ? void 0 : r.mountSource, r == null ? void 0 : r.mountTranslated, r == null ? void 0 : r.shellWidth, !!(r != null && r.toggleDocDark)].join(), t && s), [i, c] = A(!1), l = K(() => ({ part: a ? "list" : "more", close: () => c(!1) }), [a]);
  return O(() => {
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
  }, [i]), /* @__PURE__ */ C("div", { ref: o, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": a ? "true" : void 0, "data-open": i ? "true" : void 0, children: [
    a ? null : /* @__PURE__ */ h(nr.Provider, { value: Cx, children: /* @__PURE__ */ h(Wn, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      G,
      {
        className: a ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: a ? "面板和下载" : "Markdown、白板、下载",
        "aria-expanded": i,
        "aria-pressed": i || !!e,
        onClick: () => c((u) => !u),
        children: a ? /* @__PURE__ */ h(qs, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(El, { ...xe, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ C(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !i,
        onClick: (u) => {
          u.target.closest("button:not([aria-expanded])") && c(!1);
        },
        children: [
          /* @__PURE__ */ h(nr.Provider, { value: l, children: /* @__PURE__ */ h(Wn, { place: "side", active: e }) }),
          n != null && n.count ? /* @__PURE__ */ h($t, { className: "reader-panel-toggle", name: `译文待改 ${n.count} 处`, onClick: n.open, children: /* @__PURE__ */ h(xl, { ...xe, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(tx, {})
        ]
      }
    )
  ] });
}
const Zc = 4, Dx = 0.25;
function Bx(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Zc ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * Dx) && s.push(i);
  const a = s.filter((i) => i <= t + Zc).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const Fx = 4e3;
function zx({ next: e, onDone: t }) {
  const n = _(null);
  O(() => {
    const a = setTimeout(t, Fx), i = (c) => {
      var l;
      (l = n.current) != null && l.contains(c.target) || t();
    };
    return document.addEventListener("pointerdown", i, !0), document.addEventListener("scroll", t, { capture: !0, passive: !0 }), () => {
      clearTimeout(a), document.removeEventListener("pointerdown", i, !0), document.removeEventListener("scroll", t, { capture: !0 });
    };
  }, [e, t]);
  const { icon: r, label: o, onSelect: s } = e.action;
  return /* @__PURE__ */ h("div", { ref: n, className: "reader-selection-bar", "data-aside": e.aside ? "true" : void 0, role: "toolbar", "aria-label": "刚高亮的", style: { left: e.left, top: e.top }, children: /* @__PURE__ */ C(G, { className: "reader-selection-action", onClick: () => {
    t(), s();
  }, children: [
    /* @__PURE__ */ h(r, { ...Le, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { children: o })
  ] }) });
}
function Hx({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return O(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ C(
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
        /* @__PURE__ */ C(
          G,
          {
            className: "reader-selection-action",
            title: vd ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ba(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Zo, { ...Le, "aria-hidden": !0 }) : /* @__PURE__ */ h(Rl, { ...Le, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? js;
          return /* @__PURE__ */ C(
            G,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(s), s.onSelect();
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
const Ux = ".textLayer", Qc = 8, jx = 36, el = 56, qx = 56, Wx = 28, Kx = 18, Vx = 54;
function vf(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Xx(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Yx(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Jx(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function tl(e, t) {
  const n = vf(e), r = n == null ? void 0 : n.closest(Ux), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Xx(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = R0(Yx(c), a - i);
  if (!l) return null;
  const u = Jx(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Gx(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = tl(t.startContainer, "start"), r = tl(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Zx(e, t, n) {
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
  const a = Bx(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - Kx;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= Vx ? i : null;
}
function Qx({ menuItemsAt: e }) {
  const t = _(null), n = _(!1), r = _(!1), o = _(0), s = _(e);
  s.current = e;
  const [a, i] = A(null), [c, l] = A(null), u = $(() => l(null), []), d = _(null), f = _(null), b = $(() => {
    var x;
    o.current = 0;
    const p = t.current;
    if (!p) return;
    const m = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null, v = hd(m), w = v.length && m ? Ut(vf(m.getRangeAt(0).startContainer)) : null, y = w ? v.flatMap((N) => w.project(N) ?? []) : v, g = w ? [] : y, k = p.getBoundingClientRect();
    for (; p.children.length > g.length; ) p.lastElementChild.remove();
    if (g.forEach((N, L) => {
      const D = p.children[L] ?? p.appendChild(document.createElement("div"));
      D.className = "reader-selection-band", D.style.left = `${N.left - k.left}px`, D.style.top = `${N.top - k.top}px`, D.style.width = `${N.right - N.left}px`, D.style.height = `${N.bottom - N.top}px`;
    }), !n.current) return;
    const T = zt(m);
    if (!T || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const M = y[0], R = y[y.length - 1], I = (Math.min(...y.map((N) => N.left)) + Math.max(...y.map((N) => N.right))) / 2 - k.left, P = M.top - k.top - Qc - jx, E = w ? null : Zx(T.layer, M.left, f);
    i((N) => {
      var z;
      const L = N && N.text === T.text ? N.actions : s.current({
        target: T.layer,
        clientX: (v[0].left + v[0].right) / 2,
        clientY: (v[0].top + v[0].bottom) / 2,
        page: T.page
      }).filter((U) => U.inSelectionBar), D = E !== null;
      let F = { left: 0, top: 0 };
      if (D) {
        const U = (L.length + 1) * Wx, q = (M.top + M.bottom) / 2 - k.top;
        F = { left: E - k.left, top: Math.min(Math.max(q - U / 2, el), k.height - U - qx) };
      } else {
        const U = ((z = d.current) == null ? void 0 : z.offsetWidth) || 220;
        F = { left: Math.min(Math.max(I, U / 2 + 8), k.width - U / 2 - 8), top: P >= el ? P : R.bottom - k.top + Qc };
      }
      return N && N.text === T.text && N.aside === D && Math.abs(N.left - F.left) < 0.5 && Math.abs(N.top - F.top) < 0.5 ? N : { aside: D, ...F, text: T.text, page: T.page, pane: T.pane, actions: L };
    });
  }, []), S = $(() => {
    o.current || (o.current = requestAnimationFrame(b));
  }, [b]);
  return O(() => {
    const p = t.current, m = p == null ? void 0 : p.parentElement, v = p == null ? void 0 : p.closest(`.${Vl}`);
    if (!p || !m) return;
    const w = () => {
      v && delete v.dataset.selectPane;
    }, y = (M) => {
      var P, E, x;
      const R = M.target;
      if (R && ((P = d.current) != null && P.contains(R))) return;
      n.current = !1, i(null);
      const I = (x = (E = R == null ? void 0 : R.closest) == null ? void 0 : E.call(R, `[${Oe}][${De}]`)) == null ? void 0 : x.getAttribute(De);
      r.current = !!(I || Ut(R)) && M.button === 0, v && I && M.button === 0 && (v.dataset.selectPane = I);
    }, g = (M) => {
      var P;
      w();
      const R = r.current;
      if (r.current = !1, M.button !== 0 || !R) return;
      const I = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      zt(I) && (Gx(I), n.current = !0, S());
    }, k = (M) => {
      const R = zt();
      !R || !M.clipboardData || (M.clipboardData.setData("text/plain", R.text), M.preventDefault(), so({ text: R.text, page: R.page, pane: R.pane }));
    }, T = (M) => {
      M.key === "Escape" && n.current && (M.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", S), document.addEventListener("copy", k), document.addEventListener("keydown", T), m.addEventListener("scroll", S, { capture: !0, passive: !0 }), window.addEventListener("resize", S), () => {
      w(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", S), document.removeEventListener("copy", k), document.removeEventListener("keydown", T), m.removeEventListener("scroll", S, { capture: !0 }), window.removeEventListener("resize", S);
    };
  }, [S]), /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      Hx,
      {
        ref: d,
        bar: a,
        onDone: (p) => {
          n.current = !1, i(null), l(p.then ? { aside: a.aside, left: a.left, top: a.top, action: p.then } : null);
        }
      }
    ) : null,
    c && !a ? /* @__PURE__ */ h(zx, { next: c, onDone: u }) : null
  ] });
}
function eR(e) {
  const [t, n] = A([]);
  return O(() => {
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
function tR(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const nR = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, rR = ["failed", "content", "layout"];
function oR(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function sR(e, t, n) {
  const r = eR(e), [o, s] = A(-1);
  O(() => s(-1), [r]);
  const a = $((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || oR(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: b } = i.current, S = tR(u, d, f, l.shiftKey);
      S < 0 || (l.preventDefault(), b(S));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function aR({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = qe(a), c = Us(a, r), l = [];
  return o && oo(i) && l.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), c && l.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      bu(c).then((u) => {
        u && so({ text: c, page: n, pane: r });
      });
    }
  }), s && l.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), l;
}
function iR(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function cR(e) {
  var r, o;
  if (e.shiftKey || iR(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Gs}`)) && !Ut(t)) return null;
  const n = Number((o = (r = Zn(e).target) == null ? void 0 : r.closest(`[${Oe}]`)) == null ? void 0 : o.getAttribute(Oe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const lR = [];
function uR({
  menu: e,
  onClose: t,
  blockActions: n = lR,
  actions: r,
  sections: o
}) {
  const s = _(null);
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
  }, [e, t]), _e(() => {
    const l = s.current;
    if (!l) return;
    const u = l.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    u > 0 && (l.style.left = `${Math.max(8, l.offsetLeft - u)}px`);
  }, [e]), !e) return null;
  const a = 380, i = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), c = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (r.length ? 40 : 0) - (n.length ? 40 : 0)));
  return /* @__PURE__ */ C("div", { ref: s, className: "reader-ink-menu", style: { left: i, top: c }, "data-ink-menu": "true", children: [
    [["这一段", n], ["书页", r]].map(([l, u]) => u.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": l, children: u.map((d) => /* @__PURE__ */ C(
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
    o.map((l) => /* @__PURE__ */ h(Jr, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function dR({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const kf = "retainpdf:reader:doc-theme:v1", nl = "data-reader-doc";
function Sf() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function fR(e = Sf()) {
  try {
    return (e == null ? void 0 : e.getItem(kf)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function hR(e, t = Sf()) {
  try {
    t == null || t.setItem(kf, e);
  } catch {
  }
}
function rl(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(nl, "dark") : t.removeAttribute(nl));
}
function mR() {
  const [e, t] = A(() => fR());
  O(() => {
    rl(e);
  }, [e]), O(() => () => rl("light"), []);
  const n = $(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return hR(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function pR({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = yo(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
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
function gR({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    rR.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          nR[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(G, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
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
function yR(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function bR(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function wR({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = yR(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        G,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ C("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                bR(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function vR({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  var y;
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: b } = e, S = Xe(), p = bn(), m = (p == null ? void 0 : p.currentPage) ?? 1, v = n.issues.length, w = (y = Xt().find(({ contribution: g }) => g.noteList)) == null ? void 0 : y.contribution.noteList;
  return /* @__PURE__ */ h(Ne, { children: s ? /* @__PURE__ */ h(
    Lx,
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
        pR,
        {
          scope: t,
          regions: S == null ? void 0 : S.regions,
          currentPage: m,
          numPages: (p == null ? void 0 : p.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        wR,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: v ? /* @__PURE__ */ h(gR, { nav: n }) : void 0,
      issueCount: v,
      notes: w ? { count: w.count, open: w.search } : void 0
    }
  ) : null });
}
function kR({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ne, { children: n ? /* @__PURE__ */ h(
    fT,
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
function SR(e) {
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
const TR = 720;
function ER(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= TR;
}
function MR(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function xR(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = A(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = SR({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Cg({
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
  const d = _(null);
  return O(() => {
    d.current !== e.viewStateKey && Bg({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function RR(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Og(e.liveTranslation), i = $(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = A(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && Fg({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = K(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
const Tf = 36, ol = 0.2;
function PR(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * ol, bottom: c - (c - i) * ol, width: l })), o = Math.min(n, t + Tf);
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
const NR = ".reader-layout-line, .textLayer span:not(.markedContent)";
function IR(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(NR)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Tf ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Ef = 240, AR = 9, _R = 96, $R = 84, Mf = ".reader-margin, .reader-split, .reader-text-hover-layer";
function zs(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function sl(e, t) {
  zs(t);
  for (const n of e.children) {
    if (n.matches(Mf)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function LR({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = _(null), l = _(null), u = _(null), [d, f] = A(null), [b, S] = A(0), [p, m] = A({ left: 0, width: 0 }), v = o ? 0 : b;
  _e(() => {
    var I;
    const g = (I = c.current) == null ? void 0 : I.parentElement, k = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !k) return;
    const T = t ? t.y * n : e * n + AR;
    f(PR(IR(g, T), T, n));
    const M = g.getBoundingClientRect(), R = k.getBoundingClientRect();
    m({ left: R.left - M.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), _e(() => {
    const g = l.current;
    if (!g || d === null) return;
    const k = () => S(g.offsetHeight), T = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const M = new ResizeObserver(k);
    return M.observe(g), () => {
      cancelAnimationFrame(T), M.disconnect();
    };
  }, [d]), _e(() => {
    var R;
    const g = (R = c.current) == null ? void 0 : R.parentElement, k = u.current;
    if (!g || !k || d === null) return;
    if (sl(g, k), typeof MutationObserver > "u") return () => zs(k);
    let T = 0;
    const M = new MutationObserver((I) => {
      T || I.every(({ target: P }) => {
        var E;
        return P === g || ((E = P instanceof Element ? P : P.parentElement) == null ? void 0 : E.closest(Mf));
      }) || (T = requestAnimationFrame(() => {
        T = 0, sl(g, k);
      }));
    });
    return M.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), M.disconnect(), zs(k);
    };
  }, [d]);
  const w = _(i);
  w.current = i, _e(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${v}px)`, w.current({ at: d, height: v }));
  }, [d, v]), _e(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), w.current(null);
    };
  }, []);
  const y = d !== null && b > 0 && !o;
  return O(() => {
    if (!y) return;
    const g = setTimeout(() => {
      var E, x;
      const k = (E = c.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), T = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!k || !T) return;
      const M = k.getBoundingClientRect(), R = T.bottom - (M.bottom - $R), I = T.top - M.top - _R, P = I < 0 ? I : Math.min(R, I);
      (P > 0 || I < 0) && k.scrollBy({ top: P, behavior: "smooth" });
    }, Ef);
    return () => clearTimeout(g);
  }, [y]), /* @__PURE__ */ C(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: p.left, width: p.width, height: v }, children: /* @__PURE__ */ C(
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
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": v ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const rn = 22, al = 3, CR = 14, OR = 8, il = { start: -12, lane: 4, end: 21 }, DR = Lr(0);
function BR(e, t, n) {
  const [r, o] = A(DR);
  return _e(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = fo(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${lt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => Zh(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function FR(e) {
  const t = _(null), [n, r] = A(0);
  return _e(() => {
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
function zR(e, t) {
  const [n, r] = A(() => /* @__PURE__ */ new Map()), o = _(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, _e(() => {
    o.current();
  }), O(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function HR(e) {
  const t = _(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Ef + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const UR = 18;
function jR(e, t, n, r) {
  const o = _({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var b, S;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((S = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : S.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: p, foot: m }) => u >= p * o.current.height - 2 && u <= Math.max(p * o.current.height + UR, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((p) => p.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function qR({ entries: e, height: t, width: n, names: r = !1, onListed: o }) {
  const s = _(null), { room: a, side: i, width: c } = BR(s, n, r), l = new Map(e.filter(Un).map(({ key: T }, M) => [T, M + 1])), u = e.find((T) => T.open) ?? null, d = a === "wide" ? (u == null ? void 0 : u.key) ?? null : null, [f, b] = FR(d), S = zR(s, a === "wide"), p = a === "split", [m, v] = A(null), w = HR(p ? u : null), [y, g] = A(null);
  jR(s, p, e, t);
  const k = K(() => {
    const T = e.map(({ key: R, y: I }) => ({
      key: R,
      at: Math.max(0, Math.round(I * t) - al),
      height: R === d ? Math.max(rn, b) + CR : a === "wide" ? Math.max(rn, S.get(R) ?? rn) + OR : rn
    })), M = p && y ? T.findIndex(({ key: R }) => R === (w == null ? void 0 : w.key)) : -1;
    return y && M >= 0 ? _v(T, { at: y.at, gap: y.height, open: M }) : d ? ji(T, d) : $v(ji(T), T, t);
  }, [e, t, d, b, p, y, w == null ? void 0 : w.key, a, S]);
  return /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ C(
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
          a === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: T, y: M }) => /* @__PURE__ */ h("path", { "data-open": T === d ? "true" : void 0, "data-over": T === m ? "true" : void 0, d: Lv(M * t + rn / 2 - al, (k.get(T) ?? 0) + rn / 2, { ...il, end: il.end - ((l.get(T) ?? 0) > 9 ? 7 : 0) }) }, T)) }) : null,
          e.map((T) => {
            const { key: M, kind: R, title: I, meta: P, label: E, away: x, toggle: N } = T, L = !!o && a !== "split" && Un(T) && !T.fresh && !T.stays, D = T.open && !L && (Gn(a) || !x);
            return /* @__PURE__ */ C("div", { className: "reader-margin-item", "data-margin-key": M, "data-kind": R, "data-open": D ? "true" : void 0, style: { top: k.get(M) }, onPointerEnter: () => v(M), onPointerLeave: () => v(null), children: [
              Un(T) ? /* @__PURE__ */ C(
                G,
                {
                  className: "reader-margin-head",
                  "aria-expanded": D,
                  "aria-label": E,
                  title: a === "wide" ? void 0 : E,
                  onPointerDown: (F) => F.stopPropagation(),
                  onClick: () => L ? o(M) : !Gn(a) && x ? x() : N(!D),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: l.get(M) }),
                    a === "wide" && !D && !L ? /* @__PURE__ */ C("span", { className: "reader-margin-line", children: [
                      I,
                      P ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: P }) : null
                    ] }) : null
                  ]
                }
              ) : null,
              D && !p ? /* @__PURE__ */ h(
                "div",
                {
                  ref: a === "wide" ? f : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (F) => F.stopPropagation(),
                  onKeyDown: (F) => {
                    F.key === "Escape" && (F.stopPropagation(), N(!1));
                  },
                  children: T.body(a !== "wide")
                }
              ) : null
            ] }, M);
          })
        ]
      }
    ),
    p && w ? /* @__PURE__ */ h(
      LR,
      {
        y: w.y,
        foot: w.foot,
        height: t,
        kind: w.kind,
        closing: !u,
        onClose: () => w.toggle(!1),
        onGap: g,
        children: w.body(!1)
      },
      w.key
    ) : null
  ] });
}
function WR(e, t, n = !1) {
  var a, i;
  const r = pa(e);
  if (!r.length) return [];
  const o = (i = (a = e.find(({ contribution: c }) => {
    var l;
    return (l = c.noteList) == null ? void 0 : l.open;
  })) == null ? void 0 : a.contribution.noteList) == null ? void 0 : i.point, s = !n && e.some(({ contribution: c }) => c.rulerNames);
  return [{
    id: "margin",
    render: ({ page: c, pane: l, width: u, height: d }) => {
      if (n && !t && l === "source") return null;
      const f = Tk(r, c, l, t || n);
      return f.length ? /* @__PURE__ */ h(qR, { entries: f, width: u, height: d, names: s, onListed: o }) : null;
    }
  }];
}
function KR({ page: e, onRemove: t }) {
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
function VR(e, t) {
  const { bookmarks: n, remove: r } = yo(e);
  return K(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(KR, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function XR() {
  const [e] = A($w), t = jw(e), n = Bw(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function YR(e, t, n) {
  const r = _(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function JR(e, t, {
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
  goToPage: p,
  notesPin: { kept: m, set: v, hidden: w },
  journal: y
}) {
  const { session: g, panes: k } = e, T = _(e.currentPage);
  T.current = e.currentPage;
  const M = $(() => T.current, []), R = (y == null ? void 0 : y.history.back.at(-1)) ?? null, I = y == null ? void 0 : y.step, P = K(() => ({ back: R, goBack: () => {
    I == null || I("back");
  } }), [R, I]), E = K(() => ({
    documentId: g.documentId || "",
    jobId: g.jobId,
    title: g.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: g.regions,
    metadata: g.readerMetadata,
    bookmarks: r,
    pageCount: k.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: p ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: S,
    notesPin: { on: e.shell.notesRoom > 0, kept: m, fits: Kl(e.shell.shellWidth + e.shell.notesRoom + w), set: v },
    trail: P,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: M,
    translatedPane: b
  }), [
    g.documentId,
    g.jobId,
    g.title,
    n,
    g.regions,
    g.readerMetadata,
    r,
    k.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    p,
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
  ]), { contributionStore: x, contributions: N, reserveRight: L } = t, D = c !== "compare", F = e.shell.notesRoom > 0 && (D || k.mountTranslated), z = VR(e.viewStateKey, D), U = K(
    () => [...Lw(N), ...WR(N, D, F), ...z ? [z] : []],
    [N, D, F, z]
  ), q = K(() => Fw(N), [N]), X = K(() => Dw(N), [N]), Z = K(() => Cw(N), [N]), ne = Ow(N);
  return { readerApi: E, contributionStore: x, contributions: N, pageLayers: U, compareVersion: q, textMarks: X, menuSections: Z, pointerTakenId: ne, reserveRight: L };
}
function GR() {
  try {
    return tt().translationEdit ?? null;
  } catch {
    return null;
  }
}
const ZR = "这本书正在处理（翻译或排版），处理完才能改。", QR = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function eP({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = GR(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Ry(a), l = !t || Kn(t), u = $y(n), [d, f] = A(""), [b, S] = A(null), [p, m] = A(() => /* @__PURE__ */ new Map()), [v, w] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, g] = A(() => /* @__PURE__ */ new Map()), [k, T] = A({ phase: "idle" }), M = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    S(null), M.drafts.clear(), M.generation.current = null, g(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let D = !1;
    return s.resolveOwnerJobId(a).then((F) => {
      D || f(`${F || a}`.trim() || a);
    }).catch(() => {
      D || f(a);
    }), () => {
      D = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let D = !1;
    return s.fetchRevisions(d).then((F) => {
      D || m(Ly(F, u));
    }).catch(() => {
    }), () => {
      D = !0;
    };
  }, [s, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  O(() => {
    if (k.phase === "running") {
      if (!l) {
        R || T({ phase: "running", seenActive: !0 });
        return;
      }
      R && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const I = K(() => {
    const D = new Map(p);
    if (v.renderedAt === u)
      for (const [F, z] of v.edits) D.set(F, z);
    return D;
  }, [p, v, u]), P = $((D) => {
    const F = `${D || ""}`.trim();
    F && S({ itemId: F, page: Py(F) });
  }, []), E = $(() => S(null), []), x = $((D, F) => {
    w((z) => {
      const U = new Map(z.renderedAt === u ? z.edits : []);
      return U.set(D, F), { renderedAt: u, edits: U };
    }), g((z) => new Map(z).set(D, (z.get(D) || 0) + 1));
  }, [u]), N = $(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await s.rerender(a), T({ phase: "running", seenActive: !1 }), await o();
      } catch (D) {
        T({ phase: "failed", message: (D == null ? void 0 : D.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), L = c ? QR : !l || k.phase === "running" || k.phase === "submitting" ? ZR : "";
  return K(() => ({
    available: i,
    blockedReason: L,
    port: s,
    ownerJobId: d,
    target: b,
    select: P,
    close: E,
    memory: M,
    pendingEdits: I,
    savedCounts: y,
    markSaved: x,
    rerender: k,
    startRerender: N
  }), [i, L, s, d, b, P, E, M, I, y, x, k, N]);
}
function tP(e, t) {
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
function nP(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = eP({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = $((f, b) => {
    hu(c, f) && (t === "source" && i("compare"), b != null && b.trim() && l.set(f, b), a(f));
  }, [c, a, t, i, l]);
  tP(s.available ? u : null, n);
  const d = K(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [b, S] of s.savedCounts) f.set(b, (f.get(b) || 0) + S);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const rP = 3e3;
function oP({ documentId: e, ready: t, onMade: n }) {
  const [r, o] = A("idle"), [s, a] = A(""), [i, c] = A(null), [l, u] = A(null), d = _(n);
  d.current = n;
  const f = _(e);
  f.current = e, O(() => {
    o("idle"), a(""), c(null), u(null);
  }, [e]), O(() => {
    var m, v;
    if (!t || !e) return;
    let p = !1;
    return (v = (m = Ct()) == null ? void 0 : m.study) == null || v.pending(e).then((w) => {
      p || !w || (c((y) => y ?? w), o("making"));
    }).catch(() => {
    }), () => {
      p = !0;
    };
  }, [e, t]), O(() => {
    if (!i) return;
    let p = !1, m;
    const v = async () => {
      var y, g;
      const w = await (((g = (y = Ct()) == null ? void 0 : y.study) == null ? void 0 : g.state(i.jobIds)) ?? Promise.resolve("failed")).catch(() => "running");
      if (!p) {
        if (w === "running") {
          m = setTimeout(v, rP);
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
      p = !0, clearTimeout(m);
    };
  }, [i]);
  const b = $(() => {
    var m;
    const p = (m = Ct()) == null ? void 0 : m.study;
    !p || !e || (o("making"), a(""), p.start(e).then((v) => {
      f.current === e && c(v);
    }, (v) => {
      f.current === e && (o("failed"), a((v == null ? void 0 : v.message) || "学习版没生成成"));
    }));
  }, [e]), S = $(() => {
    o((p) => p === "failed" ? "idle" : p), a("");
  }, []);
  return { phase: r, error: s, made: l, start: b, dismiss: S };
}
function sP({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function aP() {
  var t;
  const e = (t = globalThis.document) == null ? void 0 : t.activeElement;
  return !!(e != null && e.closest("input, textarea, [contenteditable='true']"));
}
function iP({ documentId: e, jobId: t, versions: n, page: r, mode: o, translated: s }) {
  var N;
  const a = _(r);
  a.current = r;
  const { currentVersionId: i, loaded: c } = n, [l, u] = A(!1), [d, f] = A(""), [b, S] = A(!1), p = _(0), m = _(!1);
  O(() => {
    p.current += 1, m.current = !1, u(!1), f(""), S(!1);
  }, [e, t]), O(() => {
    o !== "translated" && (m.current = !1);
  }, [o]);
  const v = s && c && !!e && !!((N = Ct()) != null && N.study), w = oP({
    documentId: e,
    ready: v && !n.study,
    onMade: (L) => {
      m.current && !aP() ? k(!0, L) : S(!0), m.current = !1;
    }
  }), y = n.study ?? w.made, g = sP({ study: y, readingVersionId: n.readingVersionId }, t), k = (L, D) => {
    const F = Ct();
    if (!F) return;
    const z = ++p.current;
    u(!0), f(""), S(!1), (async () => {
      const q = i !== D.versionId, X = L ? D.versionId : q ? i : dh(e), Z = await F.resolveJob(e, X);
      if (!Z) throw new Error(L ? "学习版还没生成好。" : "没有能读的译文。");
      return await F.select(e, X), L && q && fh(e, i), Z;
    })().then((q) => {
      var Z, ne;
      if (z !== p.current) return;
      u(!1);
      const X = (Z = globalThis.location) == null ? void 0 : Z.href;
      X && ((ne = globalThis.history) == null || ne.replaceState(globalThis.history.state, "", wd(X, q, a.current)));
    }).catch((q) => {
      z === p.current && (u(!1), f((q == null ? void 0 : q.message) || "换不过去，请稍后再试。"));
    });
  }, { phase: T, start: M, dismiss: R } = w, I = $((L) => {
    if (L || (S(!1), R()), !y) {
      m.current = L, L && T !== "making" && M();
      return;
    }
    L !== g && !l && k(L, y);
  }, [e, y, i, g, l, T, M, R]), P = y ? b && !g ? "fresh" : "ready" : T === "idle" ? "none" : T, E = !!y || v, x = d || w.error;
  return K(() => E ? { on: g, busy: l, error: x, state: P, choose: I } : null, [E, g, l, x, P, I]);
}
const cP = "reader-finder-input";
function lP(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function uP(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!lP(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(cP) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const xf = "retainpdf.reader.sidebar.v1", dP = ["search", "bookmarks", "visited", "issues"], fP = 900;
function hP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(xf)) || "{}");
    return { tab: dP.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function mP(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(xf, JSON.stringify(e));
  } catch {
  }
}
function pP() {
  const e = `(min-width: ${fP}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function gP(e, t) {
  const [n] = A(hP), [r, o] = A(null), [s, a] = A(n.tab), c = pP(), l = $((T) => {
    o(T), T && a(T);
  }, []);
  O(() => {
    mP({ tab: r || s });
  }, [r, s]);
  const u = $(() => o((T) => T ? null : s), [s]), d = $((T) => {
    o((M) => M === T ? null : T), a(T);
  }, []), [f, b] = A(""), [S, p] = A("");
  O(() => {
    const T = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => p(T), T ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [m, v] = A(0), w = $(() => {
    l("search"), v((T) => T + 1);
  }, [l]);
  uP(w);
  const y = $(() => {
    c || o(null);
  }, [c]), g = $((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), y();
  }, [e.jumpToAnchor, y, t]), k = $((T) => {
    t == null || t("书签"), e.goToPage(T), y();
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
    jumpFromFinder: g,
    jumpToPageFromFinder: k
  };
}
const yP = 1500, bP = 30, wP = 450, cl = { back: [], forward: [], visited: [] };
function Rf(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, bP);
}
function vP(e, t, n) {
  const r = Rf(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function kP(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function SP(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function TP({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(cl), s = _({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = _(0), i = _(0), c = _(null);
  O(() => {
    o(cl), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = $(() => Dn(s.current.shellEl, s.current.pane), []), u = $((p) => fn(s.current.shellEl, p, "auto", s.current.pane), []), d = $((p) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const v = Date.now(), w = v - a.current < yP;
    a.current = v, o((y) => vP(y, { ...m, at: v, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((g) => ({ ...g, visited: Rf(g.visited, { ...y, at: Date.now(), source: p }) }));
    }, wP);
  }, [l]), f = $((p, m) => (...v) => {
    d(p), m(...v);
  }, [d]), b = $((p) => {
    const m = l();
    if (!m) return !1;
    const v = kP(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, p);
    return !v || !u(v.to) ? !1 : (a.current = 0, o(v.history), !0);
  }, [l, u]);
  O(() => {
    const p = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || SP(m.target) || b(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
  }, [b]);
  const S = $(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: b, here: l, restore: u, pause: S };
}
const EP = 250, MP = 6, xP = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function RP(e) {
  const [t, n] = A(null), r = _(e);
  return r.current = e, O(() => {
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
      const v = (y = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : y.call(w, xP);
      v && (v.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: v }, l(), o = window.setTimeout(() => {
        var T, M;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const k = r.current.pause();
        a = { from: g, release: k }, n(g.page), (M = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || M.removeAllRanges(), s.target.click();
      }, EP));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > MP && (l(), s = null);
    }, b = () => {
      a ? u() : (l(), s = null);
    }, S = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, p = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", b, !0), window.addEventListener("pointercancel", b, !0), window.addEventListener("blur", b), window.addEventListener("click", S, !0), window.addEventListener("keydown", p, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", b, !0), window.removeEventListener("pointercancel", b, !0), window.removeEventListener("blur", b), window.removeEventListener("click", S, !0), window.removeEventListener("keydown", p, !0);
    };
  }, []), { peekingFrom: t };
}
function PP({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function NP(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : ta(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function IP(e, t) {
  return t === null || e !== t;
}
function AP(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ge(e.viewStateKey), a = NP({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: ea()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      IP(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const _P = [];
function ll(e, t) {
  const n = _(null);
  return $(() => {
    var r;
    if (!e) return Promise.resolve(null);
    if (((r = n.current) == null ? void 0 : r.url) !== e) {
      const o = Sd(e).catch((s) => (console.warn(`[reader] ${t} PDF 没读到：`, s), n.current = null, null));
      n.current = { url: e, promise: o };
    }
    return n.current.promise;
  }, [e, t]);
}
function $P(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = $((w, y) => {
    r((g) => ({ ...g, [y]: { url: o.current[y], nodes: w } }));
  }, []), a = K(() => {
    const w = n.source;
    if (w && w.url === t.sourceUrl && w.nodes.length) return w.nodes;
    const y = n.translated;
    return y && y.url === t.translatedUrl && y.nodes.length ? y.nodes : _P;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [c, l] = A(0), u = $((w, y) => {
    i.current[y] = { url: o.current[y], pdf: w }, l((g) => g + 1);
  }, []), [d, f] = A(null), b = $((w) => f(w), []), S = $(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const p = K(() => {
    const w = (y, g) => {
      const k = i.current[y];
      return k && k.url === g ? k.pdf : null;
    };
    return { source: w("source", t.sourceUrl), translated: w("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]), m = ll(t.translatedUrl, "译文"), v = ll(t.sourceUrl, "原文");
  return { loadTranslatedPdf: m, loadSourcePdf: v, bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: b, closeZoom: S, zoomDocuments: p };
}
const Pf = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Da = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], pI = (e) => {
  var t;
  return ((t = Pf.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, gI = (e) => {
  var t;
  return ((t = Da.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, LP = ra.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ C(Ne, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), ul = Pf.map(({ key: e, label: t }) => ({ value: e, label: t })), dl = Da.map(({ key: e, label: t }) => ({ value: e, label: t }));
function CP({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = A(!1), i = _(null);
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
  }, [s]), /* @__PURE__ */ C("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Hh, { ...xe, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ C("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(wo, { label: "纸", value: e, options: LP, columns: ra.length, onChange: t }),
      /* @__PURE__ */ C("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(wo, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: ul, columns: ul.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(wo, { label: "灯", value: r ? n.lamp : "", options: dl, columns: dl.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Nf() {
  const e = Xt();
  return K(() => {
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
const OP = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function DP({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: b } = Nf();
  return f ? /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Rd, { ink: f, titles: OP }),
    t || !b ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(Ml, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Pl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Uh, { ...xe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(jh, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(CP, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(qh, { ...xe, "aria-hidden": !0 }) })
  ] }) : null;
}
const BP = 120, fl = 12, FP = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Pr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function zP(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > fl && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > fl) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Pr(t, o, e.top) || Pr(t, o, e.bottom) || Pr(t, e.left, s) || Pr(t, e.right, s)) return !0;
  }
  return !1;
}
function HP(e, t, n) {
  const r = () => e.querySelectorAll(FP);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, zP(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, BP));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const UP = 5, jo = [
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
], hl = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function jP({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = _(null), u = _(null), d = a ? "pad" : po(t);
  O(() => {
    const g = () => {
      var T, M;
      const k = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((M = l.current) == null ? void 0 : M.querySelectorAll("[data-desk]")) ?? []) {
        const I = k.get(R.dataset.desk ?? "");
        if (R.hidden = !I, !I) continue;
        const P = `translate(${(I.x - I.w / 2).toFixed(1)}px, ${(I.y - I.h / 2).toFixed(1)}px) rotate(${I.turn.toFixed(3)}rad)`;
        R.style.transform !== P && Object.assign(R.style, { transform: P, width: `${I.w.toFixed(1)}px`, height: `${I.h.toFixed(1)}px` });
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
      var P;
      const T = l.current;
      if (!T) return;
      const [M, R, I] = Ms("var(--bg)", T);
      (P = e.current) == null || P.desk.dress(Object.fromEntries(mo.map((E) => [E, Ms(`var(--${E})`, T)])), M + R + I < 300);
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
    i(!1), t && Md(t, g === "cup" ? null : g);
  }, b = (g) => {
    const k = l.current.getBoundingClientRect();
    return [g.clientX - k.left, g.clientY - k.top];
  }, S = (g) => (k) => {
    var P;
    const T = (P = e.current) == null ? void 0 : P.desk;
    if (k.button > 0 || !T) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [M, R] = b(k), I = T.footOf(g);
    u.current = { thing: g, x: M, y: R, dx: I[0] - M, dy: I[1] - R, moved: !1 };
  }, p = (g) => {
    var R, I, P;
    const k = u.current, [T, M] = b(g);
    if (!k || !g.buttons) {
      const E = w(g.currentTarget.dataset.desk ?? "", [T, M]);
      g.currentTarget.title = y(E), (R = e.current) == null || R.desk.hover(E);
      return;
    }
    !k.moved && Math.hypot(T - k.x, M - k.y) < UP || (k.moved = !0, (I = l.current) == null || I.setAttribute("data-dragging", "true"), (P = e.current) == null || P.desk.drag(k.thing, T + k.dx, M + k.dy));
  }, m = () => {
    var g, k, T;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, v = (g) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? w(g, [k.x, k.y]) : g);
  }, w = (g, [k, T]) => {
    var M, R;
    return ((M = jo.find((I) => I.key === g)) == null ? void 0 : M.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(k, T)) ?? g : g;
  }, y = (g) => {
    var k;
    return g === "lamp" || g === "shade" ? `${n ? hl[r][1] : hl[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((k = jo.find((T) => T.key === g)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: jo.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: k, label: T }) => {
    var R;
    const M = k === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (R = Da.find((I) => I.key === r)) == null ? void 0 : R.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": M ? n : g === "cup" ? void 0 : d === g,
        title: y(g),
        onPointerDown: S(k),
        onPointerMove: p,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var I;
          return (I = e.current) == null ? void 0 : I.desk.hover(null);
        },
        onClick: v(g)
      },
      g
    );
  }) });
}
function qP({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Xe()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = wf(n, r.page);
  return /* @__PURE__ */ C("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ C("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function WP({ stage: e, bookmarks: t, onFrame: n }) {
  const r = _(null), o = t.map(({ page: a }) => a).join();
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
const Je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Nr = 0.03, KP = 5e-3, qo = { wide: 0.03, high: 0.034 }, If = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ba = (e) => !e.source && !e.anchor.selectedText, VP = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Af(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const XP = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function _f(e, t, n = (Je.wide - 2 * Je.pad) / Je.font, r = Je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(XP) ?? []) {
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
function $f(e, t, n) {
  const r = (2 * Je.pad + Math.max(Je.minLines, t) * Je.font * Je.line) / n, o = e ?? { x: 1 - Je.wide / 2 - 0.02, y: 0.04 };
  return { x: rr(o.x - Je.wide / 2, 0, 1 - Je.wide), y: rr(o.y, 0, 1 - r), w: Je.wide, h: r };
}
function Lf(e, t, n) {
  const r = qo.high / t;
  return { x: n ? 1 - qo.wide : 0, y: rr(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: qo.wide, h: r };
}
function YP({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ba(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Lf(u.anchor.point, n, r), ...f });
      continue;
    }
    const b = _f(Af(u.body), o), S = $f(d ? a : u.anchor.point, b.length, n), p = c(u.id), m = p > 0 ? { up: p, box: { ...S, h: Math.max(KP / n, S.h * Math.cos(p * Math.PI / 2)) } } : { box: S, corner: { x: S.x + S.w - Nr, y: S.y + S.h - Nr / n, w: Nr, h: Nr / n } };
    l.push({ id: u.id, kind: "sheet", lines: b, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function JP(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function GP({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function ZP(e, t, n) {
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
const Ar = /* @__PURE__ */ new Map();
function Cf(e) {
  const t = Ar.get(e);
  if (t !== void 0) return t;
  if (Ir ?? (Ir = document.createElement("canvas").getContext("2d")), !Ir) return [...e].length;
  Ir.font = `100px ${If}`;
  const n = Ir.measureText(e).width / 100;
  return Ar.size > 5e3 && Ar.clear(), Ar.set(e, n), n;
}
const ml = 900;
class QP {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (ml + 40)}px`, s.pieces = tN(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = ml / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Oe, `${t}`), s.setAttribute(De, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Xn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!Wd(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: nN(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = eN(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function eN(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function pl(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function tN(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function nN(e, t) {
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
const rN = 420, Wo = 3, Ko = 9, Of = 5, oN = 16, sN = 28, aN = 34, gl = (e) => e.pointerType === "mouse" ? Of : oN;
class iN {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], gl(t))) {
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
      on(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || GP(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Vo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: xs[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), rN)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Wo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Wo : Ko)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], gl(t), sN) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Wo : Ko;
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
        s.points = Id(s.points, yl(r.x), yl(r.y)), this.changed();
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
      !r && o <= Ko && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], Of)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Vo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = pl(s.start, n.from.start) ? s.start : n.from.start, i = pl(n.from.end, s.end) ? s.end : n.from.end;
    Vo(a, i);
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
      const b = l.node.parentElement.getBoundingClientRect(), S = f.slot.getBoundingClientRect(), p = document.createRange();
      p.setStart(l.node, l.offset), p.collapse(!0);
      const m = p.getBoundingClientRect().left || b.right, v = this.stage.pointOf(f.page, (m - S.left) / f.width, ((l === s ? b.top : b.bottom) - S.top) / f.height);
      if (v && Math.hypot(v[0] - t, v[1] - n) < aN) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Nd(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const yl = (e) => Math.min(1, Math.max(0, e));
function Vo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function on() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const cN = 206, un = 10, Df = 60;
function lN({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const b = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(b);
  }, [c, a, l]);
  const u = a ? s.notes.find((b) => b.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Lt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(dN, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(uN, { ...f, sheet: Ba(u), children: /* @__PURE__ */ h(ys, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Bf(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? $f(t.point, n, o) : Lf(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Yr = (e, t, n) => Math.max(t, Math.min(e, n));
function uN({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = _(null);
  return _e(() => {
    const a = () => {
      const l = s.current, u = Bf(e.current, t, Je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const b = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Yr(b, un, d.clientWidth - l.offsetWidth - un)}px`, l.style.top = `${Yr(u.y, un, d.clientHeight - l.offsetHeight - Df)}px`;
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
function dN({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = _(null), l = _(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = _(!1), b = _(!1), S = _(r);
  S.current = r;
  const p = _({ text: u, state: i, shown: a });
  p.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: g } = p.current, k = y.trim();
    try {
      if (!r && k) {
        let { id: T } = await g.create(t, k);
        s.push({ undo: () => g.drop(T), redo: async () => {
          ({ id: T } = await g.create(t, k));
        } });
      } else r && !k ? await g.remove(r.id) : r && k !== r.body && await g.updateBody(r, k);
      b.current || g.close();
    } catch {
      f.current = !1;
    }
  }, v = _(m);
  v.current = m;
  const w = _(!1);
  return O(() => {
    a ? w.current = !0 : w.current && v.current();
  }, [a]), O(() => (b.current = !1, () => {
    var y;
    b.current = !0, p.current.text.trim() !== (((y = S.current) == null ? void 0 : y.body) ?? "") && v.current();
  }), []), _e(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), _e(() => {
    const y = _f(Af((r == null ? void 0 : r.body) ?? ""), Cf).length;
    let g = !0;
    const k = () => {
      var N, L, D;
      const R = c.current, I = R == null ? void 0 : R.parentElement, P = Bf(e.current, t, y, !0);
      if (!R || !I || (R.style.visibility = P ? "" : "hidden", !P)) return;
      const E = Math.max(P.w, cN);
      if (R.style.width = `${E}px`, R.style.fontSize = `${E / Je.wide * Je.font}px`, R.style.left = `${Yr(P.x + (P.w - E) / 2, un, I.clientWidth - E - un)}px`, R.style.top = `${Yr(P.y, un, I.clientHeight - R.offsetHeight - Df)}px`, !g) return;
      g = !1, R.style.setProperty("--from", `${P.w / E}`), (N = l.current) == null || N.focus({ preventScroll: !0 });
      const x = ((L = l.current) == null ? void 0 : L.value.length) ?? 0;
      (D = l.current) == null || D.setSelectionRange(x, x);
    };
    k();
    const T = new ResizeObserver(k);
    c.current && T.observe(c.current);
    const M = n(k);
    return () => {
      T.disconnect(), M();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ C(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: If },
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
          Cl,
          {
            ref: l,
            rows: Je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var g;
              (g = c.current) != null && g.contains(y.relatedTarget) || m();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Zr, { ...Qr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const fN = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function hN({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = fN[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const Ff = "retainpdf.reader.notes-up.v1", mN = 260;
function pN() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ff)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function gN(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ff, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function yN(e) {
  var m, v;
  const t = _(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = _(null), [a] = A(pN), i = _(/* @__PURE__ */ new Map()), c = $((w, y) => {
    if ((a.get(w) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const g = a.get(w) ?? 0, k = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : mN, M = () => {
      const R = T ? Math.min(1, (performance.now() - k) / T) : 1, I = g + (y - g) * R * R * (3 - 2 * R);
      I > 0 ? a.set(w, I) : a.delete(w), R < 1 ? i.current.set(w, requestAnimationFrame(M)) : (i.current.delete(w), gN([...a.keys()])), t.current.refresh();
    };
    M();
  }, [a]);
  O(() => () => {
    for (const w of i.current.values()) cancelAnimationFrame(w);
  }, []);
  const l = (m = e.notes) == null ? void 0 : m.pointed;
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
    const w = (y) => {
      y.key !== "Escape" || Yn(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((v = e.notes) != null && v.state.open && !e.notes.state.open.editing);
  O(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const w = (g) => {
      var k;
      g.key !== "Escape" || g.defaultPrevented || Yn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const b = $((w, y = () => !1) => {
    var R;
    const { notes: g, stage: k } = t.current, T = (R = k.current) == null ? void 0 : R.aspectOf(w);
    if (!g || !T) return [];
    const { open: M } = g.state;
    return YP({
      notes: g.state.notes,
      page: w,
      aspect: T,
      right: k.current.onRightHand(w),
      measure: Cf,
      hidden: M != null && M.editing ? M.id : null,
      moved: s.current,
      up: (I) => a.get(I) ?? 0,
      pointed: g.pointed && y(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), S = K(() => ({
    at: (w) => JP(b(w.page), w.x, w.y),
    leave: () => {
      var y, g, k;
      const w = (y = t.current.notes) == null ? void 0 : y.state;
      return w != null && w.open ? (w.open.editing ? (k = (g = document.activeElement) == null ? void 0 : g.blur) == null || k.call(g) : w.close(), !0) : !1;
    },
    open: (w) => {
      var k;
      const y = (k = t.current.notes) == null ? void 0 : k.state, g = y == null ? void 0 : y.notes.find((T) => T.id === w);
      g && y.setOpen({ id: w, editing: Ba(g) && !VP(g.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: y, pane: g, setSheet: k } = t.current;
      k(!1), y == null || y.state.startDraft(ZP(w, g, y.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var I, P;
      const w = s.current, { notes: y, history: g } = t.current, k = w && ((I = y == null ? void 0 : y.state.notes.find((E) => E.id === w.id)) == null ? void 0 : I.anchor), T = w && ((P = b(w.page).find((E) => E.id === w.id)) == null ? void 0 : P.box);
      if (s.current = null, !w || !k || !T) {
        t.current.refresh();
        return;
      }
      const M = { ...k, page: w.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, R = (E) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(w.id, E);
      };
      R(M), g.push({ undo: () => R(k), redo: () => R(M) });
    }
  }), [b, c, a]), p = $(() => t.current.notes ? { ...S, sheet: t.current.sheet } : null, [S]);
  return { on: b, forHand: p };
}
const bl = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), wl = 1600;
function Xo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function bN(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function wN({ book: e }) {
  var we, Ie;
  const t = ((we = bn()) == null ? void 0 : we.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: b, onZoom: S, page: p, pageTo: m, paper: v, single: w, keptZoom: y, title: g, shut: k, onShut: T } = e, { bookmarks: M } = yo(e.scope), R = _(null), I = _(null), P = _(null), E = _(null), x = Nf(), N = _({ tools: x, history: s, pane: r });
  N.current = { tools: x, history: s, pane: r };
  const L = _(/* @__PURE__ */ new Set()), D = $((te) => (L.current.add(te), () => {
    L.current.delete(te);
  }), []), F = _({ serial: 0, over: 0 }), z = _(null), U = _(null), q = _(e.page);
  q.current = e.page;
  const X = _(v);
  X.current = v;
  const Z = _(g);
  Z.current = g;
  const ne = _(w);
  ne.current = w;
  const [re, be] = A("loading"), ve = $((te) => (te !== F.current.serial && (F.current = { serial: te, over: performance.now() + wl }, setTimeout(() => fe.current(), wl + 20)), performance.now() < F.current.over), []), fe = _(() => {
  }), { on: Ae, forHand: ae } = yN({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: c, stage: U, refresh: () => fe.current() }), ce = $(() => {
    var Me;
    const te = U.current, B = z.current;
    if (!te || !B) return;
    const W = E.current, H = I.current, j = ((Me = globalThis.getSelection) == null ? void 0 : Me.call(globalThis)) ?? null, se = !!(H && (j != null && j.rangeCount) && !j.isCollapsed && H.contains(j.getRangeAt(0).startContainer)) ? cr(j) : [], ue = W != null && W.marking ? "mark" : "pick";
    te.setMarks((ie) => {
      var le, $e;
      const de = Ae(ie, ve), ye = N.current.tools.paint(ie, N.current.pane).map((Re) => Re.kind === "highlight" && Re.pointed && !ve(Re.pointed) ? { ...Re, pointed: void 0 } : Re);
      ((le = W == null ? void 0 : W.live) == null ? void 0 : le.page) === ie && ye.push({ kind: "stroke", id: `live-${W.live.stroke.points.length}`, ...W.live.stroke });
      const me = ($e = se.find((Re) => Re.page === ie)) == null ? void 0 : $e.rects;
      if (!ye.length && !me && !de.length) return null;
      const ee = !!(W != null && W.touch && !W.marking && se.length === 1), pe = JSON.stringify([
        ye.map((Re) => Re.kind === "highlight" ? [Re.id, Re.pointed ?? 0, Re.rects.length] : [Re.id, Re.color, Re.points.length]),
        (me == null ? void 0 : me.map((Re) => [Re.x, Re.y, Re.w, Re.h].map((He) => +He.toFixed(5)))) ?? null,
        ue,
        ee,
        de
      ]);
      return { paints: ye, notes: de, selection: me ? { rects: me, tone: ue, ends: ee } : null, key: pe };
    }, (ie) => Td(`var(--${ie})`, B));
  }, [Ae, ve]);
  fe.current = ce, O(() => {
    const te = z.current;
    if (!te || !n || t < 1) return;
    let B = null, W = !1;
    be("loading");
    const H = bl(te.clientWidth), j = new ResizeObserver(() => {
      Object.assign(H, bl(te.clientWidth)), B == null || B.resize();
    }), Y = HP(R.current.parentElement, te, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: me, y: ee, w: pe, h: le }) => ({ left: me - pe / 2, right: me + pe / 2, top: ee - le / 2, bottom: ee + le / 2 }))
    }), se = () => B == null ? void 0 : B.setBackground(getComputedStyle(te).backgroundColor), ue = new MutationObserver(se);
    (async () => {
      const [{ BookStage: me }, ee] = await Promise.all([import("./book-stage-D4orVD_t.js"), bN(n, t)]);
      if (W) return;
      B = U.current = new me({
        canvas: te,
        pdf: n,
        numPages: t,
        aspect: ee,
        room: H,
        onPage: b,
        onZoom: S,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var le;
          return (le = R.current) == null ? void 0 : le.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const le of L.current) le();
          d(!!(B != null && B.desk.on)), B && f({ lit: B.desk.lit, lamp: B.desk.lamp, window: B.desk.window }), Y.check();
        },
        page: q.current,
        single: ne.current,
        zoom: y.current,
        onShut: T,
        paper: X.current,
        title: Z.current,
        bookId: e.scope,
        background: getComputedStyle(te).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const pe = P.current = new QP(I.current, N.current.pane, n);
      E.current = new iN(B, pe, () => ({
        notes: ae(),
        ink: N.current.tools.ink,
        marker: N.current.tools.marker,
        words: N.current.tools.words,
        history: N.current.history,
        pane: N.current.pane
      }), ce), o.current = {
        goToPage: (le) => B == null ? void 0 : B.goToPage(le),
        turn: (le) => B == null ? void 0 : B.turn(le),
        zoomBy: (le) => B == null ? void 0 : B.zoomBy(le),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp(),
        setLight: (le) => B == null ? void 0 : B.desk.setLight(le),
        toggleShut: () => (B == null ? void 0 : B.phase) === "shut" || (B == null ? void 0 : B.phase) === "closing" ? B.unshut() : B == null ? void 0 : B.shut()
      }, B.reportAgain(), ce(), j.observe(te), ue.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), be("ready");
    })().catch((me) => {
      W || (console.warn("[reader] 书本没打开：", me), be("failed"));
    });
    const Me = (me) => {
      me.preventDefault();
      const { deltaX: ee, deltaY: pe, deltaMode: le, ctrlKey: $e, metaKey: Re } = me;
      B == null || B.wheel({ ...Xo(me, te), deltaX: ee, deltaY: pe, deltaMode: le, ctrlKey: $e, metaKey: Re });
    }, ie = (me) => {
      var le, $e;
      const ee = hN(me);
      if (me.defaultPrevented || !ee) return;
      const pe = me.target;
      (le = pe == null ? void 0 : pe.closest) != null && le.call(pe, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Yn(pe) || me.key === " " && (($e = pe == null ? void 0 : pe.closest) != null && $e.call(pe, "button, a, summary, [role='button']")) || (me.preventDefault(), ee.turn ? B == null || B.turn(ee.dir) : B == null || B.readOn(ee.dir, ee.far));
    }, de = R.current;
    de == null || de.addEventListener("wheel", Me, { passive: !1 });
    const ye = de ? Lu(de, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const me = B.takeHold();
      return { move: (ee, pe) => B == null ? void 0 : B.carry(me, ee, pe), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ie), () => {
      var me, ee;
      W = !0, j.disconnect(), ue.disconnect(), Y.stop(), de == null || de.removeEventListener("wheel", Me), ye == null || ye(), window.removeEventListener("keydown", ie), o.current = null, T(!1), (me = E.current) == null || me.drop(), E.current = null, (ee = P.current) == null || ee.clear(), P.current = null, U.current = null, B == null || B.dispose();
    };
  }, [n, t, o, d, f, b, T, S, ce, ae, e.scope, y]), O(() => {
    var te;
    re === "ready" && ((te = U.current) == null || te.setPaper(v));
  }, [re, v]), O(() => {
    var te;
    re === "ready" && ((te = U.current) == null || te.setTitle(g));
  }, [re, g]), O(() => {
    var te;
    re === "ready" && ((te = U.current) == null || te.setSingle(w, y.current));
  }, [re, w, y]);
  const Se = (Ie = x.ink) == null ? void 0 : Ie.setTool;
  O(() => {
    var te, B, W;
    k && ((te = E.current) == null || te.drop(), Se == null || Se(null), c(!1), P.current && ((W = (B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) == null || W.removeAllRanges()));
  }, [k, Se, c]), O(() => {
    var te;
    re === "ready" && ((te = P.current) == null || te.show(p === m ? [p] : [p, m]).catch(() => {
    }));
  }, [re, p, m, n]), O(ce, [ce, x, re]), O(() => {
    let te = 0;
    const B = () => {
      cancelAnimationFrame(te), te = requestAnimationFrame(ce);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(te), document.removeEventListener("selectionchange", B);
    };
  }, [ce]), O(() => {
    const te = R.current;
    if (te)
      return jk(te, {
        flatten: (B, W) => {
          var Me, ie;
          const H = z.current, j = H == null ? void 0 : H.getBoundingClientRect(), Y = j && ((Me = U.current) == null ? void 0 : Me.spotAt(B - j.left, W - j.top)), se = Y && ((ie = P.current) == null ? void 0 : ie.slotOf(Y.page));
          if (!se) return null;
          const ue = se.slot.getBoundingClientRect();
          return { target: se.slot, clientX: ue.left + Y.x * ue.width, clientY: ue.top + Y.y * ue.height };
        },
        project: (B) => {
          var Me, ie, de;
          const W = [...((Me = I.current) == null ? void 0 : Me.children) ?? []].find((ye) => {
            const me = ye.getBoundingClientRect();
            return B.left < me.right && B.right > me.left;
          }), H = W && Ht(W), j = (ie = z.current) == null ? void 0 : ie.getBoundingClientRect();
          if (!H || !j) return null;
          const Y = [];
          for (const ye of [B.left, B.right])
            for (const me of [B.top, B.bottom]) {
              const ee = (de = U.current) == null ? void 0 : de.pointOf(H.page, (ye - H.left) / H.width, (me - H.top) / H.height);
              if (!ee) return null;
              Y.push(ee);
            }
          const se = Y.map((ye) => ye[0] + j.left), ue = Y.map((ye) => ye[1] + j.top);
          return { left: Math.min(...se), right: Math.max(...se), top: Math.min(...ue), bottom: Math.max(...ue) };
        }
      });
  }, []), O(() => {
    const te = z.current, B = (W) => {
      var H;
      (H = E.current) != null && H.dragged && W.stopPropagation();
    };
    return te == null || te.addEventListener("click", B), () => te == null ? void 0 : te.removeEventListener("click", B);
  }, [n]);
  const ge = (te) => (B) => {
    var de;
    const W = E.current;
    if (!W || B.button > 0) return;
    if (te === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: ye, clientY: me } = Xo(B, B.currentTarget);
      (de = U.current) == null || de.desk.point(te === "up" ? null : [ye, me]);
    }
    const { pointerId: H, pointerType: j, buttons: Y, width: se, height: ue, timeStamp: Me, type: ie } = B;
    W[te]({ pointerId: H, pointerType: j, buttons: Y, width: se, height: ue, timeStamp: Me, type: ie, ...Xo(B, B.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: R, className: "reader-book", "data-reader-book": re, onPointerMoveCapture: (te) => {
    var W, H;
    const B = te.pointerType === "touch" ? null : (W = z.current) == null ? void 0 : W.getBoundingClientRect();
    B && ((H = U.current) == null || H.desk.point([te.clientX - B.left, te.clientY - B.top]));
  }, onPointerLeave: () => {
    var te, B;
    !((te = x.ink) != null && te.tool) && !i && ((B = U.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: z,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": k ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ge("down"),
        onMouseDown: (te) => {
          var B;
          (B = E.current) != null && B.dragged && te.preventDefault();
        },
        onPointerMove: ge("move"),
        onPointerUp: ge("up"),
        onPointerCancel: ge("up"),
        onPointerLeave: () => {
          var te;
          return (te = E.current) == null ? void 0 : te.leave();
        }
      },
      _r(n)
    ),
    re === "ready" ? /* @__PURE__ */ h(WP, { stage: U, bookmarks: M, onFrame: D }, `flags-${_r(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(jP, { stage: U, ink: x.ink, lit: a, lamp: u, onLamp: l, pad: !!x.notes, sheet: i, onSheet: c, onFrame: D }, `desk-${_r(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(qP, { stage: U, onFrame: D }, `edge-${_r(n)}`) : null,
    re === "ready" && x.notes ? /* @__PURE__ */ h(lN, { stage: U, notes: x.notes, history: s, pages: [p, m], onFrame: D }) : null,
    /* @__PURE__ */ h("div", { ref: I, className: "reader-book-flat" }),
    re === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: re === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Yo = /* @__PURE__ */ new WeakMap();
let vN = 1;
function _r(e) {
  return e ? (Yo.has(e) || Yo.set(e, vN++), Yo.get(e)) : 0;
}
function kN(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
  O(() => {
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
  return (zl(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function SN(e, t) {
  const n = _([]), r = _([]), o = _(Promise.resolve()), [, s] = A(0), a = $(() => s((b) => b + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = $((b) => {
    n.current = [...n.current.slice(-49), b], r.current = [], a();
  }, [a]), c = $((b, S, p) => {
    const m = b.current.pop();
    m && (S.current.push(m), o.current = o.current.then(() => m[p]()).catch(() => {
    }), a());
  }, [a]), l = $(() => c(n, r, "undo"), [c]), u = $(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const b = (S) => {
      !(S.metaKey || S.ctrlKey) || S.altKey || S.key.toLowerCase() !== "z" || S.target instanceof Element && S.target.closest("input, textarea, select, [contenteditable='true']") || Yn(S.target) || !(S.shiftKey ? r : n).current.length || (S.preventDefault(), S.stopImmediatePropagation(), S.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return K(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const TN = 350, EN = 300, MN = 400, xN = 1200;
function RN({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = A(() => {
    var j;
    return ((j = Ge(n)) == null ? void 0 : j.book) === !0;
  });
  O(() => {
    var j;
    return f(((j = Ge(n)) == null ? void 0 : j.book) === !0);
  }, [n]);
  const b = d && r, S = kN(b, e, t), [p, m] = A(() => {
    var j;
    return ((j = Ge(n)) == null ? void 0 : j.bookPaper) ?? ii;
  });
  O(() => {
    var j;
    return m(((j = Ge(n)) == null ? void 0 : j.bookPaper) ?? ii);
  }, [n]);
  const v = $((j) => {
    _t(n, { bookPaper: j }), m(j);
  }, [n]), [w, y] = A(c), g = _(w);
  g.current = w;
  const [k, T] = A(c), [M, R] = A(1), I = _(1);
  K(() => {
    var j;
    I.current = ((j = Ge(n)) == null ? void 0 : j.bookZoom) ?? 1;
  }, [n]);
  const P = _(void 0), E = $((j) => {
    R(j), !(!be.current.single || be.current.shut) && (I.current = Math.max(1, j), clearTimeout(P.current), P.current = setTimeout(() => _t(n, { bookZoom: Math.round(I.current * 100) / 100 }), MN));
  }, [n]), [x, N] = A(!1), [L, D] = A(!1), [F, z] = A("desk"), [U, q] = A("day"), [X, Z] = A(!1);
  O(() => Z(!1), [b, s, n]);
  const [ne, re] = A(!1), be = _({ single: o, shut: !1 });
  be.current.single = o;
  const ve = $((j) => {
    be.current.shut = j, re(j);
  }, []), fe = $(() => {
    var j;
    return (j = u.current) == null ? void 0 : j.toggleShut();
  }, [u]), Ae = $(() => {
    var j;
    return (j = u.current) == null ? void 0 : j.toggleLamp();
  }, [u]), ae = $((j) => {
    var Y;
    return (Y = u.current) == null ? void 0 : Y.setLight(j);
  }, [u]), ce = $((j) => {
    D(j.lit), z(j.lamp), q(j.window);
  }, []), Se = SN(b, `${n}:${s}`), ge = _({ page: c, goToPage: l, syncedAt: -1 / 0 });
  ge.current.page = c, ge.current.goToPage = l;
  const Ee = _(void 0), we = $((j) => {
    j ? (y(ge.current.page), R(1)) : Ee.current && (clearTimeout(Ee.current), Ee.current = void 0, y((Y) => (queueMicrotask(() => ge.current.goToPage(Y)), Y))), _t(n, { book: j }), f(j);
  }, [n]), Ie = $(() => we(!d), [we, d]), te = $((j, Y) => {
    y(j), T(Y);
    const se = (Me) => Ql(Me, be.current.single ? "off" : "cover"), ue = se(j) === se(g.current);
    g.current = j, !ue && (clearTimeout(Ee.current), Ee.current = setTimeout(() => {
      Ee.current = void 0, se(j) !== se(ge.current.page) && (ge.current.syncedAt = performance.now(), ge.current.goToPage(j));
    }, TN));
  }, []);
  O(() => () => clearTimeout(Ee.current), []), O(() => {
    if (!b) return;
    u.current || y(c);
    const j = setTimeout(() => {
      var Y;
      Ee.current || performance.now() - ge.current.syncedAt < xN || (Y = u.current) == null || Y.goToPage(c);
    }, EN);
    return () => clearTimeout(j);
  }, [c, b, u]);
  const B = a[s], [W, H] = A(null);
  return O(() => {
    if (H(null), !b || B || s !== "translated") return;
    let j = !1;
    return i().then((Y) => {
      j || H(Y);
    }), () => {
      j = !0;
    };
  }, [b, B, s, i]), K(
    () => ({ on: b, single: o, keptZoom: I, title: S, pane: s, pdf: B ?? W, page: w, pageTo: Math.max(w, k), zoom: M, desk: x, lit: L, sheet: X, setSheet: Z, shut: ne, onShut: ve, toggleShut: fe, scope: n, paper: p, setPaper: v, history: Se, handle: u, setOn: we, toggle: Ie, toggleLamp: Ae, onPage: te, onZoom: E, onDesk: N, lamp: F, window: U, setLight: ae, onLight: ce }),
    [b, o, ve, E, S, s, B, W, w, k, M, x, L, X, ne, fe, n, p, v, Se, u, we, Ie, Ae, te, F, U, ae, ce]
  );
}
const zf = "retainpdf:reader:side-pins:v1";
function PN() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(zf)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function NN() {
  const [e, t] = A(PN), [n, r] = A(!1);
  O(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(zf, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = $((i) => t((c) => ({ ...c, toc: i })), []), s = $((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function IN({ onUnpin: e }) {
  return /* @__PURE__ */ C("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "笔记" }),
    /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Ws, { ...Le, "aria-hidden": !0 }) })
  ] });
}
function AN(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var T;
  const { shellWidth: a, notesRoom: i, notesFit: c } = e.shell, l = t || e.layoutSpread !== "off", u = i + (n ? cp : 0), d = Ou(a, r && !l, (T = globalThis.document) == null ? void 0 : T.documentElement.clientWidth, o, l ? 0 : u), f = a + i, b = l || a <= 0 ? Dt : ta(ea()) ? ro : Jl({ basis: d, stage: f + o, room: f }), { setZoomFrame: S } = e, p = a > 0, m = _(null);
  _e(() => {
    if (!p) return;
    const M = () => S({ paired: l, zoom: b });
    if (m.current !== l) {
      m.current = l, M();
      return;
    }
    const R = setTimeout(M, na);
    return () => clearTimeout(R);
  }, [S, p, l, b]);
  const v = Zl(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), y = i || (!l && c && (n || s) ? Hr : 0), g = up({ width: f - y, room: y, pages: v, compare: t }), k = i > 0 || g.blank >= Wl;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : b,
    notesHead: i > 0 && g.blank >= Hr - 10,
    style: y && k ? { "--reader-notes-pad": `${g.pad}px`, "--reader-notes-blank": `${g.blank}px` } : void 0
  };
}
const _N = ["ask"], $N = ["ink"], LN = { crop: "截图：书本里还不能用" };
function CN() {
  const e = NN(), [t, n] = A(!1), r = Xg(e.notes && !t), { boot: o, panes: s, session: a } = r, i = TP({ shellEl: r.shell.shellEl, pane: r.panes.primaryPane, resetKey: r.viewStateKey }), { mark: c } = i, l = RP(i), u = _(null), d = $((Ce, Ve, Zt = "跳转") => {
    var kn;
    c(Zt), (kn = u.current) == null || kn.goToPage(Ce), r.goToPage(Ce, Ve);
  }, [c, r.goToPage]), f = $((Ce, Ve, Zt = "跳转") => {
    c(Zt), r.jumpToAnchor({ block_id: Ce }, Ve);
  }, [c, r.jumpToAnchor]), b = $((Ce) => d(Ce, void 0, "目录"), [d]), S = $((Ce) => f(Ce, void 0, "目录"), [f]), p = $((Ce) => d(Ce, void 0, "页码"), [d]), m = Rx(r.viewStateKey), v = m.panel, w = m.setPanel;
  _e(() => n(v === gt), [v]);
  const y = v !== null, g = XR(), { reserveRight: k } = g, T = y || k > 0, M = v ? nM(v) : 0, R = y ? M : k, I = gP(r, c), { finder: P, findTerm: E } = I, x = !!P && I.pinned, { pinned: N, set: L } = e.tocAt(I.pinned), D = N && I.pinned, { notesRoom: F } = r.shell, z = $(() => {
    w(null);
  }, []);
  YR(k, v, z);
  const { liveTranslationVisible: U, setLiveTranslationVisible: q, paneComposition: X, liveToggles: Z, sourceViewOnly: ne, visiblePdfMode: re } = xR(
    r,
    y,
    ER(r.shell.shellWidth, T || x || D || F > 0)
  );
  AP(r, ne);
  const be = v || (r.mode === "compare" ? "compare" : "reading"), { docDark: ve, toggleDocDark: fe } = mR(), { latestLivePage: Ae, jumpToLatestLivePage: ae, offerCompletion: ce, setCompletionDismissedKey: Se, sourcePaneAction: ge } = RR(r, {
    liveTranslationVisible: U,
    setLiveTranslationVisible: q,
    liveToggles: Z,
    sourceViewOnly: ne,
    visiblePdfMode: re
  }), Ee = $((Ce) => {
    const Ve = MR(Ce, r.liveTranslationAvailable);
    Ve !== null && q(Ve), r.setModeKeepingPage(Ce);
  }, [r.liveTranslationAvailable, r.setModeKeepingPage]), we = $((Ce) => {
    w(Ce);
  }, []), [Ie] = A(Ax), te = $((Ce) => r.jumpToAnchor({ block_id: Ce }), [r.jumpToAnchor]), B = $((Ce) => f(Ce, void 0, "待改"), [f]), W = sR(r.sourceOnly ? "" : a.jobId, r.currentPage, B), [H, j] = A(null), Y = f, { bookmarks: se, onPdfOutline: ue, onPdfDocument: Me, zoomItem: ie, setZoomItem: de, zoomBlock: ye, closeZoom: me, zoomDocuments: ee, loadTranslatedPdf: pe, loadSourcePdf: le } = $P(r), { blockEdit: $e, editBlock: Re, revisedBlocks: He } = nP(r, re, Ie), [Ue, We] = A(null), Ke = $(() => We(null), []), bt = Ck({ documentId: a.documentId, jobId: a.jobId }), [nt, Gt] = A(!1), ut = nt ? null : a.translatedLayout, J = RN({
    documentId: a.documentId,
    jobTitle: a.title || "",
    persistenceKey: r.viewStateKey,
    available: re !== "compare" && r.showHud,
    single: r.spread === "off",
    pane: re === "translated" ? "translated" : "source",
    documents: ee,
    loadTranslatedPdf: pe,
    currentPage: r.currentPage,
    goToPage: r.goToPage,
    handle: u
  });
  ey({
    toggleDocDark: J.on ? void 0 : fe,
    mode: re,
    sourceOnly: r.sourceOnly,
    setMode: r.setModeKeepingPage,
    userZoom: r.userZoom,
    onZoomChange: r.onZoomChange,
    resetZoom: r.resetZoom,
    zoomBook: J.on ? u : void 0,
    currentPage: J.on ? J.page : r.currentPage,
    numPages: s.hudNumPages,
    goToPage: p,
    spread: J.on && !J.single ? "cover" : r.layoutSpread,
    toggleSpread: r.toggleSpread,
    enabled: r.showHud
  });
  const ke = K(
    () => ({
      canHtml: !!a.translatedLayout,
      usePdf: nt,
      setUsePdf: Gt,
      layout: ut,
      loadPdf: pe
    }),
    [a.translatedLayout, nt, ut, pe]
  ), {
    readerApi: Te,
    contributionStore: V,
    contributions: oe,
    pageLayers: Q,
    compareVersion: he,
    textMarks: Pe,
    menuSections: rt,
    pointerTakenId: wt
  } = JR(r, g, {
    translationVersions: bt,
    bookmarks: se,
    regionHover: Ie,
    assistantPanel: v,
    closeAssistant: z,
    openAssistant: we,
    visiblePdfMode: re,
    changeWorkspace: Ee,
    jumpToBlockIn: Y,
    zoomDocuments: ee,
    editBlock: $e.available && !$e.blockedReason ? Re : null,
    translatedPane: ke,
    panelHost: H,
    goToPage: d,
    notesPin: { kept: e.notes, set: e.setNotes, hidden: t ? M : 0 },
    journal: i
  }), vn = !!wt, [Hf, Uf] = A([]), [jf, qf] = A([]), Wf = K(() => ({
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
    regionHover: Ie,
    jumpToBlock: te,
    revisedBlocks: He,
    onPdfOutline: ue,
    onPdfDocument: Me,
    zoomBlock: ye,
    textMarks: Pe,
    pageLayers: Q,
    editBlock: $e.available ? Re : void 0,
    blockEdit: $e,
    editShowsSource: re !== "compare",
    loadSourcePdf: r.sessionFiles.sourceUrl ? le : void 0,
    findTerm: P === "search" ? E : "",
    compareVersion: he,
    translatedLayout: ut,
    pointerTaken: vn,
    sourceOnly: r.sourceOnly,
    sourceViewOnly: ne,
    download: r.download,
    goToPage: p,
    assistant: { select: we, close: z },
    docDark: ve,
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
    Ie,
    te,
    He,
    ue,
    Me,
    ye,
    Pe,
    Q,
    $e,
    Re,
    re,
    le,
    P,
    E,
    he,
    ut,
    vn,
    r.sourceOnly,
    ne,
    r.download,
    p,
    we,
    z,
    ve,
    fe
  ]), Fa = K(() => ({
    currentPage: J.on ? J.page : r.currentPage,
    numPages: s.hudNumPages
  }), [J.on, J.page, r.currentPage, s.hudNumPages]), Kf = [
    Vl,
    `is-workspace-${be}`,
    y ? "is-assistant-open" : "",
    P ? "is-finder-open" : "",
    x ? "is-sidebar-pinned" : "",
    D ? "is-toc-docked" : "",
    F ? "is-notes-pinned" : "",
    J.on ? "is-book-open" : "",
    X.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), lr = AN(r, {
    comparing: re === "compare",
    tocDocked: D,
    sideDocked: T,
    panelWidth: M,
    written: !t && ga(oe)
  }), Vf = iP({ documentId: a.documentId, jobId: a.jobId, versions: bt, page: Fa.currentPage, mode: re, translated: !ne });
  return /* @__PURE__ */ h(Hw, { api: Te, store: V, children: /* @__PURE__ */ h(Jy, { value: Wf, hud: Fa, children: /* @__PURE__ */ C(
    "div",
    {
      className: Kf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": be,
      "data-pointer-taken": wt || void 0,
      onContextMenu: (Ce) => {
        var Ua, ja;
        const Ve = cR(Ce);
        if (!Ve) return;
        const Zt = Zn(Ce), kn = Uk(), za = [...kn, ...Di(oe, { ...Zt, page: Ve.page })], Ha = kn.length || vn ? [] : aR({
          regions: a.regions,
          itemId: Ie.get().itemId,
          page: Ve.page,
          pane: ((ja = (Ua = Zt.target) == null ? void 0 : Ua.closest(`[${De}]`)) == null ? void 0 : ja.getAttribute(De)) === "translated" ? "translated" : "source",
          editBlock: $e.available && !$e.blockedReason ? Re : null,
          zoomBlock: ye
        });
        !za.length && !Ha.length && !rt.length || (Ce.preventDefault(), Uf(za), qf(Ha), We(Ve));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          D ? /* @__PURE__ */ h(Ec, { bookmarks: se, onJumpPage: b, onJumpBlock: S, pinned: !0, docked: !0, onPinChange: L }) : null,
          /* @__PURE__ */ h(vR, { state: I, bookmarkScope: r.viewStateKey, issues: W, journal: i, outline: se }),
          /* @__PURE__ */ C("div", { className: "reader-stage", style: lr.style, children: [
            /* @__PURE__ */ h(
              Aw,
              {
                mode: re,
                documentReady: !!a.jobId,
                sourceViewOnly: ne,
                onModeChange: Ee,
                compareExtra: /* @__PURE__ */ h(Wn, { place: "compare" }),
                study: Vf,
                liveTranslation: Z.topBarPill ? {
                  visible: U,
                  state: r.liveTranslation,
                  onToggle: () => q((Ce) => !Ce),
                  latestPage: U ? Ae : null,
                  currentPage: r.currentPage,
                  onJumpToLatest: ae
                } : null,
                completion: ce ? {
                  onOpenCompare: () => {
                    Se(r.viewStateKey), Ee("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(iy, { onBeforeClose: a.prepareClose })
              }
            ),
            D ? null : /* @__PURE__ */ h(Ec, { bookmarks: se, onJumpPage: b, onJumpBlock: S, pinned: N, onPinChange: L }),
            lr.notesHead && !J.on ? /* @__PURE__ */ h(IN, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(Ox, { active: v, margins: re !== "compare" && !J.on, issues: { count: W.issues.length, open: () => I.setFinder("issues") } }),
            /* @__PURE__ */ h(Qx, { menuItemsAt: (Ce) => Di(oe, Ce) }),
            /* @__PURE__ */ h(
              yw,
              {
                paneComposition: X,
                markdownSplit: y,
                assistantSplit: T,
                fixedPanelWidth: M,
                keptWidth: lr.keptWidth,
                fit: lr.fit,
                liveTranslation: r.liveTranslation,
                sourcePaneAction: ge
              }
            ),
            J.on ? /* @__PURE__ */ h(wN, { book: J }) : null,
            /* @__PURE__ */ h(KM, { loading: o.loading, failed: o.failed, text: o.text, percent: o.percent, regionsError: !!a.readerErrors.regions, metadataError: !!a.readerErrors.metadata, onRetry: a.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              xx,
              {
                mode: re,
                modeControls: null,
                bookmarkScope: r.viewStateKey,
                startSlot: /* @__PURE__ */ h($x, { open: P, onToggle: I.toggleSidebar }),
                leftSlot: /* @__PURE__ */ h(dR, { edit: $e }),
                askSlot: /* @__PURE__ */ h(Wn, { place: "side", only: _N }),
                toolsSlot: /* @__PURE__ */ h(Wn, { place: "bottom", without: J.on ? $N : void 0, off: J.on ? LN : void 0 }),
                spread: { on: r.spread !== "off", fits: r.spread === "off" || r.layoutSpread !== "off", available: re !== "compare", onToggle: r.toggleSpread },
                book: {
                  on: J.on,
                  available: re !== "compare",
                  zoom: J.zoom,
                  pageTo: J.pageTo,
                  shut: J.shut,
                  tray: /* @__PURE__ */ h(DP, { history: J.history, desk: J.desk, lit: J.lit, onLamp: J.toggleLamp, sheet: J.sheet, onSheet: J.setSheet, light: { lamp: J.lamp, window: J.window }, onLight: J.setLight, paper: J.paper, onPaper: J.setPaper, shut: J.shut, onShut: J.toggleShut }),
                  onTurn: (Ce) => {
                    var Ve;
                    return (Ve = u.current) == null ? void 0 : Ve.turn(Ce);
                  },
                  onToggle: J.toggle,
                  onZoom: (Ce) => {
                    var Ve;
                    return (Ve = u.current) == null ? void 0 : Ve.zoomBy(Ce);
                  },
                  onZoomReset: () => {
                    var Ce;
                    return (Ce = u.current) == null ? void 0 : Ce.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ C(
            "aside",
            {
              className: "reader-dock",
              hidden: !T,
              "data-dock": R ? "extension" : y ? "panel" : void 0,
              style: R ? { "--reader-dock-width": `${R}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(oM, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: j })
              ]
            }
          )
        ] }),
        y && !M ? /* @__PURE__ */ h(qM, {}) : null,
        /* @__PURE__ */ h(
          kR,
          {
            session: a,
            zoomDocuments: ee,
            translatedLayout: ut,
            zoomItem: ie,
            setZoomItem: de,
            closeZoom: me,
            visiblePdfMode: re
          }
        ),
        /* @__PURE__ */ h(uR, { menu: Ue, onClose: Ke, blockActions: jf, actions: Hf, sections: rt }),
        /* @__PURE__ */ h(d0, { extensions: go }),
        /* @__PURE__ */ h(Ix, {}),
        /* @__PURE__ */ h(PP, { page: l.peekingFrom })
      ]
    }
  ) }) });
}
function yI() {
  return /* @__PURE__ */ h(CN, {});
}
export {
  pI as $,
  bk as A,
  Tv as B,
  Zw as C,
  co as D,
  rI as E,
  Gw as F,
  LT as G,
  gd as H,
  yt as I,
  yd as J,
  Pk as K,
  jd as L,
  qu as M,
  da as N,
  xk as O,
  cI as P,
  IS as Q,
  yI as R,
  oI as S,
  Za as T,
  xS as U,
  PS as V,
  nI as W,
  tI as X,
  Xe as Y,
  vi as Z,
  gI as _,
  CN as a,
  Je as a0,
  xs as a1,
  If as a2,
  $d as b,
  bE as c,
  va as d,
  fI as e,
  Od as f,
  bc as g,
  iI as h,
  lI as i,
  sI as j,
  uI as k,
  dI as l,
  Vs as m,
  J0 as n,
  dd as o,
  mI as p,
  yv as q,
  jS as r,
  hI as s,
  aI as t,
  je as u,
  Wu as v,
  Ku as w,
  Vw as x,
  Vu as y,
  ms as z
};
//# sourceMappingURL=ReaderApp-iDTwKKdd.js.map

var Uf = Object.defineProperty;
var Ha = (e) => {
  throw TypeError(e);
};
var jf = (e, t, n) => t in e ? Uf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var dt = (e, t, n) => jf(e, typeof t != "symbol" ? t + "" : t, n), Ua = (e, t, n) => t.has(e) || Ha("Cannot " + n);
var Sn = (e, t, n) => (Ua(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ja = (e, t, n) => t.has(e) ? Ha("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), qa = (e, t, n, r) => (Ua(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Ie } from "react/jsx-runtime";
import { useMemo as K, useState as N, useEffect as O, useCallback as $, useRef as _, useLayoutEffect as _e, createContext as Kt, useContext as Mt, memo as mn, Fragment as Yr, forwardRef as qf, useImperativeHandle as Ds, useSyncExternalStore as Xt, Component as Wf, Suspense as or, lazy as pn, useId as yl } from "react";
import { requireAdapter as gn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as Kf, resolveReaderDownloadUrls as Xf, READER_PROGRESS_COPY as vt, trimString as Dr, READER_DOWNLOAD_ACTIONS as Vf, disabledReason as Yf } from "./runtime/state.js";
import { r as Jf, b as Gf } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Ko, isFinishedJobStatus as Kn } from "@retainpdf/domain/job";
import { n as bl, d as Zf, f as po, k as Wa, b as Qf, c as eh, j as qe, p as Qe, g as Bs, l as et, i as Jr, e as wl, r as th } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as nh } from "@retainpdf/api/documents";
import { isReaderTransportError as rh, createReaderTransportError as oh, versionBeforeStudy as sh, rememberBeforeStudy as ah } from "./contracts.js";
import { toast as Xo, Toaster as ih } from "sonner";
import { BackIcon as ch, BAR_ICON as xe, UpIcon as lh, ITEM_ICON as Ce, DownIcon as uh, HistoryIcon as dh, DoneIcon as Vo, LoadingIcon as fh, CloseIcon as Pt, SourceIcon as hh, CompareIcon as mh, TranslatedIcon as ph, StudyIcon as Yo, LiveIcon as gh, ArrowDownIcon as yh, FinishedIcon as bh, MoreIcon as vl, StickyIcon as kl, AskIcon as Fs, ImportantOnIcon as sr, ImportantIcon as Xn, DeleteIcon as Gr, EditIcon as Sl, AttachPageIcon as wh, AnnotateIcon as ar, CropIcon as vh, VersionsIcon as kh, HighlightIcon as Sh, CopyIcon as Tl, HtmlPageIcon as Th, UndoIcon as El, InkIcon as Ka, MarkdownIcon as Eh, QuizIcon as Mh, PrevIcon as zs, NextIcon as Ml, ZoomOutIcon as xl, PlusIcon as Rl, PinnedIcon as Hs, PinIcon as xh, SearchIcon as Pl, SMALL_ICON as Zr, CaretIcon as Jo, CARET_ICON as Br, CaretRightIcon as Rh, BoardIcon as Il, PlayIcon as Ph, TraceIcon as Ih, HelpIcon as Nl, DownloadIcon as Nh, BookmarkedIcon as Ah, BookmarkIcon as _h, SpreadIcon as $h, BookIcon as Lh, DocDarkIcon as Ch, StackIcon as Oh, RedoIcon as Dh, LampIcon as Bh, ClosedBookIcon as Fh } from "@retainpdf/icons";
import { Button as Q, Textarea as Al, IconButton as Ft, Input as Qr, SegmentedControl as go } from "@retainpdf/ui";
import { failureText as zh, stoppedText as Hh } from "@retainpdf/ask";
import { NoteEditor as Uh, NoteView as jh, preloadNoteEditor as qh } from "@retainpdf/notes";
import { createPortal as yn, flushSync as Wh } from "react-dom";
import { e as _l, m as Kh, a as $l, c as Xh } from "./markdown-math-B8jhIfTG.js";
import { pdfjs as Vn, Page as Vh, Document as Yh } from "react-pdf";
import { recordsOf as Jh, buildMaterial as Xa, createIndexedDbStore as Gh } from "@retainpdf/quiz";
const Zh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Qh = "", em = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Us = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, UI = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Ll = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, kt = () => gn("defaultReaderDataPort"), Va = () => gn("defaultReaderPageConfigPort"), Ya = {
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
}, Cl = {
  messageTargetOrigin: () => Va().messageTargetOrigin(),
  readerJobId: () => Va().readerJobId()
}, Ol = () => {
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
}, tm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, nm = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, rm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, om = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Kf(...e);
}, sm = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Xf(...e);
}, am = (...e) => gn("downloadProtectedResource")(...e), im = (...e) => gn("failDownloadToast")(...e), jI = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), Ja = "/api/v1";
function cm() {
  const e = () => {
    var r;
    return Jf(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return O(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...y) {
          const S = f.apply(this, y);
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
function lm() {
  const e = cm(), t = K(() => rm(Cl), [e]), n = K(() => nm(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function um(e) {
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
  }), f = c.documentId === t ? c.jobId : "", y = u.documentId === t ? u.jobId : "", S = n || f, [g, m] = N({
    jobId: "",
    documentId: ""
  }), w = g.jobId === S ? g.documentId : "", v = t || w, b = !!t && !S, [p, k] = N(null), E = (p == null ? void 0 : p.sessionIdentity) === r && p.documentId === v ? p : null, x = b || !!E, R = $((I) => {
    const T = `${I.documentId || ""}`.trim();
    if (!T || s.current && s.current !== T) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: T
      });
    else if (!s.current)
      return;
    const M = `${I.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: T,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    k((I) => I && I.sessionIdentity !== r ? null : I);
  }, [r]);
  const A = $((I) => {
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
        m((T) => T.jobId === I.jobId && T.documentId === I.documentId ? T : { jobId: I.jobId, documentId: I.documentId });
        break;
      case "committed-source":
        k({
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
    rejectedDocumentJobId: y,
    sessionJobId: S,
    resolvedJobDocument: g,
    setResolvedJobDocument: m,
    jobDocumentId: w,
    documentId: v,
    sourceOnly: b,
    committedDocumentSource: p,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: x,
    refreshCommittedDocument: R,
    applyIdentityEvent: A
  };
}
function Ga(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function dm(e) {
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
function Za(e, t) {
  return Us(Ko(e, t));
}
function Dl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function fm(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Dl(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Go({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: em.progress,
        stage: n,
        percent: e,
        text: t
      },
      Cl.messageTargetOrigin()
    );
  } catch {
  }
}
function Fr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Go({ percent: t, text: n, stage: r });
}
function hm(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [y, S] = N(0), g = d === n ? i : null, m = d === n ? l : null, w = Ga(g), v = Kn(w), b = $(() => {
    S((A) => A + 1);
  }, []), p = $((A) => {
    c(A.jobPayload), u(A.manifestPayload), f(A.sessionIdentity);
  }, []), k = $((A) => {
    c(null), u(null), f(A);
  }, []), E = _(""), x = _(""), R = $(async () => {
    const A = o.current;
    if (!A || E.current === A) return;
    const I = tt().loadJobPayload;
    if (typeof I != "function") return;
    const T = s.current.value;
    E.current = A;
    try {
      const M = await I(A);
      if (a.current || s.current.value !== T || o.current !== A || !M || typeof M != "object")
        return;
      const P = Ga(M);
      c(M), f(r.current), !Kn(P) && x.current === A && (x.current = ""), P === "succeeded" && x.current !== A && (x.current = A, S((C) => C + 1));
    } catch {
    } finally {
      E.current === A && (E.current = "");
    }
  }, []);
  return O(() => {
    x.current = "";
  }, [n]), O(() => {
    if (!t || v || !g) return;
    const A = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(A);
  }, [v, R, g, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: m,
    jobStatus: w,
    jobTerminal: v,
    jobRefreshRevision: y,
    refreshJobArtifacts: b,
    refreshJobStatus: R,
    publishPayload: p,
    clearPayload: k
  };
}
function Zo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function mm(e, t) {
  e(t), Zo(t);
}
function pm(e) {
  const [t, n] = N(e ? "source" : "compare"), r = $((s) => {
    e && s !== "source" || (n(s), Zo(s));
  }, [e]), o = $((s) => {
    mm(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), Zo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Qa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function gm(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Qa(n.active_job_id),
    activeVersionId: Qa(n.active_version_id)
  };
}
function ym(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function bm(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function wm(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const vm = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function km(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = vm.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
const Sm = 48 * 1024 * 1024;
function Tm(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Em = 2, st = /* @__PURE__ */ new Map();
function Qo(e, t) {
  st.delete(e), st.set(e, t);
}
function ei(e) {
  if (st.size < Em) return;
  const t = st.keys().next().value;
  t && st.delete(t);
}
async function Mm(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function js(e, t = dn().fetchProtected, n = {}) {
  var u, d, f, y, S, g, m, w, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (st.has(r)) {
    const b = st.get(r);
    return Qo(r, b), b;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (S = (y = n.signal) == null ? void 0 : y.removeEventListener) == null || S.call(y, "abort", s);
  }
  if (!a.ok) {
    const b = new Error(`读取 PDF 失败 (${a.status})`);
    b.status = a.status;
    const p = await Mm(a);
    throw p && (b.reason = p), b;
  }
  const i = xm(r, a, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return ei(), st.set(r, b), b;
  }
  (m = (g = n.signal) == null ? void 0 : g.addEventListener) == null || m.call(g, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (w = n.signal) == null ? void 0 : w.removeEventListener) == null || v.call(w, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return st.has(r) ? Qo(r, l) : (ei(), st.set(r, l)), l;
}
function xm(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Sm ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Rm = { file: null, loading: !1, error: "" }, Pm = { file: null, loading: !0, error: "" };
function Im(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (O(() => {
    if (t || !n) return;
    const a = st.get(n);
    if (a) {
      Qo(n, a);
      return;
    }
    const i = new AbortController();
    return js(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Rm;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = st.get(n);
  return s ? { file: s, loading: !1, error: "" } : Pm;
}
function Nm(e) {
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
async function es(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Fr(a, r, n, "download");
  const i = await js(t, dn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Fr(a, o, n, "download"), i);
}
async function Am(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Fr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    es({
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
    es({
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
function _m(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function $m({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = nh,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(_m(o.href, t, s)), !0);
}
function Lm(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, qs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function Tn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Bl(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Fe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: qs(c.fill) }] : [];
  }), o = ti(t.blocks), s = yo(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: yo([c.cover])[0] ?? null, rules: yo(c.rules), blocks: ti(c.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function yo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: qs(n.fill) }] : [];
  });
}
function ti(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: qs(n.color), lines: o }];
  });
}
function Cm(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Bl(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Om(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Cm(s, o);
}
const Dm = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Bm = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Fm(e) {
  const t = `${e || ""}`.trim();
  return Dm.has(t) ? t : "not_kept";
}
const ni = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, zm = (e) => `RPR ${e}`;
async function ts(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = ni(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Fm(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const w of Array.isArray(s.pages) ? s.pages : []) {
    const v = w, b = Math.floor(Fe(v.index));
    b >= 0 && c.set(b + 1, `${v.url || `${r}/pages/${b}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((w) => {
    const v = w;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: zm(`${v.family}`), weight: Fe(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((w) => `${w}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((w) => Math.floor(Fe(w))) : [], y = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(w) {
      const v = f.indexOf(w - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, S = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: y,
    loadPage(w) {
      const v = c.get(w);
      if (!v) return Promise.resolve(null);
      let b = S.get(w);
      return b || (b = n(v).then(async (p) => p.ok ? Bl(ni(await p.json())) : null).catch(() => null), S.set(w, b)), b;
    },
    loadMath(w) {
      let v = g.get(w);
      return v || (v = n(`${r}/${w.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), g.set(w, v)), v;
    },
    async loadFont(w) {
      const v = await n(w.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Hm(e, t = fetch) {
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
function Fl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ri = /* @__PURE__ */ new Set();
async function Um(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ri.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ri.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function zl(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Um(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function jm() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const qm = 5e3, Wm = 360;
function Hl() {
  try {
    const e = Ya.fetchProtected;
    return {
      apiPrefix: Ya.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Us(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Km(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = _(jm()).current, i = _(Hl()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const S = await Om(a);
        d = S ? Hm(S) : null;
      } else {
        const S = await ts(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!S.source) {
          if (u) {
            const g = Bm.has(S.reason || "");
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
      const f = d, y = await zl(f.fonts, (S) => f.loadFont(S));
      if (u) {
        if (!y) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Fl(f.fonts) });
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
      if (u += 1, u > Wm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      ts(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((y) => y + 1));
      }).catch(() => {
      });
    }, qm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Xm = 3e3, Vm = ["erase", "tables"];
function Ym(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Jm(e) {
  return !!(e && e.fonts.length && Vm.every((t) => e.features.has(t)));
}
async function Gm(e, { signal: t, waitMs: n = Xm } = {}) {
  const r = Hl();
  if (!e || !r || Ym()) return null;
  const o = (async () => {
    const c = (await ts(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Jm(c) || t != null && t.aborted ? null : await zl(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Fl(c.fonts) } : null;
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
function Zm(e) {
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
    switchSessionMode: y,
    jobRefreshRevision: S,
    sessionEpochRef: g,
    closingRef: m,
    activeLoadAbortRef: w
  } = e, [v, b] = N(""), [p, k] = N(""), [E, x] = N(null), [R, A] = N(null), [I, T] = N(null), [M, P] = N(!1), [C, B] = N(""), [F, H] = N([]), [j, X] = N(!1), [J, te] = N(() => ({
    source: null,
    translated: null
  })), [re, se] = N(
    ur
  ), [we, ve] = N({
    loading: !0,
    percent: 4,
    text: vt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const fe = new AbortController(), Ae = g.current.value, ae = Nm({
      sessionEpochRef: g,
      closingRef: m,
      abort: fe,
      sessionEpoch: Ae
    });
    w.current = fe;
    const ce = tt();
    if (m.current)
      return fe.abort(), () => {
        w.current === fe && (w.current = null);
      };
    let Se = !1;
    function ge(q, z) {
      ae.markFailed(), X(!0), ve({
        loading: !1,
        percent: 100,
        text: q,
        stage: "failed",
        failed: !0
      }), Go({ percent: 100, text: z, stage: "failed" });
    }
    function Ee() {
      P(!0), Se || X(!0), ve({
        loading: !1,
        percent: 100,
        text: vt.ready,
        stage: "ready",
        failed: !1
      }), Go({ percent: 100, text: vt.ready, stage: "ready" });
    }
    function be() {
      return l != null && l.documentId ? Za(
        l.documentId,
        l.revision
      ) : Zh() ? Qh : ce.resolveResourceUrl(Ko(r));
    }
    async function Ne() {
      var oe;
      let q = { activeJobId: "", activeVersionId: "" };
      try {
        const ue = await ((oe = ce.fetchDocument) == null ? void 0 : oe.call(ce, r));
        ue && (q = gm(ue));
      } catch {
      }
      const z = ym({
        link: q,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (z.kind === "follow-active-job") {
        if (ae.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: z.jobId
        }), z.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: z.activeVersionId,
          sessionIdentity: c
        }), y("source")) : y("compare");
        return;
      }
      if (z.kind === "open-committed-source") {
        if (ae.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: z.revision,
          sessionIdentity: c
        }), y("source");
        return;
      }
      const U = be();
      if (ae.isInactive()) return;
      b(U), k(""), B(""), f(c);
      const V = await es({
        url: U,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ae,
        setBoot: ve
      });
      if (!ae.isInactive()) {
        if (!V) {
          ge("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        x(V), Ee();
      }
    }
    async function ee() {
      var bt;
      const q = !l, z = !!(q && ce.loadSessionSnapshot && ce.loadReaderOptionalArtifacts), U = z ? ce.loadReaderOptionalArtifacts(t) : null, V = await ((bt = ce.loadSessionSnapshot) == null ? void 0 : bt.call(ce, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: q && !z
      })), oe = V ? {
        jobPayload: V.sourcePayload,
        manifestPayload: V.manifestPayload,
        readerMetadata: V.readerMetadata,
        regionsPayload: V.regions,
        readerErrors: V.readerErrors
      } : await ce.loadReaderPayload(t, {
        includeOptionalArtifacts: q
      });
      if (ae.isInactive()) return;
      let ue = null;
      if (n && !r)
        if (V && V.linkedDocument !== void 0)
          ue = V.linkedDocument;
        else {
          try {
            ue = await ce.fetchDocumentByJobId(Ja, t);
          } catch {
          }
          if (ae.isInactive()) return;
        }
      const Me = dm(oe.jobPayload) || `${(ue == null ? void 0 : ue.document_id) || ""}`.trim();
      Me && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Me
      });
      const ie = bm({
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
        }), y("source");
        return;
      }
      const de = ce.resolveReaderSourcePdf(oe.manifestPayload), ye = ce.resolveReaderTranslatedPdfUrl(oe.jobPayload, oe.manifestPayload), me = typeof de == "string" ? de : ce.resolveReaderArtifactUrl(de), Z = r || Me, pe = l != null && l.documentId ? Za(
        l.documentId,
        l.revision
      ) : me || (Z ? ce.resolveResourceUrl(Ko(Z)) : ""), le = l ? "" : ye || "";
      b(pe || ""), k(le), B(fm(oe.jobPayload, t)), d({
        jobPayload: oe.jobPayload || null,
        manifestPayload: oe.manifestPayload || null,
        sessionIdentity: c
      });
      let $e = null;
      const Re = () => ($e = le ? Gm(t, { signal: ae.signal }) : Promise.resolve(null), Am({
        sourceFinal: pe || "",
        translatedFinal: $e.then((nt) => nt ? "" : le),
        fence: ae,
        setBoot: ve
      })), He = !!(pe || le), Ue = U && He ? Re() : null;
      Ue == null || Ue.catch(() => {
      });
      const We = (nt) => {
        ae.isInactive() || (H(l ? [] : bl(nt.regionsPayload)), te(l ? { source: null, translated: null } : Zf(nt.readerMetadata)), se(l ? ur : nt.readerErrors ?? ur), X(!0));
      };
      if (U ? (Se = !0, U.then(We)) : We(oe), !He) {
        ge(vt.failed, vt.failed);
        return;
      }
      const Ke = await (Ue ?? Re());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          ge("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        x(Ke.sourceBytes), A(Ke.translatedBytes), T(await $e ?? null), Ee();
      }
    }
    async function D() {
      P(!1), x(null), A(null), T(null), H([]), X(!1), te({ source: null, translated: null }), se(ur), Fr(ve, 8, vt.metadata, "metadata");
      try {
        if (a) {
          await Ne();
          return;
        }
        if (!t) {
          ge(vt.failed, vt.failed);
          return;
        }
        await ee();
      } catch (q) {
        if (ae.isClosedOrStale() || (q == null ? void 0 : q.name) === "AbortError") return;
        ae.markFailed();
        const z = Number(q == null ? void 0 : q.status), U = `${(q == null ? void 0 : q.reason) || ""}`, V = km({ status: z, reason: U, sessionJobId: t });
        if (V && (await $m({
          apiPrefix: Ja,
          documentId: V,
          expiredJobId: t
        }) || ae.isClosedOrStale()))
          return;
        if (wm({
          status: z,
          reason: U,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), y("source");
          return;
        }
        const oe = q instanceof Error ? q.message : vt.failed;
        ge(oe, oe);
      }
    }
    return D(), () => {
      fe.abort(), w.current === fe && (w.current = null);
    };
  }, [t, r, o, s, a, i, l, S, n, c, u, d, f, y]), {
    sourceUrl: v,
    translatedUrl: p,
    sourceFile: E,
    translatedFile: R,
    translatedLayout: I,
    assetsReady: M,
    title: C,
    regions: F,
    regionsSettled: j,
    readerMetadata: J,
    readerErrors: re,
    boot: we
  };
}
function Qm() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = lm(), a = _({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = _(s), c = _(""), l = _(""), u = _(() => {
  }), d = $(() => u.current(), []), f = um({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: y,
    documentId: S,
    sourceOnly: g,
    sourceViewOnly: m
  } = f, { mode: w, setMode: v, switchSessionMode: b } = pm(m);
  u.current = () => {
    b("source");
  }, i.current = s, c.current = S, l.current = y;
  const p = hm({
    sessionJobId: y,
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
    refreshJobArtifacts: I,
    refreshJobStatus: T
  } = p, M = Zm({
    sessionJobId: y,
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
    switchSessionMode: b,
    jobRefreshRevision: A,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), P = $(() => {
    var B;
    e.current = !0, (B = t.current) == null || B.abort();
  }, []), C = K(
    () => ({
      fetchProtected: tt().fetchProtected,
      jobId: y,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: m
    }),
    [y, k, E, M.sourceUrl, M.translatedUrl, m]
  );
  return {
    jobId: y,
    jobStatus: x,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: S,
    sessionIdentity: s,
    sourceOnly: g,
    mode: w,
    setMode: v,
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
    download: C,
    refreshJobArtifacts: I,
    refreshJobStatus: T,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: P
  };
}
const zr = 300, Ul = 282, ep = 560, tp = 248, np = 16, jl = (e) => e - zr >= ep;
function rp({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + np) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const op = 160, sp = 8, ap = 0;
function ip(e = !1) {
  const t = _(null), [n, r] = N(null), [o, s] = N(ap), a = $((l) => {
    t.current = l, r(l);
  }, []);
  O(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < op || s((y) => Math.abs(y - f) < sp ? y : f);
    }, d = new ResizeObserver((f) => {
      var y, S;
      u(((S = (y = f[0]) == null ? void 0 : y.contentRect) == null ? void 0 : S.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = jl(o), c = e && i ? zr : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function cp(e) {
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
const bo = { source: 0, translated: 0 };
function lp(e, t) {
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
    pages: bo
  })), [y, S] = N(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : bo, m = y.identity === l ? y.tick : 0, w = cp({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = w, b = $((T, M) => {
    u.current === l && f((P) => {
      const C = P.identity === l ? P.pages : bo;
      return C[M] === T && P.identity === l ? P : {
        identity: l,
        pages: { ...C, [M]: T }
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
  O(() => (p.current && (clearTimeout(p.current), p.current = null), f((T) => T.identity === l && T.pages.source === 0 && T.pages.translated === 0 ? T : { identity: l, pages: { source: 0, translated: 0 } }), S((T) => T.identity === l && T.tick === 0 ? T : { identity: l, tick: 0 }), () => {
    p.current && (clearTimeout(p.current), p.current = null);
  }), [l]);
  const E = K(
    () => Math.max(g.source, g.translated),
    [g]
  ), x = v === "translated" ? g.translated : g.source || g.translated, R = t == null ? void 0 : t.userZoom, A = t == null ? void 0 : t.shellWidth, I = `${l}-${m}-${R}-${n}-${g.source}-${g.translated}-${A}`;
  return {
    ...w,
    numPagesByPane: g,
    hudNumPages: E,
    primaryNumPages: x,
    metricsTick: m,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: I
  };
}
const Oe = "data-reader-page", De = "data-reader-pane", eo = "data-natural-height", ql = "reader-react-root", Ws = "reader-react-grid", Ks = "reader-react-scroll-shell", lt = "reader-react-pdf-pane", Wl = "reader-react-pdf-page", Hr = "reader-react-pdf-page-placeholder", Xs = "reader-react-pdf-page-slot";
function xt(e, t) {
  const n = e != null ? `[${Oe}="${e}"]` : `[${Oe}]`;
  return t ? `${n}[${De}="${t}"]` : n;
}
function ir() {
  return `.${Xs}[${Oe}]`;
}
function to(e) {
  return Number(e.getAttribute(Oe));
}
const Kl = 0.25, no = 1, up = 0.05, Dt = 0.5, dp = 16, fp = 8, Vs = dp + fp, hp = 720;
function Ys() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Js(e) {
  return Number.isFinite(e) && e < hp;
}
const mp = 964, pp = 857, gp = 306;
function Xl({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return Dt;
  const r = Math.max(pp, Math.min(mp, t - gp)), o = Math.min(Math.max(r + Vs, e * Dt), n);
  return pt(o / e);
}
function yp(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? Dt : Js(t) ? no : Xl({ basis: t, stage: t });
}
function pt(e) {
  return Number.isFinite(e) ? Math.min(no, Math.max(Kl, e)) : Dt;
}
function Ur(e, t) {
  const n = pt(Number(e) + t * up);
  return Math.round(n * 100) / 100;
}
function bp(e) {
  return Math.round(pt(e) * 100);
}
function Vl(e) {
  const n = (Number(e) || 0) - Vs;
  return Math.max(160, Math.floor(n));
}
function Yl(e, t = Dt) {
  const n = pt(t);
  return Vl((Number(e) || 0) * n);
}
function wp(e, t) {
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
const vp = 8;
function kp(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < vp ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Gs = 200, Zs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], oi = "wove";
function Sp(e) {
  var t;
  return (t = Zs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Tp = 960;
function Ep(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Mp(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Tp ? "off" : e;
}
function Jl(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function xp(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function si(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = xp(Jl(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Rp = [
  "markdown",
  "annotations",
  "whiteboard"
], Pp = Rp;
function Gl(e) {
  return Pp.includes(e);
}
const Ip = "retainpdf:reader:view:v1:", ai = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Np = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Zl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ns(e) {
  return `${e || ""}`.trim();
}
function Ap({
  documentId: e,
  jobId: t
}) {
  const n = ns(e);
  if (n) return `document:${n}`;
  const r = ns(t);
  return r ? `job:${r}` : "";
}
function Ql(e) {
  const t = ns(e);
  return t ? `${Ip}${t}` : "";
}
function _p(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function $p(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ai.has(t) || !ai.has(n) || t === n))
    return { left: t, right: n };
}
function Lp(e) {
  return e === null ? null : Gl(e) ? e : void 0;
}
function Cp(e) {
  return Np.has(e) ? e : void 0;
}
const rs = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function ii(e) {
  const t = rs(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function eu(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = _p(t.anchor), r = rs(t.pageZoom) ?? ii(t), o = rs(t.pairZoom) ?? ii(t), s = Cp(t.mode), a = Ep(t.spread), i = Sp(t.bookPaper), c = Number(t.bookZoom), l = $p(t.splitLayout), u = Lp(t.assistantPanel);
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
function Ge(e, t = Zl()) {
  const n = Ql(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? eu(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _t(e, t, n = Zl()) {
  const r = Ql(e);
  if (!r || !n) return null;
  const o = Ge(e, n), s = eu({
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
function ci(e) {
  const t = Ge(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function Op(e, t, n = "") {
  const [r, o] = N(() => ci(n)), [s, a] = N(() => ({
    paired: e === "compare",
    zoom: yp(e, Ys())
  })), i = s.paired ? r.pair : r.page, c = i ?? s.zoom, l = _({ zoom: c, frame: s, scope: n });
  l.current.zoom = c, l.current.frame = s;
  const u = _(1);
  O(() => {
    l.current.scope !== n && (l.current.scope = n, u.current = 1, o(ci(n)));
  }, [n]);
  const d = $((g) => {
    a((m) => m.paired === g.paired && Math.abs(m.zoom - g.zoom) < 5e-4 ? m : g);
  }, []), f = $((g, m) => {
    const { zoom: w, frame: { paired: v, zoom: b }, scope: p } = l.current, k = g ?? b;
    g !== null && Math.abs(k - w) < 5e-4 || (u.current = m ? k / (w || 1) : 1, l.current.zoom = k, _t(p, v ? { pairZoom: g ?? void 0 } : { pageZoom: g ?? void 0 }), o((E) => v ? { ...E, pair: g } : { ...E, page: g }));
  }, []), y = $((g, m) => f(pt(g), (m == null ? void 0 : m.keepScroll) !== !1), [f]), S = $(() => f(null, !0), [f]);
  return _e(() => {
    const g = u.current;
    Math.abs(g - 1) < 1e-3 || (u.current = 1, wp(t == null ? void 0 : t.current, g));
  }, [c, t]), { userZoom: c, autoZoom: i === null ? s.zoom : null, onZoomChange: y, resetZoom: S, setZoomFrame: d };
}
function Dp(e, t) {
  const [n, r] = N(() => {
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
const Bp = 160, Fp = 3e-3, li = 50, zp = 16, Hp = 800;
function Up(e, t = 0) {
  const n = t === 1 ? zp : t === 2 ? Hp : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-li, Math.min(li, r));
  return Math.exp(-o * Fp);
}
function jp(e, t, n = 0) {
  return pt(e * Up(t, n));
}
function qp(e) {
  return Math.round(pt(e) * 100) / 100;
}
function Wp(e, t, n) {
  const r = pt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return pt(t) / r;
  const s = (o + Vs) / r;
  return Vl(s * pt(t)) / o;
}
function Kp(e) {
  return Array.from(e.querySelectorAll(ir()));
}
function Xp(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Vp(e, t, n) {
  let r = null;
  for (const a of Kp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Xp(i, t, n);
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
function Yp(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function tu(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${ir()}[${Oe}="${t.page}"][${De}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Yp(n, e).scrollLeft += s);
}
function Jp(e, t, n, r) {
  const o = e.querySelector(`.${Ws}`);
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
const Gp = 600, Zp = 1e3;
function Qp(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || tu(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Zp);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function eg(e, t, n) {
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
      const d = qp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        En(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, En(f.grid));
      }, Gp), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var y, S;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (y = i.current) == null || y.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, En(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Vp(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = jp(d.target, u.deltaY, u.deltaMode);
      const f = Wp(d.start, d.target, ((S = d.anchor) == null ? void 0 : S.pageWidth) ?? 0);
      d.grid = Jp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Bp);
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
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), En(c.grid), !(!e || !c.anchor) && (tu(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Qp(e, c.anchor)));
  }, [t, e]);
}
function tg(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), s = _(n), a = _(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: $((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Qs = 56;
function nu(e, t = Qs) {
  return e.getBoundingClientRect().top + t;
}
function ru(e, t) {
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
  const o = to(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Dn(e, t, n = Qs) {
  if (!e)
    return null;
  const r = xt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = nu(e, n), i = ru(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function fn(e, t, n = "auto", r, o = Qs) {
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
function ng(e, t, n = "smooth", r) {
  return fn(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function os(e, t, n) {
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
function rg(e, t, n) {
  return os(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function ou(e, t) {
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
function og(e, t, n = !0, r = "", o) {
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
    const d = xt(void 0, o), f = () => {
      if (c) return;
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const m = nu(i), w = ru(g, m);
      w && a(w.page);
    }, y = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, S = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(S, 120);
        return;
      }
      f(), i.addEventListener("scroll", y, { passive: !0 });
    };
    return S(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", y);
    };
  }, [e, t, n, r, o]), s;
}
const sg = `canvas, .react-pdf__Page, .${Wl}, .${Hr}`, ui = /* @__PURE__ */ new WeakMap();
function ag(e) {
  const t = Number(e.getAttribute(eo));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = ui.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(sg), ui.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function ig(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function cg(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(ir()).forEach((r) => {
    const o = to(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = ag(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function lg(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = _(o), i = _(r);
  return i.current = r, _e(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const b = e.current;
      if (!b) return;
      const p = cg(b);
      ig(a.current, p) || (a.current = p, s(p)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, y = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    y();
    const S = window.setTimeout(y, 100), g = window.setTimeout(() => {
      u = !0, y();
    }, 300), m = window.setTimeout(y, 700), w = e.current;
    let v = null;
    return w && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => y()), v.observe(w)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(S), window.clearTimeout(g), window.clearTimeout(m), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const ug = [0, 48, 140, 320, 560], dg = 700, fg = [80, 200, 400], hg = 500, mg = 50, pg = /* @__PURE__ */ new Set([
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
]), gg = 180, di = [0, 48, 140, 320, 700, 1200];
function yg(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = _(
    ((M = Ge(s)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = _(null), l = _(!1), u = _(r), d = _(null), f = _(null), y = _(null), S = _(null), g = _(s), m = _(""), w = _(n);
  w.current = n;
  const v = $(() => {
    var P;
    (P = d.current) == null || P.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = $(() => {
    !l.current && c.current == null || (v(), y.current != null && (clearTimeout(y.current), y.current = null), c.current = null, l.current = !1);
  }, [v]), p = $((P = !1) => {
    S.current != null && (clearTimeout(S.current), S.current = null);
    const C = () => {
      S.current = null, _t(g.current, {
        anchor: it(i.current)
      });
    };
    P ? C() : S.current = setTimeout(C, gg);
  }, []), k = $((P) => {
    i.current = it(P), c.current = null, y.current != null && clearTimeout(y.current), y.current = setTimeout(() => {
      y.current = null, l.current = !1;
    }, mg);
  }, []);
  O(() => {
    if (!o)
      return;
    let P = !1, C = null, B = null, F = null;
    const H = () => {
      if (P) return;
      const j = e.current;
      if (!j) {
        F = setTimeout(H, 50);
        return;
      }
      C = j, B = () => {
        if (l.current)
          return;
        const X = Dn(C, w.current);
        X && (i.current = X, p());
      }, C.addEventListener("scroll", B, { passive: !0 }), l.current || B();
    };
    return H(), () => {
      P = !0, F != null && clearTimeout(F), C && B && C.removeEventListener("scroll", B);
    };
  }, [o, r, n, e, p]), O(() => {
    if (!o) return;
    const P = e.current;
    if (!P) return;
    const C = (B) => {
      B.metaKey || B.ctrlKey || B.altKey || pg.has(B.key) && b();
    };
    return P.addEventListener("wheel", b, { passive: !0 }), P.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      P.removeEventListener("wheel", b), P.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), _e(() => {
    var C;
    if (g.current === s) return;
    p(!0), v(), y.current != null && (clearTimeout(y.current), y.current = null), g.current = s, m.current = "";
    const P = (C = Ge(s)) == null ? void 0 : C.anchor;
    i.current = P ? it(P) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, p, v]), O(() => {
    var C;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const P = it(
      ((C = Ge(s)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = P, c.current = P, l.current = !0, v(), d.current = os(
      () => e.current,
      P,
      {
        behavior: "auto",
        pane: w.current,
        delaysMs: di,
        onDone: () => k(P)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(P);
    }, Math.max(...di) + 160), () => v();
  }, [o, a, s, e, k, v]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const P = c.current ? it(c.current) : it(i.current);
    return l.current = !0, c.current = P, i.current = P, v(), d.current = os(
      () => e.current,
      P,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: ug,
        onDone: () => k(P)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(P);
    }, dg), () => {
      v();
    };
  }, [r, o, n, e, k, v]), O(() => () => {
    v(), y.current != null && (clearTimeout(y.current), y.current = null), p(!0);
  }, [v, p]);
  const E = $(() => {
    const P = Dn(
      e.current,
      w.current
    );
    return it(P || i.current);
  }, [e]), x = $(() => {
    l.current = !0;
    const P = Dn(
      e.current,
      w.current
    ), C = it(P ?? i.current);
    return i.current = C, c.current = C, p(), C;
  }, [e, p]), R = $((P, C, B) => {
    const F = B || w.current, H = ou(P, C || 1), j = { page: H, fraction: 0 };
    i.current = j, l.current = !0, c.current = j, p(), v(), ng(e.current, H, "smooth", F), d.current = rg(
      () => e.current,
      H,
      {
        behavior: "auto",
        pane: F,
        delaysMs: fg,
        onDone: () => k(j)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(j);
    }, hg);
  }, [e, k, v, p]), A = $(() => it(i.current), []), I = $(() => l.current, []), T = $(() => {
    if (!l.current || !c.current)
      return;
    const P = it(c.current);
    fn(
      e.current,
      P,
      "auto",
      w.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: x,
    goToPage: R,
    getAnchor: A,
    isRestoring: I,
    repinIfRestoring: T
  };
}
function bg(e, t) {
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
function su(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const wg = [0, 80, 200, 400, 800], vg = 120, kg = 400;
function Sg(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = _(s);
  d.current = s;
  const f = _(a);
  f.current = a;
  const y = _(i);
  y.current = i;
  const S = _(n);
  S.current = n, O(() => {
    var p, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = tm(), m = bg(g, f.current);
    if (m == null && (g != null && g.blockId) && !u) return;
    const w = su(g, m, { jobId: c, documentId: l });
    if (t.current === w)
      return;
    if (m == null) {
      t.current = w, (p = S.current) == null || p.call(S);
      return;
    }
    t.current = w, g && ((k = y.current) == null || k.call(y, g, m));
    const v = [];
    let b = 0;
    for (const E of wg)
      b = Math.max(b, E), v.push(
        setTimeout(() => {
          d.current(m);
        }, E)
      );
    return v.push(
      setTimeout(() => {
        var E;
        (E = S.current) == null || E.call(S);
      }, b + vg)
    ), () => {
      for (const E of v) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function Tg(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Eg(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = kg,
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
    const y = setTimeout(() => {
      var w;
      const S = ((w = globalThis.location) == null ? void 0 : w.search) || "", g = Gf(S, o, u.current);
      if (f.current = o, g === null) return;
      const m = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = su(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Tg)(g);
    }, a);
    return () => clearTimeout(y);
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
function Mg(e) {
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
  Sg(s, t, o), Eg(e, t, n);
}
const Mn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function xg(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function fi(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function au(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = fi(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = fi(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Rg(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = au(r, t, n);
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
function Pg(e) {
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
function Ig(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Ng(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Ag(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function _g(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const hi = [250, 500, 1e3, 2e3, 4e3], wo = [80, 160, 320, 640, 1e3, 1500], mi = [250, 500, 1e3, 2e3, 4e3, 5e3];
function ss(e, t) {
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
function ea(e) {
  return rh(e) ? `${e.code || ""}`.trim() : "";
}
function dr(e, t) {
  const n = ea(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function $g(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (au(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = oh(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = ea(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = wo[Math.min(a, wo.length - 1)];
    if (await ss(i, r), a >= wo.length + 2) throw s;
  }
}
function Lg({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(Mn), a = _(o), i = _("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Kn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = Mn, s(Mn);
      return;
    }
    const d = r === void 0 ? Ol() : r, f = i.current === c;
    if (i.current = c, !d) {
      const b = {
        ...f ? a.current : Mn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = b, s(b);
      return;
    }
    const y = new AbortController();
    let S = !1;
    const g = {
      ...f ? a.current : Mn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = g, s(g);
    const m = (b) => {
      y.signal.aborted || s((p) => {
        const k = b(p);
        return a.current = k, k;
      });
    }, w = async () => {
      let b = 0;
      for (; !y.signal.aborted; )
        try {
          const p = await d.fetchLayout(c, { signal: y.signal });
          S = !0, m((k) => ({
            ...k,
            layoutByPage: xg(p),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (p) {
          if ((p == null ? void 0 : p.name) === "AbortError") return;
          const k = ea(p);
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
          })), await ss(hi[Math.min(b, hi.length - 1)], y.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await w(), !S || y.signal.aborted) return;
      let b = 0;
      for (; !y.signal.aborted; ) {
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
            signal: y.signal,
            onEvent: async (p) => {
              if (p.seq <= a.current.lastSeq) return;
              let k;
              try {
                k = await $g(
                  c,
                  p,
                  a.current,
                  y.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || y.signal.aborted) throw E;
                m((x) => ({
                  ...x,
                  lastSeq: Math.max(x.lastSeq, p.seq),
                  error: dr(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((E) => {
                const x = Rg(E, p, k);
                return u ? {
                  ...x,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...x,
                  jobStatus: l
                };
              }), b = 0;
            }
          });
        } catch (p) {
          if ((p == null ? void 0 : p.name) === "AbortError" || y.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: dr(p, "实时译文连接已中断，正在重连")
          }));
        }
        if (y.signal.aborted) return;
        if (u) {
          m((p) => ({
            ...p,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await ss(mi[Math.min(b, mi.length - 1)], y.signal).catch(() => {
        }), b += 1;
      }
    })(), () => y.abort();
  }, [n, r, c, u]), o;
}
function Cg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Og(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = tt().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Cg(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Dg = 4500;
function Bg(e) {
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
const Fg = /* @__PURE__ */ new Set(["book", "translate"]);
function iu(e) {
  return !!(e.jobId && e.sourceUrl && Fg.has(e.workflow));
}
function zg(e) {
  return !!(iu(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Hg(e = !1) {
  const t = Qm(), n = iu({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = zg({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = _({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Kn(s) && (o.current.running = !0);
  const a = Lg({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = ip(e), y = Og(t.jobId, !t.sourceOnly), S = Ap({
    documentId: t.documentId,
    jobId: t.jobId
  }), g = `${S}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: w, onZoomChange: v, resetZoom: b, setZoomFrame: p } = Op(t.mode, i, S);
  eg(c, m, v);
  const k = lp(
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
  ), E = _(null), { spread: x, toggleSpread: R } = Dp(S, () => {
    var ae;
    return (ae = E.current) == null ? void 0 : ae.call(E);
  }), A = Mp(x, k.compareMode, l), I = A === "off" ? t.mode : `${t.mode}:${A}`, {
    beginModeSwitch: T,
    goToPage: M,
    repinIfRestoring: P
  } = yg(i, {
    primaryPane: k.primaryPane,
    mode: I,
    enabled: !t.boot.loading,
    persistenceKey: S,
    restoreReady: k.primaryNumPages > 0
  });
  E.current = T, O(() => {
    P();
  }, [l, P]);
  const C = lg(
    i,
    k.compareMode,
    k.rowSyncRevision,
    P
  ), B = og(
    i,
    k.primaryNumPages,
    !t.boot.loading,
    `${I}-${m}-${k.metricsTick}`,
    k.primaryPane
  ), F = $((ae, ce) => {
    var ge, Ee;
    const Se = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((ge = k.numPagesByPane) == null ? void 0 : ge.source) || 0,
      Number((Ee = k.numPagesByPane) == null ? void 0 : Ee.translated) || 0
    );
    M(ae, Se, ce);
  }, [M, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [H, j] = N(null), X = _(null), J = $((ae) => {
    X.current && clearTimeout(X.current), j(ae), ae && (X.current = setTimeout(() => j(null), Dg));
  }, []);
  O(() => () => {
    X.current && clearTimeout(X.current);
  }, []);
  const te = $((ae) => {
    const ce = po(t.regions, ae);
    return ce ? Wa(ce, k.primaryPane).page : null;
  }, [t.regions, k.primaryPane]), re = $((ae, ce) => {
    const Se = ce || k.primaryPane, ge = typeof ae == "object" && ae ? `${ae.block_id || ""}`.trim() : "", Ee = typeof ae == "object" && ae ? `${ae.image_url || ""}`.trim() : "", be = typeof ae == "object" && ae ? ae.page_idx != null ? Number(ae.page_idx) + 1 : ae.page != null ? Number(ae.page) : null : typeof ae == "number" ? ae + 1 : null, Ne = Qf(t.regions, Ee, be) || po(t.regions, ge) || (typeof ae == "object" ? eh(t.regions, ae) : null);
    let ee = Ne ? Wa(Ne, Se).page : null;
    ee == null && (ee = Bg(ae)), !(ee == null || ee < 1) && (J(Ne), F(ee, Se));
  }, [J, F, k.primaryPane, t.regions]);
  Mg({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: B,
    goToPage: F,
    resolveBlockPage: te,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (ae) => {
      J(po(t.regions, ae.blockId));
    }
  });
  const { setModeKeepingPage: se } = tg({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: T
  });
  O(() => {
    J(null);
  }, [g, J]);
  const we = !t.boot.loading && !t.boot.failed, ve = K(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), fe = K(() => ({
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
    autoZoom: w,
    resetZoom: b,
    setZoomFrame: p,
    onZoomChange: v,
    spread: x,
    layoutSpread: A,
    toggleSpread: R,
    shell: ve,
    panes: k,
    sessionFiles: fe,
    rowHeights: C,
    goToPage: F,
    activeRegion: H,
    jumpToAnchor: re,
    setModeKeepingPage: se,
    download: t.download,
    showHud: we,
    viewStateKey: S,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: y
  }), [t, ve, k, fe, C, F, H, re, se, we, m, w, v, b, p, x, A, R, S, a, r, y]);
  return K(() => ({
    ...Ae,
    currentPage: B
  }), [Ae, B]);
}
const Ug = [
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
], jg = [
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
function qg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Ug)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Wg(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Kg = ".reader-notes-panel";
function Yn(e) {
  return e instanceof Element ? !!e.closest(Kg) : !1;
}
function Xg(e) {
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
    zoomBook: y,
    enabled: S = !0
  } = e;
  O(() => {
    if (!S)
      return;
    const g = (m) => {
      var b, p;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || Wg(m.target) || Yn(m.target))
        return;
      const w = m.key, v = qg(w);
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
        if (!(v.requiresPages && c <= 0)) {
          if (m.preventDefault(), y && v.action.startsWith("zoom-")) {
            v.action === "zoom-reset" ? (b = y.current) == null || b.zoomReset() : (p = y.current) == null || p.zoomBy(v.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (v.action) {
            case "zoom-in":
              s(Ur(o, 1));
              return;
            case "zoom-out":
              s(Ur(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              l(si(i, 1, d, c));
              return;
            case "prev-page":
              l(si(i, -1, d, c));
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
    y
  ]);
}
const Vg = "retainpdf:soft-reader-close";
function Yg() {
  return new URL("./index.html", window.location.href).href;
}
function Jg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Vg },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Gg(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Zg() {
  if (!(typeof window > "u") && !Jg()) {
    if (Gg(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Yg());
  }
}
function Qg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function ey({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Qg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Zg();
  }, children: [
    /* @__PURE__ */ h(ch, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const ty = 3e3, ny = 8;
async function ry(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function oy(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function sy(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = ty;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = oy(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const y = c ? `${c}.${u}` : `${u}`, S = { id: y, title: f, page: null, level: i, children: [] };
      r.push({ node: S, dest: d.dest }), l.push(S), i < ny && Array.isArray(d.items) && d.items.length && (S.children = o(d.items, i + 1, y));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await ry(e, i);
  })), s;
}
function ta(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function ay(e, t) {
  let n = null;
  for (const r of ta(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
let pi = !1;
function cu() {
  if (pi)
    return;
  const e = dn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Vn.GlobalWorkerOptions.workerSrc = e, pi = !0);
}
function iy(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = to(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const Et = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), cy = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, ly = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, uy = {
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
}, gi = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function yi(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => gi(o ?? s ?? "", cy)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => gi(o ?? s ?? "", ly)).replace(/\\([a-zA-Z]+)/gu, (r, o) => uy[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function dy(e) {
  return Et(e.translatedBlockText) || Et(e.translated.text) || Et(e.source.text);
}
const fy = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function hy(e) {
  const t = [];
  for (const n of e) {
    if (!fy(n)) continue;
    const r = yi(dy(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = yi(Et(n.source.text));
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
const my = 24, py = 60;
function bi(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - my), o = Math.min(e.length, n + t.length + py), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function gy(e, t, n = 200) {
  const r = Et(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Et(s.translatedBlockText) || Et(s.translated.text), c = i ? bi(i, r) : null, l = c ?? bi(Et(s.source.text), r);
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
function yy(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const by = /^data-[a-z0-9-]+$/;
function wi(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function wy(e, t, n = "") {
  if (!t.length) return _n(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += _n(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => by.test(c)).map(([c, l]) => ` ${c}="${wi(l)}"`).join("");
    o += `<mark class="${wi(a.className)}"${i}>${_n(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + _n(e.slice(s), n);
}
function ze(e) {
  return typeof e == "string" ? e : "";
}
function vy(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function ky(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Sy(e) {
  return {
    source: ze(e == null ? void 0 : e.source_text) || ze(e == null ? void 0 : e.unit_source_text),
    translated: ze(e == null ? void 0 : e.protected_translated_text) || ze(e == null ? void 0 : e.translated_text)
  };
}
const Ty = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function lu(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Ey(e) {
  const t = lu(e).sort((r, o) => ze(r.ts).localeCompare(ze(o.ts)));
  return t.length ? [
    { text: ze(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ze(r.new_text),
      label: Ty[ze(r.source)] || ze(r.source) || "修订",
      ts: ze(r.ts),
      reason: ze(r.reason)
    }))
  ].reverse() : [];
}
function My(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function xy(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ze(r.finished_at) || ze(n.finished_at) || "";
}
function Ry(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = lu(e).sort((s, a) => ze(s.ts).localeCompare(ze(a.ts)));
  for (const s of o) {
    const a = new Date(ze(s.ts)).getTime(), i = ze(s.reader_item_id) || ze(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, ze(s.new_text));
  }
  return n;
}
const Py = {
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
function Iy(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Py[ze(n.kind)] || ze(n.kind) || "问题", o = ze(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Ny = /* @__PURE__ */ new Set(["text", "formula"]);
function ro(e) {
  return Ny.has(e);
}
function uu(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ro(qe(n));
}
function Ay(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ro(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const _y = 300, $y = 72;
function Ly(e, t) {
  if (e.width >= _y && e.height >= $y)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const du = "retainpdf:reader:copies:v1:", fu = 30, Cy = 2e3;
function hu() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function mu(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Cy), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function as(e, t = hu()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(du + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => mu(r) ?? []).slice(0, fu) : [];
  } catch {
    return [];
  }
}
function Oy(e, t, { storage: n = hu(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = as(e, n), s = mu({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, fu);
  try {
    e && (n == null || n.setItem(du + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const is = /* @__PURE__ */ new Set();
function oo(e) {
  for (const t of [...is]) t(e);
}
function Dy(e) {
  return is.add(e), () => {
    is.delete(e);
  };
}
const By = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Fy(e, t, n) {
  return e.flatMap((r) => {
    if (!By.has(qe(r.region))) return [];
    const o = Qe(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function vi(e, t, n) {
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
async function pu(e) {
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
function zy(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const gu = "reader-text-hover-words";
function Hy(e, { pane: t, touch: n, canSource: r = !1, canEdit: o, canZoom: s, showId: a = !1 }) {
  if (!e) return [];
  const { region: i } = e.highlight, c = qe(i), l = a ? ["id"] : [];
  return r && l.push("source"), o && t === "translated" && ro(c) && l.push("edit"), n && Bs(i, t) && l.push("copy"), s && (n || c !== "text") && l.push("zoom"), l;
}
function Uy({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, sourceShown: i = !1, onSource: c, onEdit: l, onZoom: u }) {
  const [d, f] = N(null), y = (e == null ? void 0 : e.itemId) || "";
  if (O(() => f(null), [y]), O(() => {
    if (!d) return;
    const p = window.setTimeout(() => f(null), 1200);
    return () => window.clearTimeout(p);
  }, [d]), !e) return null;
  const { region: S, box: g } = e.highlight, m = qe(S), w = r || e.rect, v = async (p, k) => {
    await pu(k) && (p === "copy" && oo({ text: k, page: g.page, pane: t }), f(p));
  }, b = {
    id: { text: y, label: `复制翻译编号 ${y}`, act: () => {
      v("id", y);
    } },
    source: { text: i ? "译文" : "原文", label: i ? "换回译文" : "这一段换成原文看", act: () => c == null ? void 0 : c(y) },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => l == null ? void 0 : l(y) },
    copy: { text: "复制", label: m === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      v("copy", Bs(S, t));
    } },
    zoom: { text: "放大", label: m === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => u == null ? void 0 : u(y) }
  };
  return /* @__PURE__ */ L("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": y, "data-reader-text-hover-kind": m, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: w.left, top: w.top, height: w.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: gu, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((p) => /* @__PURE__ */ h(
      Q,
      {
        className: "reader-text-hover-word",
        "data-word": p,
        "aria-label": d === p ? "已复制" : b[p].label,
        title: b[p].label,
        onPointerDown: (k) => k.stopPropagation(),
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), b[p].act();
        },
        children: d === p ? "✓" : b[p].text
      },
      p
    )) }) : null
  ] });
}
const yu = Kt(null), bu = Kt(null);
function jy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(yu.Provider, { value: e, children: /* @__PURE__ */ h(bu.Provider, { value: t, children: n }) });
}
function Ve() {
  return Mt(yu);
}
function bn() {
  return Mt(bu);
}
const ki = 6e3;
function wu(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function vu(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > ki && (a *= ki / i), {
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
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const y = f.getViewport({ scale: 1 }), S = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = vu(n, y, r, S), m = a.current, w = m == null ? void 0 : m.getContext("2d");
        if (!m || !w) return;
        m.width = g.canvasWidth, m.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const v = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), b = f.render({ canvasContext: w, viewport: v });
        d = b, await b.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((y) => ({ status: "error", cssHeight: y.cssHeight }));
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
function ku(e, t, n) {
  const { region: r } = e.highlight, o = qe(r);
  if (o !== "text" && o !== "table") return null;
  const s = et(r, t, "source"), a = s && s.box.page === n.number ? Qe(s, n.width, n.height) : null;
  if (!a) return null;
  const i = Math.max(0, Math.min(a.left, e.rect.left) - hr), c = Math.max(0, Math.min(a.top, e.rect.top) - hr), l = Math.min(n.width, Math.max(a.left + a.width, e.rect.left + e.rect.width) + hr), u = Math.min(n.height, Math.max(a.top + a.height, e.rect.top + e.rect.height) + hr);
  return { left: i, top: c, width: l - i, height: u - c };
}
function qy(e, t) {
  const n = Ve(), [r, o] = N(() => /* @__PURE__ */ new Set()), s = e && !!(n != null && n.loadSourcePdf) && (n == null ? void 0 : n.editShowsSource) === !0, a = (n == null ? void 0 : n.readerMetadata) ?? null, i = $((l) => o((u) => {
    const d = new Set(u);
    return d.delete(l) || d.add(l), d;
  }), []);
  return { shown: s ? r : Wy, can: (l) => s && !!(l && ku(l, a, t)), toggle: i };
}
const Wy = /* @__PURE__ */ new Set();
function Ky({ blocks: e, targets: t, page: n }) {
  const r = Ve(), o = r == null ? void 0 : r.loadSourcePdf, s = e.shown.size > 0, [a, i] = N(null), [c, l] = N(!1);
  return O(() => {
    if (!s || !o) return;
    let u = !0;
    return l(!1), o().then((d) => {
      u && (i(d), l(!d));
    }), () => {
      u = !1;
    };
  }, [s, o]), s ? /* @__PURE__ */ h("div", { className: "reader-source-blocks", children: t.filter(({ itemId: u }) => e.shown.has(u)).map((u) => {
    const d = ku(u, (r == null ? void 0 : r.readerMetadata) ?? null, n);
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
function Xy(e, t) {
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
function Vy(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = Qe(
      Xy(e, s),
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
const Yy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Jy = 256, xn = /* @__PURE__ */ new Map();
function Gy(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Su(e) {
  const t = `${e || ""}`, { text: n, slots: r } = _l(t, { bareLatex: !0 }), o = Gy(n), s = Kh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = xn.get(t);
  if (!a && (a = $l(o, r), xn.set(t, a), xn.size > Jy)) {
    const i = xn.keys().next().value;
    i !== void 0 && xn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function vo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function St(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Zy(e, t) {
  const n = e.typography, r = St(t) || 1, o = St(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = vo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = St(n == null ? void 0 : n.fit_min_font_size_pt), u = St(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), y = o ? o * r : c, S = St(n == null ? void 0 : n.leading_em), g = [
    St(n == null ? void 0 : n.padding_top_pt) || 0,
    St(n == null ? void 0 : n.padding_right_pt) || 0,
    St(n == null ? void 0 : n.padding_bottom_pt) || 0,
    St(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Yy,
    fontSizePx: Math.max(d, Math.min(f, y)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: S ? 1 + S : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (vo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : vo(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function Qy(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: y, height: S } = e(d), g = y <= t + 0.5 && S <= n + 0.5;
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
const eb = 512, Rn = /* @__PURE__ */ new Map();
let cs = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  cs += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  cs += 1;
}));
function tb(e, t, n, r) {
  return [
    cs,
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
function na({ item: e, pageScale: t }) {
  const n = _(null), r = K(
    () => Su(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = K(
    () => Zy(e, t),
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
    const [f, y, S, g] = a.padding, m = Math.max(1, e.rect.width - g - y), w = Math.max(1, e.rect.height - f - S), v = tb(o, m, w, a);
    let b = Rn.get(v);
    if (b === void 0 && (b = Qy(
      (p) => (d.style.fontSize = `${p}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      w,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Rn.set(v, b), Rn.size > eb)) {
      const p = Rn.keys().next().value;
      p !== void 0 && Rn.delete(p);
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
function nb({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => Vy(e, t, n, r),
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
        na,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const rb = mn(nb);
function ob({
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
        na,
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
const sb = mn(ob), $n = 28, Si = 22, Ti = 10, At = 2, Jn = (e) => e.left + e.width, ls = (e) => e.top + e.height, ko = (e, t) => Math.min(Jn(e), Jn(t)) - Math.max(e.left, t.left) > 1 && Math.min(ls(e), ls(t)) - Math.max(e.top, t.top) > 1, ab = (e) => e.height > 40 && e.height > e.width * 2.5;
function ib({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((l) => !ko(l, e)), ...n.filter((l) => l.width > 0 && l.height > 0 && !ab(l) && !ko(l, e))], a = (l) => !s.some((u) => ko({ left: l, top: e.top, width: $n, height: o * Si }, u)), i = Math.max(At, e.left - Ti - $n);
  if (i + $n + At <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const c = Math.min(r - At - $n, Jn(e) + Ti);
  return c >= Jn(e) + At && a(c) ? { side: "right", left: c, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - Si) };
}
function cb(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - At || o > ls(e) + At ? !1 : t === "left" ? r >= n && r <= e.left + At : r >= Jn(e) - At && r <= n + $n;
}
const So = (e) => e.left + e.width, To = (e) => e.top + e.height;
function lb(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > So(e) || d < e.top || d > To(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, So(l)), i = Math.max(i, To(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(So(e) + r, a + n) - c.left, c.height = Math.min(To(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function ub(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function db(e, t, n, r, o) {
  const [s, a] = N(null);
  return _e(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, c = i ? ub(i) : [], l = qe(t.highlight.region) === "figure", u = c.length && !l ? lb(t.rect, c) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: ib({ frame: u, others: d, glyphs: c, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function Tu(e) {
  return e.isComposing || e.keyCode === 229;
}
function fb({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [y, S] = N(""), [g, m] = N(!1), [w, v] = N(null), [b, p] = N([]), k = r.drafts, E = r.generation, x = $(async (T, M) => {
    if (e)
      try {
        u(Ey(await e.fetchRevisions(T, M)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), v(null), p([]), S(""), !e || !t || !n) return;
    let T = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (T) return;
      const P = M == null ? void 0 : M.item;
      if (!P) throw new Error("找不到这一段的译文。");
      const C = `${(M == null ? void 0 : M.item_id) || n}`, { source: B, translated: F } = Sy(P);
      a({ readerItemId: n, itemId: C, source: B, current: F }), f(k.get(n) ?? F);
    }).catch((M) => {
      T || v({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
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
    const P = T ?? d;
    if (!P.trim()) return !1;
    m(!0), v(null), p([]);
    try {
      const C = await e.revise(t, s.itemId, {
        translated_text: P,
        source: "user",
        reason: (M ?? y).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), B = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(B) && (E.current = B), k.delete(s.readerItemId), a({ ...s, current: P }), f(P), S(""), (C == null ? void 0 : C.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, P), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), x(t, s.readerItemId), !0;
    } catch (C) {
      const B = C;
      return (B == null ? void 0 : B.reason) === "generation_mismatch" && (E.current = null), v({ tone: "error", message: (B == null ? void 0 : B.message) || "保存失败，请稍后再试。" }), p(Iy(B == null ? void 0 : B.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, g, d, y, t, o, x, k, E]), I = $(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: y,
    setReason: S,
    saving: g,
    status: w,
    issues: b,
    save: A,
    discardDraft: I
  };
}
const Eu = "reader-inline-edit";
function hb({ text: e }) {
  const [t, n] = N("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Su(e);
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
function mb({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var I;
  const a = e.itemId, i = fb({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = _(null), y = Ly(e.rect, t), S = K(() => Ay(o), [o]), g = S.indexOf(a), { loaded: m } = i, w = i.saving || i.loading, v = n.blockedReason, b = !m || i.draft === m.current, { close: p, select: k } = n, E = $((T) => {
    const M = S[g + T];
    M && (k(M), s == null || s(M));
  }, [S, g, k, s]), x = $(() => {
    i.discardDraft(), p();
  }, [i, p]), R = $(async (T, M) => {
    await i.save(T, M) && p();
  }, [i, p]);
  O(() => {
    const T = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), E(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", T), () => window.removeEventListener("keydown", T);
  }, [E]), _e(() => {
    const T = f.current;
    if (!T) return;
    T.style.height = "auto";
    const M = y.mode === "inline" ? y.minHeight : 0;
    T.style.height = `${Math.max(M, T.scrollHeight + 2)}px`;
  }, [i.draft, m, y.mode, y.mode === "inline" ? y.minHeight : 0]);
  const A = y.mode === "inline" ? { left: y.left, top: y.top, width: y.width } : { left: y.left, width: y.width, top: y.top, bottom: y.bottom };
  return /* @__PURE__ */ L(Ie, { children: [
    y.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${Eu} is-${y.mode}`,
        style: A,
        role: "group",
        "aria-label": `改第 ${((I = n.target) == null ? void 0 : I.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": y.mode,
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
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            Al,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: w || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (T) => i.setDraft(T.target.value),
              onKeyDown: (T) => {
                T.key === "Enter" && (T.metaKey || T.ctrlKey) ? (T.preventDefault(), b || R()) : T.key === "Escape" && (T.preventDefault(), x());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(hb, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(lh, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Ft, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= S.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(uh, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Qr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: w || !!v || !m,
                onChange: (T) => i.setReason(T.target.value),
                onKeyDown: (T) => {
                  Tu(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), b || R()) : T.key === "Escape" && (T.preventDefault(), x()));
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
                  /* @__PURE__ */ h(dh, { ...Ce, "aria-hidden": !0 }),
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
                disabled: w || !!v || b || !i.draft.trim(),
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
            const P = T.text === m.current, C = [My(T.ts), T.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": T.label, "data-current": P ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  C,
                  P ? "（现在用的）" : "",
                  T.reason ? ` · ${T.reason}` : ""
                ] }),
                P ? null : /* @__PURE__ */ h(
                  Q,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: w || !!v,
                    onClick: () => {
                      R(T.text, `回到「${C.replace(" · ", " ")}」那一版`);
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
const pb = 1600, so = { left: 0, top: 0, width: 1, height: 1 };
function Mu(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function gb(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function yb(e, t, n = so, r = pb) {
  const o = await e.getPage(t), s = vu(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, Mu(a);
}
async function bb(e, t = so) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), Mu(a);
}
function wb(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function xu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Pn = /* @__PURE__ */ new Map(), vb = 512;
function Ei(e) {
  let t = Pn.get(e);
  if (!t && (t = Xh(e, !1).then(xu), Pn.set(e, t), Pn.size > vb)) {
    const n = Pn.keys().next().value;
    n !== void 0 && Pn.delete(n);
  }
  return t;
}
function kb(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Mi = "rgb(40, 110, 215)", Sb = 70, Tb = 1400, Eb = 520, Mb = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function xb(e) {
  if (Mb() || typeof e.animate != "function") return;
  const t = kb(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Mi }, { color: Mi, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Rb(e, t, n) {
  return !t || !n ? Ei(e) : n(t).then((r) => xu(r) ?? Ei(e));
}
function Pb({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = K(() => {
    const m = /* @__PURE__ */ new Map(), w = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of w) for (const b of v.lines) for (const p of b.items) "tex" in p && m.set(p.tex, p.svg);
    return [...m];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  O(() => {
    let m = !0;
    return Promise.all(u.map(async ([w, v]) => [w, await Rb(w, v, a)])).then((w) => {
      m && f(new Map(w));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const y = Date.now() - o < 1500, S = _(null);
  O(() => {
    const m = S.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const w = [...m.querySelectorAll(".reader-layout-block")];
    for (const p of w) p.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), b = new IntersectionObserver((p) => {
      for (const k of p) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), b.unobserve(E);
        const x = E.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          v.delete(R), E.setAttribute("data-risen", "done");
        }, Math.min(x * Sb, Tb) + Eb + 100);
        v.add(R);
      }
    }, { threshold: 0.2 });
    for (const p of w) b.observe(p);
    return () => {
      b.disconnect();
      for (const p of v) clearTimeout(p);
    };
  }, [s, e]);
  const g = (m) => {
    var w;
    `${((w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) || ""}`.trim() || xb(m.currentTarget);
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
        e.erase.map((m, w) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: Tn(m.fill) }, `erase:${w}`)),
        e.covers.map((m, w) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: Tn(m.fill)
          },
          `${m.block}:${w}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((w) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: Tn(w.fill) }, `${m.id}:cover`)),
          ...m.rules.map((w, v) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: Tn(w.fill) }, `${m.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, w) => {
          const v = Tn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${y ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: v,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": w, color: v },
              children: m.lines.map((b, p) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": p }, children: [
                c ? Ib(b, c).map(([k, E], x) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - m.fontSize * 0.9,
                    width: E - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${x}`
                )) : null,
                b.items.map((k, E) => {
                  const x = `${p}:${E}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const A = Lm(k, b.baseline, m.fontSize);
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
                        "data-baseline": b.baseline,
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
                      y: b.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    x
                  );
                }),
                l ? Nb(b, l, e.index + 1).map(({ mark: k, x0: E, x1: x }, R) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: b.baseline - m.fontSize * 0.9, width: x - E, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: x, y1: b.baseline + m.fontSize * 0.18, y2: b.baseline + m.fontSize * 0.18 })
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
function Ib(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ra(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Ru(e, a, a + n.length));
  return s;
}
function ra(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ru(e, t, n) {
  const { starts: r } = ra(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Nb(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = ra(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Ru(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function oa({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = N(null), y = e.pages.has(t);
  O(() => {
    if (!y) return;
    let p = !0;
    return e.loadPage(t).then((k) => {
      p && f({ source: e, page: t, data: k });
    }), () => {
      p = !1;
    };
  }, [e, t, y]);
  const S = K(() => new Map(e.fonts.flatMap((p) => p.key ? [[p.key, p.family]] : [])), [e]), g = K(() => (p) => e.loadMath(p), [e]);
  if (!y) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const w = d.data;
  if (!w) return null;
  const v = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Ie, { children: [
    i && v ? /* @__PURE__ */ h(wn, { pdf: i, page: v, region: so, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Pb,
      {
        page: w,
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
const Pu = 1.414;
function Ab({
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
  hoveredRegionId: y,
  onHoverRegion: S,
  liveTranslationLayout: g,
  liveTranslationPage: m,
  showLiveTranslation: w = r === "source",
  liveTranslationMissing: v = !1
}) {
  var ye, me;
  const b = Ve(), p = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, E = k == null ? void 0 : k.pendingEdits, x = b == null ? void 0 : b.editBlock, R = (b == null ? void 0 : b.findTerm) || "", A = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", I = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, T = !!(I != null && I.source.pages.has(e)), M = b == null ? void 0 : b.textMarks, P = K(
    () => M ? ({ str: Z }) => wy(Z, M(Z, { page: e, pane: A }), R) : R ? ({ str: Z }) => _n(Z, R) : void 0,
    [R, M, e, A]
  ), C = _(c ?? Pu), [B, F] = N(C.current);
  O(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, F(c));
  }, [c]);
  const H = _(u);
  H.current = u;
  const j = _(null), X = _((Z) => {
    var pe;
    j.current = Z, (pe = H.current) == null || pe.call(H, Z);
  }).current, J = _(null), te = _(`${t}@${n}`);
  _e(() => {
    const Z = `${t}@${n}`;
    te.current !== Z && (te.current = Z, o && $b(j.current, J.current));
  }, [o, n, t]), O(() => {
    o || Eo(J.current);
  }, [o]), O(() => () => Eo(J.current), []);
  const re = Math.max(120, Math.floor(t * B)), se = Math.max(re, Math.ceil(a || 0)), we = Qe(d, t, re), ve = K(
    () => Fy(f, t, re),
    [re, f, t]
  ), [fe, Ae] = N(null), ae = typeof S == "function", ce = ae ? y ?? null : fe, Se = (Z) => {
    ae ? Z !== (y ?? null) && (S == null || S(Z)) : Ae((pe) => pe === Z ? pe : Z);
  }, ge = K(
    () => ve.find((Z) => Z.itemId === ce) || null,
    [ce, ve]
  ), Ee = r === "translated" && ((ye = k == null ? void 0 : k.target) == null ? void 0 : ye.itemId) || "", be = K(
    () => Ee && ve.find((Z) => Z.itemId === Ee) || null,
    [Ee, ve]
  ), [Ne, ee] = N(!1), [D] = N(() => zy()), q = o && !(b != null && b.pointerTaken) && (ge == null ? void 0 : ge.itemId) !== (be == null ? void 0 : be.itemId) ? ge : null, z = r === "translated" ? "translated" : "source", U = { number: e, width: t, height: re }, V = qy(o && r === "translated", U), oe = Hy(q, { pane: z, touch: Ne, canSource: V.can(q), canEdit: !!x, canZoom: !!(b != null && b.zoomBlock), showId: D }), ue = db(j, q, ve, t, oe.length), Me = (Z) => {
    var He, Ue, We, Ke;
    if (Z.pointerType === "touch") return;
    if (ee(!1), b != null && b.pointerTaken) {
      Se(null);
      return;
    }
    if (Z.buttons !== 0) {
      Se(null);
      return;
    }
    if ((Ue = (He = Z.target) == null ? void 0 : He.closest) != null && Ue.call(He, `.${gu}`) || (Ke = (We = Z.target) == null ? void 0 : We.closest) != null && Ke.call(We, `.${Eu}`)) return;
    const pe = Z.currentTarget.getBoundingClientRect(), le = Z.clientX - pe.left, $e = Z.clientY - pe.top;
    if (oe.length && ue && cb(ue.rect, ue.place, le, $e)) return;
    const Re = vi(ve, le, $e);
    Se((Re == null ? void 0 : Re.itemId) || null);
  }, ie = (Z) => {
    if (Z.pointerType === "mouse") return;
    ee(!0);
    const pe = Z.currentTarget.getBoundingClientRect(), le = vi(
      ve,
      Z.clientX - pe.left,
      Z.clientY - pe.top
    );
    Se((le == null ? void 0 : le.itemId) || null);
  }, de = (Z) => {
    !Number.isFinite(Z) || Z <= 0 || Math.abs(C.current - Z) < 1e-3 || (C.current = Z, F(Z), l == null || l(e, Z));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: X,
      [Oe]: e,
      [De]: r,
      [eo]: re,
      className: Xs,
      onPointerMoveCapture: Me,
      onPointerDown: ie,
      onDoubleClick: (Z) => {
        const pe = b == null ? void 0 : b.zoomBlock;
        !pe || b != null && b.pointerTaken || !ge || qe(ge.highlight.region) === "figure" && (Z.preventDefault(), pe(ge.itemId));
      },
      onPointerLeave: (Z) => {
        Z.pointerType === "mouse" && Se(null);
      },
      style: {
        width: t,
        height: se,
        minHeight: se
      },
      children: [
        o ? /* @__PURE__ */ h(
          Vh,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !T,
            customTextRenderer: P,
            renderAnnotationLayer: !1,
            className: Wl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Hr,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (Z) => {
              try {
                const pe = Z.getViewport({ scale: 1 });
                if (pe.width > 0) {
                  const le = pe.height / pe.width;
                  de(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Eo(J.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Hr,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: J, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        we ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: we,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && w ? /* @__PURE__ */ h(
          rb,
          {
            layoutPage: g,
            pageState: m,
            width: t,
            height: re
          }
        ) : null,
        o && w && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(sb, { targets: ve, edits: E, width: t, excludeId: be == null ? void 0 : be.itemId }) : null,
        o && be && k ? /* @__PURE__ */ h(
          mb,
          {
            target: be,
            page: { width: t, height: re },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (p != null && p.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ve.filter((Z) => p.has(Z.itemId)).map((Z) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": Z.itemId,
            style: { left: Z.rect.left, top: Z.rect.top, height: Z.rect.height }
          },
          Z.itemId
        )) }) : null,
        o && I && T ? /* @__PURE__ */ h(
          oa,
          {
            source: I.source,
            page: e,
            width: t,
            height: re,
            fontFamily: I.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (me = b == null ? void 0 : b.pageLayers) == null ? void 0 : me.map((Z) => /* @__PURE__ */ h(Yr, { children: Z.render({ page: e, width: t, height: re, pane: A, active: o }) }, Z.id)),
        /* @__PURE__ */ h(Ky, { blocks: V, targets: ve, page: U }),
        /* @__PURE__ */ h(
          Uy,
          {
            target: q,
            pane: z,
            words: oe,
            rect: ue == null ? void 0 : ue.rect,
            place: ue == null ? void 0 : ue.place,
            touch: Ne,
            revisedCount: ge && (p == null ? void 0 : p.get(ge.itemId)) || 0,
            sourceShown: !!(q && V.shown.has(q.itemId)),
            onSource: V.toggle,
            onEdit: x,
            onZoom: b == null ? void 0 : b.zoomBlock
          }
        )
      ]
    }
  );
}
const _b = mn(Ab);
function $b(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Eo(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Iu = 2 * 1024 * 1024, Lb = [500, 2e3];
function Nu(e, { onFailure: t, retryDelays: n = Lb } = {}) {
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
          if (await new Promise((y) => setTimeout(y, n[u])), s) return;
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
const Mo = 5, Cb = "120% 0px", Ob = 120, Db = "25% 0px";
let xi = 1;
const Ri = /* @__PURE__ */ new WeakMap();
function Bb(e) {
  if (!e) return 0;
  const t = Ri.get(e);
  if (t) return t;
  const n = xi;
  return xi += 1, Ri.set(e, n), n;
}
function Fb() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const zb = qf(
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
    onOutline: y,
    onDocument: S,
    onMissingPart: g,
    onLoadError: m,
    onNumPagesChange: w,
    activeRegion: v = null,
    regions: b = [],
    readerMetadata: p = null,
    hoveredRegionId: k = null,
    onHoverRegion: E,
    liveTranslation: x,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: A = "",
    paneAction: I
  }, T) {
    cu();
    const { file: M, loading: P, error: C } = Im(n, r), B = `${n}\0${Bb(M)}`, F = _(B);
    F.current = B;
    const [H, j] = N(null), X = K(() => {
      const Y = Tm(M);
      if (!Y) return null;
      if ("ranged" in Y) {
        const ke = Nu(Y.ranged, {
          onFailure: () => j({ identity: B, retry: ke.retry })
        });
        return { range: ke };
      }
      return Y;
    }, [M, n]), J = (H == null ? void 0 : H.identity) === B ? H : null, [te, re] = N(0), se = te > 0;
    O(() => {
      if (!(!J || !g))
        return g(t, { opened: se, retry: () => {
          j(null), J.retry();
        } }), () => g(t, null);
    }, [J, g, se, t]);
    const [we, ve] = N(""), [fe, Ae] = N(null), [ae, ce] = N(480), Se = _(null), ge = _(0), Ee = K(() => Fb(), []), be = K(() => ({
      cMapUrl: dn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: dn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Iu,
      disableAutoFetch: !0
    }), []);
    Ds(T, () => fe, [fe]), O(() => {
      const Y = (G) => {
        ge.current = G, ce(G);
      }, ke = (G) => {
        const he = kp(G, ge.current);
        if (he !== "ignore") {
          if (Se.current && clearTimeout(Se.current), he === "immediate") {
            Y(G);
            return;
          }
          Se.current = setTimeout(() => Y(G), Gs);
        }
      }, Te = !!(c && c >= 80);
      ke(Te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const ne = !Te && i && typeof ResizeObserver < "u" ? new ResizeObserver((G) => {
        var he, Pe;
        ke(((Pe = (he = G[0]) == null ? void 0 : he.contentRect) == null ? void 0 : Pe.width) ?? i.clientWidth);
      }) : null;
      return ne && i && ne.observe(i), () => {
        ne == null || ne.disconnect(), Se.current && clearTimeout(Se.current);
      };
    }, [c, i, s]);
    const Ne = K(
      () => Yl(ae, o),
      [ae, o]
    ), [ee, D] = N(() => /* @__PURE__ */ new Map()), [q, z] = N(() => /* @__PURE__ */ new Set()), [U, V] = N(() => /* @__PURE__ */ new Set()), oe = _(/* @__PURE__ */ new Map()), ue = _(null), Me = _(null), [ie, de] = N(() => /* @__PURE__ */ new Set()), ye = _(/* @__PURE__ */ new Map()), me = $((Y, ke) => {
      D((Te) => {
        if (Te.get(Y) === ke) return Te;
        const W = new Map(Te);
        return W.set(Y, ke), W;
      });
    }, []), Z = $((Y, ke) => {
      const Te = oe.current, W = Te.get(Y), ne = [ue.current, Me.current];
      if (W)
        for (const G of ne)
          try {
            G == null || G.unobserve(W);
          } catch {
          }
      if (ke) {
        Te.set(Y, ke);
        for (const G of ne)
          try {
            G == null || G.observe(ke);
          } catch {
          }
      } else
        Te.delete(Y);
    }, []), pe = _(/* @__PURE__ */ new Map()), le = $((Y) => {
      const ke = pe.current;
      let Te = ke.get(Y);
      return Te || (Te = (W) => Z(Y, W), ke.set(Y, Te)), Te;
    }, [Z]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const Y = ye.current, ke = new IntersectionObserver(
        (Te) => {
          const { entering: W, leaving: ne } = iy(Te, (G) => oe.current.get(G));
          if ((W.length || ne.length) && z((G) => {
            let he = null;
            for (const Pe of W)
              G.has(Pe) || (he = he || new Set(G), he.add(Pe));
            for (const Pe of ne)
              G.has(Pe) && (he = he || new Set(G), he.delete(Pe));
            return he || G;
          }), W.length) {
            for (const G of W) {
              const he = Y.get(G);
              he && (clearTimeout(he), Y.delete(G));
            }
            V((G) => {
              let he = null;
              for (const Pe of W)
                G.has(Pe) || (he = he || new Set(G), he.add(Pe));
              return he || G;
            });
          }
          for (const G of ne)
            Y.has(G) || Y.set(G, setTimeout(() => {
              Y.delete(G), V((he) => {
                if (!he.has(G)) return he;
                const Pe = new Set(he);
                return Pe.delete(G), Pe;
              });
            }, Ob));
        },
        { root: i, rootMargin: Cb, threshold: 0 }
      );
      ue.current = ke;
      for (const Te of oe.current.values())
        try {
          ke.observe(Te);
        } catch {
        }
      return () => {
        ke.disconnect(), ue.current === ke && (ue.current = null);
        for (const Te of Y.values()) clearTimeout(Te);
        Y.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const Y = new IntersectionObserver(
        (ke) => {
          de((Te) => {
            let W = null;
            for (const ne of ke) {
              const G = to(ne.target);
              !Number.isFinite(G) || ne.isIntersecting === Te.has(G) || (W = W || new Set(Te), ne.isIntersecting ? W.add(G) : W.delete(G));
            }
            return W || Te;
          });
        },
        { root: i, rootMargin: Db, threshold: 0 }
      );
      Me.current = Y;
      for (const ke of oe.current.values())
        try {
          Y.observe(ke);
        } catch {
        }
      return () => {
        Y.disconnect(), Me.current === Y && (Me.current = null);
      };
    }, [i]);
    const $e = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      re(0), ve(""), z(/* @__PURE__ */ new Set()), V(/* @__PURE__ */ new Set()), D(/* @__PURE__ */ new Map()), oe.current.clear();
      const Y = ye.current;
      for (const ke of Y.values()) clearTimeout(ke);
      Y.clear(), w == null || w(0, t);
    }, [B, w, t]);
    const Re = $(
      (Y) => {
        if (F.current !== B) return;
        const ke = Y.numPages;
        re(ke), ve(""), w == null || w(ke, t), f == null || f({ numPages: ke, pane: t }), S && typeof Y.getPage == "function" && S(Y, t), y && typeof Y.getOutline == "function" && sy(Y).then((Te) => {
          F.current === B && y(Te, t);
        }, () => {
        });
      },
      [B, f, y, S, w, t]
    ), He = $(
      (Y) => {
        if (F.current !== B) return;
        const ke = (Y == null ? void 0 : Y.message) || "PDF 解析失败";
        ve(ke), re(0), w == null || w(0, t), m == null || m(Y, t);
      },
      [B, m, w, t]
    ), Ue = K(
      () => te > 0 ? Array.from({ length: te }, (Y, ke) => ke + 1) : [],
      [te]
    );
    O(() => {
      typeof IntersectionObserver < "u" || V(new Set(Ue));
    }, [Ue]);
    const We = K(
      () => et(v, p, t),
      [v, p, t]
    ), Ke = K(() => {
      const Y = /* @__PURE__ */ new Map();
      for (const ke of b) {
        const Te = et(ke, p, t);
        if (!Te) continue;
        const W = Y.get(Te.box.page) || [];
        W.push(Te), Y.set(Te.box.page, W);
      }
      return Y;
    }, [t, p, b]), bt = K(() => {
      const Y = /* @__PURE__ */ new Set();
      if (!k) return Y;
      for (const [ke, Te] of Ke)
        Te.some((W) => W.itemId === k) && Y.add(ke);
      return Y;
    }, [k, Ke]), nt = K(() => {
      if (te === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ue);
      if (q.size === 0) {
        const W = Math.min(te, Mo * 2 + 1);
        return new Set(Array.from({ length: W }, (ne, G) => G + 1));
      }
      const ke = /* @__PURE__ */ new Set(), Te = l === "off" ? Mo : Mo * 2;
      for (const W of q)
        for (let ne = -Te; ne <= Te; ne++) {
          const G = W + ne;
          G >= 1 && G <= te && ke.add(G);
        }
      return ke;
    }, [te, Ue, i, s, q, l]), Gt = !n || !!C || !!we, ut = n && (C || we) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Ae,
        className: `reader-panel ${lt}${s ? "" : " is-hidden"}`,
        [De]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (x == null ? void 0 : x.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          I ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: I }) : null,
          A ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: A })
          ] }) : null,
          Gt && !P ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: ut }) : null,
          P ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          X && !C ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${Ne}px` },
              children: /* @__PURE__ */ h(
                Yh,
                {
                  file: X,
                  loading: null,
                  error: null,
                  options: be,
                  onLoadSuccess: Re,
                  onLoadError: He,
                  className: "reader-react-pdf-document",
                  children: Ue.map((Y) => {
                    if (nt.has(Y))
                      return /* @__PURE__ */ h(
                        _b,
                        {
                          pane: t,
                          pageNumber: Y,
                          width: Ne,
                          devicePixelRatio: Ee,
                          active: U.has(Y),
                          textLayer: !$e || ie.has(Y),
                          syncedMinHeight: (u == null ? void 0 : u.get(Y)) || 0,
                          onMetrics: d,
                          cachedAspect: ee.get(Y),
                          onAspectChange: me,
                          sentinelRef: le(Y),
                          regionHighlight: (We == null ? void 0 : We.box.page) === Y ? We : null,
                          regionTargets: Ke.get(Y),
                          hoveredRegionId: k && bt.has(Y) ? k : null,
                          onHoverRegion: E,
                          liveTranslationLayout: x == null ? void 0 : x.layoutByPage.get(Y - 1),
                          liveTranslationPage: x == null ? void 0 : x.pagesByPage.get(Y - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Ng(x, Y - 1)
                        },
                        `${t}-${Y}`
                      );
                    const Te = ee.get(Y) ?? Pu, W = Math.max(120, Math.floor(Ne * Te)), ne = Math.max(W, Math.ceil((u == null ? void 0 : u.get(Y)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: le(Y),
                        [Oe]: Y,
                        [De]: t,
                        [eo]: W,
                        className: `${Xs} is-placeholder`,
                        style: {
                          width: Ne,
                          height: ne,
                          minHeight: ne
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Hr,
                            style: { width: Ne, height: W },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${Y}`
                    );
                  })
                },
                B
              )
            }
          ) : null
        ]
      }
    );
  }
), Pi = mn(zb), Hb = 2e3, Ub = 6, jb = 500, Ii = "reader-react-resizing";
function qb(e, t, n = null, r = "") {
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
      const x = Wb(e), R = Dn(e, x);
      if (!R) return;
      l = { pane: x, progress: R, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = l;
    let y = 0, S = null, g = e.scrollHeight, m = g, w = 0, v = f;
    const b = /* @__PURE__ */ new WeakMap(), p = typeof ResizeObserver > "u" ? null : new ResizeObserver((x) => {
      let R = !1;
      for (const A of x) {
        const I = Math.round(A.contentRect.height);
        b.has(A.target) && b.get(A.target) !== I && (R = !0), b.set(A.target, I);
      }
      R && fn(e, d, "auto", u);
    }), k = () => {
      var x;
      S && clearTimeout(S), cancelAnimationFrame(y), p == null || p.disconnect(), e.classList.remove(Ii);
      for (const R of Ni) e.removeEventListener(R, k);
      ((x = s.current) == null ? void 0 : x.stop) === k && (s.current = null);
    }, E = () => {
      fn(e, d, "auto", u);
      const x = e.scrollHeight;
      w = x === m ? w + 1 : 0, m = x;
      const R = performance.now() - v;
      w >= Ub && (x !== g || R > jb) || R > Hb ? k() : y = requestAnimationFrame(E);
    };
    for (const x of Ni) e.addEventListener(x, k, { passive: !0 });
    for (const x of Array.from(e.children)) p == null || p.observe(x);
    e.classList.add(Ii), s.current = { ...l, stop: k }, S = setTimeout(() => {
      S = null, v = performance.now(), g = e.scrollHeight, m = g, w = 0, y = requestAnimationFrame(E);
    }, Gs);
  }, [e, t, n, r]), O(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function Wb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Oe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(De) || null;
  }
  return null;
}
const Ni = ["wheel", "touchstart", "keydown", "pointerdown"], Kb = 3;
function Au(e, t) {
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
      if (Math.hypot(l, u) < Kb) return;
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
function Xb(e) {
  O(() => {
    if (e)
      return Au(e, (t) => {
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
function Vb(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Yb(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(lt)) && ((n = e.hasAttribute) != null && n.call(e, De)));
}
function Jb(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Yb(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${lt}[${De}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Vb(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Gb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function Zb(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Ai = 12;
function sa(e) {
  return Array.from(e.querySelectorAll(`.${lt}[${De}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Qb(e) {
  const t = e.getBoundingClientRect();
  return sa(e).map((n) => {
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
function ew(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function tw(e, t) {
  return e ? sa(e).find((n) => n.getAttribute(De) === t) ?? null : null;
}
function nw({ shellEl: e }) {
  const [t, n] = N([]), r = _(0), o = $(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = Qb(e);
      n((i) => ew(i, a) ? i : a);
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
        for (const d of sa(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(rw, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function rw({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ai * 2), r = Gb(e, n), o = _(null);
  if (!r) return null;
  const s = (f) => {
    const y = tw(t, e.pane);
    y && (y.scrollLeft = f);
  }, a = (f) => {
    var y, S;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (S = (y = f.currentTarget).setPointerCapture) == null || S.call(y, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const y = o.current;
    !y || y.pointerId !== f.pointerId || s(y.startScroll + Zb(e, n, r.size, f.clientX - y.startX));
  }, c = (f) => {
    var y, S, g;
    ((y = o.current) == null ? void 0 : y.pointerId) === f.pointerId && (o.current = null, (g = (S = f.currentTarget).releasePointerCapture) == null || g.call(S, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const y = f.currentTarget.getBoundingClientRect(), S = f.clientX - y.left, g = e.width * 0.8;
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
      style: { left: e.left + Ai, width: n },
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
function _u(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function ow(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function sw({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: _u(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Vo, { ...Ce, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(fh, { ...Ce, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(Vo, { ...Ce, "aria-hidden": !0 }),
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
function _i({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = ow(t), s = [e === "compare" ? "对比" : "正在读", r, _u(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function aw({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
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
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(_i, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(_i, { role: "reading", ...n }) }) : null
  ] });
}
const iw = () => () => {
}, $i = () => null;
function cw({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function $u(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function lw(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function uw(e) {
  const t = Ve(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: c
  } = e, l = (c == null ? void 0 : c.visibleMode) ?? e.mode ?? "compare", u = (c == null ? void 0 : c.compareMode) ?? e.compareMode ?? l === "compare", d = (c == null ? void 0 : c.showSource) ?? e.showSource ?? !0, f = (c == null ? void 0 : c.showTranslated) ?? e.showTranslated ?? (l === "compare" || l === "translated"), y = (c == null ? void 0 : c.overlayOnSource) ?? e.overlayOnSource ?? !1, S = e.bindShell ?? (t == null ? void 0 : t.bindShell), g = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Dt, w = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", v = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), p = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, k = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, E = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, x = (t == null ? void 0 : t.compareVersion) ?? null, R = (x == null ? void 0 : x.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", A = (t == null ? void 0 : t.translatedLayout) ?? null, I = A ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", T = x ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, M = A ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, P = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), C = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), B = t == null ? void 0 : t.onPdfOutline, F = t == null ? void 0 : t.onPdfDocument, H = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), j = e.regions ?? (t == null ? void 0 : t.regions) ?? [], X = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), J = (t == null ? void 0 : t.regionHover) ?? null, [te, re] = N(null), se = Xt(
    J ? J.subscribe : iw,
    J ? () => J.get().itemId : $i,
    J ? () => J.get().itemId : $i
  ), we = J ? se : te, ve = $((be) => {
    J ? J.set(be, "pdf") : re(be);
  }, [J]), fe = cw({
    mode: l,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: y
  }), ae = Number.isFinite(v) && v > 0 ? $u(
    v,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !fe.compareMode && w === "off",
    typeof document > "u" ? v * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    l !== "compare" && w === "off" ? s : 0
  ) : null;
  qb(g, ae, a, `${fe.mode}:${w}`), Jb(g, fe.compareMode), Xb(g);
  const [ce, Se] = N({}), ge = $((be, Ne) => {
    Se((ee) => ({ ...ee, [be]: Ne }));
  }, []), Ee = [fe.showSource && ce.source, fe.showTranslated && ce.translated].filter((be) => !!be);
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: S,
        className: Ks,
        "data-reader-region-count": j.length,
        "data-reader-structured-region-count": j.filter(Jr).length,
        "data-reader-metadata-ready": X ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${Ws} reader-mode-${fe.mode}`,
              "data-reader-mode": fe.compareMode ? l : n ? "markdown-split" : r ? "assistant-split" : l,
              children: [
                p ? /* @__PURE__ */ h(
                  Pi,
                  {
                    pane: "source",
                    url: R,
                    preloadedFile: T,
                    userZoom: m,
                    visible: fe.showSource,
                    scrollRoot: g,
                    pageWidthOverride: ae,
                    spread: w,
                    rowHeights: fe.compareMode ? b : void 0,
                    onMetrics: P,
                    emptyLabel: E ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: C,
                    onOutline: x ? void 0 : B,
                    onDocument: x ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: H,
                    regions: (x == null ? void 0 : x.regions) ?? j,
                    readerMetadata: X,
                    hoveredRegionId: we,
                    onHoverRegion: ve,
                    liveTranslation: y ? i : void 0,
                    showLiveTranslation: y,
                    liveTranslationPendingLabel: y ? lw(i) : "",
                    paneAction: y && fe.showTranslated ? /* @__PURE__ */ L(Ie, { children: [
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
                  Pi,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: M,
                    userZoom: m,
                    visible: fe.showTranslated,
                    scrollRoot: g,
                    pageWidthOverride: ae,
                    spread: w,
                    rowHeights: fe.compareMode ? b : void 0,
                    onMetrics: P,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: C,
                    onOutline: A ? void 0 : B,
                    onDocument: A ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: H,
                    regions: j,
                    readerMetadata: X,
                    hoveredRegionId: we,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  A ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(nw, { shellEl: g }),
          x ? /* @__PURE__ */ h(aw, { shellEl: g, left: x.left, right: x.right }) : null
        ]
      }
    ),
    Ee.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Ee.every((be) => be.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Q, { variant: "ghost", size: "sm", onClick: () => Ee.forEach((be) => be.retry()), children: "重试" })
    ] }) : null
  ] });
}
const dw = 72, mr = 1500, fw = 2e3, hw = 1200;
function mw(e, t) {
  return e - t < dw;
}
function pw(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function gw(e, t) {
  const [n, r] = N(!0), o = _(null), s = _(!1), a = _(!1), i = $(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = $((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var p;
    const u = (p = e.current) == null ? void 0 : p.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, y = (k) => {
      k.pointerType !== "touch" && (mw(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(mr)));
    }, S = () => {
      s.current && (s.current = !1, c(mr));
    }, g = (k) => {
      a.current = k.target instanceof Element && pw(k.target), a.current && (i(), r(!0));
    }, m = (k) => {
      var R;
      const E = k.relatedTarget;
      if (E instanceof Node && ((R = e.current) != null && R.contains(E))) return;
      const x = a.current;
      a.current = !1, x && !s.current && c(mr);
    }, w = () => {
      s.current || (r(!0), c(mr));
    }, v = () => {
      a.current = !1;
    }, b = e.current;
    return c(fw), b == null || b.addEventListener("focusin", g), b == null || b.addEventListener("focusout", m), b == null || b.addEventListener("pointerdown", v), u.addEventListener("scroll", w, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", y, { passive: !0 }), u.addEventListener("pointerleave", S), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", g), b == null || b.removeEventListener("focusout", m), b == null || b.removeEventListener("pointerdown", v), u.removeEventListener("scroll", w, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", y), u.removeEventListener("pointerleave", S), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = _(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(hw)));
  }, [t, c]), n;
}
const yw = [
  { id: "source", label: "原文", Icon: hh },
  { id: "compare", label: "对照", Icon: mh },
  { id: "translated", label: "译文", Icon: ph }
];
function bw(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ww(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function vw({ state: e, busy: t, error: n }) {
  return n || (t ? "正在换过去…" : e === "making" ? "学习版正在生成" : e === "none" ? "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱" : "学习版：译文里夹着英文词，点词看意思");
}
function kw({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = yw.map(({ id: c, label: l, Icon: u }) => {
    const d = ww({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: Yo,
    active: a,
    disabled: s.busy,
    title: vw(s),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Sw({ study: e, onRead: t }) {
  const { state: n, error: r } = e;
  return n === "making" ? /* @__PURE__ */ L("span", { className: "reader-live-translation-toggle is-connecting", role: "status", children: [
    /* @__PURE__ */ h(Yo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "正在生成学习版…" })
  ] }) : n !== "failed" && n !== "fresh" ? null : /* @__PURE__ */ L(Q, { className: "reader-live-translation-toggle", title: n === "failed" ? "再生成一次" : "换到学习版，停在这一页", onClick: t, children: [
    /* @__PURE__ */ h(Yo, { ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n === "failed" ? `${r.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读" })
  ] });
}
function Tw({ liveTranslation: e = null, completion: t = null, study: n = null, onModeChange: r }) {
  if (e) {
    const o = bw(e.state);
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
            /* @__PURE__ */ h(gh, { ...xe, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(yh, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return n && ["making", "failed", "fresh"].includes(n.state) ? /* @__PURE__ */ h("div", { className: "reader-live-strip", "data-quiet": n.state === "making" ? void 0 : "true", children: /* @__PURE__ */ h(Sw, { study: n, onRead: () => {
    n.choose(!0), r("translated");
  } }) }) : t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    Q,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(bh, { ...xe, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Ew(e) {
  var c;
  const t = Ve(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = _(null), i = gw(a, `${n} ${((c = e.study) == null ? void 0 : c.state) ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: kw({ ...e, sourceViewOnly: s }).map(({ key: l, label: u, Icon: d, active: f, disabled: y, title: S, pick: g }) => /* @__PURE__ */ L(Yr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${f ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": f,
              "aria-label": u,
              title: S,
              disabled: y,
              onClick: g,
              children: /* @__PURE__ */ h(d, { ...xe, "aria-hidden": !0 })
            }
          ),
          l === "compare" ? e.compareExtra : null
        ] }, l)) }),
        /* @__PURE__ */ h(Tw, { liveTranslation: r, completion: o, study: e.study, onModeChange: e.onModeChange })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Mw({ children: e }) {
  const [t, n] = N(!1), r = _(null), o = () => n(!1);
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
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 }) }),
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
const Lu = [];
function xw() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Lu;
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
function Li(e, t) {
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
function Rw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Pw(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Iw(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Nw(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Aw(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function _w(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function $w(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const ao = Kt(null), Cu = Kt(null);
function Lw({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(ao.Provider, { value: r, children: n });
}
function je() {
  const e = Mt(ao);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Cw = () => () => {
}, Ci = () => Lu;
function Ow(e) {
  return Xt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Vt() {
  var t;
  const e = (t = Mt(ao)) == null ? void 0 : t.store;
  return Xt((e == null ? void 0 : e.subscribe) ?? Cw, (e == null ? void 0 : e.getSnapshot) ?? Ci, (e == null ? void 0 : e.getSnapshot) ?? Ci);
}
function ot(e) {
  var s;
  const t = (s = Mt(ao)) == null ? void 0 : s.store, n = Mt(Cu);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Dw extends Wf {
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
const Bw = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ie, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Dw, { id: n, children: /* @__PURE__ */ h(Fw, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Fw({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Cu.Provider, { value: r, children: n });
}
const zw = "a, sup.note-cite";
function aa({ body: e, onCite: t }) {
  return /* @__PURE__ */ h(jh, { className: "reader-note-body", markdown: e, katexStylesheetUrl: Ll() || void 0, onCite: t });
}
function ia(e) {
  return /* @__PURE__ */ h(Uh, { katexStylesheetUrl: Ll() || void 0, ...e });
}
const Lt = "draft";
function pr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
const Hw = (e) => e.replace(/^[#>*\-\s]+/, "").replace(/^\[[ xX]\]\s+/, "").replace(/^\[!\w+\]\s*/, "").replace(/\[\[[^\]]*\]\]|<br\s*\/?>/g, "").replace(/[*_`$]/g, "").trim();
function ca(e, t = 40) {
  const n = e.split(`
`).map(Hw).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Uw({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [y, S] = N(0), g = $(() => S((T) => T + 1), []), m = _(t);
  m.current = t;
  const w = _(r);
  w.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let T = !0;
    return e.list(t).then(
      (M) => {
        T && (o(pr(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!T) return;
        const P = M instanceof Error ? M.message : String(M);
        u(P), f({ status: "failed", message: P });
      }
    ), () => {
      T = !1;
    };
  }, [e, t, n, y]);
  const v = (T) => {
    throw u(T instanceof Error ? T.message : String(T)), T;
  }, b = $(async (T, M, P, C = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const B = await e.create({ documentId: t, anchor: T, body: M, ...P ? { source: P } : {}, ...C ? { important: C } : {} }).catch(v);
    return m.current === t && o((F) => pr([...F.filter((H) => H.id !== B.id), B])), B;
  }, [e, t]), p = $(async (T, M) => {
    if (!e) return null;
    u("");
    const P = await e.update(t, T, { body: M }).catch(v);
    return m.current === t && o((C) => pr(C.map((B) => B.id === P.id ? P : B))), P;
  }, [e, t]), k = $(async (T, M) => {
    if (e) {
      if (T === Lt) {
        if (!i) return;
        const P = await b(i, M);
        c(null), a({ id: P.id, editing: !1 });
        return;
      }
      await p(T, M), a({ id: T, editing: !1 });
    }
  }, [e, i, b, p]), E = $(async (T) => {
    if (T === Lt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, T).catch(v), o((M) => M.filter((P) => P.id !== T)), a((M) => (M == null ? void 0 : M.id) === T ? null : M));
  }, [e, t]), x = $(async (T, M) => {
    const P = w.current.find((B) => B.id === T);
    if (!e || !P) return;
    const C = (B) => o((F) => pr(F.map((H) => H.id === T ? { ...H, anchor: B } : H)));
    u(""), C(M);
    try {
      await e.update(t, T, { anchor: M });
    } catch (B) {
      if (m.current !== t) return;
      C(P.anchor), u(`便签没挪成：${B instanceof Error ? B.message : String(B)}`);
    }
  }, [e, t]), R = $(async (T, M) => {
    if (!e) return;
    const P = (C) => o((B) => B.map((F) => F.id === T ? { ...F, important: C } : F));
    P(M);
    try {
      await e.update(t, T, { important: M });
    } catch (C) {
      throw P(!M), C;
    }
  }, [e, t]), A = $((T) => {
    c(T), a({ id: Lt, editing: !0 });
  }, []), I = $(() => {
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
      reload: g,
      create: b,
      save: k,
      updateBody: p,
      move: x,
      setImportant: R,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: A,
      close: I
    }),
    [e, r, s, i, l, d, g, b, k, p, x, R, E, A, I]
  );
}
function us({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? Lt, [c, l] = N((e == null ? void 0 : e.body) ?? ""), [u, d] = N(!1);
  O(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (S) => {
    d(!0);
    try {
      await S();
    } catch {
    } finally {
      d(!1);
    }
  }, y = () => {
    c.trim() && f(() => r.save(i, c.trim()));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${ca(e.body)}` : "记一笔",
      onPointerDown: (S) => S.stopPropagation(),
      onKeyDown: (S) => {
        S.key === "Escape" && (S.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(kl, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(Pt, { ...Ce, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (S) => {
          S.preventDefault(), y();
        }, children: [
          /* @__PURE__ */ h(
            ia,
            {
              autoFocus: !0,
              rows: 5,
              value: c,
              placeholder: "记点什么",
              label: "笔记正文",
              onChange: l,
              onSubmit: y,
              onEscape: () => {
                c.trim() && c !== ((e == null ? void 0 : e.body) ?? "") ? y() : r.close();
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Q, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Q, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Ie, { children: [
          /* @__PURE__ */ h(aa, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Fs, { ...Ce, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(sr, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(Xn, { ...Ce, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Gr, { ...Ce, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Sl, { ...Ce, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
const jw = 4e3, Ou = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function an(e, t = jw) {
  const n = `${e || ""}`.trim();
  return n.length > t ? `${n.slice(0, t)}…` : n;
}
function jr(e, t) {
  const n = e.sentences;
  if (!n) return `这一块的${t}：`;
  const r = n.from === n.to ? `第 ${n.from} 句` : `第 ${n.from}–${n.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${n.count} 句，只带了这几句）：` : "这几句的译文：";
}
function Du(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function qw(e, t, n = "") {
  const r = [], o = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${n ? `《${n}》` : "一本书"}，${o}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", an(e.selection)), e.sourceText && r.push("", jr(e, "原文"), an(e.sourceText)), e.translatedText && r.push("", jr(e, "译文"), an(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${Du(e)}，第 ${e.page} 页）`), r.push(Ou), r.join(`
`);
}
function qI(e, t, n, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${n}，第 ${e} 页）`,
      Ou
    ].join(`
`)
  };
}
function Ww(e) {
  return e.map((t, n) => {
    const r = [`另外一处（${n + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", an(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(jr(t, "原文"), an(t.sourceText)), t.translatedText && r.push(jr(t, "译文"), an(t.translatedText))), t.itemId && r.push(`（${Du(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function WI(e, t, n = "", r, o = [], s) {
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
    preamble: qw(e, t, n),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...o.length ? { extra: Ww(o) } : {},
    ...s ? { key: s } : {}
  };
}
function KI(e, t, n) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (o, s) => e.openSession({ ...o, jobId: t, ...n ? { conversationId: n.id } : {} }, s),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...n && r ? { conversationPreamble: () => r.contextText(n.id, n.documentId) } : {},
    ...n && r && e.openLive ? { live: e.openLive({ conversationId: n.id, documentId: n.documentId, jobId: t }) } : {}
  };
}
function Bu(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Kw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Fu = 34, qr = 222, zu = 372, Hu = 60, Xw = 10, Bn = { from: 44, least: 96, most: 150 }, ds = Bn.from + Bn.least, Vw = 600, Gn = (e) => e === "wide" || e === "split";
function Yw(e, t) {
  const n = Math.floor(e) - Bn.from, r = t ? e - Hu >= qr ? Math.min(zu, Math.max(qr, Math.floor(e) - ds)) : Fu : 0;
  return n - r >= Bn.least ? Math.min(Bn.most, n - r) : 0;
}
function _r(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - ds >= qr ? ds : Hu, o = Math.min(zu, Math.floor(e) - r);
  return o >= qr ? { room: "wide", side: t, width: o } : Math.floor(e) - Xw >= Fu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function io(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${lt}`);
  if (!e || !n) return _r(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= Vw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? _r(o.left - s.left, "left") : _r(s.right - o.right, "right", t);
}
function Jw(e) {
  const t = e.getBoundingClientRect(), n = /* @__PURE__ */ new Set();
  for (const r of e.querySelectorAll('.reader-margin[data-room="wide"] [data-margin-key]')) {
    const { top: o, bottom: s } = r.getBoundingClientRect();
    s > t.top && o < t.bottom && n.add(r.dataset.marginKey);
  }
  return n;
}
function Oi(e, t = null) {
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
function Gw(e, { at: t, gap: n, open: r }) {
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
function Zw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Qw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const ev = 16;
function tv({ shellEl: e, comparing: t, pinned: n, fits: r }, { page: o, pane: s }) {
  var c;
  if (!e || (c = e.closest(".reader-stage")) != null && c.querySelector(":scope > .reader-book")) return !1;
  const a = e.querySelector(xt(o, t && n ? "translated" : s)) ?? (t ? null : e.querySelector(xt(o)));
  if (!a) return !1;
  if (Gn(io(a).room)) return !0;
  const i = a.closest(`.${lt}`);
  return t || !r || !i || a.closest("[data-reader-spread]") ? !1 : i.clientWidth - a.getBoundingClientRect().width >= Ul + ev;
}
const Fn = "ask:live", nv = 3 * 6e4, rv = 1200, gr = (e) => `margin:${e}`, Di = { running: !1, failed: !1, question: "", draft: "" };
function ov({ ask: e, view: t, open: n, setOpen: r, resetKey: o, activePanel: s }) {
  const [a, i] = N(null), [c, l] = N(!1), [u, d] = N(Di), [f, y] = N(null), S = _(0), g = _(/* @__PURE__ */ new Map()), m = _({ ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f });
  m.current = { ask: e, view: t, live: a, docked: c, progress: u, open: n, host: f };
  const w = $((j, X, J = []) => {
    var Ae;
    const { ask: te, view: re, docked: se } = m.current;
    if (se || ((Ae = te.view.conversation) == null ? void 0 : Ae.kind) === "side" || !tv(re, j)) return null;
    const we = ++S.current, ve = X[0] ? { x: X[0].x, y: X[0].y } : j.point, fe = (ae) => {
      const ce = { ...ae, point: ve };
      return g.current.set(gr(we), ce), ce;
    };
    return i({ serial: we, anchor: fe(j), rects: X, before: J, stored: J.flatMap(({ messageId: ae }) => ae ?? []), asked: !1, unsaved: !1 }), te.setPending(null), r(Fn), te.openMain(), (ae) => i((ce) => (ce == null ? void 0 : ce.serial) === we ? { ...ce, anchor: fe(ae) } : ce);
  }, [r]), v = $(async () => {
    l(!0), await m.current.ask.openMain();
  }, []), b = $(() => {
    const { ask: j, live: X } = m.current;
    X && j.setPending(X.anchor), i((J) => J != null && J.unsaved ? J : null), r(null), l(!0);
  }, [r]), p = $(() => {
    l(!1), m.current.ask.setPending(null), m.current.progress.running || m.current.ask.close();
  }, []), k = $(() => r(null), [r]), E = _(s);
  O(() => {
    const j = s !== null && E.current === null;
    E.current = s, j && m.current.docked && p();
  }, [s, p]), O(() => {
    i(null), g.current.clear();
  }, [o]);
  const x = n === Fn;
  O(() => {
    if (!(a != null && a.serial)) return;
    const j = setTimeout(() => {
      m.current.open === Fn && !m.current.host && !m.current.docked && b();
    }, rv);
    return () => clearTimeout(j);
  }, [a == null ? void 0 : a.serial, b]);
  const { running: R, failed: A, draft: I } = u, T = a !== null && (a.asked ? !a.unsaved || A : !I);
  O(() => {
    T && !x && !R && i(null);
  }, [T, x, R]);
  const M = e.visible && !c && !a && !R, { close: P } = e;
  O(() => {
    if (!M) return;
    const j = setTimeout(P, nv);
    return () => clearTimeout(j);
  }, [M, P]), O(() => {
    e.visible || d(Di);
  }, [e.visible]);
  const C = a ? gr(a.serial) : null, B = $((j) => {
    i((X) => X && j.key === gr(X.serial) ? { ...X, asked: !0, unsaved: !0 } : X);
  }, []), F = $((j, X) => {
    var te, re;
    const J = (te = X == null ? void 0 : X.context) == null ? void 0 : te.key;
    return J ? (i((se) => se && gr(se.serial) === J ? { ...se, unsaved: !1, stored: [...se.stored, ...j.filter(({ role: we }) => we === "user").map(({ message_id: we }) => we)] } : se), ((re = g.current.get(J)) == null ? void 0 : re.point) ?? null) : null;
  }, []), H = K(
    () => c ? null : { host: f, serial: S.current, onExpand: b },
    [c, f, b, a == null ? void 0 : a.serial]
    // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live: a,
    mark: C,
    margin: H,
    progress: u,
    setProgress: d,
    setHost: y,
    docked: c,
    opened: x && !c,
    start: w,
    openDock: v,
    expand: b,
    closeDock: p,
    collapse: k,
    onAsked: B,
    onStored: F
  };
}
const $r = (e) => ({ text: e, quiet: e ? "" : "这一问没有留下回答", settled: !!e });
function Uu({ text: e, status: t, error: n }) {
  return t === "streaming" ? { text: e, quiet: "还在答，「展开到右边」能看着它写", settled: !1 } : t === "failed" || t === "interrupted" ? { text: e, quiet: zh(t, n), settled: !0 } : t === "cancelled" ? { text: e, quiet: Hh(t, !!e), settled: !0 } : $r(e);
}
async function sv(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return $r(((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "");
  }
  if (!n.stored || !e.conversations) return $r("");
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? Uu(a) : $r("");
}
const ju = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim();
function av(e) {
  var o;
  const t = [], n = /* @__PURE__ */ new Map(), r = [...e].sort((s, a) => {
    var i, c;
    return (((i = s.stored) == null ? void 0 : i.seq) ?? 0) - (((c = a.stored) == null ? void 0 : c.seq) ?? 0);
  });
  for (const s of r) {
    const a = (o = s.stored) == null ? void 0 : o.conversationId, i = a ? n.get(a) : void 0, c = i == null ? void 0 : i[0].anchor;
    if (i && c && (c.itemId || c.selection) && Bu(c, s.anchor)) {
      i.push(s);
      continue;
    }
    const l = [s];
    t.push(l), a && n.set(a, l);
  }
  return t;
}
const Lr = /* @__PURE__ */ new Map(), qu = (e, t) => `${e}:${t.messageId ?? t.threadId ?? t.key}`;
function iv(e, t, n) {
  const r = Uu(n);
  r.settled && Lr.set(qu(e, { messageId: t, key: 0 }), r);
}
function Wu({ mark: e, port: t, documentId: n, onCite: r }) {
  const o = qu(n, e), [s, a] = N(() => Lr.get(o) ?? null), [i, c] = N("");
  return O(() => {
    if (Lr.has(o)) return;
    let l = !0;
    return sv(t, n, e).then(
      (u) => {
        u.settled && Lr.set(o, u), l && a(u);
      },
      (u) => {
        l && c(u instanceof Error ? u.message : String(u));
      }
    ), () => {
      l = !1;
    };
  }, [o]), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: ju(e) }),
    s != null && s.text ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(aa, { body: s.text, onCite: r ?? void 0 }) }) : null,
    i || s != null && s.quiet ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: i ? `回答没读出来：${i}` : s == null ? void 0 : s.quiet }) : null
  ] });
}
function cv({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onFollow: i, onCite: c }) {
  return av(e).map((l) => {
    var p;
    const [u] = l, { page: d, pane: f, itemId: y, point: S, selection: g } = u.anchor, m = `ask:${u.messageId ?? u.threadId ?? u.key}`, w = ju(u), v = g.trim(), b = () => {
      s(null), a(l[l.length - 1]);
    };
    return {
      key: m,
      kind: "ask",
      page: d,
      pane: f,
      y: ((p = S ?? t(y, f, d)) == null ? void 0 : p.y) ?? 0,
      title: w,
      ...l.length > 1 ? { meta: `问了 ${l.length} 句` } : {},
      label: `问过：${w.slice(0, 80)}`,
      ...l[l.length - 1].at ? { at: l[l.length - 1].at } : {},
      open: o === m,
      toggle: (k) => s(k ? m : null),
      body: () => /* @__PURE__ */ L(Ie, { children: [
        v ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: v }) : null,
        l.map((k) => /* @__PURE__ */ h(Wu, { mark: k, port: n, documentId: r, onCite: c }, k.key)),
        /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
          u.threadId ? null : /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: () => i(l), children: "接着问" }),
          /* @__PURE__ */ h(Q, { className: "reader-margin-word", title: "在右边那一栏看整段对话，滚到这一问", onClick: b, children: "展开到右边" })
        ] })
      ] }),
      away: b
    };
  });
}
function lv({ place: e, setOpen: t, port: n, documentId: r, onCite: o }) {
  const { live: s, progress: a, opened: i, expand: c, setHost: l, docked: u } = e;
  if (!s) return [];
  const { page: d, pane: f, point: y } = s.anchor, S = s.rects[s.rects.length - 1], g = (s.asked ? a.question : a.draft) || "在这里提问";
  return [{
    key: Fn,
    kind: "ask",
    page: d,
    pane: f,
    y: (y == null ? void 0 : y.y) ?? 0,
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
      s.before.map((m) => /* @__PURE__ */ h(Wu, { mark: m, port: n, documentId: r, onCite: o }, m.key)),
      /* @__PURE__ */ h("div", { className: "reader-margin-live", ref: l })
    ] }),
    away: c
  }];
}
function uv({ live: e, page: t, pane: n, width: r, height: o }) {
  if (e.anchor.page !== t || e.anchor.pane !== n || !e.rects.length) return null;
  const { selection: s, itemId: a } = e.anchor, i = !s && a ? "" : void 0;
  return /* @__PURE__ */ h("div", { className: "reader-ask-spot", "aria-hidden": !0, children: e.rects.map((c, l) => /* @__PURE__ */ h("span", { "data-block": i, style: { left: c.x * r, top: c.y * o, width: c.w * r, height: c.h * o } }, l)) });
}
const dv = "retainpdf:reader:favorites:v1:", fv = 500, la = 2e3;
function ua() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ku(e) {
  const t = `${e || ""}`.trim();
  return t ? `${dv}${t}` : "";
}
function hv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, la), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function zn(e, t = ua()) {
  const n = Ku(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = hv(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const fs = /* @__PURE__ */ new Set();
function mv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return fs.add(n), () => {
    fs.delete(n);
  };
}
function Xu(e, t, n) {
  const r = Ku(e), o = t.slice(0, fv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...fs]) s(e);
  return o;
}
function pv(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, la);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function gv(e, t, { storage: n = ua(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = bv } = {}) {
  const s = zn(e, n), a = `${t.text || ""}`.trim().slice(0, la), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || pv(s, a, i) ? s : Xu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function yv(e, t, n = ua()) {
  return Xu(e, zn(e, n).filter((r) => r.id !== t), n);
}
function bv() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function wv(e) {
  const [t, n] = N(() => zn(e));
  O(() => (n(zn(e)), mv(e, () => n(zn(e)))), [e]);
  const r = $(
    (s) => n(gv(e, s)),
    [e]
  ), o = $((s) => n(yv(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const In = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function vv(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = $(() => l((g) => g + 1), []), d = _(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let g = !1;
    return e.list(t).then(
      (m) => {
        g || (r(m), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (m) => {
        if (g) return;
        const w = (m == null ? void 0 : m.status) === 404;
        i(w ? { status: "ready", message: "" } : { status: "failed", message: In(m) }), w || s(`高亮没读出来：${In(m)}`);
      }
    ), () => {
      g = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const g = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(g);
  }, [o]);
  const f = $(async (g) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...g, important: g.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((w) => [...w, m]);
    try {
      const w = await e.create(t, g);
      return r((v) => v.map((b) => b.id === m.id ? w : b)), w;
    } catch (w) {
      return r((v) => v.filter((b) => b.id !== m.id)), s(In(w)), null;
    }
  }, [e, t]), y = $(async (g, m) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    const w = (v) => r((b) => b.map((p) => p.id === g ? { ...p, important: v } : p));
    w(m);
    try {
      return await e.update(t, g, { important: m }), !0;
    } catch (v) {
      return w(!m), s(In(v)), !1;
    }
  }, [e, t]), S = $(async (g) => {
    if (!e || !t || g.startsWith("pending-")) return !1;
    let m;
    r((w) => (m = w.find((v) => v.id === g), w.filter((v) => v.id !== g)));
    try {
      return await e.remove(t, g), !0;
    } catch (w) {
      return (w == null ? void 0 : w.missing) === "highlight" ? !0 : (m && r((v) => [...v, m]), s(In(w)), !1);
    }
  }, [e, t]);
  return K(() => ({ highlights: n, add: f, setImportant: y, remove: S, error: o, load: a, reload: u }), [n, f, y, S, o, a, u]);
}
const Hn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Vu(e, t) {
  const n = Hn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Hn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Yu(e) {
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
function kv({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((a) => {
    var c;
    const i = t.find((l) => !r.has(l.id) && Vu(l, a)) ?? null;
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
  return o.sort((a, i) => a.page - i.page || a.y - i.y || hs(a).localeCompare(hs(i)));
}
const hs = ({ highlight: e, note: t, favorite: n }) => (e == null ? void 0 : e.createdAt) || (t == null ? void 0 : t.createdAt) || (n == null ? void 0 : n.createdAt) || "";
function Sv(e, t = "") {
  const n = t.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((r) => {
    const o = `${r.quote}
${r.body}`.toLowerCase();
    return n.every((s) => o.includes(s));
  });
}
function Tv(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ev(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
const XI = "page", Mv = "retainpdf:reader:annotation-draft:v1:", Bi = /* @__PURE__ */ new Map();
function xv(e) {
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
function Rv(e) {
  const t = Bi.get(e);
  if (t) return t;
  const n = `${Mv}${e}:`, r = e ? xv(n) : /* @__PURE__ */ new Map(), o = {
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
  return Bi.set(e, o), o;
}
const xo = (e, t) => e.trim() === t.trim();
function Pv({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = Rv(e), y = _({ documentId: e, annotations: n, notesLoad: r });
  y.current = { documentId: e, annotations: n, notesLoad: r };
  const S = _(/* @__PURE__ */ new Map()), g = _(/* @__PURE__ */ new Map()), m = _(/* @__PURE__ */ new Map()), w = _(/* @__PURE__ */ new Set()), v = $((E) => {
    const { key: x } = E, R = () => g.current.has(x) ? g.current.get(x) : (y.current.annotations.find((M) => M.key === x) ?? E).note, A = async () => {
      const M = f.get(x);
      if (!M || w.current.has(x)) return;
      const P = R(), C = (P == null ? void 0 : P.body) ?? "";
      let B = M.text.trim(), F = !1;
      if (!(xo(B, M.base) && !m.current.has(x)) && !xo(B, C)) {
        if (C.trim() && !xo(C, M.base) && C.trim() !== m.current.get(x) && (B = B ? `${C.trim()}

${B}` : C.trim(), F = !0), P)
          B ? g.current.set(x, await a(P.id, B)) : E.highlight && (await i(P), g.current.set(x, null));
        else if (B && E.highlight) {
          const { status: X } = y.current.notesLoad;
          if (y.current.documentId === e && X !== "ready") throw new Error(X === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(x, await s(Yu(E.highlight), B));
        }
        m.current.set(x, B);
      }
      const j = f.get(x);
      j && j.text !== M.text ? f.set(x, { text: F ? `${B}

${j.text}` : j.text, base: B }) : f.set(x, null), F && d((X) => ({ ...X, [x]: (X[x] ?? 0) + 1 }));
    }, I = (S.current.get(x) ?? Promise.resolve()).catch(() => {
    }).then(A).then(
      () => l((M) => {
        if (!(x in M)) return M;
        const { [x]: P, ...C } = M;
        return C;
      }),
      (M) => {
        throw l((P) => ({ ...P, [x]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    S.current.set(x, I);
    const T = () => {
      S.current.get(x) === I && (S.current.delete(x), g.current.delete(x));
    };
    return I.then(T, T), I;
  }, [e, f, s, a, i]), b = $(async (E) => {
    w.current.add(E.key);
    const x = S.current.get(E.key);
    if (!x) return E.note;
    let R = E.note;
    return await x.catch(() => {
    }).then(() => {
      g.current.has(E.key) && (R = g.current.get(E.key));
    }), R;
  }, []), p = $((E, x) => {
    if (!x) {
      w.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: R, ...A }) => A);
  }, [f]), k = t && o && r.status === "ready";
  return O(() => {
    if (k)
      for (const E of f.keys()) {
        const x = y.current.annotations.find((R) => R.key === E);
        x && v(x).catch(() => {
        });
      }
  }, [k, f]), K(() => ({ drafts: f, failures: c, merges: u, flush: v, close: b, closed: p }), [f, c, u, v, b, p]);
}
function Iv(e) {
  const [t, n] = N(() => as(e));
  return O(() => (n(as(e)), Dy((r) => n(Oy(e, r)))), [e]), t;
}
const Nv = 6e3;
function Av(e) {
  const [t, n] = N(null), r = _(0), o = _(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Nv);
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
const gt = "annotations", Fi = { query: "", filter: "all" }, Ju = Kt(null);
function yt() {
  const e = Mt(Ju);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function _v() {
  var e;
  try {
    const t = tt();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function $v({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = je(), a = K(_v, []), i = vv(a.highlights, t), c = Uw({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = wv(n), f = K(
    () => kv({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), y = Iv(n), [S, g] = N(Fi), m = o === gt;
  O(() => {
    m || g(Fi);
  }, [m, n]);
  const w = _(0), v = _({}), [b, p] = N(null), [k, E] = N(null), [x, R] = N(null), { removed: A, offerUndo: I, undo: T } = Av(n), [M, P] = N(""), [C, B] = N(null), [F, H] = N(!1), j = K(() => ({ host: C, setHost: B, taken: F, setTaken: H }), [C, F]);
  O(() => {
    p(null), E(null), R(null), P("");
  }, [n]), O(() => {
    if (!M) return;
    const ie = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(ie);
  }, [M]);
  const X = $((ie, de) => {
    w.current += 1, p({ key: ie, from: de, serial: w.current });
  }, []), { close: J, open: te } = c, re = $((ie) => {
    R(ie), ie && (J(), E(null));
  }, [J]);
  O(() => {
    (te || k) && R(null);
  }, [te, k]);
  const se = K(() => ({ open: x, setOpen: re }), [x, re]), we = $((ie) => {
    var me;
    const de = `highlight:${ie.id}`;
    J(), E(de);
    const ye = (me = s == null ? void 0 : s.closest(".reader-stage")) != null && me.querySelector(":scope > .reader-book") ? null : s;
    !m && ye && Gn(io(ye.querySelector(xt(ie.page, ie.pane))).room) || (X(de, "page"), r(gt));
  }, [r, X, m, s, J]), ve = !!(a.notes && t), { create: fe, updateBody: Ae, setImportant: ae, remove: ce } = c, Se = $(async (ie) => {
    await ce(ie.id);
    const de = i.highlights.some((ye) => Vu(ie, ye)) ? "批注" : "笔记";
    I(de, async () => {
      await fe(ie.anchor, ie.body, ie.source, ie.important);
    });
  }, [i.highlights, ce, fe, I]), ge = Pv({
    documentId: t,
    canWrite: ve,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: fe,
    updateBody: Ae,
    removeNote: Se
  }), { add: Ee, setImportant: be, remove: Ne } = i, ee = $(async ({ highlight: ie, note: de }, ye) => {
    ie && ie.important !== ye && !await be(ie.id, ye) || !de || de.important === ye || ie && ye || await ae(de.id, ye).catch((me) => P(`没标成：${me instanceof Error ? me.message : String(me)}`));
  }, [be, ae]), { drafts: D, close: q, closed: z } = ge, U = $(async (ie) => {
    var pe;
    const { key: de, highlight: ye, favorite: me } = ie;
    if (me) {
      d(me.id), I("收藏", async () => u(me));
      return;
    }
    let Z = !1;
    try {
      const le = await q(ie);
      if (!ye) {
        le && await Se(le), Z = !0;
        return;
      }
      const $e = ((pe = D.get(de)) == null ? void 0 : pe.text.trim()) || (le == null ? void 0 : le.body) || "";
      le && await ce(le.id);
      const Re = (le == null ? void 0 : le.anchor) ?? Yu(ye);
      Z = await Ne(ye.id);
      let He = !Z;
      if (!Z && !le) return;
      I(Z ? "高亮" : "批注", async () => {
        const { id: Ue, createdAt: We, ...Ke } = ye;
        if (!He && !await Ee(Ke)) throw new Error("高亮没存成");
        He = !0, $e && await fe(Re, $e, le == null ? void 0 : le.source, le == null ? void 0 : le.important);
      });
    } catch (le) {
      throw P(`没删成：${le instanceof Error ? le.message : String(le)}`), le;
    } finally {
      z(de, Z);
    }
  }, [d, u, Se, Ne, ce, Ee, fe, I, D, q, z]), V = $(async (ie) => {
    const de = f.find(({ note: ye }) => (ye == null ? void 0 : ye.id) === ie);
    de != null && de.note ? de.highlight ? await Se(de.note) : await U(de) : await ce(ie);
  }, [f, ce, Se, U]), oe = K(() => ({ ...c, remove: V }), [c, V]), ue = !!(a.highlights && t), Me = K(
    () => ({ canHighlight: ue, canWrite: ve, highlights: i, notes: oe, annotations: f, focus: b, point: X, find: S, setFind: g, copies: y, editing: k, setEditing: E, annotate: we, saver: ge, setImportant: ee, remove: U, removed: A, undo: T, offerUndo: I, top: j, margin: se, problem: M, bridge: v }),
    [ue, ve, i, oe, f, b, X, S, y, k, we, ge, ee, U, A, T, I, j, se, M]
  );
  return /* @__PURE__ */ h(Ju.Provider, { value: Me, children: e });
}
const Lv = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h($v, { children: /* @__PURE__ */ h(Bw, { extensions: t }) });
});
function Gu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Cv(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Zu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Gu(o, t));
}
function Ov(e, t, n = 0.06) {
  var S, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (S = e.sentenceBoxes) != null && S.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, w) => m - w), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), y = Math.max(0, i - d);
  return { left: f, top: y, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - y };
}
function Dv(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Bv = 4200, Fv = 314, zv = 1.1;
function Hv(e) {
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
function Uv({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Ov(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Fv, Math.round(s.width * r.width * zv));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(wn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Zu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Dv(i, s) }, c))
  ] });
}
function jv({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function qv({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = _(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = _(/* @__PURE__ */ new Map()), f = _(() => null);
  f.current = (v) => {
    var p, k;
    const b = v.itemId ? n.find((E) => E.itemId === v.itemId) : null;
    return ((p = et(b, r, "source")) == null ? void 0 : p.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((E) => E.page === v.page)) ?? null;
  };
  const y = _(() => null);
  y.current = (v, b) => {
    const p = v.itemId ? n.find((x) => x.itemId === v.itemId) : null, k = et(p, r, "translated"), E = k && k.box.page === b ? Qe(k, 1, 1) : null;
    return E ? [E] : null;
  };
  const S = $(async (v) => {
    const b = f.current(v);
    if (b || !v.page || !s) return b;
    const p = v.page;
    return d.current.has(p) || d.current.set(p, s.getPage(p).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(p);
  }, [s]);
  O(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), Bv);
    return () => clearTimeout(v);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = $((v) => {
    const b = Cv(v, a);
    if (!b) return;
    const { pane: p, page: k } = b;
    o(k, p, "出处");
    const E = Date.now();
    if (p === "translated") {
      const x = y.current(v, k);
      x ? l({ pane: p, page: k, boxes: x, serial: E }) : S(v).then((R) => l({ pane: p, page: k, boxes: R && v.blockBox ? [Gu(v.blockBox, R)] : [], serial: E }));
      return;
    }
    S(v).then((x) => l({ pane: p, page: k, boxes: Zu(v, x), serial: E }));
  }, [o, S, a]), m = $(async (v) => {
    let b = i.current.get(v);
    !b && u && t && ([b] = await u(t, [v]).catch(() => []), b && i.current.set(v, b)), b && g(b);
  }, [u, t, g]);
  return { citations: K(() => u && t ? {
    resolve: async (v) => {
      const b = await u(t, v);
      for (const p of b) i.current.set(p.ref, p);
      return b.map(Hv);
    },
    open: (v) => {
      const b = i.current.get(v.ref);
      b && g(b);
    },
    preview: s ? (v) => {
      const b = i.current.get(v.ref);
      return b != null && b.page ? /* @__PURE__ */ h(Uv, { pdf: s, citation: b, sizeOf: S }) : null;
    } : void 0
  } : void 0, [u, t, g, s, S]), flash: c, openRef: u && t ? m : null };
}
const Wv = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, zi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Kv(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Wv, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Xv(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Xv(e) {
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
    t += zi.test(o) || zi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Vv = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Hi(e) {
  return Vv.test(e);
}
function Yv(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Jv(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Hi(c.text) || Yv(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Hi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Gv(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Ui(a) : null;
    i && Zv(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Ui(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function Ui(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Zv(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const ms = ".textLayer, .reader-layout-page, .reader-html-page", yr = ".reader-layout-page", ji = "svg.reader-layout-math";
function ps(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Qv(e) {
  var t, n;
  return ((t = ps(e.startContainer)) == null ? void 0 : t.closest(ms)) ?? ((n = ps(e.endContainer)) == null ? void 0 : n.closest(ms)) ?? null;
}
const e0 = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, t0 = /^[\p{Script=Latin}\p{N}(\[$]/u;
function n0(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${ji}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, y;
    if (l.matches(ji))
      u = `$${l.getAttribute("data-tex") || ""}$`, y = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", m = l.firstChild;
      let w = 0, v = g.length;
      m && m === e.startContainer && (w = e.startOffset), m && m === e.endContainer && (v = e.endOffset), u = g.slice(w, v), y = l.getAttribute("y");
      let b = 0;
      try {
        b = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, w > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const S = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && S !== o) n += `

`;
    else if (r !== null && y !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && e0.test(n) && t0.test(u) && (n += " ");
    }
    n += u, r = y, o = S, s = f;
  }
  return n;
}
function r0(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ps(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(yr)) ?? (n != null && n.querySelector(yr) ? n : null);
  if (r) {
    const o = r.matches(yr) ? [r] : [...r.querySelectorAll(yr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => n0(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Qu(e) {
  return Kv(r0(e));
}
const o0 = 4e3;
function s0(e, t, n) {
  if (e.length) {
    const o = ay(e, n), s = o ? ta(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function qi(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Oe}]`)) ?? null;
  return r ? { text: Qu(e).slice(0, o0), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function co(e, t, n, r, o) {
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
function a0({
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
  const l = e.getAttribute(De) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, y = (r ? s.find((S) => S.itemId === r) ?? null : null) ?? (d ? co(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (y == null ? void 0 : y.itemId) ?? null,
    selection: o,
    sourceText: `${(y == null ? void 0 : y.source.text) || (y == null ? void 0 : y.markdown) || ""}`.trim(),
    translatedText: `${(y == null ? void 0 : y.translatedBlockText) || (y == null ? void 0 : y.translated.text) || ""}`.trim(),
    section: s0(a, s, (y == null ? void 0 : y.source.page) ?? c),
    point: d
  };
}
const i0 = 50, gs = 1, c0 = 200;
function l0(e, t) {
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
function Wi(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ki(e, t, n) {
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
const u0 = 8;
function Xi(e, t) {
  const n = Wi(e), r = Wi(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Ki(n.chars, r, !1), a = Ki(n.chars, r, !0), i = Math.min(u0, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function Vi(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function d0(e, t, n, r, o, s = 0) {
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
    for (const [d, f, y, S] of u.boxes) {
      const g = i < f ? f - i : i > S ? i - S : 0, m = a < d ? d - a : a > y ? a - y : 0, w = g * 4 + m;
      (!c || w < c.distance) && (c = { index: u.index, distance: w });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function f0(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - gs), s = Math.min(r, n[1] + gs);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function h0(e, t, n) {
  if (e.selection) {
    const a = Xi(e.sourceText, e.selection);
    if (a) return Vi(t, a, "source");
    const i = t.every((c) => c.translated) ? Xi(e.translatedText, e.selection) : null;
    return i ? Vi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = d0(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const m0 = 1200;
function Yi(e, t, n = m0) {
  return Promise.race([p0(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function p0(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < c0) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Jr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + gs || i > i0 || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (S, g) => `${e.itemId}#${g + 1}`), l = l0(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((S) => ({ ...S, translated: null })), d = et(s, o, e.pane), f = d ? Qe(d, 1, 1) : null, y = h0(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return y ? f0(e, u, y) : e;
  } catch {
    return e;
  }
}
async function da(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return yb(s, t, r);
  const a = o ?? document.querySelector(`[${De}="${n}"] [${Oe}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return bb(a, r);
}
function g0(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Oe}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Oe)) || 0, i = (o.closest(`[${De}]`) ?? o).getAttribute(De) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function ed({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), s = _(null), a = _(null);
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
      return g0(l, u);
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
        const f = gb(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
function y0({ pdfDocuments: e, loadTranslatedPdf: t, currentPage: n, visibleMode: r, pending: o, anchorAt: s, openAsk: a, openDock: i }) {
  const c = _(e);
  c.current = e;
  const l = _(t);
  l.current = t;
  const u = $(async ({ page: R, pane: A, region: I, canvas: T }) => {
    const M = await da({ ...c.current, loadTranslated: () => {
      var P;
      return ((P = l.current) == null ? void 0 : P.call(l)) ?? Promise.resolve(null);
    } }, { page: R, pane: A, region: I, canvas: T });
    return new File([M], wb(R, I), { type: "image/png" });
  }, []), [d, f] = N(null), y = _(o);
  y.current = o;
  const S = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(wh, { ...Ce, "aria-hidden": !0 }),
    run: () => {
      const R = y.current, A = (R == null ? void 0 : R.pane) || (r === "translated" ? "translated" : "source");
      return u({ page: (R == null ? void 0 : R.page) || n() || 1, pane: A, region: so });
    }
  }], [u, n, r]), [g, m] = N(!1), [w, v] = N(""), b = $(async (R) => {
    m(!1), v("");
    try {
      const A = await u(R), I = s(R.point.target, R.point.x, R.point.y, "");
      f((B) => ({ id: ((B == null ? void 0 : B.id) || 0) + 1, files: [A] }));
      const { left: T, top: M, width: P, height: C } = R.region;
      I ? a({ ...I, itemId: null, sourceText: "", translatedText: "" }, [{ x: T, y: M, w: P, h: C }]) : i();
    } catch (A) {
      v(A instanceof Error ? A.message : String(A));
    }
  }, [u, s, a, i]), p = $(() => m(!1), []), k = $(() => {
    v(""), m((R) => !R);
  }, []), E = $(() => {
    v(""), m(!0);
  }, []);
  return { attachTools: S, attachRequest: d, cropping: g, startCrop: E, toggleCrop: k, cropOverlay: g || w ? /* @__PURE__ */ L(Ie, { children: [
    g ? /* @__PURE__ */ h(ed, { onDone: (R) => void b(R), onCancel: p }) : null,
    w ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => v(""), children: [
      "截图没成：",
      w
    ] }) : null
  ] }) : null };
}
const Ji = 5e4, b0 = 2e4;
function Ro(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function VI(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function w0(e, t = null) {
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
function v0(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function td(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function YI(e, t) {
  var r;
  const n = td(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function JI(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function k0(e, { edited_from: t, text: n }) {
  var a;
  if (!t) return;
  const r = e.findIndex((i) => i.message_id === t);
  if (r < 0) return;
  const o = ((a = e[r + 1]) == null ? void 0 : a.role) === "assistant" ? e[r + 1] : null;
  if (e[r].text === n && (o != null && o.status) && o.status !== "complete") return;
  const s = o ? S0(o.text) : "";
  return { question: e[r].text, ...s ? { answer: s } : {} };
}
function S0(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Po(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    var a;
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const i = k0(e, o);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: v0(o.selection, n),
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
function Gi(e, t) {
  const n = t[0], r = t[t.length - 1];
  return !n || !r ? [...e] : e.length && e[e.length - 1].seq < n.seq - 1 ? [...t] : [...e.filter(({ seq: o }) => o < n.seq), ...t, ...e.filter(({ seq: o }) => o > r.seq)];
}
function T0(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Ro(e.question.text, Ji), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Ro(e.answer.text, Ji),
      thought: e.answer.thought ? Ro(e.answer.thought, b0) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function E0(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function M0(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function x0(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function R0(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
function P0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Map()), r = _(/* @__PURE__ */ new Set()), o = $(async (s, { memoryIds: a, startedAt: i, answerId: c }) => {
    for (const u of a) r.current.add(u);
    if (a.length || !e || !i) return a;
    const l = M0(
      await e.list({ source_conversation_id: s, created_after: E0(i) }).catch(() => []),
      r.current
    );
    for (const u of l) r.current.add(u.id);
    return l.length && c && n((u) => new Map(u).set(c, l)), l.map((u) => u.id);
  }, [e]);
  return { notices: t, turnMemories: o, clearNotices: $(() => n(/* @__PURE__ */ new Map()), []) };
}
const Zi = 50, nd = 2, Io = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function I0() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Qi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function N0({ port: e, book: t, onAppended: n, onSuperseded: r }) {
  const o = (e == null ? void 0 : e.conversations) ?? null, s = !!(o && (e != null && e.openLive)), [a, i] = N(!1), [c, l] = N(Io), [u, d] = N(!1), [f, y] = N(""), [S, g] = N("idle"), [m, w] = N(null), [v, b] = N(0), [p, k] = N([]), E = $((D) => {
    w(D), k([]);
  }, []), x = $((D) => k((q) => [...q, D].slice(-nd)), []), { notices: R, turnMemories: A, clearNotices: I } = P0((e == null ? void 0 : e.memories) ?? null), T = _(/* @__PURE__ */ new Map()), M = (D) => {
    if (!D) return null;
    const q = T.current.get(D);
    return q || (s ? D.startsWith("msg-") ? D : null : P.current.records.some((z) => z.message_id === D) ? D : null);
  }, P = _(c);
  P.current = c;
  const C = _(t);
  C.current = t;
  const B = _(0), F = $(async (D, q, z, U = []) => {
    if (!o) return;
    const V = await o.messages(D.conversation_id, { limit: Zi, ...z ? { beforeSeq: z } : {} }), oe = z && s ? Gi(P.current.records, V.messages) : [...V.messages, ...U];
    B.current += 1;
    const ue = {
      conversation: D,
      main: q ?? D,
      records: oe,
      compactions: V.compactions || [],
      hasMore: V.has_more,
      key: s ? D.conversation_id : `${D.conversation_id}:${B.current}`,
      initial: Po(oe, V.compactions || [], C.current.documentId)
    };
    P.current = ue, l(ue);
  }, [o, s]), H = $(async () => {
    var ie, de, ye;
    const D = P.current.conversation;
    if (!o || !D) return;
    const q = D.conversation_id, [z, U] = await Promise.all([
      o.messages(q, { limit: Zi }),
      // 结束了的副对话接着问，后端已经再开了。
      D.kind === "side" && D.status !== "open" ? o.get(q) : D
    ]), V = P.current;
    if (((ie = V.conversation) == null ? void 0 : ie.conversation_id) !== q) return;
    const oe = Gi(V.records, z.messages), ue = z.compactions || [], Me = {
      ...V,
      conversation: U,
      records: oe,
      compactions: ue,
      hasMore: ((de = oe[0]) == null ? void 0 : de.seq) === ((ye = z.messages[0]) == null ? void 0 : ye.seq) ? z.has_more : V.hasMore,
      initial: Po(oe, ue, C.current.documentId)
    };
    P.current = Me, l(Me);
  }, [o]), j = $(() => void H().catch(() => {
  }), [H]), X = $(async () => {
    i(!0);
    const D = P.current.conversation;
    if (!o || (D == null ? void 0 : D.kind) === "main" && D.status !== "archived") {
      s && j();
      return;
    }
    d(!0), y("");
    try {
      const q = await o.main(C.current.documentId || void 0);
      await F(q, q);
    } catch (q) {
      y(q instanceof Error ? q.message : String(q));
    } finally {
      d(!1);
    }
  }, [o, s, F, j]), J = $((D) => {
    E(D), X();
  }, [X]), te = _(t.documentId);
  O(() => {
    te.current !== t.documentId && (te.current = t.documentId, P.current = Io, l(Io), E(null), I(), T.current.clear(), a && X());
  }, [t.documentId, a, X, I]);
  const re = $(async () => {
    const D = P.current, q = D.records[0];
    if (!(!D.conversation || !q || !D.hasMore)) {
      d(!0);
      try {
        await F(D.conversation, D.main, q.seq, D.records);
      } finally {
        d(!1);
      }
    }
  }, [F]), se = $(async (D) => {
    const q = () => P.current.records.some((z) => z.message_id === D);
    for (let z = 0; z < 20 && !q() && P.current.hasMore; z += 1) await re();
    for (const [z, U] of T.current) if (U === D) return z;
    return q() ? D : null;
  }, [re]), we = $(async (D) => {
    const q = P.current.conversation;
    if (!q) return;
    A(q.conversation_id, D), await H().catch(() => {
    });
    const z = P.current.records.filter(({ message_id: U }) => U === D.questionId || U === D.answerId);
    z.length && (n == null || n(z, D));
  }, [H, A, n]), ve = $(() => {
    const D = P.current.conversation;
    o && (D == null ? void 0 : D.kind) === "main" && o.compact(D.conversation_id).then(j, () => {
    });
  }, [o, j]), fe = $(async (D) => {
    const z = P.current.conversation;
    if (!o || !z) return;
    const U = await A(z.conversation_id, D), V = T0({ ...D, memoryIds: U }, C.current.documentId, I0(), M(D.editedFrom));
    let oe;
    try {
      oe = await o.append(z.conversation_id, V);
    } catch (ie) {
      if (z.kind !== "side" || !/ask_conversation_not_open/.test(Qi(ie))) throw ie;
      await o.reopen(z.conversation_id), oe = await o.append(z.conversation_id, V);
    }
    const [ue, Me] = oe.messages;
    D.questionId && ue && T.current.set(D.questionId, ue.message_id), D.answerId && Me && T.current.set(D.answerId, Me.message_id), l((ie) => {
      var de;
      return ((de = ie.conversation) == null ? void 0 : de.conversation_id) === z.conversation_id ? { ...ie, conversation: oe.conversation, records: [...ie.records, ...oe.messages] } : ie;
    }), n == null || n(oe.messages, D), oe.compaction_due && z.kind === "main" && o.compact(z.conversation_id).then(() => b((ie) => ie + 1), () => {
    });
  }, [o, A, n]), Ae = $(async (D) => {
    var ie;
    const q = P.current.conversation, z = M(D);
    if (!o || !q || !z) return null;
    try {
      await o.supersede(q.conversation_id, z);
    } catch (de) {
      if (!/ask_message_superseded/.test(Qi(de))) throw de;
    }
    const U = P.current, V = U.records.findIndex((de) => de.message_id === z), oe = V >= 0 ? U.records.slice(V) : [], ue = [...U.records.slice(0, U.records.length - oe.length), ...oe.map((de) => de.superseded_at ? de : { ...de, superseded_at: "now" })], Me = { ...U, records: ue, ...s ? { initial: Po(ue, U.compactions, C.current.documentId) } : {} };
    return P.current = Me, l(Me), r == null || r([z, ...oe.map(({ message_id: de }) => de)]), ((ie = oe[0]) == null ? void 0 : ie.selection) ?? null;
  }, [o, s, r]), ae = $((D) => {
    fe(D).catch((q) => y(`这一轮没存上：${q instanceof Error ? q.message : String(q)}`));
  }, [fe]), ce = $(async (D) => {
    var U;
    const q = P.current, z = q.main;
    if (!(!o || !z || ((U = q.conversation) == null ? void 0 : U.kind) !== "main")) {
      y("");
      try {
        const V = M(D.id) ?? x0(q.records, D), oe = await o.fork({
          parent_id: z.conversation_id,
          ...V ? { forked_from_message_id: V } : {},
          title: R0(D.text),
          ...C.current.documentId ? { document_id: C.current.documentId } : {}
        });
        await F(oe, z);
      } catch (V) {
        y(`开不了副对话：${V instanceof Error ? V.message : String(V)}`);
      }
    }
  }, [o, F]), Se = $(async (D) => {
    const q = P.current.main;
    if (o)
      try {
        await F(await o.get(D), q);
      } catch (z) {
        y(`打不开副对话：${z instanceof Error ? z.message : String(z)}`);
      }
  }, [o, F]), ge = $(async () => {
    const D = P.current.main;
    D && await F(D, D).catch(() => {
    });
  }, [F]), Ee = $(async () => {
    const D = P.current.conversation;
    if (!(!o || (D == null ? void 0 : D.kind) !== "side")) {
      g("busy");
      try {
        await o.close(D.conversation_id), g("idle"), await ge();
      } catch {
        g("failed");
      }
    }
  }, [o, ge]), be = $(async () => o != null && o.archived ? o.archived(C.current.documentId) : [], [o]), Ne = $(async (D) => {
    y(""), E(null);
    try {
      await F(D, P.current.main);
    } catch (q) {
      y(`打不开这个对话：${q instanceof Error ? q.message : String(q)}`);
    }
  }, [F, E]), ee = $(async () => {
    const D = P.current.main;
    if (!o || !D) return;
    await o.archive(D.conversation_id);
    const q = await o.main(C.current.documentId || void 0);
    await F(q, q);
  }, [o, F]);
  return {
    visible: a,
    view: c,
    loading: u,
    error: f,
    pending: m,
    compacted: v,
    setPending: E,
    extras: p,
    addExtra: x,
    closingSide: S,
    notices: R,
    persistent: !!o,
    openMain: X,
    ask: J,
    close: $(() => i(!1), []),
    loadEarlier: re,
    locate: se,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: ae,
    /** 后端托管的会话才有的三样（不用 onTurn）。 */
    live: s ? { onSettled: we, onStale: j, onCompactionDue: ve } : null,
    rewrite: Ae,
    fork: ce,
    openSide: Se,
    backToMain: ge,
    closeSide: Ee,
    archiveMain: ee,
    listArchived: be,
    viewArchived: Ne,
    forgetMemory: o ? o.forgetMemory : void 0
  };
}
function ec(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = w0({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text, at: e.created_at, stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function A0({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = _(0), i = _(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var S, g;
    if (s([]), !e || !t) return;
    let f = !1;
    const y = (m) => {
      !f && m.length && s((w) => [...w, ...m]);
    };
    return (S = e.threads) == null || S.list(t).then(
      (m) => y(m.map((w) => ({ key: c(), anchor: w.anchor, threadId: w.threadId, title: w.title, at: w.updatedAt }))),
      () => {
      }
    ), (g = e.conversations) == null || g.bookMessages(t).then(
      (m) => y(m.map((w) => ec(w, c(), i.current)).filter((w) => !!w)),
      () => {
      }
    ), () => {
      f = !0;
    };
  }, [e, t, n]);
  const l = $((f, y = null) => {
    const S = f.filter((g) => !g.document_id || g.document_id === t).map((g) => ec(g, c(), i.current)).filter((g) => !!g).map((g) => y ? { ...g, anchor: { ...g.anchor, point: y } } : g);
    S.length && s((g) => [...g.filter((m) => !S.some((w) => w.messageId === m.messageId)), ...S]);
  }, [t]), u = $((f) => s((y) => y.filter((S) => S.key !== f)), []), d = $((f) => s((y) => y.some(({ messageId: S }) => S && f.includes(S)) ? y.filter(({ messageId: S }) => !S || !f.includes(S)) : y), []);
  return { marks: o, addRecords: l, removeMark: u, removeMessages: d };
}
function rd(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : od(e.getRangeAt(0));
}
function od(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(ms);
    if (!c) continue;
    const l = c.closest(`.${lt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const y = Math.max(f.left, u.left), S = Math.min(f.right, u.right);
        S - y > 0.5 && r.push({ left: y, top: f.top, right: S, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Gv(r);
}
const br = (e) => Math.min(1, Math.max(0, e));
function sd(e, t) {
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
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(eo)) || 0;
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
  const n = rd(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Oe}][${De}]`)) {
    const s = Ht(o);
    s && r.push(s);
  }
  return sd(n, r);
}
function _0(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function $0(e, t, n) {
  var o;
  const r = td(e);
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
function L0({ anchorOf: e, sourceOf: t, save: n }) {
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
function C0({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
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
const O0 = pn(() => import("./ReaderAskPanel-B1dWKC9s.js"));
function D0({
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
  jumpToBlock: y,
  pdfDocuments: S,
  loadTranslatedPdf: g,
  currentPage: m,
  visibleMode: w,
  activePanel: v = null,
  panelHost: b = null,
  marginView: p,
  margin: k,
  bridge: E
}) {
  var ke, Te;
  const x = K(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), R = $((W, ne, G) => {
    const he = W ? s.find((wt) => wt.itemId === W) : null, Pe = he ? et(he, a, ne) : null, rt = Pe && Pe.box.page === G ? Qe(Pe, 1, 1) : null;
    return rt ? { x: rt.left, y: rt.top } : null;
  }, [s, a]), A = A0({ port: e, documentId: n, resetKey: l, pointOf: R }), I = _(null), T = N0({ port: e, book: x, onSuperseded: A.removeMessages, onAppended: (W, ne) => {
    var Pe;
    const [G, he] = W;
    G && he && iv(n, G.message_id, he), A.addRecords(W, (Pe = I.current) == null ? void 0 : Pe.call(I, W, ne));
  } }), M = ov({ ask: T, view: p, open: k.open, setOpen: k.setOpen, resetKey: l, activePanel: v });
  I.current = M.onStored;
  const P = qv({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: S.source, visibleMode: w }), [C, B] = N(null), [F, H] = N(null), j = $(
    (W, ne, G, he) => a0({
      pageElement: (W == null ? void 0 : W.closest(`[${Oe}]`)) ?? null,
      clientX: ne,
      clientY: G,
      itemId: c(),
      selection: he,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), X = $(() => {
    var ne;
    const W = qi(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null);
    return !W.text || !W.element || !W.rect ? null : j(W.element, W.rect.left + W.rect.width / 2, W.rect.top + W.rect.height / 2, W.text);
  }, [j]), J = $((W) => {
    var Pe;
    if (W.selection) return ((Pe = cr().find(({ page: rt, pane: wt }) => rt === W.page && wt === W.pane)) == null ? void 0 : Pe.rects) ?? [];
    const ne = W.itemId ? s.find((rt) => rt.itemId === W.itemId) : null, G = ne ? et(ne, a, W.pane) : null, he = G && G.box.page === W.page ? Qe(G, 1, 1) : null;
    return he ? [{ x: he.left, y: he.top, w: he.width, h: he.height }] : [];
  }, [s, a]), [te, re] = N(null), [se, we] = N(null), ve = _({ visible: M.docked, pending: T.pending, legacy: F });
  ve.current = { visible: M.docked, pending: T.pending, legacy: F };
  const fe = _(0), Ae = $((W, ne) => {
    var rt, wt;
    const G = ++fe.current, he = ne ?? J(W), Pe = F ? null : M.start(W, he);
    if (Pe) {
      (wt = (rt = globalThis.getSelection) == null ? void 0 : rt.call(globalThis)) == null || wt.removeAllRanges(), Yi(W, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then(Pe);
      return;
    }
    Yi(W, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((vn) => {
      G === fe.current && ae(vn);
    });
  }, [e, r, s, a, T.ask, M.start, F, J]), ae = (W) => {
    const { visible: ne, pending: G, legacy: he } = ve.current;
    if (ne && !he && G && !Bu(G, W)) {
      re(W);
      return;
    }
    re(null), H(null), T.setPending(W), M.openDock();
  };
  O(() => {
    (!T.pending || !M.docked) && re(null);
  }, [T.pending, M.docked]);
  const ce = K(() => te ? {
    label: Kw(te),
    replace: () => {
      re(null), T.setPending(te);
    },
    ...T.extras.length < nd ? {
      add: () => {
        re(null), T.addExtra(te);
      }
    } : {},
    dismiss: () => re(null)
  } : null, [te, T.extras.length, T.setPending, T.addExtra]);
  O(() => {
    if (!e) return;
    const W = (ne) => {
      var Pe;
      if (ne.key !== "?" || ne.metaKey || ne.ctrlKey || ne.altKey || ne.defaultPrevented) return;
      const G = ne.target;
      if ((Pe = G == null ? void 0 : G.closest) != null && Pe.call(G, "input, textarea, select, [contenteditable='true']")) return;
      const he = X();
      he && (ne.preventDefault(), ne.stopImmediatePropagation(), Ae(he));
    };
    return window.addEventListener("keydown", W, !0), () => window.removeEventListener("keydown", W, !0);
  }, [e, X, Ae]);
  const { attachTools: Se, attachRequest: ge, cropping: Ee, startCrop: be, toggleCrop: Ne, cropOverlay: ee } = y0({
    pdfDocuments: S,
    loadTranslatedPdf: g,
    currentPage: m,
    visibleMode: w,
    anchorAt: j,
    openAsk: Ae,
    pending: M.docked ? T.pending : ((ke = M.live) == null ? void 0 : ke.anchor) ?? null,
    openDock: M.openDock
  }), D = $(async (W) => {
    if (W.threadId && (e != null && e.threads) && n) {
      try {
        const ne = await e.threads.get(n, W.threadId);
        H({ anchor: ne.anchor || W.anchor, messages: ne.messages || [], mark: W });
      } catch {
        H({ anchor: W.anchor, messages: [], mark: W });
      }
      return;
    }
    await q(W.messageId);
  }, [e, n]), q = async (W) => {
    H(null), await M.openDock();
    const ne = W ? await T.locate(W) : null;
    ne && we((G) => ({ id: ne, serial: ((G == null ? void 0 : G.serial) || 0) + 1 }));
  }, z = _(q);
  z.current = q;
  const U = $((W) => {
    const ne = W[W.length - 1];
    if (!ne) return;
    const { anchor: G } = ne;
    M.start({ ...G, point: W[0].anchor.point ?? R(G.itemId, G.pane, G.page) }, G.selection ? [] : J(G), W) || (k.setOpen(null), z.current(ne.messageId));
  }, [M.start, R, J, k.setOpen]), V = $((W) => {
    var ne;
    return void z.current((ne = W.source) == null ? void 0 : ne.messageId);
  }, []), oe = K(() => t.enabled ? L0({
    anchorOf: (W) => $0(W, R, w === "translated" ? "translated" : "source"),
    sourceOf: (W) => {
      var he;
      const ne = (he = T.view.conversation) == null ? void 0 : he.conversation_id, G = W ? T.storedIdOf(W) : null;
      return ne && G ? { conversationId: ne, messageId: G } : null;
    },
    save: (W, ne, G) => {
      t.create(W, ne, G).then(
        (he) => B((Pe) => ({ note: he, error: "", serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 })),
        (he) => B((Pe) => ({ note: null, error: he instanceof Error ? he.message : String(he), serial: ((Pe == null ? void 0 : Pe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, R, w, T.view.conversation, T.storedIdOf]), ue = $((W) => {
    u(W.anchor.page, W.anchor.pane, "笔记"), t.setOpen({ id: W.id, editing: !1 }), B(null);
  }, [u, t.setOpen]), Me = $((W) => {
    var he;
    if (!e) return [];
    const ne = qi(((he = globalThis.getSelection) == null ? void 0 : he.call(globalThis)) ?? null), G = j(W.target, W.clientX, W.clientY, ne.element ? ne.text : "");
    return G ? [{
      key: "ask",
      label: G.selection ? "问这段" : "在这里提问",
      hint: G.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: G.selection ? "提问" : void 0,
      onSelect: () => Ae(G)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: be
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !G.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(_0(G, o))
    }] : []] : [];
  }, [e, j, Ae, be, t.enabled, t.startDraft, o]), ie = F ? {
    anchor: F.anchor,
    messages: F.messages,
    onClose: () => H(null),
    onDelete: e != null && e.threads && F.mark.threadId ? () => {
      e.threads.remove(n, F.mark.threadId).catch(() => {
      }), A.removeMark(F.mark.key), H(null);
    } : void 0
  } : null, de = K(() => f ? (W, ne) => {
    f(W, ne ?? void 0), requestAnimationFrame(() => y(W, "translated"));
  } : null, [f, y]), ye = $((W) => uu(s, W), [s]), [me, Z] = N(0), pe = $(({ mode: W, width: ne }) => {
    Z(W === "dock" ? Math.round(ne) : 0);
  }, []), le = !T.persistent || !!T.view.conversation || !!T.error, $e = M.docked && T.visible && le || !!F, [Re, He] = N(0);
  O(() => {
    if (!$e) return;
    He(m());
    let W = 0;
    const ne = () => {
      window.clearTimeout(W), W = window.setTimeout(() => He(m()), 200);
    };
    return document.addEventListener("scroll", ne, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", ne, { capture: !0 }), window.clearTimeout(W);
    };
  }, [$e, m]);
  const Ue = M.docked ? T.pending : ((Te = M.live) == null ? void 0 : Te.anchor) ?? null, We = K(() => {
    var ne, G;
    const W = Ue && ((G = (ne = E.current).quiz) == null ? void 0 : G.call(ne, Ue));
    return W ? [{ key: "quiz", label: "考考我", title: "就这一段出几道题", run: () => {
      M.docked ? T.setPending(null) : M.collapse(), W();
    } }] : [];
  }, [Ue, M.docked, M.collapse, T.setPending, E]), Ke = e && (T.visible && le || F) ? /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(
    O0,
    {
      port: e,
      jobId: r,
      book: x,
      ask: T,
      legacy: ie,
      onShowSelection: ({ page: W, pane: ne }) => u(W, ne, "提问"),
      onJumpToPage: (W) => u(W, void 0, "提问"),
      pageCount: d,
      onLayout: pe,
      dockHost: b,
      place: M,
      starters: We,
      onEditBlock: de,
      canEditBlock: ye,
      attachTools: Se,
      attachRequest: ge,
      reading: Re > 0 ? { page: Re, pane: w === "translated" ? "translated" : "source" } : null,
      contextOffer: ce,
      focusMessage: se,
      extraAnswerActions: oe ? [oe] : void 0,
      citations: P.citations
    }
  ) }) : null, bt = $(() => B(null), []), nt = ee || C ? /* @__PURE__ */ L(Ie, { children: [
    ee,
    /* @__PURE__ */ h(C0, { saved: C, onShow: ue, onDone: bt })
  ] }) : null, { closeDock: Gt, openDock: ut } = M, Y = $(() => {
    if ($e) {
      H(null), Gt();
      return;
    }
    ut();
  }, [$e, Gt, ut]);
  return { marks: A.marks, pointOf: R, onMark: D, onFollow: U, place: M, menuItems: Me, panel: Ke, overlay: nt, cropping: Ee, toggleCrop: Ne, toggle: Y, showing: $e, reserveRight: $e ? me : 0, enabled: !!e, backToConversation: V, citationFlash: P.flash, openCitation: P.openRef };
}
const B0 = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function F0() {
  const e = je(), t = K(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = yt(), { shellEl: s, notesPin: a, visibleMode: i } = e, c = K(() => ({ shellEl: s, comparing: i === "compare", pinned: !!(a != null && a.on), fits: !!(a != null && a.fits) }), [s, i, a == null ? void 0 : a.on, a == null ? void 0 : a.fits]), l = D0({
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
  }), { marks: u, pointOf: d, onMark: f, onFollow: y, place: S, menuItems: g, panel: m, overlay: w, cropping: v, toggleCrop: b, enabled: p, toggle: k, showing: E, reserveRight: x, backToConversation: R, citationFlash: A, openCitation: I } = l;
  O(() => {
    if (p)
      return Object.assign(r.current, { backToConversation: R, openCitation: I }), () => {
        Object.assign(r.current, { backToConversation: void 0, openCitation: void 0 });
      };
  }, [r, p, R, I]);
  const { documentId: T } = e, { live: M } = S, P = K(() => {
    if (!t) return [];
    const F = M ? u.filter(({ messageId: H }) => !H || !M.stored.includes(H)) : u;
    return [
      ...lv({ place: S, setOpen: o.setOpen, port: t, documentId: T, onCite: I }),
      ...cv({ marks: F, pointOf: d, port: t, documentId: T, open: o.open, setOpen: o.setOpen, onMark: f, onFollow: y, onCite: I })
    ];
  }, [u, M, S.progress, S.opened, S.docked, d, t, T, o, f, y, I]), C = S.opened ? M : null, B = K(() => p ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Fs,
      pressed: E,
      onClick: k
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: vh,
      place: "bottom",
      pressed: v,
      onClick: b
    }],
    menuItems: g,
    margin: P,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: A || C ? ({ page: F, width: H, height: j, pane: X }) => /* @__PURE__ */ L(Ie, { children: [
      C ? /* @__PURE__ */ h(uv, { live: C, page: F, pane: X, width: H, height: j }) : null,
      /* @__PURE__ */ h(jv, { flash: A, page: F, pane: X, width: H, height: j })
    ] }) : void 0,
    shortcuts: B0,
    reserveRight: x,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: v
  } : {}, [p, g, P, k, E, x, v, b, A, C]);
  return ot(B), /* @__PURE__ */ L(Ie, { children: [
    m,
    w
  ] });
}
const z0 = { id: "ask", title: "提问", Component: F0 };
function H0({ entry: e, saver: t, focused: n, at: r, onDone: o }) {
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
  return O(() => () => {
    u.current.flush(u.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      ia,
      {
        autoFocus: n && (r ?? !0),
        value: c,
        placeholder: "写点什么",
        label: e.highlight ? "批注" : "笔记",
        onChange: (f) => {
          var y;
          l(f), s.set(e.key, { text: f, base: ((y = s.get(e.key)) == null ? void 0 : y.base) ?? e.body });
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
function U0({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var S;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (S = e.note) != null && S.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null, y = _(null);
  return O(() => {
    u && qh();
  }, [u]), t ? /* @__PURE__ */ L(Ie, { children: [
    f,
    /* @__PURE__ */ h(H0, { entry: e, saver: s, focused: n, at: y.current, onDone: () => {
      y.current = null, o();
    } }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Ie, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (g) => {
          var m, w;
          !u || g.target.closest(zw) || ((w = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : w.isCollapsed) === !1 || (y.current = { x: g.clientX, y: g.clientY }, a(e.key));
        },
        children: /* @__PURE__ */ h(aa, { body: e.body, onCite: (g) => {
          var m, w;
          return (w = (m = l.current).openCitation) == null ? void 0 : w.call(m, g);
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
function j0({ notes: e }) {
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
      ia,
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
function q0() {
  const { activePanel: e } = je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = yt(), { open: u, draft: d, setOpen: f, close: y } = n, S = e === gt;
  return K(() => {
    var b;
    if (!l) return [];
    const g = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l }, m = (p) => {
      var k, E;
      return (E = (k = c.current).backToConversation) == null ? void 0 : E.call(k, p);
    }, w = (p) => {
      var k, E;
      return (E = (k = c.current).openCitation) == null ? void 0 : E.call(k, p);
    }, v = t.flatMap((p) => {
      var H;
      const { key: k, note: E, page: x, pane: R, y: A } = p, I = !S && r === k, T = !S && !!s.failures[k], M = I || T;
      if (!E && !M) return [];
      const P = M || !!(E && (u == null ? void 0 : u.id) === E.id), C = () => {
        o((j) => j === k ? null : j), y();
      }, B = E ? ca(E.body, 80) : "正在写", F = (H = p.highlight) == null ? void 0 : H.rects.at(-1);
      return [{
        key: k,
        kind: "note",
        page: x,
        pane: R,
        y: A,
        title: B,
        ...F ? { foot: { x: F.x, y: F.y + F.h } } : null,
        label: `${E ? "笔记" : "批注"}：${B}`,
        open: P,
        toggle: (j) => {
          j ? E && (o(null), f({ id: E.id, editing: !1 })) : C();
        },
        body: (j) => {
          const X = /* @__PURE__ */ h(
            U0,
            {
              entry: p,
              writing: M,
              focused: I,
              state: g,
              onDone: () => o((J) => J === k ? null : J)
            }
          );
          return j ? E && !M ? /* @__PURE__ */ h(us, { note: E, anchor: E.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: p.important, toggle: () => void a(p, !p.important) }, onBack: c.current.backToConversation ? m : void 0, onCite: w }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: X }) : X;
        }
      }];
    });
    return d && v.push({
      key: `note:${Lt}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((b = d.point) == null ? void 0 : b.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      fresh: !0,
      open: (u == null ? void 0 : u.id) === Lt,
      toggle: (p) => {
        p || y();
      },
      body: (p) => p ? /* @__PURE__ */ h(us, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(j0, { notes: n })
    }), v;
  }, [t, n, u, d, f, y, r, o, s, a, i, c, l, S]);
}
function W0({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Q, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
const Un = ({ kind: e }) => e !== "ref", fa = (e) => e.flatMap(({ contribution: t }) => t.margin ?? []), ha = (e) => fa(e).some(Un);
function K0(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function X0(e, t) {
  const n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  for (const o of [...e].filter(Un).sort((s, a) => s.y - a.y)) {
    const s = t ? `${o.page}` : `${o.page}:${o.pane}`, a = (n.get(s) ?? 0) + 1;
    n.set(s, a), r.set(o.key, a);
  }
  return r;
}
const No = "零一二三四五六七八九";
function V0(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? No.indexOf(n) : 1) * 10 + (o ? No.indexOf(o) : 0)) : n && !o ? String(No.indexOf(n)) : "";
}
const Y0 = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function J0(e) {
  const t = e.trim();
  for (const n of Y0) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? V0(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function ad(e, t = []) {
  for (const n of e)
    t.push(n), ad(n.children, t);
  return t;
}
const G0 = 24, Nn = 28, tc = 15;
function id(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const nc = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function rc(e, t) {
  const n = nc(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = nc(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function Z0(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!J0(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Q0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: rc(a, t),
      page: a.page,
      depth: 1,
      children: ad(a.children).map((i) => ({ id: i.id, title: rc(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = Z0(t);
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
function ek(e, t) {
  const n = id(e) > G0, r = Math.max(1, Math.ceil(e.length / Nn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Nn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Nn / 2)), o.length - Nn);
  return o.slice(a, a + Nn);
}
function tk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function nk(e, t) {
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
function rk(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    at: hs(s),
    annotation: s
  })), o = t.map(({ key: s, kind: a, page: i, pane: c, y: l, title: u, at: d = "" }) => ({ key: s, kind: a, page: i, pane: c, y: l, title: u, important: !1, at: d, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const ys = (e, t, n) => Math.min(n, Math.max(t, e));
function Cr(e, t, n) {
  return n > 0 ? ys((e - 1 + ys(t, 0, 1)) / n, 0, 1) : 0;
}
const Tt = 7, ok = 4, cd = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(Cr(e, t, n) * r));
function sk(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = cd(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(ok, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const Ln = 20;
function ak(e, t, n) {
  const r = Math.floor(n / Tt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = cd(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * Tt < Ln ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function ik(e, t, n) {
  const r = n > 0 ? Tt / n : 0, o = (s) => ys(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const ck = 5, oc = { note: 0, ask: 1, quiz: 2, highlight: 3 };
function bs(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || oc[s.entry.kind] - oc[a.entry.kind] || s.index - a.index).slice(0, ck).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function lk(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function ld(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(Sv(e.flatMap(({ annotation: s }) => s ?? []), n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function uk(e, t) {
  const { nodeId: n } = lo(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function GI(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, lo(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
const dk = { ask: "问过", quiz: "做过的题" };
function ZI(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Tv(e)) {
    n.push(`## 第 ${r} 页`);
    for (const { kind: s, title: a, annotation: i } of o) n.push(i ? Ev(i) : `${dk[s]}：${a}`);
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
function QI(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e);
  if (!e || Number.isNaN(n.getTime())) return "";
  const r = (s) => new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime(), o = Math.round((r(t) - r(n)) / 864e5);
  return o === 0 || o === 1 ? o ? "昨天" : "今天" : `${n.getFullYear() === t.getFullYear() ? "" : `${n.getFullYear()} 年 `}${n.getMonth() + 1} 月 ${n.getDate()} 日`;
}
const fk = "(max-width: 899px)", hk = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, fk).matches);
};
function ud() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = je();
  return $((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const mk = (e) => (e.kind === "ask" || e.kind === "quiz") && !e.fresh;
function dd() {
  const { visibleMode: e, notesPin: t } = je(), { annotations: n } = yt(), r = Vt(), o = e !== "compare" || !!(t != null && t.on);
  return K(() => {
    const s = fa(r);
    return {
      entries: rk(n, s.filter(mk), (a) => ca(a, 80)),
      margin: new Map(s.map((a) => [a.key, a])),
      numbers: X0(s, o)
    };
  }, [n, r, o]);
}
function pk() {
  const { point: e, margin: t } = yt(), n = ud(), { setOpen: r } = t;
  return $((o) => {
    n(o.page, o.pane, o.kind === "ask" ? "提问" : o.kind === "quiz" ? "复习" : "批注"), e(o.key, "list"), o.annotation || r(o.key);
  }, [n, e, r]);
}
function ma(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const gk = pn(() => import("./AnnotationsPanel-uTKQ-0D1.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), fd = { id: gt, label: "笔记", short: "笔记", Icon: ar, needsJob: !1, outside: !0, width: 340 };
function yk() {
  const e = je(), t = e.activePanel === fd.id;
  if (!ma(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(gk, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function bk() {
  const { activePanel: e, versionId: t, openPanel: n } = je(), { removed: r, undo: o, problem: s, canWrite: a, notes: i, focus: c, bridge: l, point: u, setFind: d, margin: f } = yt(), { entries: y } = dd(), S = q0(), g = _(y);
  g.current = y;
  const m = e === gt, { setOpen: w } = f, v = $((k) => {
    u(k, "page"), w(g.current.some((E) => E.key === k && !E.annotation) ? k : null);
  }, [u, w]), b = K(() => ({
    open: m,
    point: v,
    count: (k) => ld(g.current, "all", k).length,
    search: (k) => {
      d({ query: k, filter: "all" }), n(gt);
    }
  }), [m, v, d, n]), p = K(() => a ? {
    noteList: b,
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
  } : { noteList: b }, [a, b, S, i, t, c, l]);
  return ot(p), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(yk, {}),
    /* @__PURE__ */ h(W0, { removed: r, onUndo: o }),
    s && e !== gt ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: s }) : null
  ] });
}
const wk = {
  id: "annotations",
  title: "笔记",
  Component: bk,
  panels: [fd]
};
function Ct() {
  try {
    return tt().translationVersions ?? null;
  } catch {
    return null;
  }
}
function vk(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function kk(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function hd(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function Sk({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null), [c, l] = N(!1);
  O(() => {
    r([]), i(null), l(!1);
    const d = Ct();
    if (!d || !e) return;
    let f = !1;
    return d.list(e).then((y) => {
      f || (r(y.versions), s(y.currentVersionId), i(y.study ?? null), l(!0));
    }).catch(() => {
    }), () => {
      f = !0;
    };
  }, [e, t]);
  const u = a != null && a.jobIds.includes(t) ? a.versionId : kk(n, t, o);
  return K(() => ({ versions: n, readingVersionId: u, currentVersionId: o, study: a, loaded: c }), [n, u, o, a, c]);
}
function Tk({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = _(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = $((S) => {
    const g = Ct(), m = n.find((v) => v.versionId === S);
    if (!g || !m || !e) return;
    const w = ++u.current;
    i(S), l(""), (async () => {
      const v = tt(), b = await g.resolveJob(e, S);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const p = await v.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(p.jobPayload, p.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: S, name: m.name, jobId: b, url: k, regions: vk(bl(p.regionsPayload)) };
    })().then((v) => {
      w === u.current && s(v);
    }).catch((v) => {
      w === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      w === u.current && i("");
    });
  }, [e, n]), f = $(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), y = $(async () => {
    var m, w;
    const S = Ct();
    if (!S || !o || !e) return;
    try {
      await S.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (m = globalThis.location) == null ? void 0 : m.href;
    g && ((w = globalThis.history) == null || w.replaceState(globalThis.history.state, "", hd(g, o.jobId))), s(null);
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
    adopt: y
  }), [n, r, o, a, c, d, f, y]);
}
function Ek(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: kh,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(sw, { compare: e, onDone: t })
  } : null;
}
function Mk(e) {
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
function xk() {
  var i;
  const e = je(), t = Tk({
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
    const c = Ek(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Mk(t) };
  }, [t]);
  return ot(a), null;
}
const Rk = { id: "compare", title: "对比版本", Component: xk };
function zt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Qv(n);
  if (!r) return null;
  const o = Qu(e);
  if (!o) return null;
  const s = r.closest(`[${Oe}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Oe)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(De)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Pk(e) {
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
async function pa({ text: e, page: t, pane: n }) {
  const r = await Pk(e);
  return r && oo({ text: e, page: t, pane: n }), r;
}
const md = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Ik() {
  const e = zt();
  return e ? [{ key: "copy", label: "复制", hint: md ? "⌘C" : "Ctrl+C", onSelect: () => {
    pa(e);
  } }] : [];
}
const ws = "data-page-surface", vs = /* @__PURE__ */ new WeakMap();
function Nk(e, t) {
  return vs.set(e, t), e.setAttribute(ws, ""), () => {
    vs.delete(e), e.removeAttribute(ws);
  };
}
function Ut(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ws}]`);
  return t ? vs.get(t) ?? null : null;
}
function Zn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ut(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function An(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Ao(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Ak(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const _k = 4e3, sc = 146;
function pd(e, t) {
  const n = zt();
  if (!n) return null;
  const r = cr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, _k), s = r.map((i) => Ak(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const y = d.pane;
      if (s[f]) return s[f];
      const S = d.rects[0], g = co(e.regions, e.metadata, y, d.page, { x: S.x + Math.min(S.w, 0.01), y: S.y + S.h / 2 });
      return t.add({
        page: d.page,
        pane: y,
        versionId: y === "translated" ? e.versionId : null,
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
function $k(e, t, n = null) {
  const r = pd(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((l) => l == null ? void 0 : l.important);
  let c = [];
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Sh,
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
function Lk({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = _(null), a = _(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, y, S;
      o.current = u, a.current = u, (S = (y = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : y.scrollIntoView) == null || S.call(y, { block: "center", behavior: "smooth" });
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
function Ck({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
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
          pa(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Tl, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(Q, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Gr, { ...Ce, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Ok() {
  const e = je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = yt(), [u, d] = N(null), f = _(0), y = _(!1);
  y.current = !!u;
  const { shellEl: S, versionId: g } = e;
  O(() => {
    if (!S || !r) return;
    const I = S.closest(".reader-stage") ?? S, T = (C) => {
      var J, te, re, se;
      if (C.button !== 0 || ((te = (J = globalThis.getSelection) == null ? void 0 : J.call(globalThis)) == null ? void 0 : te.isCollapsed) === !1) return;
      const B = Zn(C), F = (se = (re = B.target) == null ? void 0 : re.closest) == null ? void 0 : se.call(re, `[${Oe}][${De}]`), H = F ? Ht(F) : null;
      if (!H) {
        Ut(B.target) && d(null);
        return;
      }
      const j = An(t.highlights, H.page, H.pane, g), X = Ao(j, (B.clientX - H.left) / H.width, (B.clientY - H.top) / H.height);
      d(X ? { highlight: X, left: Math.max(sc, Math.min(C.clientX, globalThis.innerWidth - sc)), top: Math.max(8, C.clientY - 42) } : null), X && a(`highlight:${X.id}`, "page");
    }, M = () => d(null), P = (C) => {
      C.key !== "Escape" || !y.current || (C.stopPropagation(), M());
    };
    return I.addEventListener("click", T), I.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", P), () => {
      I.removeEventListener("click", T), I.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", P);
    };
  }, [S, r, t.highlights, g, a]);
  const { highlights: m, add: w, setImportant: v, remove: b } = t, { regions: p, metadata: k } = e, E = $((I) => {
    var H, j;
    const T = $k({ regions: p, metadata: k, versionId: g }, { highlights: m, add: w, setImportant: v }, o ? i : null);
    if (T.length) return T;
    const M = Zn(I), P = (j = (H = M.target) == null ? void 0 : H.closest) == null ? void 0 : j.call(H, `[${Oe}][${De}]`), C = P ? Ht(P) : null, B = C ? Ao(An(m, C.page, C.pane, g), (M.clientX - C.left) / C.width, (M.clientY - C.top) / C.height) : null, F = B ? n.find(({ highlight: X }) => (X == null ? void 0 : X.id) === B.id) : null;
    return F ? [{
      key: "important",
      label: F.important ? "取消重点" : "标为重点",
      icon: F.important ? sr : Xn,
      onSelect: () => void c(F, !F.important)
    }] : [];
  }, [p, k, g, m, w, v, o, i, n, c]), x = K(() => ({
    mark: async () => {
      const I = pd({ regions: p, metadata: k, versionId: g }, { highlights: m, add: w });
      return I ? (await Promise.all(I.mark())).filter((M, P) => !!M && !I.sames[P]) : [];
    },
    at: (I, T, M, P) => Ao(An(m, I, T, g), M, P),
    erasable: ({ id: I }) => !I.startsWith("pending-") && !n.some(({ highlight: T, note: M }) => (T == null ? void 0 : T.id) === I && M),
    remove: ({ id: I }) => b(I),
    restore: ({ id: I, createdAt: T, ...M }) => w(M)
  }), [p, k, g, m, w, b, n]), R = K(() => r ? {
    menuItems: E,
    pageLayer: ({ page: I, pane: T, width: M, height: P, active: C }) => C && T !== "compare" ? /* @__PURE__ */ h(Lk, { highlights: An(m, I, T, g), width: M, height: P, focus: s, shown: f }) : null,
    book: {
      marker: x,
      paint: (I, T) => An(m, I, T, g).map(({ id: M, rects: P }) => ({
        kind: "highlight",
        id: M,
        rects: P,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, E, m, g, s, x]);
  ot(R);
  const A = u ? n.find(({ highlight: I }) => (I == null ? void 0 : I.id) === u.highlight.id) : null;
  return /* @__PURE__ */ L(Ie, { children: [
    u ? /* @__PURE__ */ h(
      Ck,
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
const Dk = { id: "highlights", title: "高亮", Component: Ok }, Bk = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', wr = 1.5;
function Fk(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function zk(e) {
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
function Hk({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = K(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((y, S) => (y.readingOrder ?? 0) - (S.readingOrder ?? 0));
    for (const y of d) {
      const S = Fk(y, s);
      if (!S) continue;
      const g = et(y, o, "source");
      if (!g || g.box.page !== e) continue;
      const m = Qe(g, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: y.itemId,
          translatedText: S.content,
          status: "html",
          kind: S.kind,
          sourceText: y.source.text || "",
          typography: s === "source" && S.kind !== "display_formula" ? { font_family: Bk } : void 0,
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
      children: /* @__PURE__ */ h(na, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
async function gd(e, t) {
  cu();
  const n = await js(Us(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = dn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Iu,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Vn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Vn.getDocument({ ...o, range: Nu(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
const Uk = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ac = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function jk() {
  var E;
  const e = je(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = K(() => zk(e.regions), [e.regions]), c = Km(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", y = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [S, g] = N(null);
  O(() => {
    if (g(null), !y) return;
    const x = new AbortController();
    return gd(y, x.signal).then((R) => {
      !x.signal.aborted && R && g(R);
    }).catch((R) => {
      x.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => x.abort();
  }, [y]);
  const m = !e.sourceOnly, { metadata: w, visibleMode: v, setWorkspace: b, translatedPane: p } = e, k = K(() => {
    const x = (R) => {
      n(R), o(Date.now()), R && v === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Th,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Uk.filter((A) => A.value !== "translated" || m).map((A) => /* @__PURE__ */ h(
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
              ac[d.reason] || ac.not_kept,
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
      pageLayer: t ? ({ page: R, width: A, height: I, pane: T, active: M }) => !M || T !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        oa,
        {
          source: l.source,
          page: R,
          width: A,
          height: I,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: S
        }
      ) : /* @__PURE__ */ h(
        Hk,
        {
          page: R,
          width: A,
          height: I,
          regions: i.get(R) ?? [],
          metadata: w,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, w, m, v, b, l, s, d, f, u, S, p]);
  return ot(k), null;
}
const qk = { id: "html-page", title: "HTML 页", Component: jk };
function yd(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function ks(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = yd(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const uo = ["danger", "accent", "ok"], bd = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function fo(e) {
  return e != null && e.tool ? e.tool === "pen" ? uo.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function wd(e, t) {
  !t || t === fo(e) ? e.setTool(null) : uo.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const vd = (e, t) => uo.includes(e) ? ks(`var(--${e})`, t) : [0, 0, 0];
function Wk({ tool: e, picture: t }) {
  const n = _(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", vd(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function kd({ ink: e, titles: t, onPick: n }) {
  const r = fo(e);
  return /* @__PURE__ */ h(Ie, { children: bd.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    Q,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        wd(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Wk, { tool: o, picture: s })
    },
    o
  )) });
}
function Kk(e) {
  const t = fo(e), [n, r] = N(null);
  return O(() => {
    var a;
    const o = (a = bd.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, vd(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Xk(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Vk({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(kd, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Q, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(El, { ...xe, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Gr, { ...xe, "aria-hidden": !0 })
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
function ic({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Vk, { ink: e, page: t, onPick: n }) });
}
function Yk(e) {
  const t = _(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (Xk(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Jk = "danger", Ss = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Sd(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const cc = 0.015, Ts = "retainpdf.reader.ink.v1:";
function lc(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Ts + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Gk(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Ts + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Ts + e);
    } catch {
    }
}
function Td(e, t, n, r, o, s) {
  const a = cc * cc;
  return e.filter((i) => ga(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function ga(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Ed(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Zk(e) {
  const [t, n] = N(null), [r, o] = N(Jk), [s, a] = N(() => lc(e)), i = _(s), c = _([]);
  O(() => {
    const m = lc(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = $((m) => {
    i.current = m, a(m), Gk(e, m);
  }, [e]), u = $((m) => {
    const w = i.current, v = m(w);
    v !== w && (c.current = [...c.current.slice(-49), w], l(v));
  }, [l]), d = $((m) => {
    if (m.points.length < 1) return "";
    const w = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...m, id: w }]), w;
  }, [u]), f = $((m) => {
    u((w) => [...w, ...m.filter((v) => !w.some(({ id: b }) => b === v.id))]);
  }, [u]), y = $((m) => {
    m.length && u((w) => w.filter((v) => !m.includes(v.id)));
  }, [u]), S = $((m) => {
    u((w) => w.some((v) => v.page === m) ? w.filter((v) => v.page !== m) : w);
  }, [u]), g = $(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return K(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: y, undo: g, clearPage: S }),
    [t, r, s, d, f, y, g, S]
  );
}
const Qk = "reader-ink-layer";
function eS(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function uc({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: eS(e.points, t, n),
      style: { stroke: Sd(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function tS({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = _(!1), l = o.strokes.filter((w) => ga(w, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (w) => {
    const v = w.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (w.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (w.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, y = (w, v) => o.erase(Td(o.strokes, e, t, w, v, r / Math.max(1, n))), S = (w) => {
    if (!o.tool || w.button !== 0) return;
    w.preventDefault(), w.stopPropagation(), w.currentTarget.setPointerCapture(w.pointerId), c.current = !0;
    const [v, b] = f(w);
    o.tool === "eraser" ? y(v, b) : i([[v, b]]);
  }, g = (w) => {
    if (!c.current || !o.tool) return;
    w.stopPropagation();
    const [v, b] = f(w);
    o.tool === "eraser" ? y(v, b) : i((p) => p ? Ed(p, v, b) : [[v, b]]);
  }, m = (w) => {
    c.current && (c.current = !1, w.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Ss[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: Qk,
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
        l.map((w) => /* @__PURE__ */ h(uc, { stroke: w, width: n, height: r }, w.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(uc, { stroke: { tool: o.tool, color: d, width: Ss[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const nS = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function rS(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Ka,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Ka, { ...xe }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Sd(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(ic, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(ic, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(tS, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => ga(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: nS
  };
}
function oS() {
  const e = je(), t = Zk(e.resetKey);
  Yk(t);
  const n = Kk(t), r = K(() => rS(t, n), [t, n]);
  return ot(r), null;
}
const sS = { id: "ink", title: "画笔", Component: oS }, aS = pn(() => import("./ReaderMarkdownPanel-xGscDIBB.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Md = { id: "markdown", label: "Markdown", short: "MD", Icon: Eh, needsJob: !0 };
function iS() {
  const e = je(), t = e.activePanel === Md.id;
  if (!ma(t)) return null;
  const r = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(aS, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const cS = {
  id: "markdown",
  title: "Markdown",
  Component: iS,
  panels: [Md]
}, lS = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), uS = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), xd = (e) => `${e.subType || ""}`.toLowerCase();
function Rd(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${wl(r)}$$` : r;
}
function dc(e, t) {
  return e.flatMap((n) => {
    const r = xd(n);
    if (lS.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = Rd(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...uS.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function eN(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: xd(t) || (t.headingLevel ? "heading" : t.regionType), text: Rd(t, "source") }));
}
function Pd(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function dS(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Pd(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function ya(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Pd(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function fS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = ya(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function tN(e, t, n) {
  const r = e.length ? ta(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
let vr = null;
function hS() {
  return vr || (vr = import("marked").catch((e) => {
    throw vr = null, e;
  })), vr;
}
function mS(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function pS(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, mS(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function gS(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await hS(), { text: a, slots: i } = _l(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await $l(c, i) : c;
        o && pS(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
function yS({ body: e, inline: t = !1, className: n = "" }) {
  const r = _(null);
  return gS(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const bS = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function wS({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Ie, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(yS, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Q, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function vS({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: bS(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      at: c.map(({ createdAt: d }) => d).sort().at(-1),
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(wS, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function kS({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const kr = { questions: [], attempts: [] }, _o = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Qt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function SS(e, t, n) {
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
        a("failed"), c(`以前的题没读出来：${_o(k)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(kr), c(""), f();
  }, [f]);
  const y = $(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = kr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), y();
    }, (E) => {
      u.current = null, l.current = Qt(k, l.current), c(`没存下来：${_o(E)}`);
    }));
  }, [e]), S = $((k) => {
    o((E) => Qt(E, k)), l.current = Qt(l.current, k), y();
  }, [y]), g = _(r);
  g.current = r;
  const m = $((k) => {
    const E = new Set(k), x = (I) => ({ questions: I.questions.filter(({ id: T }) => !E.has(T)), attempts: I.attempts.filter(({ questionId: T }) => !E.has(T)) }), R = { questions: g.current.questions.filter(({ id: I }) => E.has(I)), attempts: g.current.attempts.filter(({ questionId: I }) => E.has(I)) };
    if (!e || !R.questions.length) return;
    const A = t;
    l.current = x(l.current), o(x), (async () => {
      try {
        await u.current;
        for (const I of k) await e.remove(I);
      } catch (I) {
        if (d.current !== A) return;
        o((T) => Qt(T, R)), c(`没删成：${_o(I)}`);
        return;
      }
      d.current === A && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === A && o((I) => Qt(R, I));
      });
    })();
  }, [e, t, n]), w = $(() => {
    s === "failed" && f(), y();
  }, [s, f, y]), v = $((k) => S({ questions: [...k] }), [S]), b = $((k) => S({ attempts: [k] }), [S]), p = K(() => Jh(r.attempts), [r.attempts]);
  return K(() => ({ ...r, status: s, records: p, problem: i, retry: w, add: v, record: b, remove: m }), [r, s, p, i, w, v, b, m]);
}
const fc = 12, TS = (e, t, n) => Math.max(t, Math.min(e, n));
function nN({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = TS(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + fc;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - fc - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function ES({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const MS = /[\p{L}\p{N}]/u;
function Id(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) MS.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function xS(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Id(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function RS(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Id(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const Sr = 12;
function $o(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < Sr * 2) return null;
  const o = e.indexOf(t.slice(0, Sr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-Sr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + Sr] : null;
}
function PS(e, t, n = () => !0) {
  const r = RS(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = xS(e), [a, ...i] = r;
  for (let c = 0, l = $o(o, a, c); l; c = l[0] + 1, l = $o(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const y = $o(o, f, u);
      y && y[0] - u < 160 && (u = y[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const hc = 30, IS = 120, Nd = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function NS(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Ad(e, t) {
  var r;
  const n = Nd(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${xt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(xt(t.page, t.pane))) ?? null;
}
const mc = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ut(e);
  return o ? o.project(r) : r;
};
function pc(e, t, n = []) {
  const r = t && Ad(e, t), o = r && Ht(r), s = o && mc(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => mc(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function AS(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = sd(od(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = PS(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function _S(e) {
  const t = _(e);
  t.current = e;
  const [n, r] = N([]), o = _(0), s = $(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = $(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((S) => ya(S, t.current)), [d] = u;
    if (!d) return;
    pc(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (S) => {
      var b, p, k;
      const { shellEl: g } = t.current, m = Nd(t.current), w = (b = pc(t.current, d, S)) == null ? void 0 : b.source;
      if (!g || !m || !w || m.querySelector(":scope > .reader-book")) return;
      const v = ES({ room: NS(m), source: w, card: ((p = c()) == null ? void 0 : p.getBoundingClientRect()) ?? null });
      v && ((k = g.scrollTo) == null || k.call(g, { top: g.scrollTop + v, behavior: "smooth" }));
    }, y = u.map(() => null);
    for (let S = 0; S <= hc; S += 1) {
      const g = S === hc;
      if (u.forEach((m, w) => {
        if (y[w]) return;
        const v = Ad(t.current, m), b = m.quote && v ? AS(v, m) : m.quote ? null : [];
        if (b === null && !g) return;
        const p = b != null && b.length ? b : m.box ? [m.box] : [], k = v != null && v.closest(".reader-book") ? v.getAttribute(De) : m.pane;
        y[w] = { page: m.page, pane: k, rects: p }, w === 0 && requestAnimationFrame(() => {
          o.current === l && f(p);
        });
      }), r(y.filter((m) => !!(m != null && m.rects.length))), y.every(Boolean) || (S === 0 && f([]), await new Promise((m) => setTimeout(m, IS)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), K(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const $S = pn(() => import("./QuizCard-DSZpW1MV.js")), LS = pn(() => import("./QuizReview-CYt8gjtu.js")), CS = "(max-width: 899px)";
function OS() {
  try {
    const e = tt();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Gh() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function DS() {
  const e = je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l, bridge: u } = yt(), d = K(OS, []), f = SS(d.learning, t, i), y = _S(e), [S, g] = N(null), m = _(0);
  O(() => g(null), [n]);
  const w = $((F) => {
    m.current += 1, g({ ...F, serial: m.current });
  }, []), v = $(() => g(null), []), b = $((F) => {
    const H = zt(), j = H ? cr() : [], X = F.target.closest(`[${Oe}]`), J = X && Ht(X), te = (H == null ? void 0 : H.pane) ?? ((J == null ? void 0 : J.pane) === "translated" ? "translated" : "source");
    let re = H ? dS(r, o, j) : [];
    if (!re.length && J) {
      const se = co(r, o, te, J.page, { x: (F.clientX - J.left) / J.width, y: (F.clientY - J.top) / J.height });
      re = se ? [se.itemId] : [];
    }
    return Xa(dc(r, te), re, { pane: te, selection: H == null ? void 0 : H.text });
  }, [r, o]), { questions: p, records: k, status: E } = f, x = !!d.learning, R = $((F) => {
    const H = new Set(F == null ? void 0 : F.focus), j = p.filter((te) => te.focus.some((re) => H.has(re))), X = [...j.filter(({ id: te }) => {
      var re;
      return ((re = k.get(te)) == null ? void 0 : re.last) !== "right";
    }), ...j.filter(({ id: te }) => {
      var re;
      return ((re = k.get(te)) == null ? void 0 : re.last) === "right";
    })].map(({ id: te }) => te);
    return {
      why: t ? r.length ? F ? E === "loading" ? "题库还没读好，等一下" : !X.length && !d.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存",
      run: () => {
        var re, se;
        if (!F) return;
        const te = F.blocks.find((we) => we.ref === F.focus[0]);
        (se = (re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) == null || se.removeAllRanges(), w({ kind: "ask", ids: X, material: F, spot: te ? ya({ ref: te.ref, page: te.page, quote: "", pane: F.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    };
  }, [t, r, o, s, p, k, E, d, w]), A = $((F) => {
    if (!x || !F.target.closest(`[${Oe}]`)) return [];
    const { why: H, run: j } = R(r.length ? b(F) : null);
    return [{ key: "quiz", label: "考考我", icon: Mh, disabled: H || void 0, onSelect: j }];
  }, [x, r, b, R]);
  O(() => {
    if (!x) return;
    const F = u.current;
    return F.quiz = ({ itemId: H, pane: j, selection: X }) => {
      const { why: J, run: te } = R(H ? Xa(dc(r, j), [H], { pane: j, selection: X || void 0 }) : null);
      return J ? null : te;
    }, () => {
      F.quiz = void 0;
    };
  }, [x, r, R, u]);
  const I = K(() => fS(p, (F) => {
    const H = k.get(F);
    return H ? H.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [p, k, r, o, s]), T = $((F) => w({ kind: "review", ids: F.ids, material: null, spot: null }), [w]), M = K(() => vS({ dots: I, questions: p, open: l.open, setOpen: l.setOpen, onOpen: T }), [I, p, l, T]), { marks: P } = y, C = K(() => ({
    menuItems: A,
    margin: M,
    ...P.length ? {
      pageLayer: ({ page: F, pane: H, width: j, height: X, active: J }) => J ? /* @__PURE__ */ h(kS, { marks: P.filter((te) => te.page === F && te.pane === H), width: j, height: X }) : null
    } : {},
    ...P.length ? {
      book: { paint: (F, H) => P.filter((j) => j.page === F && j.pane === H).map(({ rects: j }, X) => ({ kind: "highlight", id: `quiz-${X}`, rects: j })) }
    } : {}
  }), [A, P, M]);
  ot(C);
  const B = $((F) => {
    var H;
    (H = globalThis.matchMedia) != null && H.call(globalThis, CS).matches && a(), w({ kind: "review", ids: F, material: null, spot: null });
  }, [w, a]);
  return /* @__PURE__ */ L(or, { fallback: null, children: [
    S ? /* @__PURE__ */ h($S, { session: S, book: f, port: d.ask, source: y, onClose: v }, S.serial) : null,
    c.host && x && t ? yn(/* @__PURE__ */ h(LS, { book: f, onStart: B, onTaken: c.setTaken }), c.host) : null
  ] });
}
const BS = { id: "quiz", title: "考考我", Component: DS }, _d = "reader-xref", Es = "data-xref", Cn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, FS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Cn})`), zS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Ms(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function HS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function US(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function jS(e, t, n) {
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
function qS(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function WS(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = US(r);
    if (s === "formula") {
      for (const S of a.matchAll(zS)) {
        const g = Ms(S[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = FS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = HS(i[1]), u = Ms(i[2]), d = jS(e, o, l), f = [...d.map((S) => S.itemId), r.itemId], y = new Map(e.map((S, g) => [S.itemId, g]));
    f.sort((S, g) => (y.get(S) ?? 0) - (y.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: qS(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const KS = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Cn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Cn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Cn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Cn})\s*[）)]`, "g"), kind: () => "equation" }
];
function XS(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of KS) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Ms(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function VS(e, t) {
  return XS(e, t).map((n) => ({ start: n.start, end: n.end, className: _d, attrs: { [Es]: n.key } }));
}
const YS = { figure: "图", table: "表", equation: "式" };
function gc(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${YS[e.kind]} ${e.label}`;
}
const yc = { figure: "图", table: "表", formula: "公式", text: "文字" }, It = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ba(e, t, n) {
  const r = et(e, t, n), o = r ? Qe(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = wu({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function JS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? Qe(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = wu({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function GS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function ZS(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function QS({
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
  const c = t.find((T) => T.itemId === e) ?? null, l = K(() => c ? ZS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(It.indexOf(1)), y = It[d], S = _(null), [g, m] = N(0);
  _e(() => {
    const T = S.current;
    if (!T) return;
    const M = () => m(T.clientWidth);
    M();
    const P = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return P == null || P.observe(T), () => P == null ? void 0 : P.disconnect();
  }, []);
  const w = $((T) => {
    const M = l[u + T];
    M && a(M.itemId);
  }, [l, u, a]);
  O(() => {
    const T = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), w(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), w(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f((P) => Math.min(It.length - 1, P + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((P) => Math.max(0, P - 1));
      else if (M.key === "0")
        M.preventDefault(), f(It.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", T, !0), () => window.removeEventListener("keydown", T, !0);
  }, [i, w]), O(() => {
    const T = S.current;
    if (!T) return;
    const M = (P) => {
      !P.ctrlKey && !P.metaKey || (P.preventDefault(), f((C) => Math.max(0, Math.min(It.length - 1, C + (P.deltaY < 0 ? 1 : -1)))));
    };
    return T.addEventListener("wheel", M, { passive: !1 }), () => T.removeEventListener("wheel", M);
  }, []);
  const v = _(null);
  if (!c) return null;
  const b = qe(c), p = o.map((T) => ({
    pane: T,
    pdf: (T === "translated" && s ? r.source : r[T]) ?? null,
    where: ba(c, n, T)
  })).filter((T) => !!(T.pdf && T.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, x = Math.min(880, E * 0.9) - 56 - 32 - (p.length > 1 ? 26 : 0), R = p.length ? GS(Math.max(120, (g - k * (p.length - 1) - 32) / p.length), x, p.map((T) => T.where.aspect)) : 0, A = ((I = p[0]) == null ? void 0 : I.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${yc[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          yc[b] ?? "这一块",
          " · 第 ",
          A,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => w(-1), children: /* @__PURE__ */ h(zs, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => w(1), children: /* @__PURE__ */ h(Ml, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((T) => Math.max(0, T - 1)), children: /* @__PURE__ */ h(xl, { ...xe, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(Q, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(It.indexOf(1)), children: [
            Math.round(y * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Ft, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === It.length - 1, onClick: () => f((T) => Math.min(It.length - 1, T + 1)), children: /* @__PURE__ */ h(Rl, { ...xe, "aria-hidden": !0 }) }),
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
            !M || T.button !== 0 || (v.current = { x: T.clientX, y: T.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(T.pointerId));
          },
          onPointerMove: (T) => {
            const M = S.current, P = v.current;
            !M || !P || (M.scrollLeft = P.left - (T.clientX - P.x), M.scrollTop = P.top - (T.clientY - P.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: p.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: p.map(({ pane: T, pdf: M, where: P }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            p.length > 1 ? /* @__PURE__ */ h("figcaption", { children: T === "source" ? "原文" : "译文" }) : null,
            T === "translated" && s ? /* @__PURE__ */ h($d, { layout: s, pdf: M, where: P, cssWidth: R * y }) : /* @__PURE__ */ h(
              wn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: P.page,
                region: P.fraction,
                cssWidth: R * y,
                label: `${T === "source" ? "原文" : "译文"}第 ${P.page} 页`
              }
            )
          ] }, T)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function $d({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          oa,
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
const eT = 380, tT = 320, en = 8;
function Ld(e, t, n) {
  const r = Math.max(en, Math.min(e.left, n.width - t.width - en)), o = e.bottom + en, s = o + t.height <= n.height - en ? o : Math.max(en, e.top - en - t.height);
  return { left: r, top: s };
}
function nT({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((y) => t.find((S) => S.itemId === y)).filter((y) => !!y);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const y of a) {
    const S = y === "translated" && !r.translated ? o : null, g = S ? r.source : r[y], m = g ? JS(s, n, y) : null;
    if (g && m) {
      i = { pdf: g, where: m, layout: S };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(eT, tT / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Ld(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: gc(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h($d, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: gc(e.target) })
  ] });
}
const Cd = "reader-ref", Od = "data-ref", bc = /^\s*[[［]\s*(\d{1,4})\s*[\]］]\s*(\S[\s\S]*)$/, rT = /[[［]\s*(\d{1,4}(?:\s*[-–—~,，、;；]\s*\d{1,4})*)\s*[\]］]/g, oT = 3, sT = 0.05, aT = 12;
function iT(e) {
  const t = [];
  e.forEach((o, s) => {
    const a = bc.exec(o.source.text || "");
    if (!a) return;
    const i = /reference|bibliograph/i.test(`${o.subType ?? ""} ${o.regionType ?? ""}`), c = [e[s - 1], e[s + 1]].some((l) => {
      var d;
      const u = Number((d = bc.exec((l == null ? void 0 : l.source.text) || "")) == null ? void 0 : d[1]);
      return Math.abs(u - Number(a[1])) === 1;
    });
    (i || c) && t.push({ number: Number(a[1]), itemId: o.itemId, page: o.source.page, text: a[2].replace(/\s+/g, " ").trim() });
  });
  const n = /* @__PURE__ */ new Map();
  for (const { number: o } of t) n.set(o, (n.get(o) ?? 0) + 1);
  const r = [...n.values()].filter((o) => o > 1).length;
  return t.length < oT || r > n.size * sT ? /* @__PURE__ */ new Map() : new Map(t.filter(({ number: o }) => n.get(o) === 1).map((o) => [o.number, o]));
}
function cT(e, t) {
  const n = [];
  for (const r of e.split(/\s*[,，、;；]\s*/)) {
    const [o, s = o] = r.split(/\s*[-–—~]\s*/).map(Number);
    if (!(s >= o) || s - o >= aT) return [];
    for (let a = o; a <= s; a += 1) n.push(a);
  }
  return n.every((r) => t.has(r)) ? [...new Set(n)] : [];
}
function lT(e, t, n) {
  return n.size ? [...e.matchAll(rT)].flatMap((r) => {
    const o = cT(r[1], n), s = o.length === 1 && !e.slice(0, r.index).trim() && n.get(o[0]).page === t;
    return !o.length || s ? [] : [{ start: r.index, end: r.index + r[0].length, className: Cd, attrs: { [Od]: o.join(",") } }];
  }) : [];
}
const Tr = "ref", wc = { width: 340, height: 160 };
function vc({ refs: e, onJump: t }) {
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
function uT() {
  const { shellEl: e, regions: t, jumpToBlock: n, resetKey: r, visibleMode: o } = je(), { open: s, setOpen: a } = yt().margin, i = K(() => iT(t), [t]), [c, l] = N(null), u = s === Tr ? c : null, d = $(() => a(null), [a]);
  O(() => l(null), [r]), O(() => {
    if (!e || !i.size) return;
    const m = (w) => {
      var T, M, P;
      const v = (M = (T = w.target) == null ? void 0 : T.closest) == null ? void 0 : M.call(T, `.${Cd}`);
      if (!v || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) || ""}`.trim()) return;
      const b = v.closest(`[${Oe}]`), p = (v.getAttribute(Od) || "").split(",").flatMap((C) => i.get(Number(C)) ?? []);
      if (!b || !p.length) return;
      w.preventDefault(), w.stopPropagation();
      const k = b.getBoundingClientRect(), { left: E, top: x, right: R, bottom: A } = v.getBoundingClientRect(), I = {
        refs: p,
        page: Number(b.getAttribute(Oe)),
        pane: b.getAttribute(De) === "source" ? "source" : "translated",
        y: k.height > 0 ? (x - k.top) / k.height : 0,
        anchor: Gn(io(b).room) ? null : { left: E, top: x, right: R, bottom: A }
      };
      l(I), a(Tr);
    };
    return e.addEventListener("click", m, !0), () => e.removeEventListener("click", m, !0);
  }, [e, i, a]);
  const f = !!(u != null && u.anchor);
  O(() => {
    if (!u) return;
    const m = (v) => {
      var b, p;
      (p = (b = v.target) == null ? void 0 : b.closest) != null && p.call(b, `.reader-ref-card, [data-margin-key="${Tr}"], .reader-split`) || d();
    }, w = (v) => {
      v.key === "Escape" && (v.stopPropagation(), d());
    };
    return document.addEventListener("pointerdown", m), document.addEventListener("keydown", w, !0), f && (e == null || e.addEventListener("scroll", d, { passive: !0 })), () => {
      document.removeEventListener("pointerdown", m), document.removeEventListener("keydown", w, !0), e == null || e.removeEventListener("scroll", d);
    };
  }, [u, f, e, d]);
  const y = $((m) => {
    d(), n(m.itemId, o === "source" ? "source" : void 0, "文献");
  }, [d, n, o]), S = K(() => ({
    // 一条都认不出就不改文字层。
    textMarks: i.size ? (m, { page: w }) => lT(m, w, i) : void 0,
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
        body: () => /* @__PURE__ */ h(vc, { refs: u.refs, onJump: y })
      }]
    } : {}
  }), [i, u, d, y]);
  if (ot(S), !(u != null && u.anchor)) return null;
  const g = Ld(u.anchor, wc, { width: window.innerWidth, height: window.innerHeight });
  return /* @__PURE__ */ h("div", { className: "reader-ref-card reader-floating-surface", role: "group", "aria-label": "文献", style: { ...g, width: wc.width }, children: /* @__PURE__ */ h(vc, { refs: u.refs, onJump: y }) });
}
const dT = { id: "refs", title: "文献号（「[12]」）", Component: uT };
function fT(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function hT({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = K(() => nk(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = _(null);
  return O(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ L("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Hs, { ...Ce, "aria-hidden": !0 }) })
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
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: fT(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const mT = [];
function Dd(e) {
  var n;
  const t = ((n = Ve()) == null ? void 0 : n.regions) ?? mT;
  return K(() => Q0(e, hy(t)), [e, t]);
}
function kc({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var A;
  const a = ((A = bn()) == null ? void 0 : A.currentPage) ?? 1, i = Dd(e), c = K(() => lo(i, a), [i, a]), l = K(() => ek(i, c), [i, c]), u = id(i), [d, f] = N(""), y = K(() => tk(i, d), [i, d]), [S, g] = N(() => /* @__PURE__ */ new Set()), m = _(null), w = _(!1), v = () => {
    c.chapterId && !S.has(c.chapterId) && g((I) => new Set(I).add(c.chapterId)), w.current = !0;
  };
  if (O(() => {
    r && !o && v();
  }, [r, o]), _e(() => {
    var I, T, M;
    w.current && (w.current = !1, (M = (T = (I = m.current) == null ? void 0 : I.querySelector('[aria-current="location"]')) == null ? void 0 : T.scrollIntoView) == null || M.call(T, { block: "center" }));
  }), !i.length) return null;
  const b = (I) => g((T) => {
    const M = new Set(T);
    return M.has(I) ? M.delete(I) : M.add(I), M;
  }), p = (I, T) => {
    g((M) => M.has(T) ? M : new Set(M).add(T)), I.itemId ? n(I.itemId) : I.page !== null && t(I.page);
  }, k = !!d.trim(), E = (I, T) => /* @__PURE__ */ L(
    Q,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(I.depth, 3),
      "aria-current": I.id === c.nodeId ? "location" : void 0,
      disabled: !I.itemId && I.page === null,
      title: I.page === null ? "这条书签没有指到页" : `${I.title}（第 ${I.page} 页）`,
      onClick: () => p(I, T),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: I.title }),
        I.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          I.page
        ] }) : null
      ]
    }
  ), x = r ? "取消固定" : "固定在左边", R = /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": x, title: x, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Hs, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(xh, { ...Ce, "aria-hidden": !0 }) })
    ] }),
    u > tc ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Pl, { ...Ce, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Qr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (I) => f(I.target.value),
          onKeyDown: (I) => {
            I.stopPropagation(), I.key === "Escape" && (d ? f("") : (I.currentTarget.blur(), r && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(Q, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(Pt, { ...Zr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: m, children: y.length ? y.map((I) => {
      const T = k || S.has(I.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          I.children.length ? /* @__PURE__ */ h(
            Q,
            {
              className: "reader-toc-caret",
              "aria-expanded": T,
              "aria-label": `${T ? "收起" : "展开"}「${I.title}」`,
              onClick: () => b(I.id),
              children: T ? /* @__PURE__ */ h(Jo, { ...Br, "aria-hidden": !0 }) : /* @__PURE__ */ h(Rh, { ...Br, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          E(I, I.id)
        ] }),
        T ? I.children.map((M) => /* @__PURE__ */ h("div", { children: E(M, I.id) }, M.id)) : null
      ] }, I.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(hT, { chapters: i, page: a, onJump: (I) => p(I, I.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (I) => {
        r && I.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (I) => {
        !r && !I.currentTarget.contains(I.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((I) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": I.kind, "data-state": I.state || void 0, "aria-hidden": !0 }, I.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= tc ? "true" : void 0, children: R })
      ]
    }
  );
}
const pT = 0.06, gT = 600, yT = 34;
function bT(e, t, n, r = !1) {
  return r ? t > 0 && e < n + yT : t > 0 && e + t * pT < n;
}
function wT(e, t, n = !1) {
  return Bd(e, t, n).tight;
}
function Bd(e, t, n = !1) {
  const [r, o] = N(!1), [s, a] = N(0), i = _(0);
  return _e(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= gT), a(0);
        return;
      }
      const y = [...l.querySelectorAll(ir())].slice(-3).map((g) => g.getBoundingClientRect()), S = Math.max(...y.map((g) => g.right));
      y.length && (o(bT(f.right - S, y[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - S))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${Ws}, .${lt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
const vT = { note: "批注", highlight: "高亮", ask: "问过", quiz: "做题" };
function kT({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ L("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ L(Q, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${vT[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(sr, { ...Zr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
function ST({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onList: s }) {
  var u;
  const { shown: a, more: i } = bs(e, t), c = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, l = uk(r, ((u = a[0]) == null ? void 0 : u.page) ?? t.from);
  return /* @__PURE__ */ L("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${c}的笔记`, children: [
    /* @__PURE__ */ L("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: l || c }),
      l ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: c }) : null
    ] }),
    a.map((d) => /* @__PURE__ */ h(kT, { kind: d.kind, title: d.title, page: d.page, important: d.important, onOpen: () => o(d) }, d.key)),
    i ? /* @__PURE__ */ L(Q, { className: "reader-ruler-more", onClick: () => s(e.find((d) => d.page >= t.from && d.page <= t.to && !a.includes(d))), children: [
      "这几页还有 ",
      i,
      " 条"
    ] }) : a.length ? null : /* @__PURE__ */ h("div", { className: "reader-ruler-foot", children: "这里没记过" })
  ] });
}
const TT = 80, ET = 220, MT = 58, xT = /* @__PURE__ */ new Set(), Er = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function RT() {
  const [e, t] = N(null), [n, r] = N(0);
  return _e(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function PT() {
  var r;
  const { shellEl: e } = je(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(IT, { shell: e, pageCount: t }), n) : null;
}
function IT({ shell: e, pageCount: t }) {
  var q;
  const { resetKey: n, bookmarks: r, notesPin: o, trail: s, activePanel: a, openPanel: i } = je(), c = Ve(), l = ((q = bn()) == null ? void 0 : q.currentPage) ?? 1, { point: u, find: d } = yt(), { entries: f } = dd(), y = ha(Vt()), S = Dd(r), g = ud(), m = pk(), [w, v] = N(null), b = a === gt, p = b && d.filter !== "copied" && (d.filter !== "all" || !!d.query.trim()), k = K(() => p ? ld(f, d.filter, d.query) : f, [p, f, d]), E = _(null), [x, R] = RT(), { tight: A, gutter: I } = Bd(E, [c == null ? void 0 : c.userZoom, c == null ? void 0 : c.spread, c == null ? void 0 : c.mountSource, c == null ? void 0 : c.mountTranslated, c == null ? void 0 : c.shellWidth].join()), T = K(() => sk(k, t, R), [k, t, R]), M = p || A || o != null && o.on ? 0 : Yw(I, y), P = K(() => M ? ak(f.filter(({ page: z }) => z !== l), t, R) : [], [M, f, l, t, R]), C = w ? ik(w.at, t, R) : null, B = K(() => w ? f.filter(({ key: z }) => !w.written.has(z)) : f, [f, w]), F = C && (bs(B, C).shown.length > 0 || !bs(f, C).shown.length), H = _(void 0), j = _(0), X = (z, U) => {
    clearTimeout(H.current), H.current = setTimeout(z, U);
  }, J = $(() => {
    clearTimeout(H.current), v(null);
  }, []);
  O(() => () => clearTimeout(H.current), []), O(() => v(null), [n]);
  const te = !!w;
  O(() => {
    if (!te) return;
    const z = (V) => {
      var oe;
      (oe = E.current) != null && oe.contains(V.target) || J();
    }, U = (V) => {
      V.key === "Escape" && (V.stopPropagation(), J());
    };
    return document.addEventListener("pointerdown", z, !0), document.addEventListener("keydown", U, !0), () => {
      document.removeEventListener("pointerdown", z, !0), document.removeEventListener("keydown", U, !0);
    };
  }, [te, J]);
  const re = !f.length, se = (z) => {
    const U = z.currentTarget.getBoundingClientRect();
    return U.height > 0 ? Math.min(1, Math.max(0, (z.clientY - U.top) / U.height)) : 0;
  }, we = (z) => v((U) => re ? null : { at: z, page: l, written: (U == null ? void 0 : U.page) === l ? U.written : b ? xT : Jw(e) }), ve = (z) => {
    j.current = se(z), z.pointerType !== "mouse" ? z.buttons && we(j.current) : w ? we(j.current) : X(() => we(j.current), TT);
  }, fe = (z) => {
    z.pointerType === "mouse" && X(() => v(null), ET);
  }, Ae = (z) => {
    if (z.target !== z.currentTarget) return;
    const U = (C == null ? void 0 : C.from) ?? l, V = z.key === "ArrowDown" ? 1 : z.key === "ArrowUp" ? -1 : 0, oe = V ? lk(f, V > 0 ? (C == null ? void 0 : C.to) ?? U : U, V) : null;
    if (V && oe) we(Cr(oe, 0.5, t));
    else if (z.key === "Enter") g(U, void 0, "尺子");
    else if (!V) return;
    z.preventDefault(), z.stopPropagation();
  }, ae = $((z) => {
    m(z), hk() && J();
  }, [m, J]), ce = (z) => {
    J(), z && u(z.key, "page"), i(gt);
  }, [Se, ge] = A ? [Er.tightShort, Er.tightLong] : [Er.short, Er.long], Ee = Cr(l, 0.5, t), be = s != null && s.back && s.back.page !== l && s.back.page <= t ? s.back : null, Ne = be ? Cr(be.page, be.fraction, t) : 0, ee = !A && I >= MT, D = (z, U) => P.some(({ row: V }) => Math.abs((V + 0.5) * Tt - z * R) < U);
  return /* @__PURE__ */ L(
    "aside",
    {
      ref: E,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": A ? "true" : void 0,
      "data-open": F ? "true" : void 0,
      "data-found": p ? "true" : void 0,
      onPointerEnter: () => {
        w && clearTimeout(H.current);
      },
      onPointerLeave: fe,
      onBlur: (z) => {
        !z.currentTarget.contains(z.relatedTarget) && !z.currentTarget.matches(":hover") && J();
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
            "aria-valuenow": (C == null ? void 0 : C.from) ?? l,
            "aria-valuetext": `第 ${(C == null ? void 0 : C.from) ?? l} 页`,
            onPointerMove: ve,
            onPointerDown: (z) => {
              var U, V;
              z.pointerType !== "mouse" && ((V = (U = z.currentTarget).setPointerCapture) == null || V.call(U, z.pointerId), we(se(z)));
            },
            onClick: (z) => {
              if (z.nativeEvent.pointerType === "touch") return;
              const { top: U, height: V } = z.currentTarget.getBoundingClientRect();
              V > 0 && g(Math.min(t, Math.floor(Math.min(1, Math.max(0, (z.clientY - U) / V)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: Ae,
            onWheel: (z) => {
              z.ctrlKey || e.scrollBy({ top: z.deltaY });
            },
            children: [
              T.map(({ row: z, weight: U, important: V }) => {
                const oe = w && Math.abs((z + 0.5) * Tt - w.at * R) <= Tt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": oe || p ? "true" : void 0, "data-important": V ? "true" : void 0, style: { top: z * Tt, width: p || V ? ge : Se + Math.round((ge - Se) * U) }, "aria-hidden": !0 }, z);
              }),
              !ee || D(Ee, Ln) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${Ee * 100}%` }, "aria-hidden": !0, children: l }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${Ee * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        P.map(({ entry: z, row: U, more: V }) => /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-name",
            title: V ? `${z.title}（这附近还有 ${V} 条重点）` : z.title,
            "aria-label": `重点：${z.title}，第 ${z.page} 页${V ? `，附近还有 ${V} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Ln, (U + 0.5) * Tt - Ln / 2)), maxWidth: M },
            onClick: () => ae(z),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: z.title }),
              V ? /* @__PURE__ */ L("span", { className: "reader-ruler-page", children: [
                "+",
                V
              ] }) : null
            ]
          },
          z.key
        )),
        be ? /* @__PURE__ */ L(
          Q,
          {
            className: "reader-ruler-back",
            title: `回到第 ${be.page} 页（Alt+←）`,
            "aria-label": `回到第 ${be.page} 页`,
            "data-bare": !A && (!ee || Math.abs(Ne - Ee) * R < 16 || D(Ne, Ln)) ? "true" : void 0,
            style: { top: Math.max(0, Math.min(R - 24, Ne * R - 12)) },
            onClick: () => {
              J(), s == null || s.goBack();
            },
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-back-page", children: be.page }),
              /* @__PURE__ */ h("svg", { viewBox: "0 0 8 9", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M7 1v7L1 4.5Z" }) })
            ]
          }
        ) : null,
        F && C ? /* @__PURE__ */ h(ST, { entries: B, spot: C, at: (w == null ? void 0 : w.at) ?? 0, chapters: S, onOpen: ae, onList: ce }) : null
      ]
    }
  );
}
function NT() {
  const e = yt().annotations.some(({ important: t }) => t);
  return ot(K(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(PT, {});
}
const AT = { id: "ruler", title: "全书的尺子", Component: NT };
function Fd(e, t, n, r) {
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
const xs = "retainpdf:reader:study-words:v1", _T = 200, $T = 1e3, Wr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Kr() {
  try {
    const e = JSON.parse(localStorage.getItem(xs) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function zd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(xs, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(xs);
  } catch {
  }
}
function Hd(e, { clicks: t = [], seen: n = [] }) {
  const r = Kr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Wr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Wr(a)))].slice(-3e3)
  }, zd(r);
}
function LT(e, t) {
  const n = Kr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Wr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Wr(a))) }, zd(n);
}
let Lo = null;
function CT(e) {
  return Lo ?? (Lo = (async () => {
    for (const t of Object.keys(Kr()))
      for (; ; ) {
        const n = Kr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, _T)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, $T)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        LT(t, r);
      }
  })().finally(() => {
    Lo = null;
  })), Lo;
}
const Ud = "reader-study-word", jd = "data-study-word", OT = 0.06, DT = 1e3, Xr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), BT = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function FT(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function zT(e) {
  const t = [...new Set(e.map(({ word: n }) => Xr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => BT(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function HT(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: Ud,
    attrs: { [jd]: Xr(n[0]) }
  }));
}
function UT(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Xr(s.word.word) !== Xr(n)) continue;
    const a = et(s.region, t, "translated"), i = a ? Qe(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > OT) continue;
    const l = Math.max(1, qd(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function qd(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function jT({ region: e, word: t }) {
  const n = qd(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, DT);
}
const qT = 6e3, Sc = 1e3, WT = 5e3;
function Rs() {
  try {
    return tt().studyWords ?? null;
  } catch {
    return null;
  }
}
function KT(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function XT(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function VT({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = _(null), s = $(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = Rs();
    i && CT(i);
  }, []), a = $(() => {
    o.current ?? (o.current = window.setTimeout(s, WT));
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
    if (!e || !t.size || !n || !Rs()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + Sc : 0, c = d;
      const f = KT(), y = `${c}|${f}`;
      if (l < qT || i.has(y)) return;
      i.add(y);
      const S = XT(t, c, f);
      S.length && (Hd(e, { seen: S }), a());
    }, Sc);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const Ps = 6, Co = 8;
function YT(e, t, n) {
  const r = e.top - Ps - t.height;
  return {
    left: Math.max(Co, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - Co)),
    top: r >= Co ? r : e.bottom + Ps
  };
}
function JT({ place: { word: e }, anchor: t }) {
  const n = _(null), [r, o] = N({ left: t.left, top: t.bottom + Ps });
  return _e(() => {
    const s = n.current;
    s && o(YT(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function GT() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = je(), c = K(() => FT(e), [e]), l = K(() => new Map([...c].map(([S, g]) => [S, zT(g)])), [c]), u = VT({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const S = (w) => {
      var H, j, X;
      const v = w.target, b = Ut(v), p = Zn(w), k = (H = p.target) == null ? void 0 : H.closest(`[${Oe}]`), E = Number(k == null ? void 0 : k.getAttribute(Oe)), x = l.get(E), R = b ? null : v == null ? void 0 : v.closest(`.${Ud}`), A = R ? { text: R.getAttribute(jd) || "", rect: R.getBoundingClientRect() } : b && (k == null ? void 0 : k.getAttribute(De)) === "translated" && x ? Fd(k, x, p.clientX, p.clientY) : null, I = k == null ? void 0 : k.getBoundingClientRect();
      if (!A || !(I != null && I.width) || !I.height || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((j = window.getSelection) == null ? void 0 : j.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const T = UT(c.get(E) ?? [], t, A.text, { x: (p.clientX - I.left) / I.width, y: (p.clientY - I.top) / I.height });
      if (!T || (f({ place: T, anchor: (b == null ? void 0 : b.project(A.rect)) ?? A.rect }), !r || !Rs())) return;
      const { word: { lemma: M, word: P, zh: C, kind: B }, region: F } = T;
      Hd(r, {
        clicks: [{
          click_id: `c_${((X = crypto.randomUUID) == null ? void 0 : X.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: M,
          word: P,
          zh: C,
          kind: B,
          page: E,
          block_id: F.itemId,
          sentence: jT(T),
          clicked_at: Date.now()
        }]
      }), u();
    }, g = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", S), n.addEventListener("scroll", g, { passive: !0 }), m.addEventListener("wheel", g, { passive: !0 }), document.addEventListener("keydown", g), () => {
      m.removeEventListener("click", S), n.removeEventListener("scroll", g), m.removeEventListener("wheel", g), document.removeEventListener("keydown", g);
    };
  }, [n, c, l, t, r, o, u]);
  const y = K(() => ({
    textMarks: c.size ? (S, { page: g, pane: m }) => {
      const w = m === "translated" ? l.get(g) : null;
      return w ? HT(S, w) : [];
    } : void 0,
    book: c.size ? { words: (S, g) => g === "translated" ? l.get(S) ?? null : null } : void 0
  }), [c, l]);
  return ot(y), d ? /* @__PURE__ */ h(JT, { ...d }) : null;
}
const ZT = { id: "study", title: "学习版（点词看意思）", Component: GT };
function QT() {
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
const eE = 4e3;
function tE(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Jr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? Qe(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function nE(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Oe}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(De) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Jr(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = tE(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function rE(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = ba(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return da({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function oE(e, t, { put: n, teachBlocked: r }) {
  var f, y;
  const o = { key: "whiteboard", label: "放上白板", icon: Il }, s = zt();
  if (s) {
    const S = s.text.slice(0, eE), g = (f = cr()[0]) == null ? void 0 : f.rects[0], m = g ? co(e.regions, e.metadata, s.pane, s.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, w = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, v = (b) => {
      var p, k;
      (k = (p = globalThis.getSelection) == null ? void 0 : p.call(globalThis)) == null || k.removeAllRanges(), n(b);
    };
    return [
      { ...o, onSelect: () => v({ kind: "quote", text: S, source: w }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: S, source: w }) }
    ];
  }
  const a = nE(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((y = ba(i, e.metadata, c)) == null ? void 0 : y.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => rE(e, i, c), d = qe(i) === "formula" ? wl(th(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const sE = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, aE = pn(() => import("./ReaderWhiteboardPanel-DY66Vexv.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Is = { id: "whiteboard", label: "白板", short: "白板", Icon: Il, needsJob: !1 };
function iE() {
  const e = je(), t = e.activePanel === Is.id, n = ma(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = K(() => QT(), [r]), d = K(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = $((x) => {
    u.put(x), l(Is.id);
  }, [u, l]), [y, S] = N(!1), g = $(() => S(!1), []);
  O(() => {
    t || S(!1);
  }, [t]);
  const m = ({ page: x, pane: R, region: A, canvas: I }) => {
    S(!1), f({ kind: "picture", source: { page: x, pane: R }, picture: () => da({ ...i, loadTranslated: c.loadPdf }, { page: x, pane: R, region: A, canvas: I }) });
  }, w = K(() => ({
    onCrop: () => S(!0),
    ...t && sE() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, b] = N(""), p = $((x) => oE({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, x, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), k = K(() => ({ menuItems: p, takesPointer: y }), [p, y]);
  if (ot(k), !n) return null;
  const E = /* @__PURE__ */ h(or, { fallback: null, children: /* @__PURE__ */ h(aE, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: w, onUnsaved: b }) });
  return /* @__PURE__ */ L(Ie, { children: [
    e.panelHost ? yn(E, e.panelHost) : E,
    y ? /* @__PURE__ */ h(ed, { then: "放上白板", onDone: m, onCancel: g }) : null,
    v && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const cE = {
  id: "whiteboard",
  title: "白板",
  Component: iE,
  panels: [Is]
}, lE = 250;
function uE({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), a = _(null), i = _({ index: t, primaryPane: n, follow: r });
  return i.current = { index: t, primaryPane: n, follow: r }, O(() => {
    if (!e) return;
    const c = (S) => {
      var g, m;
      return (m = (g = S.target) == null ? void 0 : g.closest) == null ? void 0 : m.call(g, `.${_d}`);
    }, l = () => {
      a.current != null && window.clearTimeout(a.current), a.current = null;
    }, u = (S) => {
      var v;
      const g = c(S);
      if (!g) return;
      const m = i.current.index.get(g.getAttribute(Es) || "");
      if (!m) return;
      const w = ((v = g.closest("[data-reader-pane]")) == null ? void 0 : v.getAttribute("data-reader-pane")) || i.current.primaryPane;
      l(), a.current = window.setTimeout(() => {
        const b = g.getBoundingClientRect();
        s({ target: m, pane: w, anchor: { left: b.left, top: b.top, right: b.right, bottom: b.bottom } });
      }, lE);
    }, d = (S) => {
      const g = c(S);
      !g || g.contains(S.relatedTarget) || (l(), s(null));
    }, f = (S) => {
      var v, b;
      const g = c(S);
      if (!g || S.button !== 0 || S.metaKey || S.ctrlKey || S.shiftKey || `${((v = window.getSelection) == null ? void 0 : v.call(window)) || ""}`.trim()) return;
      const m = i.current.index.get(g.getAttribute(Es) || "");
      if (!m) return;
      S.preventDefault(), S.stopPropagation(), l(), s(null);
      const w = ((b = g.closest("[data-reader-pane]")) == null ? void 0 : b.getAttribute("data-reader-pane")) || i.current.primaryPane;
      i.current.follow(m, w);
    }, y = () => {
      l(), s(null);
    };
    return e.addEventListener("pointerover", u), e.addEventListener("pointerout", d), e.addEventListener("click", f, !0), e.addEventListener("scroll", y, { passive: !0 }), () => {
      l(), e.removeEventListener("pointerover", u), e.removeEventListener("pointerout", d), e.removeEventListener("click", f, !0), e.removeEventListener("scroll", y);
    };
  }, [e]), o;
}
const dE = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function fE() {
  const e = je(), t = K(() => WS(e.regions), [e.regions]), { jumpToBlock: n } = e, r = $((a, i) => n(a.itemId, i, "引用"), [n]), o = uE({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => VS(a, t) : void 0,
    shortcuts: dE
  }), [t]);
  return ot(s), o ? /* @__PURE__ */ h(nT, { preview: o, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null;
}
const hE = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: fE }, Tc = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Wd = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, mE = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function pE(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Oo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ct(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? pE(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ft(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ec(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function gE(e) {
  return e.role === "reviewer" ? `审校${Oo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Oo(e.range)}` : `翻译${Oo(e.range)}`;
}
function yE(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Wd[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return ct({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: gE(l) }, r, o, (y) => ft(
        y,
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ct(s, r, o, (u) => ft(u, n, `${mE[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ec(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ct(s, r, o.slice(0, 1), (l) => ft(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ec(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function bE(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function wE(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const vE = Wd, kE = 1800;
function SE() {
  let e = Tc, t = [];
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
      a && t.push(s), e = yE(e, s), o();
    },
    finish() {
      e = bE(e), o();
    },
    reset(s = !0) {
      e = Tc, s || (t = []), o();
    },
    recorded: () => t
  };
}
function TE(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), kE) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Kd(e, t) {
  return Xt(e.subscribe, () => e.get().pages[t]);
}
function EE(e) {
  return Xt(e.subscribe, e.get);
}
function ME({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => SE(), [r]), s = Xt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = _(null), [y, S] = N("");
  O(() => {
    n && S(r);
  }, [n, r]);
  const g = y === r;
  O(() => {
    if (!e || !t || !g) return;
    const w = new AbortController();
    return e.stream(t, { signal: w.signal, onEvent: (v) => o.push(v) }).then(() => {
      w.signal.aborted || o.finish();
    }, () => {
    }), () => w.abort();
  }, [e, t, g, o]), O(() => {
    if (!s || !t) return;
    const w = Ol();
    if (!w) return;
    const v = new AbortController();
    return w.fetchLayout(t, { signal: v.signal }).then(
      (b) => l(new Map(b.pages.map((p) => [p.page_idx, p]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), O(() => () => {
    var w;
    return (w = f.current) == null ? void 0 : w.call(f);
  }, [o]);
  const m = $((w) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = TE(o, w, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const xE = 58, RE = 96, PE = 720;
function IE(e) {
  const [t, n] = N(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= PE ? RE : xE;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function NE({ trace: e, shellEl: t, total: n }) {
  const r = EE(e.store), o = IE(t), [s, a] = N(0);
  if (O(() => {
    r.counts.terms && a((y) => y + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const y of Object.values(r.pages))
    for (const S of Object.values(y.items)) (S.status === "done" || S.status === "skipped" || S.status === "kept") && (i += 1);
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
                /* @__PURE__ */ h(Ph, { ...Zr, "aria-hidden": !0 }),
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
const AE = 45, _E = 0.9;
function $E() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function LE(e, t = !0) {
  const n = [...e], r = !t || $E() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = _(e), i = _(o);
  return O(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const y = (f - u) / 1e3;
      u = f;
      const S = c - i.current, g = Math.max(AE, S / _E);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * y))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Mc = {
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
function CE(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function OE({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = LE(e.draft, !n), o = { fontSize: `${t}px` };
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
function DE({ item: e, onClose: t }) {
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
function BE({ store: e, pageIdx: t }) {
  const n = Kd(e, t);
  if (!n) return null;
  const { done: r, active: o } = wE(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${vE[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function FE({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && CE(t) ? /* @__PURE__ */ h(OE, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(Q, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Mc.skipped} · ${t.note}` : Mc[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(DE, { item: t, onClose: () => o(null) }) : null
  ] });
}
function zE({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Kd(e, o), [a, i] = N(null), c = _(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(FE, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(BE, { store: e, pageIdx: o })
  ] });
}
function HE() {
  const e = je(), t = K(() => {
    try {
      return tt().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = ME({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = K(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Ih,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: y }) => f === "source" && y ? /* @__PURE__ */ h(zE, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ot(l), o && s ? /* @__PURE__ */ h(NE, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const UE = { id: "translation-trace", title: "翻译过程", Component: HE }, ho = [sS, cS, wk, Rk, hE, dT, ZT, Dk, z0, BS, cE, UE, qk, AT];
function wa(e = ho) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i = !1 }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a, outside: i })));
}
function jE(e, t = ho) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function qE(e) {
  const t = Ve(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ie, { children: (e.tabs ?? wa()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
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
function WE(e) {
  const t = Ve(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = wa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: y, onClick: S }) => /* @__PURE__ */ L(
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
          y ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: y }) : null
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
function KE(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function XE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function VE(e) {
  return e / 100 * window.innerHeight;
}
function YE(e) {
  return e / 100 * window.innerWidth;
}
function JE(e) {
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
  const [o, s] = JE(n);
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
      r = XE(t, o);
      break;
    }
    case "em": {
      r = KE(t, o);
      break;
    }
    case "vh": {
      r = VE(o);
      break;
    }
    case "vw": {
      r = YE(o);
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
function Ns(e) {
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
function As(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? GE : ZE
  );
}
function GE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function ZE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Xd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Vd(e, t) {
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
function QE({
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
    const { x: i, y: c } = Vd(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Be(o, "No rect found"), o;
}
let Mr;
function eM() {
  return Mr === void 0 && (typeof matchMedia == "function" ? Mr = !!matchMedia("(pointer:coarse)").matches : Mr = !1), Mr;
}
function Yd(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = As(
    n,
    Array.from(t.children).filter(Xd).map((S) => ({ element: S }))
  ).map(({ element: S }) => S), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, y = [];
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
          (w) => w.element === g
        );
        if (m) {
          if (f) {
            const w = f.element.getBoundingClientRect(), v = g.getBoundingClientRect();
            let b;
            if (c) {
              const p = n === "horizontal" ? new DOMRect(
                w.right,
                w.top,
                0,
                w.height
              ) : new DOMRect(
                w.left,
                w.bottom,
                w.width,
                0
              ), k = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (y.length) {
                case 0: {
                  b = [
                    p,
                    k
                  ];
                  break;
                }
                case 1: {
                  const E = y[0], x = QE({
                    orientation: n,
                    rects: [w, v],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  b = [
                    E,
                    x === w ? k : p
                  ];
                  break;
                }
                default: {
                  b = y;
                  break;
                }
              }
            } else
              y.length ? b = y : b = [
                n === "horizontal" ? new DOMRect(
                  w.right,
                  v.top,
                  v.left - w.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  w.bottom,
                  v.width,
                  v.top - w.bottom
                )
              ];
            for (const p of b) {
              let k = "width" in p ? p : p.element.getBoundingClientRect();
              const E = eM() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
          c = !1, f = m, y = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (w) => w.element === g
        );
        m ? y.push(m) : (f = void 0, y = []);
      } else
        c = !0;
  }
  return a;
}
var Nt;
class Jd {
  constructor() {
    ja(this, Nt, {});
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
    qa(this, Nt, {});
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
const va = new Jd();
function jt() {
  return cn;
}
function tM(e) {
  return va.addListener("change", e);
}
function nM(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, va.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, va.emit("change", {
    prev: t,
    next: e
  });
}
const rM = (e) => e, Do = () => {
}, Gd = 1, Zd = 2, Qd = 4, ef = 8, xc = 3, Rc = 12;
let xr;
function Pc() {
  return xr === void 0 && (xr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (xr = !0)), xr;
}
function oM({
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
        if (e && Pc()) {
          const s = (e & Gd) !== 0, a = (e & Zd) !== 0, i = (e & Qd) !== 0, c = (e & ef) !== 0;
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
    return Pc() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ic = /* @__PURE__ */ new WeakMap();
function ka(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ic.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = oM({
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
  Ic.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let mt = /* @__PURE__ */ new Map();
const tf = new Jd();
function sM(e) {
  mt = new Map(mt), mt.delete(e);
}
function Nc(e, t) {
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
function Sa(e, t) {
  return tf.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Rt(e, t, n) {
  const r = mt.get(e);
  mt = new Map(mt), mt.set(e, t), tf.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function nf(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ka(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Ot(r.group.id, !0);
        Rt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ac(e) {
  e.defaultPrevented || nf(e.currentTarget);
}
function aM(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Vd(n, s.rect);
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
function iM(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function cM(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Lc(e),
    b: Lc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Be(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: $c(_c(n.a)),
    b: $c(_c(n.b))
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
const lM = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function uM(e) {
  const t = getComputedStyle(rf(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function dM(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || uM(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || lM.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function _c(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Be(n, "Missing node"), dM(n)) return n;
  }
  return null;
}
function $c(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Lc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = rf(e);
  return t;
}
function rf(e) {
  const { parentNode: t } = e;
  return iM(t) ? t.host : t;
}
function fM(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function hM({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Xd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (cM(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (fM(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Ta(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Yd(o), a = aM(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && hM({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function mM(e, t) {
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
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = m;
        if (v) {
          const p = i[g];
          if (Be(
            p != null,
            `Previous layout not found for panel index ${g}`
          ), Ye(p, w)) {
            const k = b - p;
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
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = m;
        if (v) {
          const p = i[g];
          if (Be(
            p != null,
            `Previous layout not found for panel index ${g}`
          ), Ye(p, b)) {
            const k = p - w;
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
      const w = i[g], { collapsible: v, collapsedSize: b, minSize: p } = m;
      if (v && ht(w, p) < 0)
        if (e > 0) {
          const k = p - b, E = k / 2, x = w + e;
          ht(x, p) < 0 && (e = ht(e, E) <= 0 ? 0 : k);
        } else {
          const k = p - b, E = 100 - k / 2, x = w - e;
          ht(x, p) < 0 && (e = ht(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, w = 0;
    for (; ; ) {
      const b = i[m];
      Be(
        b != null,
        `Previous layout not found for panel index ${m}`
      );
      const p = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: b,
        size: 100
      }) - b;
      if (w += p, m += g, m < 0 || m >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(w));
    e = e < 0 ? 0 - v : v;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), w = i[g];
      Be(
        w != null,
        `Previous layout not found for panel index ${g}`
      );
      const v = w - m, b = sn({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: w,
        size: v
      });
      if (!Ye(w, b) && (f += w - b, l[g] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (mM(c, l))
    return o;
  {
    const g = e < 0 ? d : u, m = i[g];
    Be(
      m != null,
      `Previous layout not found for panel index ${g}`
    );
    const w = m + f, v = sn({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: m,
      size: w
    });
    if (l[g] = v, !Ye(v, w)) {
      let b = w - v, p = e < 0 ? d : u;
      for (; p >= 0 && p < n.length; ) {
        const k = l[p];
        Be(
          k != null,
          `Previous layout not found for panel index ${p}`
        );
        const E = k + b, x = sn({
          overrideDisabledPanels: a,
          panelConstraints: n[p],
          prevSize: k,
          size: E
        });
        if (Ye(k, x) || (b -= x - k, l[p] = x), Ye(b, 0))
          break;
        e > 0 ? p-- : p++;
      }
    }
  }
  const y = Object.values(l).reduce(
    (g, m) => m + g,
    0
  );
  if (!Ye(y, 100, 0.1))
    return o;
  const S = Object.keys(o);
  return l.reduce((g, m, w) => (g[S[w]] = m, g), {});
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
function of({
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
        groupSize: y,
        separatorToPanels: S
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: y,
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
    const f = s(), y = l.findIndex((m) => m.id === t), S = y === 0, g = y === l.length - 1;
    if (g && c < f && (S || l.slice(0, y).every((m, w) => {
      const v = d[w];
      return (v == null ? void 0 : v.collapsible) && Ye(v.collapsedSize, u[v.panelId]);
    }))) {
      const m = l.slice(0, y).reduce((w, v) => w + u[v.id], 0);
      return {
        ...u,
        [t]: Ze(100 - m)
      };
    }
    return Qn({
      delta: g ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [y - 1, y] : [y, y + 1],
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
      groupSize: y,
      layout: S,
      separatorToPanels: g
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: S,
      derivedPanelConstraints: d
    }), w = Wt({
      layout: m,
      panelConstraints: d
    });
    qt(S, w) || Rt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: y,
      layout: w,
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
        let y = d.expandToSize ?? u;
        y === 0 && (y = 1), i(y);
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
      }), y = Ze(f / d * 100);
      i(y);
    }
  };
}
function Cc(e) {
  if (e.defaultPrevented)
    return;
  const t = Yt();
  Ta(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = of({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Or(e) {
  const t = Yt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function sf({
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
  const n = Or(e), r = Ot(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Be(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Be(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = sf({ groupId: n.id }).getLayout(), c = Qn({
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
function Oc(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Or(t);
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
        const r = Or(t), o = Ot(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Be(c, "Matching separator not found");
        const l = i.get(c);
        Be(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Be(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], y = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Bt(t, y - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Or(t).separators.map(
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
function Dc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Yt(), n = Ta(e, t), r = /* @__PURE__ */ new Map();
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
function af({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: y } = u, { disableCursor: S } = u.mutableState;
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), w = o.get(u);
    if (!m || !w)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: b,
      groupSize: p,
      layout: k,
      separatorToPanels: E
    } = w;
    if (b && k && E) {
      const x = Qn({
        delta: g,
        initialLayout: m,
        panelConstraints: b,
        pivotIndices: l.panels.map((R) => y.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (qt(x, k)) {
        if (g !== 0 && !S)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Gd : Zd;
              break;
            }
            case "vertical": {
              i |= g < 0 ? Qd : ef;
              break;
            }
          }
      } else
        Rt(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: b,
          groupSize: p,
          layout: x,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & xc : c |= i & xc, t.movementY === 0 ? c |= a & Rc : c |= i & Rc, nM(c), ka(e);
}
function Bc(e) {
  const t = Yt(), n = jt();
  switch (n.state) {
    case "active":
      af({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Fc(e) {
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
      af({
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
      const s = Ta(e, n);
      s.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), ka(e.currentTarget);
      break;
    }
  }
}
function zc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Hc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || nf(e.currentTarget) && e.preventDefault();
}
function Uc(e) {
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
function pM(e, t, n) {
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
function gM(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function yM({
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
        const y = f / 100 * n, S = Ze(
          y / t * 100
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
function bM(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const tn = /* @__PURE__ */ new Map();
function wM(e) {
  let t = !0;
  Be(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((S) => {
    for (const g of S) {
      const { borderBoxSize: m, target: w } = g;
      if (w === e.element) {
        if (t) {
          const v = hn({ group: e });
          if (v === 0)
            return;
          const b = Ot(e.id);
          if (!b)
            return;
          const p = Ns(e), k = b.defaultLayoutDeferred ? Uc(p) : b.layout, E = yM({
            group: e,
            nextGroupSize: v,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), x = Wt({
            layout: E,
            panelConstraints: p
          });
          if (!b.defaultLayoutDeferred && qt(b.layout, x) && gM(
            b.derivedPanelConstraints,
            p
          ) && b.groupSize === v)
            return;
          Rt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: p,
            groupSize: v,
            layout: x,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        pM(e, w, m);
    }
  });
  s.observe(e.element), e.panels.forEach((S) => {
    Be(
      !r.has(S.id),
      `Panel ids must be unique; id "${S.id}" was used more than once`
    ), r.add(S.id), S.onResize && s.observe(S.element);
  });
  const a = hn({ group: e }), i = Ns(e), c = e.panels.map(({ id: S }) => S).join(",");
  let l = e.mutableState.defaultLayout;
  l && (bM(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Uc(i), d = Wt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  tn.set(
    f,
    (tn.get(f) ?? 0) + 1
  );
  const y = /* @__PURE__ */ new Map();
  return Yd(e).forEach((S) => {
    S.separator && y.set(S.separator, S.panels);
  }), Rt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: y
  }), e.separators.forEach((S) => {
    Be(
      !o.has(S.id),
      `Separator ids must be unique; id "${S.id}" was used more than once`
    ), o.add(S.id), S.element.addEventListener("keydown", Oc);
  }), tn.get(f) === 1 && (f.addEventListener("contextmenu", Ac, !0), f.addEventListener("dblclick", Cc, !0), f.addEventListener("pointerdown", Dc, !0), f.addEventListener("pointerleave", Bc), f.addEventListener("pointermove", Fc), f.addEventListener("pointerout", zc), f.addEventListener("pointerup", Hc, !0)), function() {
    t = !1, tn.set(
      f,
      Math.max(0, (tn.get(f) ?? 0) - 1)
    ), sM(e), e.separators.forEach((S) => {
      S.element.removeEventListener("keydown", Oc);
    }), tn.get(f) || (f.removeEventListener(
      "contextmenu",
      Ac,
      !0
    ), f.removeEventListener(
      "dblclick",
      Cc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Dc,
      !0
    ), f.removeEventListener("pointerleave", Bc), f.removeEventListener("pointermove", Fc), f.removeEventListener("pointerout", zc), f.removeEventListener("pointerup", Hc, !0)), s.disconnect();
  };
}
function vM() {
  const [e, t] = N({}), n = $(() => t({}), []);
  return [e, n];
}
function Ea(e) {
  const t = yl();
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
function Ma(...e) {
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
function xa(e) {
  const t = _({ ...e });
  return Jt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const cf = Kt(null);
function kM(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: rM
  });
  Ds(t, () => n.current, []), Jt(() => {
    Object.assign(
      n.current,
      sf({ groupId: e })
    );
  });
}
function lf({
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
  ...y
}) {
  const S = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = jn((T) => {
    qt(S.current.onLayoutChange, T) || (S.current.onLayoutChange = T, c == null || c(T));
  }), m = jn(
    (T, M) => {
      qt(S.current.onLayoutChanged, T) || (S.current.onLayoutChanged = T, l == null || l(T, { isUserInteraction: M }));
    }
  ), w = Ea(i), v = _(null), [b, p] = vM(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Ma(v, s);
  kM(w, a);
  const x = jn(
    (T, M) => {
      const P = jt(), C = Nc(T), B = Ot(T);
      if (B) {
        let F = !1;
        switch (P.state) {
          case "active": {
            F = P.hitRegions.some(
              (H) => H.group === C
            );
            break;
          }
        }
        return {
          flexGrow: B.layout[M] ?? 1,
          pointerEvents: F ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), R = xa({
    defaultLayout: n,
    disableCursor: r
  }), A = K(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: x,
      id: w,
      orientation: u,
      registerPanel: (T) => {
        const M = k.current;
        return M.panels = As(u, [
          ...M.panels,
          T
        ]), p(), () => {
          M.panels = M.panels.filter(
            (P) => P !== T
          ), p();
        };
      },
      registerSeparator: (T) => {
        const M = k.current;
        return M.separators = As(u, [
          ...M.separators,
          T
        ]), p(), () => {
          M.separators = M.separators.filter(
            (P) => P !== T
          ), p();
        };
      },
      updatePanelProps: (T, { disabled: M }) => {
        const P = k.current.panels.find(
          (F) => F.id === T
        );
        P && (P.panelConstraints.disabled = M);
        const C = Nc(w), B = Ot(w);
        C && B && Rt(C, {
          ...B,
          derivedPanelConstraints: Ns(C)
        });
      },
      updateSeparatorProps: (T, {
        disabled: M,
        disableDoubleClick: P
      }) => {
        const C = k.current.separators.find(
          (B) => B.id === T
        );
        C && (C.disabled = M, C.disableDoubleClick = P);
      }
    }),
    [x, w, p, u, R]
  ), I = _(null);
  return Jt(() => {
    const T = v.current;
    if (T === null)
      return;
    const M = k.current;
    let P;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === M.panels.length) {
      P = {};
      for (const J of M.panels) {
        const te = R.defaultLayout[J.id];
        te !== void 0 && (P[J.id] = te);
      }
    }
    const C = {
      disabled: !!o,
      element: T,
      id: w,
      mutableState: {
        defaultLayout: P,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    I.current = C;
    const B = wM(C), { defaultLayoutDeferred: F, derivedPanelConstraints: H, layout: j } = Ot(C.id, !0);
    !F && H.length > 0 && (g(j), m(j, !1));
    const X = Sa(w, (J) => {
      const { defaultLayoutDeferred: te, derivedPanelConstraints: re, layout: se } = J.next;
      if (te || re.length === 0)
        return;
      const we = C.panels.map(({ id: fe }) => fe).join(",");
      C.mutableState.layouts[we] = se, re.forEach((fe) => {
        if (fe.collapsible) {
          const { layout: Ae } = J.prev ?? {};
          if (Ae) {
            const ae = Ye(
              fe.collapsedSize,
              se[fe.panelId]
            ), ce = Ye(
              fe.collapsedSize,
              Ae[fe.panelId]
            );
            ae && !ce && (C.mutableState.expandedPanelSizes[fe.panelId] = Ae[fe.panelId]);
          }
        }
      });
      const ve = jt().state !== "active";
      g(se), ve && m(se, J.isUserInteraction);
    });
    return () => {
      I.current = null, B(), X();
    };
  }, [
    o,
    w,
    m,
    g,
    u,
    b,
    R
  ]), O(() => {
    const T = I.current;
    T && (T.mutableState.defaultLayout = n, T.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(cf.Provider, { value: A, children: /* @__PURE__ */ h(
    "div",
    {
      ...y,
      className: t,
      "data-group": !0,
      "data-testid": w,
      id: w,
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
lf.displayName = "Group";
function Ra() {
  const e = Mt(cf);
  return Be(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function SM(e, t) {
  const { id: n } = Ra(), r = _({
    collapse: Do,
    expand: Do,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Do
  });
  Ds(t, () => r.current, []), Jt(() => {
    Object.assign(
      r.current,
      of({ groupId: n, panelId: e })
    );
  });
}
function _s({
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
  style: y,
  ...S
}) {
  const g = !!c, m = Ea(c), w = xa({
    disabled: s
  }), v = _(null), b = Ma(v, a), {
    getPanelStyles: p,
    id: k,
    orientation: E,
    registerPanel: x,
    updatePanelProps: R
  } = Ra(), A = d !== null, I = jn(
    (C, B, F) => {
      d == null || d(C, c, F);
    }
  );
  Jt(() => {
    const C = v.current;
    if (C !== null) {
      const B = {
        element: C,
        id: m,
        idIsStable: g,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: A ? I : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: w.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return x(B);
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
    I,
    x,
    w
  ]), O(() => {
    R(m, { disabled: s });
  }, [s, m, R]), SM(m, f);
  const T = () => {
    const C = p(k, m);
    if (C)
      return JSON.stringify(C);
  }, M = Xt(
    (C) => Sa(k, C),
    T,
    T
  );
  let P;
  return M ? P = JSON.parse(M) : o !== void 0 ? P = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : P = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...S,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: b,
      style: {
        ...TM,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...P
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
            ...y,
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
_s.displayName = "Panel";
const TM = {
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
function EM({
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
function uf({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Ea(s), l = xa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, y] = N("inactive"), [S, g] = N(!1), m = _(null), w = Ma(m, o), {
    disableCursor: v,
    id: b,
    orientation: p,
    registerSeparator: k,
    updateSeparatorProps: E
  } = Ra(), x = p === "horizontal" ? "vertical" : "horizontal";
  Jt(() => {
    const I = m.current;
    if (I !== null) {
      const T = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: I,
        id: c
      }, M = k(T), P = tM(
        (B) => {
          y(
            B.next.state !== "inactive" && B.next.hitRegions.some(
              (F) => F.separator === T
            ) ? B.next.state : "inactive"
          );
        }
      ), C = Sa(
        b,
        (B) => {
          const { derivedPanelConstraints: F, layout: H, separatorToPanels: j } = B.next, X = j.get(T);
          if (X) {
            const J = X[0], te = X.indexOf(J);
            d(
              EM({
                layout: H,
                panelConstraints: F,
                panelId: J.id,
                panelIndex: te
              })
            );
          }
        }
      );
      return () => {
        P(), C(), M();
      };
    }
  }, [b, c, k, l]), O(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let R;
  n && !v && (R = "not-allowed");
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
      ref: w,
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
uf.displayName = "Separator";
const Pa = 30, Ia = 65, er = 50, MM = 100 - Ia, xM = 100 - Pa;
function RM(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ia, Math.max(Pa, t)) : er;
}
function Na(e) {
  return 100 - e;
}
function nn(e) {
  return `${e}%`;
}
const Aa = "reader-document", tr = "reader-assistant", df = "retainpdf.reader.ai-split-layout.v1", PM = {
  [Aa]: Na(er),
  [tr]: er
};
function _a(e) {
  const t = RM(e == null ? void 0 : e[tr]);
  return {
    [Aa]: Na(t),
    [tr]: t
  };
}
function IM() {
  try {
    const e = JSON.parse(localStorage.getItem(df) || "null");
    return _a(e);
  } catch {
    return PM;
  }
}
function NM(e) {
  try {
    localStorage.setItem(df, JSON.stringify(_a(e)));
  } catch {
  }
}
function Bo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = _a(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[tr]}vw`
  );
}
function AM() {
  const e = _(null), [t] = N(IM);
  _e(() => {
    const o = e.current;
    return Bo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = $((o) => {
    Bo(e.current, o);
  }, []), r = $((o, s) => {
    Bo(e.current, o), s.isUserInteraction && NM(o);
  }, []);
  return /* @__PURE__ */ L(
    lf,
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
          _s,
          {
            id: Aa,
            defaultSize: nn(Na(er)),
            minSize: nn(MM),
            maxSize: nn(xM)
          }
        ),
        /* @__PURE__ */ h(
          uf,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          _s,
          {
            id: tr,
            defaultSize: nn(er),
            minSize: nn(Pa),
            maxSize: nn(Ia)
          }
        )
      ]
    }
  );
}
function _M({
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
function $M({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(_M, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Ie, { children: [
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
function LM(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function CM(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function OM() {
  const [e, t] = N(!1), n = yl(), r = _(null), o = Vt(), s = K(() => [...jg, ...$w(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || LM(i.target)) return;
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
        children: /* @__PURE__ */ h(Nl, { ...xe, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: CM(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const DM = ["source", "sideBySide", "translated"], BM = { source: "", translated: "", sideBySide: "" };
function FM(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Dr(e.sourceUrl), n = Dr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return sm({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function zM(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? FM(e) : BM,
    [e]
  ), o = K(
    () => DM.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = $(async (a) => {
    if (!e) return;
    const i = Dr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? om(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await am(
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
        im(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const HM = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function UM(e) {
  const t = Ve(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = zM(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = Vf[i], l = Dr(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : Yf(i, r);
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
          /* @__PURE__ */ h(Nh, { ...xe, "aria-hidden": !0 }),
          /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
              "下载",
              HM[i],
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
const jM = "retainpdf:reader:bookmarks:v1:", qM = 200;
function $a() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ff(e) {
  const t = `${e || ""}`.trim();
  return t ? `${jM}${t}` : "";
}
function WM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function qn(e, t = $a()) {
  const n = ff(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = WM(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const $s = /* @__PURE__ */ new Set();
function KM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return $s.add(n), () => {
    $s.delete(n);
  };
}
function Ls(e, t, n) {
  const r = ff(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, qM);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...$s]) s(e);
  return o;
}
function XM(e, t, n = "", { storage: r = $a(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = qn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Ls(e, s.filter((i) => i.page !== a), r) : Ls(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function VM(e, t, n = $a()) {
  return Ls(e, qn(e, n).filter((r) => r.page !== t), n);
}
function hf(e, t) {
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
function mo(e, t) {
  const [n, r] = N(() => qn(e));
  O(() => (r(qn(e)), KM(e, () => r(qn(e)))), [e]);
  const o = $((a) => {
    r(XM(e, a, hf(t, a)));
  }, [e, t]), s = $((a) => r(VM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function YM({ filled: e }) {
  return e ? /* @__PURE__ */ h(Ah, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(_h, { ...xe, "aria-hidden": !0 });
}
function JM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = mo(e, o);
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
      children: /* @__PURE__ */ h(YM, { filled: l })
    }
  ) });
}
const jc = ["ask", "annotations"];
function GM(e) {
  const t = (n) => {
    const r = jc.indexOf(n.id);
    return r < 0 ? jc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const nr = Kt(null), ZM = ["ink", "ask"];
function Wn({
  place: e,
  active: t = null,
  extensions: n = ho,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? GM(n) : n, [i, c] = N(null), l = Vt(), u = Mt(nr), d = e === "compare" || u == null ? void 0 : u.part, f = (v) => !d || d === "list" || !!o || ZM.includes(v) === (d === "bar"), y = (v) => {
    var b;
    return (((b = l.find((p) => p.id === v)) == null ? void 0 : b.contribution.toolbarItems) ?? []).filter((p) => (p.place ?? "side") === e && !(r != null && r.includes(p.key)) && (!o || o.includes(p.key)) && f(p.key));
  }, S = () => c(null), g = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const b of y(v)) {
        if (`${v}:${b.key}:popup` === i && b.popup) return b.popup(S);
        if (`${v}:${b.key}:dropdown` === i && b.dropdown) return b.dropdown(S);
      }
    return null;
  })(), m = _(null);
  O(() => {
    if (!i) return;
    const v = (p) => {
      var k;
      (k = m.current) != null && k.contains(p.target) || S();
    }, b = (p) => {
      p.key === "Escape" && S();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", b), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", b);
    };
  }, [i]);
  const w = a.map((v) => {
    const b = y(v.id), p = e === "side" && !o ? wa([v]).filter(({ outside: k }) => !d || d === "list" || k === (d === "bar")) : [];
    return !b.length && !p.length ? null : /* @__PURE__ */ L(Yr, { children: [
      b.map((k) => {
        var R;
        const E = `${v.id}:${k.key}`, x = k.Icon;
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
                var A, I;
                if (k.popup) {
                  c((T) => T === `${E}:popup` ? null : `${E}:popup`);
                  return;
                }
                (A = k.onClick) == null || A.call(k), S(), (I = u == null ? void 0 : u.close) == null || I.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Jo, { ...Br, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(x, { ...xe, "aria-hidden": !0 })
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
              children: /* @__PURE__ */ h(Jo, { ...Br, "aria-hidden": !0 })
            }
          ) : null
        ] }, E);
      }),
      p.length ? /* @__PURE__ */ h(qE, { active: t, tabs: p, named: !!d && d !== "bar" }) : null
    ] }, v.id);
  }).filter(Boolean);
  return w.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    w,
    g ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: g }) : null
  ] }) : null;
}
function QM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function qc({ close: e, ...t }) {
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
        title: QM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h($h, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Lh, { ...xe, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Ch, { ...xe, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ex({ mode: e = "compare", ...t }) {
  var d;
  const n = Ve(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Dt, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : bp(r), i = s ? !s.shut && s.zoom > 0.86 : r > Kl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < no - 1e-3, l = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : l ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Q,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Ur(r, -1)),
        children: /* @__PURE__ */ h(xl, { ...xe, "aria-hidden": !0 })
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
        onClick: () => s ? s.onZoom(1) : o(Ur(r, 1)),
        children: /* @__PURE__ */ h(Rl, { ...xe, "aria-hidden": !0 })
      }
    )
  ] });
}
function tx({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  O(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(ou(l, n));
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
          Qr,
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
const nx = 14;
function rx(e, t, n) {
  return t + 2 * (Math.max(e, n) + nx);
}
function ox(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function sx(e, t) {
  const [n, r] = N(0), o = _([]);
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
    o.current[n] = rx(c("start"), c("center"), c("end")), r(ox(n, o.current, i.clientWidth));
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
const ax = 72, ix = 2e3, cx = 24, Wc = 0.08;
function lx(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Wc, right: o - (o - r) * Wc }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function ux(e) {
  return e >= cx ? !1 : e <= -40 ? !0 : null;
}
function dx(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(ir())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return lx({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function fx(e) {
  const [t, n] = N(!0), [r, o] = N(""), s = _({ near: !1, keyboard: !1, since: 0 });
  return O(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = s.current;
    c.since = performance.now();
    let l = i.getBoundingClientRect().bottom;
    const u = () => {
      l = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, y = !0;
    const S = (p) => {
      y = p, n(p);
    }, g = (p) => {
      const k = p.target;
      if (!(k instanceof HTMLElement) || !k.classList.contains(Ks)) return;
      const E = { top: k.scrollTop, height: k.scrollHeight }, x = d;
      if (d = E, !x || x.height !== E.height) return;
      const R = E.top - x.top;
      f = Math.sign(R) === Math.sign(f) ? f + R : R;
      const A = ux(f);
      A !== null && (A ? S(!0) : !c.near && !c.keyboard && performance.now() - c.since >= ix && (y && o(dx(a, i).join(" ")), S(!1)));
    }, m = (p) => {
      p.pointerType !== "touch" && (c.near = l - p.clientY < ax, c.near && S(!0));
    }, w = () => {
      c.near = !1;
    }, v = (p) => {
      c.keyboard = p.target instanceof Element && p.target.matches(":focus-visible"), c.keyboard && S(!0);
    }, b = () => {
      c.keyboard = !1;
    };
    return a.addEventListener("focusin", v), a.addEventListener("focusout", b), a.addEventListener("pointerdown", b), i.addEventListener("scroll", g, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", w), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", v), a.removeEventListener("focusout", b), a.removeEventListener("pointerdown", b), i.removeEventListener("scroll", g, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", w), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function hx(e) {
  var g;
  const t = Ve(), n = bn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (g = e.book) != null && g.on ? e.book : null, l = _(null), u = _(null), d = sx(l, c ? "book" : "pages"), { shown: f, covering: y } = fx(l), S = /* @__PURE__ */ h(ex, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, "data-revealed": f || c ? "true" : "false", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", "data-fades": y.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        JM,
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
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(zs, { ...xe, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(tx, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Ml, { ...xe, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(qc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? S : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", "data-fades": y.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(nr.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Mw, { children: (m) => /* @__PURE__ */ L(Ie, { children: [
        d > 1 ? S : null,
        /* @__PURE__ */ h(qc, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(nr.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h($t, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var w, v;
          m(), (v = (w = u.current) == null ? void 0 : w.querySelector("button")) == null || v.click();
        }, children: /* @__PURE__ */ h(Nl, { ...xe, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(OM, {}) })
    ] })
  ] });
}
function Kc(e) {
  var t, n;
  return Gl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function mx(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Kc(Ge(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Kc(Ge(e))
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
const Cs = "download-toast";
function px({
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
function gx(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Xo.dismiss(Cs);
    return;
  }
  Xo.custom(
    () => /* @__PURE__ */ h(px, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Cs, duration: 1 / 0 }
  );
}
function yx() {
  const e = $((t) => {
    t && (t.setState = gx, t.hide = () => Xo.dismiss(Cs));
  }, []);
  return /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h(ih, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Xc = { itemId: null, origin: null };
function bx() {
  let e = Xc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Xc : { itemId: n, origin: r };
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
const Vc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, wx = [];
function vx({
  open: e,
  onToggle: t,
  children: n
}) {
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ h(Q, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: "在全文搜索，书签（⌘F）", onClick: t, children: /* @__PURE__ */ h(Pl, { ...xe, "aria-hidden": !0 }) }),
    n
  ] });
}
function kx({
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
  notes: y
}) {
  var I;
  const S = ((I = Ve()) == null ? void 0 : I.regions) ?? wx, g = K(() => gy(S, a), [S, a]), m = a && y ? y.count(a) : 0, [w, v] = N(-1);
  O(() => v(-1), [a]);
  const b = _(null), p = _(null), k = _(n);
  k.current = n, O(() => {
    if (c) return;
    const T = (P) => {
      var B, F;
      const C = P.target;
      !C || (B = p.current) != null && B.contains(C) || (F = C.closest) != null && F.call(C, ".reader-finder-toggles, [data-finder-toggle]") || k.current();
    }, M = (P) => {
      P.key === "Escape" && k.current();
    };
    return document.addEventListener("pointerdown", T, !0), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", T, !0), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const E = _(null);
  O(() => {
    var T;
    e === "search" && ((T = b.current) == null || T.focus());
  }, [e, i]), O(() => {
    var T, M, P;
    e === "search" && w >= 0 && ((P = (M = (T = E.current) == null ? void 0 : T.querySelector('[aria-current="true"]')) == null ? void 0 : M.scrollIntoView) == null || P.call(M, { block: "nearest" }));
  }, [e, w]);
  const x = (T) => {
    const M = g[T];
    M && (v(T), r(M.itemId));
  }, R = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], A = R.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: p, className: "reader-finder", "data-finder-tab": A, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Vc[A]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: R.map((T) => /* @__PURE__ */ L(Q, { className: "reader-finder-tab", role: "tab", "aria-selected": A === T, onClick: () => t(T), children: [
        Vc[T],
        T === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, T)) }),
      /* @__PURE__ */ h(Q, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(Pt, { ...xe, "aria-hidden": !0 }) })
    ] }),
    A === "bookmarks" ? l : A === "visited" ? u : A === "issues" ? d : null,
    A !== "search" ? null : /* @__PURE__ */ L(Ie, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Qr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (T) => s(T.target.value),
            onKeyDown: (T) => {
              Tu(T.nativeEvent) || (T.key === "Enter" ? (T.preventDefault(), x(yy(w, g.length, T.shiftKey))) : T.key === "Escape" && (T.preventDefault(), c ? T.currentTarget.blur() : n())), T.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: g.length === 0 ? "没有找到" : `${w >= 0 ? `第 ${w + 1} / ` : ""}${g.length >= 200 ? "200+ 处，只列前 200 处" : `${g.length} 处`}${w < 0 ? "，回车跳到第一处" : ""}` }) : null,
        m ? /* @__PURE__ */ L(Q, { className: "reader-finder-notes", onClick: () => y == null ? void 0 : y.open(a), children: [
          "笔记里有 ",
          m,
          " 处"
        ] }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: E, className: "reader-finder-list", children: g.map((T, M) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(Q, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": M === w ? "true" : void 0, onClick: () => x(M), children: [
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
const Sx = { part: "bar" };
function Tx({ active: e, margins: t = !1, issues: n }) {
  const r = Ve(), o = _(null), s = ha(Vt()), a = wT(o, [r == null ? void 0 : r.userZoom, r == null ? void 0 : r.spread, r == null ? void 0 : r.mountSource, r == null ? void 0 : r.mountTranslated, r == null ? void 0 : r.shellWidth, !!(r != null && r.toggleDocDark)].join(), t && s), [i, c] = N(!1), l = K(() => ({ part: a ? "list" : "more", close: () => c(!1) }), [a]);
  return O(() => {
    if (!i) return;
    const u = () => c(!1), d = (y) => {
      var S;
      (S = o.current) != null && S.contains(y.target) || u();
    }, f = (y) => {
      y.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", d, !0), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d, !0), document.removeEventListener("keydown", f);
    };
  }, [i]), /* @__PURE__ */ L("div", { ref: o, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": a ? "true" : void 0, "data-open": i ? "true" : void 0, children: [
    a ? null : /* @__PURE__ */ h(nr.Provider, { value: Sx, children: /* @__PURE__ */ h(Wn, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      Q,
      {
        className: a ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: a ? "面板和下载" : "Markdown、白板、下载",
        "aria-expanded": i,
        "aria-pressed": i || !!e,
        onClick: () => c((u) => !u),
        children: a ? /* @__PURE__ */ h(zs, { ...xe, "aria-hidden": !0 }) : /* @__PURE__ */ h(vl, { ...xe, "aria-hidden": !0 })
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
          /* @__PURE__ */ h(nr.Provider, { value: l, children: /* @__PURE__ */ h(Wn, { place: "side", active: e }) }),
          n != null && n.count ? /* @__PURE__ */ h($t, { className: "reader-panel-toggle", name: `译文待改 ${n.count} 处`, onClick: n.open, children: /* @__PURE__ */ h(Sl, { ...xe, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(UM, {})
        ]
      }
    )
  ] });
}
const Yc = 4, Ex = 0.25;
function Mx(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Yc ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * Ex) && s.push(i);
  const a = s.filter((i) => i <= t + Yc).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const xx = 4e3;
function Rx({ next: e, onDone: t }) {
  const n = _(null);
  O(() => {
    const a = setTimeout(t, xx), i = (c) => {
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
function Px({ bar: e, onDone: t, ref: n }) {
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
          Q,
          {
            className: "reader-selection-action",
            title: md ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              pa(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Vo, { ...Ce, "aria-hidden": !0 }) : /* @__PURE__ */ h(Tl, { ...Ce, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Fs;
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
const Ix = ".textLayer", Jc = 8, Nx = 36, Gc = 56, Ax = 56, _x = 28, $x = 18, Lx = 54;
function mf(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Cx(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Ox(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Dx(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Zc(e, t) {
  const n = mf(e), r = n == null ? void 0 : n.closest(Ix), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Cx(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = Jv(Ox(c), a - i);
  if (!l) return null;
  const u = Dx(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Bx(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Zc(t.startContainer, "start"), r = Zc(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Fx(e, t, n) {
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
  const a = Mx(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - $x;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= Lx ? i : null;
}
function zx({ menuItemsAt: e }) {
  const t = _(null), n = _(!1), r = _(!1), o = _(0), s = _(e);
  s.current = e;
  const [a, i] = N(null), [c, l] = N(null), u = $(() => l(null), []), d = _(null), f = _(null), y = $(() => {
    var M;
    o.current = 0;
    const g = t.current;
    if (!g) return;
    const m = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null, w = rd(m), v = w.length && m ? Ut(mf(m.getRangeAt(0).startContainer)) : null, b = v ? w.flatMap((P) => v.project(P) ?? []) : w, p = v ? [] : b, k = g.getBoundingClientRect();
    for (; g.children.length > p.length; ) g.lastElementChild.remove();
    if (p.forEach((P, C) => {
      const B = g.children[C] ?? g.appendChild(document.createElement("div"));
      B.className = "reader-selection-band", B.style.left = `${P.left - k.left}px`, B.style.top = `${P.top - k.top}px`, B.style.width = `${P.right - P.left}px`, B.style.height = `${P.bottom - P.top}px`;
    }), !n.current) return;
    const E = zt(m);
    if (!E || !b.length) {
      n.current = !1, i(null);
      return;
    }
    const x = b[0], R = b[b.length - 1], A = (Math.min(...b.map((P) => P.left)) + Math.max(...b.map((P) => P.right))) / 2 - k.left, I = x.top - k.top - Jc - Nx, T = v ? null : Fx(E.layer, x.left, f);
    i((P) => {
      var H;
      const C = P && P.text === E.text ? P.actions : s.current({
        target: E.layer,
        clientX: (w[0].left + w[0].right) / 2,
        clientY: (w[0].top + w[0].bottom) / 2,
        page: E.page
      }).filter((j) => j.inSelectionBar), B = T !== null;
      let F = { left: 0, top: 0 };
      if (B) {
        const j = (C.length + 1) * _x, X = (x.top + x.bottom) / 2 - k.top;
        F = { left: T - k.left, top: Math.min(Math.max(X - j / 2, Gc), k.height - j - Ax) };
      } else {
        const j = ((H = d.current) == null ? void 0 : H.offsetWidth) || 220;
        F = { left: Math.min(Math.max(A, j / 2 + 8), k.width - j / 2 - 8), top: I >= Gc ? I : R.bottom - k.top + Jc };
      }
      return P && P.text === E.text && P.aside === B && Math.abs(P.left - F.left) < 0.5 && Math.abs(P.top - F.top) < 0.5 ? P : { aside: B, ...F, text: E.text, page: E.page, pane: E.pane, actions: C };
    });
  }, []), S = $(() => {
    o.current || (o.current = requestAnimationFrame(y));
  }, [y]);
  return O(() => {
    const g = t.current, m = g == null ? void 0 : g.parentElement, w = g == null ? void 0 : g.closest(`.${ql}`);
    if (!g || !m) return;
    const v = () => {
      w && delete w.dataset.selectPane;
    }, b = (x) => {
      var I, T, M;
      const R = x.target;
      if (R && ((I = d.current) != null && I.contains(R))) return;
      n.current = !1, i(null);
      const A = (M = (T = R == null ? void 0 : R.closest) == null ? void 0 : T.call(R, `[${Oe}][${De}]`)) == null ? void 0 : M.getAttribute(De);
      r.current = !!(A || Ut(R)) && x.button === 0, w && A && x.button === 0 && (w.dataset.selectPane = A);
    }, p = (x) => {
      var I;
      v();
      const R = r.current;
      if (r.current = !1, x.button !== 0 || !R) return;
      const A = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null;
      zt(A) && (Bx(A), n.current = !0, S());
    }, k = (x) => {
      const R = zt();
      !R || !x.clipboardData || (x.clipboardData.setData("text/plain", R.text), x.preventDefault(), oo({ text: R.text, page: R.page, pane: R.pane }));
    }, E = (x) => {
      x.key === "Escape" && n.current && (x.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", b, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", S), document.addEventListener("copy", k), document.addEventListener("keydown", E), m.addEventListener("scroll", S, { capture: !0, passive: !0 }), window.addEventListener("resize", S), () => {
      v(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", b, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", S), document.removeEventListener("copy", k), document.removeEventListener("keydown", E), m.removeEventListener("scroll", S, { capture: !0 }), window.removeEventListener("resize", S);
    };
  }, [S]), /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      Px,
      {
        ref: d,
        bar: a,
        onDone: (g) => {
          n.current = !1, i(null), l(g.then ? { aside: a.aside, left: a.left, top: a.top, action: g.then } : null);
        }
      }
    ) : null,
    c && !a ? /* @__PURE__ */ h(Rx, { next: c, onDone: u }) : null
  ] });
}
function Hx(e) {
  const [t, n] = N([]);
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
function Ux(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const jx = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, qx = ["failed", "content", "layout"];
function Wx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Kx(e, t, n) {
  const r = Hx(e), [o, s] = N(-1);
  O(() => s(-1), [r]);
  const a = $((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || Wx(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: y } = i.current, S = Ux(u, d, f, l.shiftKey);
      S < 0 || (l.preventDefault(), y(S));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function Xx({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = qe(a), c = Bs(a, r), l = [];
  return o && ro(i) && l.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), c && l.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      pu(c).then((u) => {
        u && oo({ text: c, page: n, pane: r });
      });
    }
  }), s && l.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), l;
}
function Vx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Yx(e) {
  var r, o;
  if (e.shiftKey || Vx(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ks}`)) && !Ut(t)) return null;
  const n = Number((o = (r = Zn(e).target) == null ? void 0 : r.closest(`[${Oe}]`)) == null ? void 0 : o.getAttribute(Oe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const Jx = [];
function Gx({
  menu: e,
  onClose: t,
  blockActions: n = Jx,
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
    o.map((l) => /* @__PURE__ */ h(Yr, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function Zx({ edit: e }) {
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
const pf = "retainpdf:reader:doc-theme:v1", Qc = "data-reader-doc";
function gf() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Qx(e = gf()) {
  try {
    return (e == null ? void 0 : e.getItem(pf)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function eR(e, t = gf()) {
  try {
    t == null || t.setItem(pf, e);
  } catch {
  }
}
function el(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Qc, "dark") : t.removeAttribute(Qc));
}
function tR() {
  const [e, t] = N(() => Qx());
  O(() => {
    el(e);
  }, [e]), O(() => () => el("light"), []);
  const n = $(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return eR(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function nR({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = mo(e, t);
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
function rR({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    qx.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          jx[o],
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
function oR(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function sR(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function aR({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = oR(t, s.page);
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
                sR(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function iR({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  var b;
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: y } = e, S = Ve(), g = bn(), m = (g == null ? void 0 : g.currentPage) ?? 1, w = n.issues.length, v = (b = Vt().find(({ contribution: p }) => p.noteList)) == null ? void 0 : b.contribution.noteList;
  return /* @__PURE__ */ h(Ie, { children: s ? /* @__PURE__ */ h(
    kx,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: y,
      bookmarkPane: t ? /* @__PURE__ */ h(
        nR,
        {
          scope: t,
          regions: S == null ? void 0 : S.regions,
          currentPage: m,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        aR,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (p) => {
            r.mark("去过"), r.restore(p);
          }
        }
      ) : void 0,
      issuesPane: w ? /* @__PURE__ */ h(rR, { nav: n }) : void 0,
      issueCount: w,
      notes: v ? { count: v.count, open: v.search } : void 0
    }
  ) : null });
}
function cR({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ie, { children: n ? /* @__PURE__ */ h(
    QS,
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
function lR(e) {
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
const uR = 720;
function dR(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= uR;
}
function fR(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function hR(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = lR({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Pg({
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
    d.current !== e.viewStateKey && Ag({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function mR(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Ig(e.liveTranslation), i = $(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && _g({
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
const yf = 36, tl = 0.2;
function pR(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * tl, bottom: c - (c - i) * tl, width: l })), o = Math.min(n, t + yf);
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
const gR = ".reader-layout-line, .textLayer span:not(.markedContent)";
function yR(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(gR)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + yf ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const bf = 240, bR = 9, wR = 96, vR = 84, wf = ".reader-margin, .reader-split, .reader-text-hover-layer";
function Os(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function nl(e, t) {
  Os(t);
  for (const n of e.children) {
    if (n.matches(wf)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function kR({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = _(null), l = _(null), u = _(null), [d, f] = N(null), [y, S] = N(0), [g, m] = N({ left: 0, width: 0 }), w = o ? 0 : y;
  _e(() => {
    var A;
    const p = (A = c.current) == null ? void 0 : A.parentElement, k = p == null ? void 0 : p.closest(".reader-stage");
    if (!p || !k) return;
    const E = t ? t.y * n : e * n + bR;
    f(pR(yR(p, E), E, n));
    const x = p.getBoundingClientRect(), R = k.getBoundingClientRect();
    m({ left: R.left - x.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), _e(() => {
    const p = l.current;
    if (!p || d === null) return;
    const k = () => S(p.offsetHeight), E = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(E);
    const x = new ResizeObserver(k);
    return x.observe(p), () => {
      cancelAnimationFrame(E), x.disconnect();
    };
  }, [d]), _e(() => {
    var R;
    const p = (R = c.current) == null ? void 0 : R.parentElement, k = u.current;
    if (!p || !k || d === null) return;
    if (nl(p, k), typeof MutationObserver > "u") return () => Os(k);
    let E = 0;
    const x = new MutationObserver((A) => {
      E || A.every(({ target: I }) => {
        var T;
        return I === p || ((T = I instanceof Element ? I : I.parentElement) == null ? void 0 : T.closest(wf));
      }) || (E = requestAnimationFrame(() => {
        E = 0, nl(p, k);
      }));
    });
    return x.observe(p, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(E), x.disconnect(), Os(k);
    };
  }, [d]);
  const v = _(i);
  v.current = i, _e(() => {
    var k;
    const p = (k = c.current) == null ? void 0 : k.parentElement;
    !p || d === null || (p.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${w}px)`, v.current({ at: d, height: w }));
  }, [d, w]), _e(() => {
    var k;
    const p = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      p == null || p.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const b = d !== null && y > 0 && !o;
  return O(() => {
    if (!b) return;
    const p = setTimeout(() => {
      var T, M;
      const k = (T = c.current) == null ? void 0 : T.closest(".reader-react-scroll-shell"), E = (M = l.current) == null ? void 0 : M.getBoundingClientRect();
      if (!k || !E) return;
      const x = k.getBoundingClientRect(), R = E.bottom - (x.bottom - vR), A = E.top - x.top - wR, I = A < 0 ? A : Math.min(R, A);
      (I > 0 || A < 0) && k.scrollBy({ top: I, behavior: "smooth" });
    }, bf);
    return () => clearTimeout(p);
  }, [b]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: w }, children: /* @__PURE__ */ L(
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
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": w ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (p) => {
          p.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const rn = 22, rl = 3, SR = 14, TR = 8, ol = { start: -12, lane: 4, end: 21 }, ER = _r(0);
function MR(e, t, n) {
  const [r, o] = N(ER);
  return _e(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = io(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${lt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => Wh(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function xR(e) {
  const t = _(null), [n, r] = N(0);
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
function RR(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = _(() => {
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
function PR(e) {
  const t = _(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, bf + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const IR = 18;
function NR(e, t, n, r) {
  const o = _({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var y, S;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((S = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : S.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: m }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + IR, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function AR({ entries: e, height: t, width: n, names: r = !1, onListed: o }) {
  const s = _(null), { room: a, side: i, width: c } = MR(s, n, r), l = new Map(e.filter(Un).map(({ key: E }, x) => [E, x + 1])), u = e.find((E) => E.open) ?? null, d = a === "wide" ? (u == null ? void 0 : u.key) ?? null : null, [f, y] = xR(d), S = RR(s, a === "wide"), g = a === "split", [m, w] = N(null), v = PR(g ? u : null), [b, p] = N(null);
  NR(s, g, e, t);
  const k = K(() => {
    const E = e.map(({ key: R, y: A }) => ({
      key: R,
      at: Math.max(0, Math.round(A * t) - rl),
      height: R === d ? Math.max(rn, y) + SR : a === "wide" ? Math.max(rn, S.get(R) ?? rn) + TR : rn
    })), x = g && b ? E.findIndex(({ key: R }) => R === (v == null ? void 0 : v.key)) : -1;
    return b && x >= 0 ? Gw(E, { at: b.at, gap: b.height, open: x }) : d ? Oi(E, d) : Zw(Oi(E), E, t);
  }, [e, t, d, y, g, b, v == null ? void 0 : v.key, a, S]);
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
          a === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: E, y: x }) => /* @__PURE__ */ h("path", { "data-open": E === d ? "true" : void 0, "data-over": E === m ? "true" : void 0, d: Qw(x * t + rn / 2 - rl, (k.get(E) ?? 0) + rn / 2, { ...ol, end: ol.end - ((l.get(E) ?? 0) > 9 ? 7 : 0) }) }, E)) }) : null,
          e.map((E) => {
            const { key: x, kind: R, title: A, meta: I, label: T, away: M, toggle: P } = E, C = !!o && a !== "split" && Un(E) && !E.fresh && !E.stays, B = E.open && !C && (Gn(a) || !M);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": x, "data-kind": R, "data-open": B ? "true" : void 0, style: { top: k.get(x) }, onPointerEnter: () => w(x), onPointerLeave: () => w(null), children: [
              Un(E) ? /* @__PURE__ */ L(
                Q,
                {
                  className: "reader-margin-head",
                  "aria-expanded": B,
                  "aria-label": T,
                  title: a === "wide" ? void 0 : T,
                  onPointerDown: (F) => F.stopPropagation(),
                  onClick: () => C ? o(x) : !Gn(a) && M ? M() : P(!B),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: l.get(x) }),
                    a === "wide" && !B && !C ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      A,
                      I ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: I }) : null
                    ] }) : null
                  ]
                }
              ) : null,
              B && !g ? /* @__PURE__ */ h(
                "div",
                {
                  ref: a === "wide" ? f : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (F) => F.stopPropagation(),
                  onKeyDown: (F) => {
                    F.key === "Escape" && (F.stopPropagation(), P(!1));
                  },
                  children: E.body(a !== "wide")
                }
              ) : null
            ] }, x);
          })
        ]
      }
    ),
    g && v ? /* @__PURE__ */ h(
      kR,
      {
        y: v.y,
        foot: v.foot,
        height: t,
        kind: v.kind,
        closing: !u,
        onClose: () => v.toggle(!1),
        onGap: p,
        children: v.body(!1)
      },
      v.key
    ) : null
  ] });
}
function _R(e, t, n = !1) {
  var a, i;
  const r = fa(e);
  if (!r.length) return [];
  const o = (i = (a = e.find(({ contribution: c }) => {
    var l;
    return (l = c.noteList) == null ? void 0 : l.open;
  })) == null ? void 0 : a.contribution.noteList) == null ? void 0 : i.point, s = !n && e.some(({ contribution: c }) => c.rulerNames);
  return [{
    id: "margin",
    render: ({ page: c, pane: l, width: u, height: d }) => {
      if (n && !t && l === "source") return null;
      const f = K0(r, c, l, t || n);
      return f.length ? /* @__PURE__ */ h(AR, { entries: f, width: u, height: d, names: s, onListed: o }) : null;
    }
  }];
}
function $R({ page: e, onRemove: t }) {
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
function LR(e, t) {
  const { bookmarks: n, remove: r } = mo(e);
  return K(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h($R, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function CR() {
  const [e] = N(xw), t = Ow(e), n = Aw(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function OR(e, t, n) {
  const r = _(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function DR(e, t, {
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
  translatedPane: y,
  panelHost: S = null,
  goToPage: g,
  notesPin: { kept: m, set: w, hidden: v },
  journal: b
}) {
  const { session: p, panes: k } = e, E = _(e.currentPage);
  E.current = e.currentPage;
  const x = $(() => E.current, []), R = (b == null ? void 0 : b.history.back.at(-1)) ?? null, A = b == null ? void 0 : b.step, I = K(() => ({ back: R, goBack: () => {
    A == null || A("back");
  } }), [R, A]), T = K(() => ({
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
    notesPin: { on: e.shell.notesRoom > 0, kept: m, fits: jl(e.shell.shellWidth + e.shell.notesRoom + v), set: w },
    trail: I,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: x,
    translatedPane: y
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
    y,
    e.shell.shellWidth,
    e.shell.notesRoom,
    m,
    v,
    w,
    I
  ]), { contributionStore: M, contributions: P, reserveRight: C } = t, B = c !== "compare", F = e.shell.notesRoom > 0 && (B || k.mountTranslated), H = LR(e.viewStateKey, B), j = K(
    () => [...Rw(P), ..._R(P, B, F), ...H ? [H] : []],
    [P, B, F, H]
  ), X = K(() => _w(P), [P]), J = K(() => Nw(P), [P]), te = K(() => Pw(P), [P]), re = Iw(P);
  return { readerApi: T, contributionStore: M, contributions: P, pageLayers: j, compareVersion: X, textMarks: J, menuSections: te, pointerTakenId: re, reserveRight: C };
}
function BR() {
  try {
    return tt().translationEdit ?? null;
  } catch {
    return null;
  }
}
const FR = "这本书正在处理（翻译或排版），处理完才能改。", zR = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function HR({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = BR(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = vy(a), l = !t || Kn(t), u = xy(n), [d, f] = N(""), [y, S] = N(null), [g, m] = N(() => /* @__PURE__ */ new Map()), [w, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, p] = N(() => /* @__PURE__ */ new Map()), [k, E] = N({ phase: "idle" }), x = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    S(null), x.drafts.clear(), x.generation.current = null, p(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let B = !1;
    return s.resolveOwnerJobId(a).then((F) => {
      B || f(`${F || a}`.trim() || a);
    }).catch(() => {
      B || f(a);
    }), () => {
      B = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let B = !1;
    return s.fetchRevisions(d).then((F) => {
      B || m(Ry(F, u));
    }).catch(() => {
    }), () => {
      B = !0;
    };
  }, [s, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  O(() => {
    if (k.phase === "running") {
      if (!l) {
        R || E({ phase: "running", seenActive: !0 });
        return;
      }
      R && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const A = K(() => {
    const B = new Map(g);
    if (w.renderedAt === u)
      for (const [F, H] of w.edits) B.set(F, H);
    return B;
  }, [g, w, u]), I = $((B) => {
    const F = `${B || ""}`.trim();
    F && S({ itemId: F, page: ky(F) });
  }, []), T = $(() => S(null), []), M = $((B, F) => {
    v((H) => {
      const j = new Map(H.renderedAt === u ? H.edits : []);
      return j.set(B, F), { renderedAt: u, edits: j };
    }), p((H) => new Map(H).set(B, (H.get(B) || 0) + 1));
  }, [u]), P = $(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await s.rerender(a), E({ phase: "running", seenActive: !1 }), await o();
      } catch (B) {
        E({ phase: "failed", message: (B == null ? void 0 : B.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), C = c ? zR : !l || k.phase === "running" || k.phase === "submitting" ? FR : "";
  return K(() => ({
    available: i,
    blockedReason: C,
    port: s,
    ownerJobId: d,
    target: y,
    select: I,
    close: T,
    memory: x,
    pendingEdits: A,
    savedCounts: b,
    markSaved: M,
    rerender: k,
    startRerender: P
  }), [i, C, s, d, y, I, T, x, A, b, M, k, P]);
}
function UR(e, t) {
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
function jR(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = HR({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = $((f, y) => {
    uu(c, f) && (t === "source" && i("compare"), y != null && y.trim() && l.set(f, y), a(f));
  }, [c, a, t, i, l]);
  UR(s.available ? u : null, n);
  const d = K(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [y, S] of s.savedCounts) f.set(y, (f.get(y) || 0) + S);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const qR = 3e3;
function WR({ documentId: e, ready: t, onMade: n }) {
  const [r, o] = N("idle"), [s, a] = N(""), [i, c] = N(null), [l, u] = N(null), d = _(n);
  d.current = n;
  const f = _(e);
  f.current = e, O(() => {
    o("idle"), a(""), c(null), u(null);
  }, [e]), O(() => {
    var m, w;
    if (!t || !e) return;
    let g = !1;
    return (w = (m = Ct()) == null ? void 0 : m.study) == null || w.pending(e).then((v) => {
      g || !v || (c((b) => b ?? v), o("making"));
    }).catch(() => {
    }), () => {
      g = !0;
    };
  }, [e, t]), O(() => {
    if (!i) return;
    let g = !1, m;
    const w = async () => {
      var b, p;
      const v = await (((p = (b = Ct()) == null ? void 0 : b.study) == null ? void 0 : p.state(i.jobIds)) ?? Promise.resolve("failed")).catch(() => "running");
      if (!g) {
        if (v === "running") {
          m = setTimeout(w, qR);
          return;
        }
        if (c(null), v === "failed") {
          o("failed"), a("学习版没生成成");
          return;
        }
        o("idle"), u(i), d.current(i);
      }
    };
    return w(), () => {
      g = !0, clearTimeout(m);
    };
  }, [i]);
  const y = $(() => {
    var m;
    const g = (m = Ct()) == null ? void 0 : m.study;
    !g || !e || (o("making"), a(""), g.start(e).then((w) => {
      f.current === e && c(w);
    }, (w) => {
      f.current === e && (o("failed"), a((w == null ? void 0 : w.message) || "学习版没生成成"));
    }));
  }, [e]), S = $(() => {
    o((g) => g === "failed" ? "idle" : g), a("");
  }, []);
  return { phase: r, error: s, made: l, start: y, dismiss: S };
}
function KR({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function XR() {
  var t;
  const e = (t = globalThis.document) == null ? void 0 : t.activeElement;
  return !!(e != null && e.closest("input, textarea, [contenteditable='true']"));
}
function VR({ documentId: e, jobId: t, versions: n, page: r, mode: o, translated: s }) {
  var P;
  const a = _(r);
  a.current = r;
  const { currentVersionId: i, loaded: c } = n, [l, u] = N(!1), [d, f] = N(""), [y, S] = N(!1), g = _(0), m = _(!1);
  O(() => {
    g.current += 1, m.current = !1, u(!1), f(""), S(!1);
  }, [e, t]), O(() => {
    o !== "translated" && (m.current = !1);
  }, [o]);
  const w = s && c && !!e && !!((P = Ct()) != null && P.study), v = WR({
    documentId: e,
    ready: w && !n.study,
    onMade: (C) => {
      m.current && !XR() ? k(!0, C) : S(!0), m.current = !1;
    }
  }), b = n.study ?? v.made, p = KR({ study: b, readingVersionId: n.readingVersionId }, t), k = (C, B) => {
    const F = Ct();
    if (!F) return;
    const H = ++g.current;
    u(!0), f(""), S(!1), (async () => {
      const X = i !== B.versionId, J = C ? B.versionId : X ? i : sh(e), te = await F.resolveJob(e, J);
      if (!te) throw new Error(C ? "学习版还没生成好。" : "没有能读的译文。");
      return await F.select(e, J), C && X && ah(e, i), te;
    })().then((X) => {
      var te, re;
      if (H !== g.current) return;
      u(!1);
      const J = (te = globalThis.location) == null ? void 0 : te.href;
      J && ((re = globalThis.history) == null || re.replaceState(globalThis.history.state, "", hd(J, X, a.current)));
    }).catch((X) => {
      H === g.current && (u(!1), f((X == null ? void 0 : X.message) || "换不过去，请稍后再试。"));
    });
  }, { phase: E, start: x, dismiss: R } = v, A = $((C) => {
    if (C || (S(!1), R()), !b) {
      m.current = C, C && E !== "making" && x();
      return;
    }
    C !== p && !l && k(C, b);
  }, [e, b, i, p, l, E, x, R]), I = b ? y && !p ? "fresh" : "ready" : E === "idle" ? "none" : E, T = !!b || w, M = d || v.error;
  return K(() => T ? { on: p, busy: l, error: M, state: I, choose: A } : null, [T, p, l, M, I, A]);
}
const YR = "reader-finder-input";
function JR(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function GR(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!JR(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(YR) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const vf = "retainpdf.reader.sidebar.v1", ZR = ["search", "bookmarks", "visited", "issues"], QR = 900;
function eP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(vf)) || "{}");
    return { tab: ZR.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function tP(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(vf, JSON.stringify(e));
  } catch {
  }
}
function nP() {
  const e = `(min-width: ${QR}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function rP(e, t) {
  const [n] = N(eP), [r, o] = N(null), [s, a] = N(n.tab), c = nP(), l = $((E) => {
    o(E), E && a(E);
  }, []);
  O(() => {
    tP({ tab: r || s });
  }, [r, s]);
  const u = $(() => o((E) => E ? null : s), [s]), d = $((E) => {
    o((x) => x === E ? null : E), a(E);
  }, []), [f, y] = N(""), [S, g] = N("");
  O(() => {
    const E = f.replace(/\s+/gu, " ").trim(), x = window.setTimeout(() => g(E), E ? 150 : 0);
    return () => window.clearTimeout(x);
  }, [f]);
  const [m, w] = N(0), v = $(() => {
    l("search"), w((E) => E + 1);
  }, [l]);
  GR(v);
  const b = $(() => {
    c || o(null);
  }, [c]), p = $((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), b();
  }, [e.jumpToAnchor, b, t]), k = $((E) => {
    t == null || t("书签"), e.goToPage(E), b();
  }, [e.goToPage, b, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: y,
    findTerm: S,
    findFocus: m,
    jumpFromFinder: p,
    jumpToPageFromFinder: k
  };
}
const oP = 1500, sP = 30, aP = 450, sl = { back: [], forward: [], visited: [] };
function kf(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, sP);
}
function iP(e, t, n) {
  const r = kf(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function cP(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function lP(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function uP({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(sl), s = _({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = _(0), i = _(0), c = _(null);
  O(() => {
    o(sl), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = $(() => Dn(s.current.shellEl, s.current.pane), []), u = $((g) => fn(s.current.shellEl, g, "auto", s.current.pane), []), d = $((g) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const w = Date.now(), v = w - a.current < oP;
    a.current = w, o((b) => iP(b, { ...m, at: w, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const b = l();
      b && !i.current && o((p) => ({ ...p, visited: kf(p.visited, { ...b, at: Date.now(), source: g }) }));
    }, aP);
  }, [l]), f = $((g, m) => (...w) => {
    d(g), m(...w);
  }, [d]), y = $((g) => {
    const m = l();
    if (!m) return !1;
    const w = cP(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, g);
    return !w || !u(w.to) ? !1 : (a.current = 0, o(w.history), !0);
  }, [l, u]);
  O(() => {
    const g = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || lP(m.target) || y(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [y]);
  const S = $(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: y, here: l, restore: u, pause: S };
}
const dP = 250, fP = 6, hP = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function mP(e) {
  const [t, n] = N(null), r = _(e);
  return r.current = e, O(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: w } = a;
      a = null;
      let v = 0;
      const b = () => {
        if (!r.current.restore(m) && v < 6) {
          v += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), w();
        });
      };
      b(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var v, b;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const w = (b = (v = m.target) == null ? void 0 : v.closest) == null ? void 0 : b.call(v, hP);
      w && (w.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: w }, l(), o = window.setTimeout(() => {
        var E, x;
        o = null;
        const p = r.current.here();
        if (!s || !p) return;
        const k = r.current.pause();
        a = { from: p, release: k }, n(p.page), (x = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || x.removeAllRanges(), s.target.click();
      }, dP));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > fP && (l(), s = null);
    }, y = () => {
      a ? u() : (l(), s = null);
    }, S = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, g = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", y, !0), window.addEventListener("pointercancel", y, !0), window.addEventListener("blur", y), window.addEventListener("click", S, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", y, !0), window.removeEventListener("pointercancel", y, !0), window.removeEventListener("blur", y), window.removeEventListener("click", S, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function pP({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function gP(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Js(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function yP(e, t) {
  return t === null || e !== t;
}
function bP(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ge(e.viewStateKey), a = gP({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Ys()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      yP(e.mode, o.current) && (o.current = null, _t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const wP = [];
function al(e, t) {
  const n = _(null);
  return $(() => {
    var r;
    if (!e) return Promise.resolve(null);
    if (((r = n.current) == null ? void 0 : r.url) !== e) {
      const o = gd(e).catch((s) => (console.warn(`[reader] ${t} PDF 没读到：`, s), n.current = null, null));
      n.current = { url: e, promise: o };
    }
    return n.current.promise;
  }, [e, t]);
}
function vP(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = $((v, b) => {
    r((p) => ({ ...p, [b]: { url: o.current[b], nodes: v } }));
  }, []), a = K(() => {
    const v = n.source;
    if (v && v.url === t.sourceUrl && v.nodes.length) return v.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : wP;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [c, l] = N(0), u = $((v, b) => {
    i.current[b] = { url: o.current[b], pdf: v }, l((p) => p + 1);
  }, []), [d, f] = N(null), y = $((v) => f(v), []), S = $(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const g = K(() => {
    const v = (b, p) => {
      const k = i.current[b];
      return k && k.url === p ? k.pdf : null;
    };
    return { source: v("source", t.sourceUrl), translated: v("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]), m = al(t.translatedUrl, "译文"), w = al(t.sourceUrl, "原文");
  return { loadTranslatedPdf: m, loadSourcePdf: w, bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: y, closeZoom: S, zoomDocuments: g };
}
const Sf = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], La = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], rN = (e) => {
  var t;
  return ((t = Sf.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, oN = (e) => {
  var t;
  return ((t = La.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, kP = Zs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Ie, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), il = Sf.map(({ key: e, label: t }) => ({ value: e, label: t })), cl = La.map(({ key: e, label: t }) => ({ value: e, label: t }));
function SP({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = N(!1), i = _(null);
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
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Oh, { ...xe, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(go, { label: "纸", value: e, options: kP, columns: Zs.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(go, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: il, columns: il.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(go, { label: "灯", value: r ? n.lamp : "", options: cl, columns: cl.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Tf() {
  const e = Vt();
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
const TP = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function EP({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: y } = Tf();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(kd, { ink: f, titles: TP }),
    t || !y ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(kl, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(El, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Dh, { ...xe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Bh, { ...xe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(SP, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(Q, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Fh, { ...xe, "aria-hidden": !0 }) })
  ] }) : null;
}
const MP = 120, ll = 12, xP = [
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
function RP(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ll && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ll) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Rr(t, o, e.top) || Rr(t, o, e.bottom) || Rr(t, e.left, s) || Rr(t, e.right, s)) return !0;
  }
  return !1;
}
function PP(e, t, n) {
  const r = () => e.querySelectorAll(xP);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, RP(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, MP));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const IP = 5, Fo = [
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
], ul = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function NP({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = _(null), u = _(null), d = a ? "pad" : fo(t);
  O(() => {
    const p = () => {
      var E, x;
      const k = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((x = l.current) == null ? void 0 : x.querySelectorAll("[data-desk]")) ?? []) {
        const A = k.get(R.dataset.desk ?? "");
        if (R.hidden = !A, !A) continue;
        const I = `translate(${(A.x - A.w / 2).toFixed(1)}px, ${(A.y - A.h / 2).toFixed(1)}px) rotate(${A.turn.toFixed(3)}rad)`;
        R.style.transform !== I && Object.assign(R.style, { transform: I, width: `${A.w.toFixed(1)}px`, height: `${A.h.toFixed(1)}px` });
      }
    };
    return p(), c(p);
  }, [c, e, s]), O(() => {
    var p;
    return (p = e.current) == null ? void 0 : p.desk.lay(s);
  }, [e, s]), O(() => {
    var p, k;
    (p = e.current) == null || p.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const p = () => {
      var I;
      const E = l.current;
      if (!E) return;
      const [x, R, A] = ks("var(--bg)", E);
      (I = e.current) == null || I.desk.dress(Object.fromEntries(uo.map((T) => [T, ks(`var(--${T})`, E)])), x + R + A < 300);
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
    i(!1), t && wd(t, p === "cup" ? null : p);
  }, y = (p) => {
    const k = l.current.getBoundingClientRect();
    return [p.clientX - k.left, p.clientY - k.top];
  }, S = (p) => (k) => {
    var I;
    const E = (I = e.current) == null ? void 0 : I.desk;
    if (k.button > 0 || !E) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [x, R] = y(k), A = E.footOf(p);
    u.current = { thing: p, x, y: R, dx: A[0] - x, dy: A[1] - R, moved: !1 };
  }, g = (p) => {
    var R, A, I;
    const k = u.current, [E, x] = y(p);
    if (!k || !p.buttons) {
      const T = v(p.currentTarget.dataset.desk ?? "", [E, x]);
      p.currentTarget.title = b(T), (R = e.current) == null || R.desk.hover(T);
      return;
    }
    !k.moved && Math.hypot(E - k.x, x - k.y) < IP || (k.moved = !0, (A = l.current) == null || A.setAttribute("data-dragging", "true"), (I = e.current) == null || I.desk.drag(k.thing, E + k.dx, x + k.dy));
  }, m = () => {
    var p, k, E;
    (p = l.current) == null || p.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, w = (p) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? v(p, [k.x, k.y]) : p);
  }, v = (p, [k, E]) => {
    var x, R;
    return ((x = Fo.find((A) => A.key === p)) == null ? void 0 : x.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(k, E)) ?? p : p;
  }, b = (p) => {
    var k;
    return p === "lamp" || p === "shade" ? `${n ? ul[r][1] : ul[r][0]}（按住能挪）` : d && (p === d || p === "cup") ? "放回去（Esc）" : ((k = Fo.find((E) => E.key === p)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Fo.filter(({ thing: p }) => p === "pad" ? s : t || p === "lamp").map(({ key: p, thing: k, label: E }) => {
    var R;
    const x = k === "lamp";
    return /* @__PURE__ */ h(
      Q,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": p,
        "aria-label": p === "lamp" ? (R = La.find((A) => A.key === r)) == null ? void 0 : R.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": x ? n : p === "cup" ? void 0 : d === p,
        title: b(p),
        onPointerDown: S(k),
        onPointerMove: g,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var A;
          return (A = e.current) == null ? void 0 : A.desk.hover(null);
        },
        onClick: w(p)
      },
      p
    );
  }) });
}
function AP({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ve()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = hf(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function _P({ stage: e, bookmarks: t, onFrame: n }) {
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
const Je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Pr = 0.03, $P = 5e-3, zo = { wide: 0.03, high: 0.034 }, Ef = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ca = (e) => !e.source && !e.anchor.selectedText, LP = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Mf(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const CP = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function xf(e, t, n = (Je.wide - 2 * Je.pad) / Je.font, r = Je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(CP) ?? []) {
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
function Rf(e, t, n) {
  const r = (2 * Je.pad + Math.max(Je.minLines, t) * Je.font * Je.line) / n, o = e ?? { x: 1 - Je.wide / 2 - 0.02, y: 0.04 };
  return { x: rr(o.x - Je.wide / 2, 0, 1 - Je.wide), y: rr(o.y, 0, 1 - r), w: Je.wide, h: r };
}
function Pf(e, t, n) {
  const r = zo.high / t;
  return { x: n ? 1 - zo.wide : 0, y: rr(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: zo.wide, h: r };
}
function OP({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ca(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Pf(u.anchor.point, n, r), ...f });
      continue;
    }
    const y = xf(Mf(u.body), o), S = Rf(d ? a : u.anchor.point, y.length, n), g = c(u.id), m = g > 0 ? { up: g, box: { ...S, h: Math.max($P / n, S.h * Math.cos(g * Math.PI / 2)) } } : { box: S, corner: { x: S.x + S.w - Pr, y: S.y + S.h - Pr / n, w: Pr, h: Pr / n } };
    l.push({ id: u.id, kind: "sheet", lines: y, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function DP(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function BP({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function FP(e, t, n) {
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
function If(e) {
  const t = Nr.get(e);
  if (t !== void 0) return t;
  if (Ir ?? (Ir = document.createElement("canvas").getContext("2d")), !Ir) return [...e].length;
  Ir.font = `100px ${Ef}`;
  const n = Ir.measureText(e).width / 100;
  return Nr.size > 5e3 && Nr.clear(), Nr.set(e, n), n;
}
const dl = 900;
class zP {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (dl + 40)}px`, s.pieces = UP(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = dl / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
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
    return !!Fd(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: jP(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = HP(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function HP(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function fl(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function UP(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function jP(e, t) {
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
const qP = 420, Ho = 3, Uo = 9, Nf = 5, WP = 16, KP = 28, XP = 34, hl = (e) => e.pointerType === "mouse" ? Nf : WP;
class VP {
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
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, y = this.doing.kind === "draw";
      if (!f && !y || (this.drop(), y)) return;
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], hl(t))) {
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
      on(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || BP(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, jo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: Ss[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), qP)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Ho && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Ho : Uo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], hl(t), KP) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Ho : Uo;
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
        s.points = Ed(s.points, ml(r.x), ml(r.y)), this.changed();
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
      !r && o <= Uo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], Nf)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, jo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = fl(s.start, n.from.start) ? s.start : n.from.start, i = fl(n.from.end, s.end) ? s.end : n.from.end;
    jo(a, i);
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
      const y = l.node.parentElement.getBoundingClientRect(), S = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const m = g.getBoundingClientRect().left || y.right, w = this.stage.pointOf(f.page, (m - S.left) / f.width, ((l === s ? y.top : y.bottom) - S.top) / f.height);
      if (w && Math.hypot(w[0] - t, w[1] - n) < XP) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Td(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const ml = (e) => Math.min(1, Math.max(0, e));
function jo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function on() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const YP = 206, un = 10, Af = 60;
function JP({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const y = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(y);
  }, [c, a, l]);
  const u = a ? s.notes.find((y) => y.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Lt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(ZP, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(GP, { ...f, sheet: Ca(u), children: /* @__PURE__ */ h(us, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function _f(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Rf(t.point, n, o) : Pf(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Vr = (e, t, n) => Math.max(t, Math.min(e, n));
function GP({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = _(null);
  return _e(() => {
    const a = () => {
      const l = s.current, u = _f(e.current, t, Je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const y = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Vr(y, un, d.clientWidth - l.offsetWidth - un)}px`, l.style.top = `${Vr(u.y, un, d.clientHeight - l.offsetHeight - Af)}px`;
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
function ZP({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = _(null), l = _(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = _(!1), y = _(!1), S = _(r);
  S.current = r;
  const g = _({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: b, state: p } = g.current, k = b.trim();
    try {
      if (!r && k) {
        let { id: E } = await p.create(t, k);
        s.push({ undo: () => p.drop(E), redo: async () => {
          ({ id: E } = await p.create(t, k));
        } });
      } else r && !k ? await p.remove(r.id) : r && k !== r.body && await p.updateBody(r.id, k);
      y.current || p.close();
    } catch {
      f.current = !1;
    }
  }, w = _(m);
  w.current = m;
  const v = _(!1);
  return O(() => {
    a ? v.current = !0 : v.current && w.current();
  }, [a]), O(() => (y.current = !1, () => {
    var b;
    y.current = !0, g.current.text.trim() !== (((b = S.current) == null ? void 0 : b.body) ?? "") && w.current();
  }), []), _e(() => {
    const b = l.current;
    b && (b.style.height = "0", b.style.height = `${b.scrollHeight}px`);
  }, [u]), _e(() => {
    const b = xf(Mf((r == null ? void 0 : r.body) ?? ""), If).length;
    let p = !0;
    const k = () => {
      var P, C, B;
      const R = c.current, A = R == null ? void 0 : R.parentElement, I = _f(e.current, t, b, !0);
      if (!R || !A || (R.style.visibility = I ? "" : "hidden", !I)) return;
      const T = Math.max(I.w, YP);
      if (R.style.width = `${T}px`, R.style.fontSize = `${T / Je.wide * Je.font}px`, R.style.left = `${Vr(I.x + (I.w - T) / 2, un, A.clientWidth - T - un)}px`, R.style.top = `${Vr(I.y, un, A.clientHeight - R.offsetHeight - Af)}px`, !p) return;
      p = !1, R.style.setProperty("--from", `${I.w / T}`), (P = l.current) == null || P.focus({ preventScroll: !0 });
      const M = ((C = l.current) == null ? void 0 : C.value.length) ?? 0;
      (B = l.current) == null || B.setSelectionRange(M, M);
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
      style: { fontFamily: Ef },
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
          Al,
          {
            ref: l,
            rows: Je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (b) => d(b.target.value),
            onBlur: (b) => {
              var p;
              (p = c.current) != null && p.contains(b.relatedTarget) || m();
            },
            onKeyDown: (b) => {
              b.key !== "Escape" && !(b.key === "Enter" && (b.metaKey || b.ctrlKey)) || (b.preventDefault(), b.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Q, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (b) => b.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Gr, { ...Zr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const QP = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function eI({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = QP[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const $f = "retainpdf.reader.notes-up.v1", tI = 260;
function nI() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem($f)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function rI(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem($f, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function oI(e) {
  var m, w;
  const t = _(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = _(null), [a] = N(nI), i = _(/* @__PURE__ */ new Map()), c = $((v, b) => {
    if ((a.get(v) ?? 0) === b) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const p = a.get(v) ?? 0, k = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : tI, x = () => {
      const R = E ? Math.min(1, (performance.now() - k) / E) : 1, A = p + (b - p) * R * R * (3 - 2 * R);
      A > 0 ? a.set(v, A) : a.delete(v), R < 1 ? i.current.set(v, requestAnimationFrame(x)) : (i.current.delete(v), rI([...a.keys()])), t.current.refresh();
    };
    x();
  }, [a]);
  O(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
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
    const v = (b) => {
      b.key !== "Escape" || Yn(b.target) || (b.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((w = e.notes) != null && w.state.open && !e.notes.state.open.editing);
  O(() => {
    var b;
    if (!f) return;
    if (r) {
      (b = t.current.notes) == null || b.state.close();
      return;
    }
    const v = (p) => {
      var k;
      p.key !== "Escape" || p.defaultPrevented || Yn(p.target) || (p.preventDefault(), p.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const y = $((v, b = () => !1) => {
    var R;
    const { notes: p, stage: k } = t.current, E = (R = k.current) == null ? void 0 : R.aspectOf(v);
    if (!p || !E) return [];
    const { open: x } = p.state;
    return OP({
      notes: p.state.notes,
      page: v,
      aspect: E,
      right: k.current.onRightHand(v),
      measure: If,
      hidden: x != null && x.editing ? x.id : null,
      moved: s.current,
      up: (A) => a.get(A) ?? 0,
      pointed: p.pointed && b(p.pointed.serial) ? p.pointed : null
    });
  }, [a]), S = K(() => ({
    at: (v) => DP(y(v.page), v.x, v.y),
    leave: () => {
      var b, p, k;
      const v = (b = t.current.notes) == null ? void 0 : b.state;
      return v != null && v.open ? (v.open.editing ? (k = (p = document.activeElement) == null ? void 0 : p.blur) == null || k.call(p) : v.close(), !0) : !1;
    },
    open: (v) => {
      var k;
      const b = (k = t.current.notes) == null ? void 0 : k.state, p = b == null ? void 0 : b.notes.find((E) => E.id === v);
      p && b.setOpen({ id: v, editing: Ca(p) && !LP(p.body) });
    },
    flip: (v) => c(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: b, pane: p, setSheet: k } = t.current;
      k(!1), b == null || b.state.startDraft(FP(v, p, b.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var A, I;
      const v = s.current, { notes: b, history: p } = t.current, k = v && ((A = b == null ? void 0 : b.state.notes.find((T) => T.id === v.id)) == null ? void 0 : A.anchor), E = v && ((I = y(v.page).find((T) => T.id === v.id)) == null ? void 0 : I.box);
      if (s.current = null, !v || !k || !E) {
        t.current.refresh();
        return;
      }
      const x = { ...k, page: v.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, R = (T) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(v.id, T);
      };
      R(x), p.push({ undo: () => R(k), redo: () => R(x) });
    }
  }), [y, c, a]), g = $(() => t.current.notes ? { ...S, sheet: t.current.sheet } : null, [S]);
  return { on: y, forHand: g };
}
const pl = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), gl = 1600;
function qo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function sI(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function aI({ book: e }) {
  var be, Ne;
  const t = ((be = bn()) == null ? void 0 : be.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: y, onZoom: S, page: g, pageTo: m, paper: w, single: v, keptZoom: b, title: p, shut: k, onShut: E } = e, { bookmarks: x } = mo(e.scope), R = _(null), A = _(null), I = _(null), T = _(null), M = Tf(), P = _({ tools: M, history: s, pane: r });
  P.current = { tools: M, history: s, pane: r };
  const C = _(/* @__PURE__ */ new Set()), B = $((ee) => (C.current.add(ee), () => {
    C.current.delete(ee);
  }), []), F = _({ serial: 0, over: 0 }), H = _(null), j = _(null), X = _(e.page);
  X.current = e.page;
  const J = _(w);
  J.current = w;
  const te = _(p);
  te.current = p;
  const re = _(v);
  re.current = v;
  const [se, we] = N("loading"), ve = $((ee) => (ee !== F.current.serial && (F.current = { serial: ee, over: performance.now() + gl }, setTimeout(() => fe.current(), gl + 20)), performance.now() < F.current.over), []), fe = _(() => {
  }), { on: Ae, forHand: ae } = oI({ notes: M.notes, ink: M.ink, pane: r, history: s, sheet: i, setSheet: c, stage: j, refresh: () => fe.current() }), ce = $(() => {
    var Me;
    const ee = j.current, D = H.current;
    if (!ee || !D) return;
    const q = T.current, z = A.current, U = ((Me = globalThis.getSelection) == null ? void 0 : Me.call(globalThis)) ?? null, oe = !!(z && (U != null && U.rangeCount) && !U.isCollapsed && z.contains(U.getRangeAt(0).startContainer)) ? cr(U) : [], ue = q != null && q.marking ? "mark" : "pick";
    ee.setMarks((ie) => {
      var le, $e;
      const de = Ae(ie, ve), ye = P.current.tools.paint(ie, P.current.pane).map((Re) => Re.kind === "highlight" && Re.pointed && !ve(Re.pointed) ? { ...Re, pointed: void 0 } : Re);
      ((le = q == null ? void 0 : q.live) == null ? void 0 : le.page) === ie && ye.push({ kind: "stroke", id: `live-${q.live.stroke.points.length}`, ...q.live.stroke });
      const me = ($e = oe.find((Re) => Re.page === ie)) == null ? void 0 : $e.rects;
      if (!ye.length && !me && !de.length) return null;
      const Z = !!(q != null && q.touch && !q.marking && oe.length === 1), pe = JSON.stringify([
        ye.map((Re) => Re.kind === "highlight" ? [Re.id, Re.pointed ?? 0, Re.rects.length] : [Re.id, Re.color, Re.points.length]),
        (me == null ? void 0 : me.map((Re) => [Re.x, Re.y, Re.w, Re.h].map((He) => +He.toFixed(5)))) ?? null,
        ue,
        Z,
        de
      ]);
      return { paints: ye, notes: de, selection: me ? { rects: me, tone: ue, ends: Z } : null, key: pe };
    }, (ie) => yd(`var(--${ie})`, D));
  }, [Ae, ve]);
  fe.current = ce, O(() => {
    const ee = H.current;
    if (!ee || !n || t < 1) return;
    let D = null, q = !1;
    we("loading");
    const z = pl(ee.clientWidth), U = new ResizeObserver(() => {
      Object.assign(z, pl(ee.clientWidth)), D == null || D.resize();
    }), V = PP(R.current.parentElement, ee, () => D && {
      book: D.outline(),
      things: D.desk.spots().map(({ x: me, y: Z, w: pe, h: le }) => ({ left: me - pe / 2, right: me + pe / 2, top: Z - le / 2, bottom: Z + le / 2 }))
    }), oe = () => D == null ? void 0 : D.setBackground(getComputedStyle(ee).backgroundColor), ue = new MutationObserver(oe);
    (async () => {
      const [{ BookStage: me }, Z] = await Promise.all([import("./book-stage-BEwidPqK.js"), sI(n, t)]);
      if (q) return;
      D = j.current = new me({
        canvas: ee,
        pdf: n,
        numPages: t,
        aspect: Z,
        room: z,
        onPage: y,
        onZoom: S,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var le;
          return (le = R.current) == null ? void 0 : le.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const le of C.current) le();
          d(!!(D != null && D.desk.on)), D && f({ lit: D.desk.lit, lamp: D.desk.lamp, window: D.desk.window }), V.check();
        },
        page: X.current,
        single: re.current,
        zoom: b.current,
        onShut: E,
        paper: J.current,
        title: te.current,
        bookId: e.scope,
        background: getComputedStyle(ee).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const pe = I.current = new zP(A.current, P.current.pane, n);
      T.current = new VP(D, pe, () => ({
        notes: ae(),
        ink: P.current.tools.ink,
        marker: P.current.tools.marker,
        words: P.current.tools.words,
        history: P.current.history,
        pane: P.current.pane
      }), ce), o.current = {
        goToPage: (le) => D == null ? void 0 : D.goToPage(le),
        turn: (le) => D == null ? void 0 : D.turn(le),
        zoomBy: (le) => D == null ? void 0 : D.zoomBy(le),
        zoomReset: () => D == null ? void 0 : D.zoomReset(),
        toggleLamp: () => D == null ? void 0 : D.desk.toggleLamp(),
        setLight: (le) => D == null ? void 0 : D.desk.setLight(le),
        toggleShut: () => (D == null ? void 0 : D.phase) === "shut" || (D == null ? void 0 : D.phase) === "closing" ? D.unshut() : D == null ? void 0 : D.shut()
      }, D.reportAgain(), ce(), U.observe(ee), ue.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), we("ready");
    })().catch((me) => {
      q || (console.warn("[reader] 书本没打开：", me), we("failed"));
    });
    const Me = (me) => {
      me.preventDefault();
      const { deltaX: Z, deltaY: pe, deltaMode: le, ctrlKey: $e, metaKey: Re } = me;
      D == null || D.wheel({ ...qo(me, ee), deltaX: Z, deltaY: pe, deltaMode: le, ctrlKey: $e, metaKey: Re });
    }, ie = (me) => {
      var le, $e;
      const Z = eI(me);
      if (me.defaultPrevented || !Z) return;
      const pe = me.target;
      (le = pe == null ? void 0 : pe.closest) != null && le.call(pe, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Yn(pe) || me.key === " " && (($e = pe == null ? void 0 : pe.closest) != null && $e.call(pe, "button, a, summary, [role='button']")) || (me.preventDefault(), Z.turn ? D == null || D.turn(Z.dir) : D == null || D.readOn(Z.dir, Z.far));
    }, de = R.current;
    de == null || de.addEventListener("wheel", Me, { passive: !1 });
    const ye = de ? Au(de, () => {
      if (!(D != null && D.zoomed) || D.pointers.size) return null;
      const me = D.takeHold();
      return { move: (Z, pe) => D == null ? void 0 : D.carry(me, Z, pe), cursor: D.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ie), () => {
      var me, Z;
      q = !0, U.disconnect(), ue.disconnect(), V.stop(), de == null || de.removeEventListener("wheel", Me), ye == null || ye(), window.removeEventListener("keydown", ie), o.current = null, E(!1), (me = T.current) == null || me.drop(), T.current = null, (Z = I.current) == null || Z.clear(), I.current = null, j.current = null, D == null || D.dispose();
    };
  }, [n, t, o, d, f, y, E, S, ce, ae, e.scope, b]), O(() => {
    var ee;
    se === "ready" && ((ee = j.current) == null || ee.setPaper(w));
  }, [se, w]), O(() => {
    var ee;
    se === "ready" && ((ee = j.current) == null || ee.setTitle(p));
  }, [se, p]), O(() => {
    var ee;
    se === "ready" && ((ee = j.current) == null || ee.setSingle(v, b.current));
  }, [se, v, b]);
  const Se = (Ne = M.ink) == null ? void 0 : Ne.setTool;
  O(() => {
    var ee, D, q;
    k && ((ee = T.current) == null || ee.drop(), Se == null || Se(null), c(!1), I.current && ((q = (D = globalThis.getSelection) == null ? void 0 : D.call(globalThis)) == null || q.removeAllRanges()));
  }, [k, Se, c]), O(() => {
    var ee;
    se === "ready" && ((ee = I.current) == null || ee.show(g === m ? [g] : [g, m]).catch(() => {
    }));
  }, [se, g, m, n]), O(ce, [ce, M, se]), O(() => {
    let ee = 0;
    const D = () => {
      cancelAnimationFrame(ee), ee = requestAnimationFrame(ce);
    };
    return document.addEventListener("selectionchange", D), () => {
      cancelAnimationFrame(ee), document.removeEventListener("selectionchange", D);
    };
  }, [ce]), O(() => {
    const ee = R.current;
    if (ee)
      return Nk(ee, {
        flatten: (D, q) => {
          var Me, ie;
          const z = H.current, U = z == null ? void 0 : z.getBoundingClientRect(), V = U && ((Me = j.current) == null ? void 0 : Me.spotAt(D - U.left, q - U.top)), oe = V && ((ie = I.current) == null ? void 0 : ie.slotOf(V.page));
          if (!oe) return null;
          const ue = oe.slot.getBoundingClientRect();
          return { target: oe.slot, clientX: ue.left + V.x * ue.width, clientY: ue.top + V.y * ue.height };
        },
        project: (D) => {
          var Me, ie, de;
          const q = [...((Me = A.current) == null ? void 0 : Me.children) ?? []].find((ye) => {
            const me = ye.getBoundingClientRect();
            return D.left < me.right && D.right > me.left;
          }), z = q && Ht(q), U = (ie = H.current) == null ? void 0 : ie.getBoundingClientRect();
          if (!z || !U) return null;
          const V = [];
          for (const ye of [D.left, D.right])
            for (const me of [D.top, D.bottom]) {
              const Z = (de = j.current) == null ? void 0 : de.pointOf(z.page, (ye - z.left) / z.width, (me - z.top) / z.height);
              if (!Z) return null;
              V.push(Z);
            }
          const oe = V.map((ye) => ye[0] + U.left), ue = V.map((ye) => ye[1] + U.top);
          return { left: Math.min(...oe), right: Math.max(...oe), top: Math.min(...ue), bottom: Math.max(...ue) };
        }
      });
  }, []), O(() => {
    const ee = H.current, D = (q) => {
      var z;
      (z = T.current) != null && z.dragged && q.stopPropagation();
    };
    return ee == null || ee.addEventListener("click", D), () => ee == null ? void 0 : ee.removeEventListener("click", D);
  }, [n]);
  const ge = (ee) => (D) => {
    var de;
    const q = T.current;
    if (!q || D.button > 0) return;
    if (ee === "down" && D.currentTarget.setPointerCapture(D.pointerId), D.pointerType === "touch") {
      const { clientX: ye, clientY: me } = qo(D, D.currentTarget);
      (de = j.current) == null || de.desk.point(ee === "up" ? null : [ye, me]);
    }
    const { pointerId: z, pointerType: U, buttons: V, width: oe, height: ue, timeStamp: Me, type: ie } = D;
    q[ee]({ pointerId: z, pointerType: U, buttons: V, width: oe, height: ue, timeStamp: Me, type: ie, ...qo(D, D.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: R, className: "reader-book", "data-reader-book": se, onPointerMoveCapture: (ee) => {
    var q, z;
    const D = ee.pointerType === "touch" ? null : (q = H.current) == null ? void 0 : q.getBoundingClientRect();
    D && ((z = j.current) == null || z.desk.point([ee.clientX - D.left, ee.clientY - D.top]));
  }, onPointerLeave: () => {
    var ee, D;
    !((ee = M.ink) != null && ee.tool) && !i && ((D = j.current) == null || D.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: H,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": k ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ge("down"),
        onMouseDown: (ee) => {
          var D;
          (D = T.current) != null && D.dragged && ee.preventDefault();
        },
        onPointerMove: ge("move"),
        onPointerUp: ge("up"),
        onPointerCancel: ge("up"),
        onPointerLeave: () => {
          var ee;
          return (ee = T.current) == null ? void 0 : ee.leave();
        }
      },
      Ar(n)
    ),
    se === "ready" ? /* @__PURE__ */ h(_P, { stage: j, bookmarks: x, onFrame: B }, `flags-${Ar(n)}`) : null,
    se === "ready" ? /* @__PURE__ */ h(NP, { stage: j, ink: M.ink, lit: a, lamp: u, onLamp: l, pad: !!M.notes, sheet: i, onSheet: c, onFrame: B }, `desk-${Ar(n)}`) : null,
    se === "ready" ? /* @__PURE__ */ h(AP, { stage: j, onFrame: B }, `edge-${Ar(n)}`) : null,
    se === "ready" && M.notes ? /* @__PURE__ */ h(JP, { stage: j, notes: M.notes, history: s, pages: [g, m], onFrame: B }) : null,
    /* @__PURE__ */ h("div", { ref: A, className: "reader-book-flat" }),
    se === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: se === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Wo = /* @__PURE__ */ new WeakMap();
let iI = 1;
function Ar(e) {
  return e ? (Wo.has(e) || Wo.set(e, iI++), Wo.get(e)) : 0;
}
function cI(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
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
  return (Dl(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function lI(e, t) {
  const n = _([]), r = _([]), o = _(Promise.resolve()), [, s] = N(0), a = $(() => s((y) => y + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = $((y) => {
    n.current = [...n.current.slice(-49), y], r.current = [], a();
  }, [a]), c = $((y, S, g) => {
    const m = y.current.pop();
    m && (S.current.push(m), o.current = o.current.then(() => m[g]()).catch(() => {
    }), a());
  }, [a]), l = $(() => c(n, r, "undo"), [c]), u = $(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const y = (S) => {
      !(S.metaKey || S.ctrlKey) || S.altKey || S.key.toLowerCase() !== "z" || S.target instanceof Element && S.target.closest("input, textarea, select, [contenteditable='true']") || Yn(S.target) || !(S.shiftKey ? r : n).current.length || (S.preventDefault(), S.stopImmediatePropagation(), S.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return K(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const uI = 350, dI = 300, fI = 400, hI = 1200;
function mI({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = N(() => {
    var U;
    return ((U = Ge(n)) == null ? void 0 : U.book) === !0;
  });
  O(() => {
    var U;
    return f(((U = Ge(n)) == null ? void 0 : U.book) === !0);
  }, [n]);
  const y = d && r, S = cI(y, e, t), [g, m] = N(() => {
    var U;
    return ((U = Ge(n)) == null ? void 0 : U.bookPaper) ?? oi;
  });
  O(() => {
    var U;
    return m(((U = Ge(n)) == null ? void 0 : U.bookPaper) ?? oi);
  }, [n]);
  const w = $((U) => {
    _t(n, { bookPaper: U }), m(U);
  }, [n]), [v, b] = N(c), p = _(v);
  p.current = v;
  const [k, E] = N(c), [x, R] = N(1), A = _(1);
  K(() => {
    var U;
    A.current = ((U = Ge(n)) == null ? void 0 : U.bookZoom) ?? 1;
  }, [n]);
  const I = _(void 0), T = $((U) => {
    R(U), !(!we.current.single || we.current.shut) && (A.current = Math.max(1, U), clearTimeout(I.current), I.current = setTimeout(() => _t(n, { bookZoom: Math.round(A.current * 100) / 100 }), fI));
  }, [n]), [M, P] = N(!1), [C, B] = N(!1), [F, H] = N("desk"), [j, X] = N("day"), [J, te] = N(!1);
  O(() => te(!1), [y, s, n]);
  const [re, se] = N(!1), we = _({ single: o, shut: !1 });
  we.current.single = o;
  const ve = $((U) => {
    we.current.shut = U, se(U);
  }, []), fe = $(() => {
    var U;
    return (U = u.current) == null ? void 0 : U.toggleShut();
  }, [u]), Ae = $(() => {
    var U;
    return (U = u.current) == null ? void 0 : U.toggleLamp();
  }, [u]), ae = $((U) => {
    var V;
    return (V = u.current) == null ? void 0 : V.setLight(U);
  }, [u]), ce = $((U) => {
    B(U.lit), H(U.lamp), X(U.window);
  }, []), Se = lI(y, `${n}:${s}`), ge = _({ page: c, goToPage: l, syncedAt: -1 / 0 });
  ge.current.page = c, ge.current.goToPage = l;
  const Ee = _(void 0), be = $((U) => {
    U ? (b(ge.current.page), R(1)) : Ee.current && (clearTimeout(Ee.current), Ee.current = void 0, b((V) => (queueMicrotask(() => ge.current.goToPage(V)), V))), _t(n, { book: U }), f(U);
  }, [n]), Ne = $(() => be(!d), [be, d]), ee = $((U, V) => {
    b(U), E(V);
    const oe = (Me) => Jl(Me, we.current.single ? "off" : "cover"), ue = oe(U) === oe(p.current);
    p.current = U, !ue && (clearTimeout(Ee.current), Ee.current = setTimeout(() => {
      Ee.current = void 0, oe(U) !== oe(ge.current.page) && (ge.current.syncedAt = performance.now(), ge.current.goToPage(U));
    }, uI));
  }, []);
  O(() => () => clearTimeout(Ee.current), []), O(() => {
    if (!y) return;
    u.current || b(c);
    const U = setTimeout(() => {
      var V;
      Ee.current || performance.now() - ge.current.syncedAt < hI || (V = u.current) == null || V.goToPage(c);
    }, dI);
    return () => clearTimeout(U);
  }, [c, y, u]);
  const D = a[s], [q, z] = N(null);
  return O(() => {
    if (z(null), !y || D || s !== "translated") return;
    let U = !1;
    return i().then((V) => {
      U || z(V);
    }), () => {
      U = !0;
    };
  }, [y, D, s, i]), K(
    () => ({ on: y, single: o, keptZoom: A, title: S, pane: s, pdf: D ?? q, page: v, pageTo: Math.max(v, k), zoom: x, desk: M, lit: C, sheet: J, setSheet: te, shut: re, onShut: ve, toggleShut: fe, scope: n, paper: g, setPaper: w, history: Se, handle: u, setOn: be, toggle: Ne, toggleLamp: Ae, onPage: ee, onZoom: T, onDesk: P, lamp: F, window: j, setLight: ae, onLight: ce }),
    [y, o, ve, T, S, s, D, q, v, k, x, M, C, J, re, fe, n, g, w, Se, u, be, Ne, Ae, ee, F, j, ae, ce]
  );
}
const Lf = "retainpdf:reader:side-pins:v1";
function pI() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Lf)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function gI() {
  const [e, t] = N(pI), [n, r] = N(!1);
  O(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(Lf, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = $((i) => t((c) => ({ ...c, toc: i })), []), s = $((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function yI({ onUnpin: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "笔记" }),
    /* @__PURE__ */ h(Q, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Hs, { ...Ce, "aria-hidden": !0 }) })
  ] });
}
function bI(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var E;
  const { shellWidth: a, notesRoom: i, notesFit: c } = e.shell, l = t || e.layoutSpread !== "off", u = i + (n ? tp : 0), d = $u(a, r && !l, (E = globalThis.document) == null ? void 0 : E.documentElement.clientWidth, o, l ? 0 : u), f = a + i, y = l || a <= 0 ? Dt : Js(Ys()) ? no : Xl({ basis: d, stage: f + o, room: f }), { setZoomFrame: S } = e, g = a > 0, m = _(null);
  _e(() => {
    if (!g) return;
    const x = () => S({ paired: l, zoom: y });
    if (m.current !== l) {
      m.current = l, x();
      return;
    }
    const R = setTimeout(x, Gs);
    return () => clearTimeout(R);
  }, [S, g, l, y]);
  const w = Yl(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), b = i || (!l && c && (n || s) ? zr : 0), p = rp({ width: f - b, room: b, pages: w, compare: t }), k = i > 0 || p.blank >= Ul;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : y,
    notesHead: i > 0 && p.blank >= zr - 10,
    style: b && k ? { "--reader-notes-pad": `${p.pad}px`, "--reader-notes-blank": `${p.blank}px` } : void 0
  };
}
const wI = ["ask"], vI = ["ink"], kI = { crop: "截图：书本里还不能用" };
function SI() {
  const e = gI(), [t, n] = N(!1), r = Hg(e.notes && !t), { boot: o, panes: s, session: a } = r, i = uP({ shellEl: r.shell.shellEl, pane: r.panes.primaryPane, resetKey: r.viewStateKey }), { mark: c } = i, l = mP(i), u = _(null), d = $((Le, Xe, Zt = "跳转") => {
    var kn;
    c(Zt), (kn = u.current) == null || kn.goToPage(Le), r.goToPage(Le, Xe);
  }, [c, r.goToPage]), f = $((Le, Xe, Zt = "跳转") => {
    c(Zt), r.jumpToAnchor({ block_id: Le }, Xe);
  }, [c, r.jumpToAnchor]), y = $((Le) => d(Le, void 0, "目录"), [d]), S = $((Le) => f(Le, void 0, "目录"), [f]), g = $((Le) => d(Le, void 0, "页码"), [d]), m = mx(r.viewStateKey), w = m.panel, v = m.setPanel;
  _e(() => n(w === gt), [w]);
  const b = w !== null, p = CR(), { reserveRight: k } = p, E = b || k > 0, x = w ? jE(w) : 0, R = b ? x : k, A = rP(r, c), { finder: I, findTerm: T } = A, M = !!I && A.pinned, { pinned: P, set: C } = e.tocAt(A.pinned), B = P && A.pinned, { notesRoom: F } = r.shell, H = $(() => {
    v(null);
  }, []);
  OR(k, w, H);
  const { liveTranslationVisible: j, setLiveTranslationVisible: X, paneComposition: J, liveToggles: te, sourceViewOnly: re, visiblePdfMode: se } = hR(
    r,
    b,
    dR(r.shell.shellWidth, E || M || B || F > 0)
  );
  bP(r, re);
  const we = w || (r.mode === "compare" ? "compare" : "reading"), { docDark: ve, toggleDocDark: fe } = tR(), { latestLivePage: Ae, jumpToLatestLivePage: ae, offerCompletion: ce, setCompletionDismissedKey: Se, sourcePaneAction: ge } = mR(r, {
    liveTranslationVisible: j,
    setLiveTranslationVisible: X,
    liveToggles: te,
    sourceViewOnly: re,
    visiblePdfMode: se
  }), Ee = $((Le) => {
    const Xe = fR(Le, r.liveTranslationAvailable);
    Xe !== null && X(Xe), r.setModeKeepingPage(Le);
  }, [r.liveTranslationAvailable, r.setModeKeepingPage]), be = $((Le) => {
    v(Le);
  }, []), [Ne] = N(bx), ee = $((Le) => r.jumpToAnchor({ block_id: Le }), [r.jumpToAnchor]), D = $((Le) => f(Le, void 0, "待改"), [f]), q = Kx(r.sourceOnly ? "" : a.jobId, r.currentPage, D), [z, U] = N(null), V = f, { bookmarks: oe, onPdfOutline: ue, onPdfDocument: Me, zoomItem: ie, setZoomItem: de, zoomBlock: ye, closeZoom: me, zoomDocuments: Z, loadTranslatedPdf: pe, loadSourcePdf: le } = vP(r), { blockEdit: $e, editBlock: Re, revisedBlocks: He } = jR(r, se, Ne), [Ue, We] = N(null), Ke = $(() => We(null), []), bt = Sk({ documentId: a.documentId, jobId: a.jobId }), [nt, Gt] = N(!1), ut = nt ? null : a.translatedLayout, Y = mI({
    documentId: a.documentId,
    jobTitle: a.title || "",
    persistenceKey: r.viewStateKey,
    available: se !== "compare" && r.showHud,
    single: r.spread === "off",
    pane: se === "translated" ? "translated" : "source",
    documents: Z,
    loadTranslatedPdf: pe,
    currentPage: r.currentPage,
    goToPage: r.goToPage,
    handle: u
  });
  Xg({
    toggleDocDark: Y.on ? void 0 : fe,
    mode: se,
    sourceOnly: r.sourceOnly,
    setMode: r.setModeKeepingPage,
    userZoom: r.userZoom,
    onZoomChange: r.onZoomChange,
    resetZoom: r.resetZoom,
    zoomBook: Y.on ? u : void 0,
    currentPage: Y.on ? Y.page : r.currentPage,
    numPages: s.hudNumPages,
    goToPage: g,
    spread: Y.on && !Y.single ? "cover" : r.layoutSpread,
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
    contributionStore: W,
    contributions: ne,
    pageLayers: G,
    compareVersion: he,
    textMarks: Pe,
    menuSections: rt,
    pointerTakenId: wt
  } = DR(r, p, {
    translationVersions: bt,
    bookmarks: oe,
    regionHover: Ne,
    assistantPanel: w,
    closeAssistant: H,
    openAssistant: be,
    visiblePdfMode: se,
    changeWorkspace: Ee,
    jumpToBlockIn: V,
    zoomDocuments: Z,
    editBlock: $e.available && !$e.blockedReason ? Re : null,
    translatedPane: ke,
    panelHost: z,
    goToPage: d,
    notesPin: { kept: e.notes, set: e.setNotes, hidden: t ? x : 0 },
    journal: i
  }), vn = !!wt, [Cf, Of] = N([]), [Df, Bf] = N([]), Ff = K(() => ({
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
    regionHover: Ne,
    jumpToBlock: ee,
    revisedBlocks: He,
    onPdfOutline: ue,
    onPdfDocument: Me,
    zoomBlock: ye,
    textMarks: Pe,
    pageLayers: G,
    editBlock: $e.available ? Re : void 0,
    blockEdit: $e,
    editShowsSource: se !== "compare",
    loadSourcePdf: r.sessionFiles.sourceUrl ? le : void 0,
    findTerm: I === "search" ? T : "",
    compareVersion: he,
    translatedLayout: ut,
    pointerTaken: vn,
    sourceOnly: r.sourceOnly,
    sourceViewOnly: re,
    download: r.download,
    goToPage: g,
    assistant: { select: be, close: H },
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
    Ne,
    ee,
    He,
    ue,
    Me,
    ye,
    Pe,
    G,
    $e,
    Re,
    se,
    le,
    I,
    T,
    he,
    ut,
    vn,
    r.sourceOnly,
    re,
    r.download,
    g,
    be,
    H,
    ve,
    fe
  ]), Oa = K(() => ({
    currentPage: Y.on ? Y.page : r.currentPage,
    numPages: s.hudNumPages
  }), [Y.on, Y.page, r.currentPage, s.hudNumPages]), zf = [
    ql,
    `is-workspace-${we}`,
    b ? "is-assistant-open" : "",
    I ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    B ? "is-toc-docked" : "",
    F ? "is-notes-pinned" : "",
    Y.on ? "is-book-open" : "",
    J.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), lr = bI(r, {
    comparing: se === "compare",
    tocDocked: B,
    sideDocked: E,
    panelWidth: x,
    written: !t && ha(ne)
  }), Hf = VR({ documentId: a.documentId, jobId: a.jobId, versions: bt, page: Oa.currentPage, mode: se, translated: !re });
  return /* @__PURE__ */ h(Lw, { api: Te, store: W, children: /* @__PURE__ */ h(jy, { value: Ff, hud: Oa, children: /* @__PURE__ */ L(
    "div",
    {
      className: zf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": we,
      "data-pointer-taken": wt || void 0,
      onContextMenu: (Le) => {
        var Fa, za;
        const Xe = Yx(Le);
        if (!Xe) return;
        const Zt = Zn(Le), kn = Ik(), Da = [...kn, ...Li(ne, { ...Zt, page: Xe.page })], Ba = kn.length || vn ? [] : Xx({
          regions: a.regions,
          itemId: Ne.get().itemId,
          page: Xe.page,
          pane: ((za = (Fa = Zt.target) == null ? void 0 : Fa.closest(`[${De}]`)) == null ? void 0 : za.getAttribute(De)) === "translated" ? "translated" : "source",
          editBlock: $e.available && !$e.blockedReason ? Re : null,
          zoomBlock: ye
        });
        !Da.length && !Ba.length && !rt.length || (Le.preventDefault(), Of(Da), Bf(Ba), We(Xe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          B ? /* @__PURE__ */ h(kc, { bookmarks: oe, onJumpPage: y, onJumpBlock: S, pinned: !0, docked: !0, onPinChange: C }) : null,
          /* @__PURE__ */ h(iR, { state: A, bookmarkScope: r.viewStateKey, issues: q, journal: i, outline: oe }),
          /* @__PURE__ */ L("div", { className: "reader-stage", style: lr.style, children: [
            /* @__PURE__ */ h(
              Ew,
              {
                mode: se,
                documentReady: !!a.jobId,
                sourceViewOnly: re,
                onModeChange: Ee,
                compareExtra: /* @__PURE__ */ h(Wn, { place: "compare" }),
                study: Hf,
                liveTranslation: te.topBarPill ? {
                  visible: j,
                  state: r.liveTranslation,
                  onToggle: () => X((Le) => !Le),
                  latestPage: j ? Ae : null,
                  currentPage: r.currentPage,
                  onJumpToLatest: ae
                } : null,
                completion: ce ? {
                  onOpenCompare: () => {
                    Se(r.viewStateKey), Ee("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(ey, { onBeforeClose: a.prepareClose })
              }
            ),
            B ? null : /* @__PURE__ */ h(kc, { bookmarks: oe, onJumpPage: y, onJumpBlock: S, pinned: P, onPinChange: C }),
            lr.notesHead && !Y.on ? /* @__PURE__ */ h(yI, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(Tx, { active: w, margins: se !== "compare" && !Y.on, issues: { count: q.issues.length, open: () => A.setFinder("issues") } }),
            /* @__PURE__ */ h(zx, { menuItemsAt: (Le) => Li(ne, Le) }),
            /* @__PURE__ */ h(
              uw,
              {
                paneComposition: J,
                markdownSplit: b,
                assistantSplit: E,
                fixedPanelWidth: x,
                keptWidth: lr.keptWidth,
                fit: lr.fit,
                liveTranslation: r.liveTranslation,
                sourcePaneAction: ge
              }
            ),
            Y.on ? /* @__PURE__ */ h(aI, { book: Y }) : null,
            /* @__PURE__ */ h($M, { loading: o.loading, failed: o.failed, text: o.text, percent: o.percent, regionsError: !!a.readerErrors.regions, metadataError: !!a.readerErrors.metadata, onRetry: a.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              hx,
              {
                mode: se,
                modeControls: null,
                bookmarkScope: r.viewStateKey,
                startSlot: /* @__PURE__ */ h(vx, { open: I, onToggle: A.toggleSidebar }),
                leftSlot: /* @__PURE__ */ h(Zx, { edit: $e }),
                askSlot: /* @__PURE__ */ h(Wn, { place: "side", only: wI }),
                toolsSlot: /* @__PURE__ */ h(Wn, { place: "bottom", without: Y.on ? vI : void 0, off: Y.on ? kI : void 0 }),
                spread: { on: r.spread !== "off", fits: r.spread === "off" || r.layoutSpread !== "off", available: se !== "compare", onToggle: r.toggleSpread },
                book: {
                  on: Y.on,
                  available: se !== "compare",
                  zoom: Y.zoom,
                  pageTo: Y.pageTo,
                  shut: Y.shut,
                  tray: /* @__PURE__ */ h(EP, { history: Y.history, desk: Y.desk, lit: Y.lit, onLamp: Y.toggleLamp, sheet: Y.sheet, onSheet: Y.setSheet, light: { lamp: Y.lamp, window: Y.window }, onLight: Y.setLight, paper: Y.paper, onPaper: Y.setPaper, shut: Y.shut, onShut: Y.toggleShut }),
                  onTurn: (Le) => {
                    var Xe;
                    return (Xe = u.current) == null ? void 0 : Xe.turn(Le);
                  },
                  onToggle: Y.toggle,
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
              "data-dock": R ? "extension" : b ? "panel" : void 0,
              style: R ? { "--reader-dock-width": `${R}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(WE, { active: w }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: U })
              ]
            }
          )
        ] }),
        b && !x ? /* @__PURE__ */ h(AM, {}) : null,
        /* @__PURE__ */ h(
          cR,
          {
            session: a,
            zoomDocuments: Z,
            translatedLayout: ut,
            zoomItem: ie,
            setZoomItem: de,
            closeZoom: me,
            visiblePdfMode: se
          }
        ),
        /* @__PURE__ */ h(Gx, { menu: Ue, onClose: Ke, blockActions: Df, actions: Cf, sections: rt }),
        /* @__PURE__ */ h(Lv, { extensions: ho }),
        /* @__PURE__ */ h(yx, {}),
        /* @__PURE__ */ h(pP, { page: l.peekingFrom })
      ]
    }
  ) }) });
}
function sN() {
  return /* @__PURE__ */ h(SI, {});
}
export {
  H0 as A,
  Tv as B,
  kT as C,
  ud as D,
  yt as E,
  dd as F,
  pk as G,
  Dd as H,
  ld as I,
  hk as J,
  ZI as K,
  Ya as L,
  hS as M,
  ia as N,
  pS as O,
  XI as P,
  yS as Q,
  sN as R,
  jI as S,
  UI as T,
  Ve as U,
  yi as V,
  oN as W,
  rN as X,
  Je as Y,
  Ss as Z,
  Ef as _,
  SI as a,
  Rd as b,
  sE as c,
  ya as d,
  eN as e,
  Nd as f,
  pc as g,
  KI as h,
  VI as i,
  qI as j,
  YI as k,
  JI as l,
  Ll as m,
  w0 as n,
  td as o,
  nN as p,
  QI as q,
  NS as r,
  tN as s,
  WI as t,
  je as u,
  zw as v,
  hs as w,
  Ev as x,
  aa as y,
  GI as z
};
//# sourceMappingURL=ReaderApp-CLX63wiB.js.map

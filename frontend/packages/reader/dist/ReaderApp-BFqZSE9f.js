var Sl = Object.defineProperty;
var Eo = (e) => {
  throw TypeError(e);
};
var kl = (e, t, n) => t in e ? Sl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Po = (e, t, n) => kl(e, typeof t != "symbol" ? t + "" : t, n), Mo = (e, t, n) => t.has(e) || Eo("Cannot " + n);
var Jt = (e, t, n) => (Mo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ro = (e, t, n) => t.has(e) ? Eo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Io = (e, t, n, r) => (Mo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as R, jsx as h, Fragment as Se } from "react/jsx-runtime";
import { useState as I, useEffect as $, useMemo as W, useCallback as N, useRef as A, useLayoutEffect as Ce, memo as yn, createContext as bn, useContext as Et, Fragment as Kn, forwardRef as Tl, useImperativeHandle as zr, useSyncExternalStore as Nt, Component as El, Suspense as ds, lazy as fs, useId as hs } from "react";
import { pdfjs as $n, Page as Pl, Document as Ml } from "react-pdf";
import { getReaderAdapters as qe, requireAdapter as qt } from "./adapters.js";
import { resolveReaderDownloadName as Rl, resolveReaderDownloadUrls as Il, READER_PROGRESS_COPY as st, trimString as Dn, READER_DOWNLOAD_ACTIONS as xl, disabledReason as Nl } from "./runtime/state.js";
import { r as Al, b as _l } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as fr, isFinishedJobStatus as dn } from "@retainpdf/domain/job";
import { n as ms, d as Ll, f as Gn, k as xo, b as Cl, c as $l, j as We, p as ht, g as Dl, l as dt, i as ps } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Ol } from "@retainpdf/api/documents";
import { isReaderTransportError as zl, createReaderTransportError as Fl } from "./contracts.js";
import { toast as hr, Toaster as Bl } from "sonner";
import { ChevronLeft as gs, PenLine as On, ZoomIn as Hl, Check as Fr, X as at, Copy as Br, ChevronUp as Ul, ChevronDown as zn, History as jl, LoaderCircle as Wl, Pin as ys, LogOut as Kl, FileText as bs, Columns2 as vs, Languages as ws, Radio as Vl, ArrowDownToLine as ql, CheckCircle2 as Jl, NotebookPen as Hr, StickyNote as Ss, MessageSquareText as Xl, Trash2 as Ur, Pencil as Gl, FileImage as Yl, MessageCircle as ks, Scan as Zl, GitCompareArrows as Ql, Star as Ts, Highlighter as Es, CodeXml as ec, Eraser as tc, Undo2 as nc, BookText as rc, ChevronRight as Ps, Minus as Ms, Plus as Rs, ArrowLeft as oc, Play as ac, Activity as sc, CircleHelp as ic, Download as lc, Bookmark as cc, Contrast as uc, Search as Is, PinOff as dc } from "lucide-react";
import { Button as V, Textarea as xs, IconButton as Tt, Input as jr } from "@retainpdf/ui";
import { e as Ns, m as fc, a as As, c as hc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as _s } from "react-dom";
const mc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, pc = "", gc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Wr = (e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, y0 = (...e) => {
  var n;
  return (((n = qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, b0 = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, it = () => qt("defaultReaderDataPort"), No = () => qt("defaultReaderPageConfigPort"), Ao = {
  get apiPrefix() {
    return it().apiPrefix;
  },
  fetchProtected: (...e) => it().fetchProtected(...e),
  loadMarkdownPayload: (e) => it().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => it().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => it().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => it().loadJobPayload(e),
  loadReaderPayload: (e, t) => it().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => it().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return it().liveTranslation;
  }
}, Ls = {
  messageTargetOrigin: () => No().messageTargetOrigin(),
  readerJobId: () => No().readerJobId()
}, Cs = () => {
  var e;
  return ((e = qe()) == null ? void 0 : e.liveTranslation) ?? null;
}, Kt = () => {
  var t;
  const e = qe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ge = () => {
  const e = qe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => qt("fetchDocumentByJobId")(...n),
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
}, yc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, bc = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, vc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, wc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Rl(...e);
}, Sc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Il(...e);
}, kc = (...e) => qt("downloadProtectedResource")(...e), Tc = (...e) => qt("failDownloadToast")(...e), v0 = (e, t) => qt("resolveMarkdownAssetUrl")(e, t), _o = "/api/v1", $s = 2 * 1024 * 1024;
function Ds(e) {
  const t = new $n.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let Lo = !1;
function Os() {
  if (Lo)
    return;
  const e = Kt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && ($n.GlobalWorkerOptions.workerSrc = e, Lo = !0);
}
const Ec = 48 * 1024 * 1024;
function Pc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Mc = 2, Ve = /* @__PURE__ */ new Map();
function mr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function Co(e) {
  if (Ve.size < Mc) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function Rc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Kr(e, t = Kt().fetchProtected, n = {}) {
  var u, d, f, g, y, m, p, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return mr(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (g = n.signal) == null ? void 0 : g.removeEventListener) == null || y.call(g, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await Rc(s);
    throw S && (v.reason = S), v;
  }
  const i = Ic(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Co(), Ve.set(r, v), v;
  }
  (p = (m = n.signal) == null ? void 0 : m.addEventListener) == null || p.call(m, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ve.has(r) ? mr(r, c) : (Co(), Ve.set(r, c)), c;
}
function Ic(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Ec ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const xc = { file: null, loading: !1, error: "" }, Nc = { file: null, loading: !0, error: "" };
function Ac(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = I(null);
  if ($(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      mr(n, s);
      return;
    }
    const i = new AbortController();
    return Kr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return xc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Nc;
}
async function zs(e, t) {
  Os();
  const n = await Kr(Wr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Kt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: $s,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? $n.getDocument({ ...o, range: Ds(n.ranged) }) : $n.getDocument({ ...o, data: n.data })).promise;
}
function _c() {
  const e = () => {
    var r;
    return Al(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = I(e);
  return $(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...g) {
          const y = f.apply(this, g);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), y;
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
function Lc() {
  const e = _c(), t = W(() => vc(Ls), [e]), n = W(() => bc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Cc(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [l, c] = I({
    documentId: "",
    jobId: ""
  }), [u, d] = I({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", g = u.documentId === t ? u.jobId : "", y = n || f, [m, p] = I({
    jobId: "",
    documentId: ""
  }), b = m.jobId === y ? m.documentId : "", w = t || b, v = !!t && !y, [S, k] = I(null), P = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, M = v || !!P, L = N((O) => {
    const E = `${O.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: E
      });
    else if (!a.current)
      return;
    const T = `${O.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  $(() => {
    k((O) => O && O.sessionIdentity !== r ? null : O);
  }, [r]);
  const _ = N((O) => {
    switch (O.type) {
      case "resolved-document-job":
        c({ documentId: O.documentId, jobId: O.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: O.documentId, jobId: O.jobId });
        break;
      case "resolved-job-document":
        p((E) => E.jobId === O.jobId && E.documentId === O.documentId ? E : { jobId: O.jobId, documentId: O.documentId });
        break;
      case "committed-source":
        k({
          documentId: O.documentId,
          revision: O.revision,
          sessionIdentity: O.sessionIdentity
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
    rejectedDocumentJobId: g,
    sessionJobId: y,
    resolvedJobDocument: m,
    setResolvedJobDocument: p,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: P,
    sourceViewOnly: M,
    refreshCommittedDocument: L,
    applyIdentityEvent: _
  };
}
function $o(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function $c(e) {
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
    const l = `${i || ""}`.trim();
    if (l) return l;
  }
  return "";
}
function Do(e, t) {
  return Wr(fr(e, t));
}
function Dc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Oc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Dc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function pr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: gc.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ls.messageTargetOrigin()
    );
  } catch {
  }
}
function Fn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), pr({ percent: t, text: n, stage: r });
}
function zc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = I(null), [c, u] = I(null), [d, f] = I(""), [g, y] = I(0), m = d === n ? i : null, p = d === n ? c : null, b = $o(m), w = dn(b), v = N(() => {
    y((_) => _ + 1);
  }, []), S = N((_) => {
    l(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = N((_) => {
    l(null), u(null), f(_);
  }, []), P = A(""), M = A(""), L = N(async () => {
    const _ = o.current;
    if (!_ || P.current === _) return;
    const O = Ge().loadJobPayload;
    if (typeof O != "function") return;
    const E = a.current.value;
    P.current = _;
    try {
      const T = await O(_);
      if (s.current || a.current.value !== E || o.current !== _ || !T || typeof T != "object")
        return;
      const x = $o(T);
      l(T), f(r.current), !dn(x) && M.current === _ && (M.current = ""), x === "succeeded" && M.current !== _ && (M.current = _, y((D) => D + 1));
    } catch {
    } finally {
      P.current === _ && (P.current = "");
    }
  }, []);
  return $(() => {
    M.current = "";
  }, [n]), $(() => {
    if (!t || w || !m) return;
    const _ = window.setInterval(() => {
      document.visibilityState !== "hidden" && L();
    }, 1e3);
    return () => window.clearInterval(_);
  }, [w, L, m, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: m,
    scopedManifestPayload: p,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: g,
    refreshJobArtifacts: v,
    refreshJobStatus: L,
    publishPayload: S,
    clearPayload: k
  };
}
function gr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Fc(e, t) {
  e(t), gr(t);
}
function Bc(e) {
  const [t, n] = I(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), gr(a));
  }, [e]), o = N((a) => {
    Fc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), gr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Oo(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Hc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Oo(n.active_job_id),
    activeVersionId: Oo(n.active_version_id)
  };
}
function Uc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function jc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Wc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Kc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Vc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Kc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function qc(e) {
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
async function yr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Fn(s, r, n, "download");
  const i = await Kr(t, Kt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Fn(s, o, n, "download"), i);
}
async function Jc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Fn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    yr({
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
    yr({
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
function Xc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Gc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Ol,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Xc(o.href, t, a)), !0);
}
const Ee = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Vr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ee(t[0]), Ee(t[1]), Ee(t[2])];
};
function Xt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Fs(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ee(t.index));
  if (n < 0 || !(Ee(t.width) > 0) || !(Ee(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Ee) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Vr(l.fill) }] : [];
  }), o = zo(t.blocks), a = Yn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Yn([l.cover])[0] ?? null, rules: Yn(l.rules), blocks: zo(l.blocks) }] : [];
  });
  return { index: n, width: Ee(t.width), height: Ee(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Yn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ee) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Vr(n.fill) }] : [];
  });
}
function zo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Ee(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Ee(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Ee(c.w),
          h: Ee(c.h),
          d: Ee(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Ee(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Ee(s.x), baseline: Ee(s.baseline), width: Ee(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Vr(n.color), lines: o }];
  });
}
function Yc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Fs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Zc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ee(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Yc(a, o);
}
const Qc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), eu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function tu(e) {
  const t = `${e || ""}`.trim();
  return Qc.has(t) ? t : "not_kept";
}
const Fo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, nu = (e) => `RPR ${e}`;
async function br(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Fo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: tu(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(Ee(w.index));
    v >= 0 && l.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: nu(`${w.family}`), weight: Ee(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Ee(b))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: g,
    loadPage(b) {
      const w = l.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Fs(Fo(await S.json())) : null).catch(() => null), y.set(b, v)), v;
    },
    loadMath(b) {
      let w = m.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), m.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function ru(e, t = fetch) {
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
function Bs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Bo = /* @__PURE__ */ new Set();
async function ou(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Bo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Bo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Hs(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await ou(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function au() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const su = 5e3, iu = 360;
function Us() {
  try {
    const e = Ao.fetchProtected;
    return {
      apiPrefix: Ao.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Wr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function lu(e, t) {
  const [n, r] = I({ status: "idle" }), [o, a] = I(0), s = A(au()).current, i = A(Us()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await Zc(s);
        d = y ? ru(y) : null;
      } else {
        const y = await br(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const m = eu.has(y.reason || "");
            r((p) => p.status === "generating" || m ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, g = await Hs(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!g) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Bs(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = N(() => {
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
  return $(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > iu) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      br(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((g) => g + 1));
      }).catch(() => {
      });
    }, su);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const cu = 3e3, uu = ["erase", "tables"];
function du(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function fu(e) {
  return !!(e && e.fonts.length && uu.every((t) => e.features.has(t)));
}
async function hu(e, { signal: t, waitMs: n = cu } = {}) {
  const r = Us();
  if (!e || !r || du()) return null;
  const o = (async () => {
    const l = (await br(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !fu(l) || t != null && t.aborted ? null : await Hs(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Bs(l.fonts) } : null;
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
const Tn = {
  regions: null,
  metadata: null
};
function mu(e) {
  const {
    sessionJobId: t,
    jobId: n,
    routeDocumentId: r,
    documentJobId: o,
    rejectedDocumentJobId: a,
    sourceOnly: s,
    locationKey: i,
    sessionIdentity: l,
    committedSource: c,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: g,
    jobRefreshRevision: y,
    sessionEpochRef: m,
    closingRef: p,
    activeLoadAbortRef: b
  } = e, [w, v] = I(""), [S, k] = I(""), [P, M] = I(null), [L, _] = I(null), [O, E] = I(null), [T, x] = I(!1), [D, z] = I(""), [j, K] = I([]), [te, se] = I(!1), [re, le] = I(() => ({
    source: null,
    translated: null
  })), [oe, Te] = I(
    Tn
  ), [be, me] = I({
    loading: !0,
    percent: 4,
    text: st.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const ue = new AbortController(), Ae = m.current.value, ce = qc({
      sessionEpochRef: m,
      closingRef: p,
      abort: ue,
      sessionEpoch: Ae
    });
    b.current = ue;
    const pe = Ge();
    if (p.current)
      return ue.abort(), () => {
        b.current === ue && (b.current = null);
      };
    let xe = !1;
    function F(ee, ve) {
      ce.markFailed(), se(!0), me({
        loading: !1,
        percent: 100,
        text: ee,
        stage: "failed",
        failed: !0
      }), pr({ percent: 100, text: ve, stage: "failed" });
    }
    function J() {
      x(!0), xe || se(!0), me({
        loading: !1,
        percent: 100,
        text: st.ready,
        stage: "ready",
        failed: !1
      }), pr({ percent: 100, text: st.ready, stage: "ready" });
    }
    function X() {
      return c != null && c.documentId ? Do(
        c.documentId,
        c.revision
      ) : mc() ? pc : pe.resolveResourceUrl(fr(r));
    }
    async function ne() {
      var Q;
      let ee = { activeJobId: "", activeVersionId: "" };
      try {
        const fe = await ((Q = pe.fetchDocument) == null ? void 0 : Q.call(pe, r));
        fe && (ee = Hc(fe));
      } catch {
      }
      const ve = Uc({
        link: ee,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (ve.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: l
        }), g("source")) : g("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: l
        }), g("source");
        return;
      }
      const ae = X();
      if (ce.isInactive()) return;
      v(ae), k(""), z(""), f(l);
      const H = await yr({
        url: ae,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: me
      });
      if (!ce.isInactive()) {
        if (!H) {
          F("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(H), J();
      }
    }
    async function de() {
      var G;
      const ee = !c, ve = !!(ee && pe.loadSessionSnapshot && pe.loadReaderOptionalArtifacts), ae = ve ? pe.loadReaderOptionalArtifacts(t) : null, H = await ((G = pe.loadSessionSnapshot) == null ? void 0 : G.call(pe, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: ee && !ve
      })), Q = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await pe.loadReaderPayload(t, {
        includeOptionalArtifacts: ee
      });
      if (ce.isInactive()) return;
      let fe = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          fe = H.linkedDocument;
        else {
          try {
            fe = await pe.fetchDocumentByJobId(_o, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const Ie = $c(Q.jobPayload) || `${(fe == null ? void 0 : fe.document_id) || ""}`.trim();
      Ie && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ie
      });
      const _e = jc({
        payloadDocumentId: Ie,
        linkedActiveJobId: `${(fe == null ? void 0 : fe.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(fe == null ? void 0 : fe.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (_e.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: _e.documentId,
          revision: _e.revision,
          sessionIdentity: l
        }), g("source");
        return;
      }
      const $e = pe.resolveReaderSourcePdf(Q.manifestPayload), Ze = pe.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), Be = typeof $e == "string" ? $e : pe.resolveReaderArtifactUrl($e), De = r || Ie, Ke = c != null && c.documentId ? Do(
        c.documentId,
        c.revision
      ) : Be || (De ? pe.resolveResourceUrl(fr(De)) : ""), ze = c ? "" : Ze || "";
      v(Ke || ""), k(ze), z(Oc(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: l
      });
      let Qe = null;
      const He = () => (Qe = ze ? hu(t, { signal: ce.signal }) : Promise.resolve(null), Jc({
        sourceFinal: Ke || "",
        translatedFinal: Qe.then((Z) => Z ? "" : ze),
        fence: ce,
        setBoot: me
      })), Ue = !!(Ke || ze), je = ae && Ue ? He() : null;
      je == null || je.catch(() => {
      });
      const U = (Z) => {
        ce.isInactive() || (K(c ? [] : ms(Z.regionsPayload)), le(c ? { source: null, translated: null } : Ll(Z.readerMetadata)), Te(c ? Tn : Z.readerErrors ?? Tn), se(!0));
      };
      if (ae ? (xe = !0, ae.then(U)) : U(Q), !Ue) {
        F(st.failed, st.failed);
        return;
      }
      const Y = await (je ?? He());
      if (Y.status !== "inactive") {
        if (Y.status === "incomplete") {
          F("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Y.sourceBytes), _(Y.translatedBytes), E(await Qe ?? null), J();
      }
    }
    async function ie() {
      x(!1), M(null), _(null), E(null), K([]), se(!1), le({ source: null, translated: null }), Te(Tn), Fn(me, 8, st.metadata, "metadata");
      try {
        if (s) {
          await ne();
          return;
        }
        if (!t) {
          F(st.failed, st.failed);
          return;
        }
        await de();
      } catch (ee) {
        if (ce.isClosedOrStale() || (ee == null ? void 0 : ee.name) === "AbortError") return;
        ce.markFailed();
        const ve = Number(ee == null ? void 0 : ee.status), ae = `${(ee == null ? void 0 : ee.reason) || ""}`, H = Vc({ status: ve, reason: ae, sessionJobId: t });
        if (H && (await Gc({
          apiPrefix: _o,
          documentId: H,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (Wc({
          status: ve,
          reason: ae,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), g("source");
          return;
        }
        const Q = ee instanceof Error ? ee.message : st.failed;
        F(Q, Q);
      }
    }
    return ie(), () => {
      ue.abort(), b.current === ue && (b.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, g]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: P,
    translatedFile: L,
    translatedLayout: O,
    assetsReady: T,
    title: D,
    regions: j,
    regionsSettled: te,
    readerMetadata: re,
    readerErrors: oe,
    boot: be
  };
}
function pu() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Lc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = N(() => u.current(), []), f = Cc({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: g,
    documentId: y,
    sourceOnly: m,
    sourceViewOnly: p
  } = f, { mode: b, setMode: w, switchSessionMode: v } = Bc(p);
  u.current = () => {
    v("source");
  }, i.current = a, l.current = y, c.current = g;
  const S = zc({
    sessionJobId: g,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: P,
    jobStatus: M,
    jobTerminal: L,
    jobRefreshRevision: _,
    refreshJobArtifacts: O,
    refreshJobStatus: E
  } = S, T = mu({
    sessionJobId: g,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: m,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: _,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), x = N(() => {
    var z;
    e.current = !0, (z = t.current) == null || z.abort();
  }, []), D = W(
    () => ({
      fetchProtected: Ge().fetchProtected,
      jobId: g,
      jobPayload: k,
      manifestPayload: P,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: p
    }),
    [g, k, P, T.sourceUrl, T.translatedUrl, p]
  );
  return {
    jobId: g,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: L,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: m,
    mode: b,
    setMode: w,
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
    download: D,
    refreshJobArtifacts: O,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: x
  };
}
const gu = 160, yu = 8, bu = 0;
function vu() {
  const e = A(null), [t, n] = I(null), [r, o] = I(bu), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < gu || o((u) => Math.abs(u - c) < yu ? u : c);
    }, l = new ResizeObserver((c) => {
      var u, d;
      i(((d = (u = c[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? s.clientWidth);
    });
    return l.observe(s), i(s.clientWidth), () => l.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: a
  };
}
function wu(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: a } = e, s = r && o, i = r && a && !n, l = t === "source" || t === "compare", c = !n && (t === "translated" || t === "compare");
  return {
    mountSource: s,
    mountTranslated: i,
    showSource: l,
    showTranslated: c,
    compareMode: t === "compare" && l && c && s && i,
    primaryPane: t === "translated" ? "translated" : "source"
  };
}
const Zn = { source: 0, translated: 0 };
function Su(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = A(c);
  u.current = c;
  const [d, f] = I(() => ({
    identity: c,
    pages: Zn
  })), [g, y] = I(() => ({ identity: c, tick: 0 })), m = d.identity === c ? d.pages : Zn, p = g.identity === c ? g.tick : 0, b = wu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = b, v = N((E, T) => {
    u.current === c && f((x) => {
      const D = x.identity === c ? x.pages : Zn;
      return D[T] === E && x.identity === c ? x : {
        identity: c,
        pages: { ...D, [T]: E }
      };
    });
  }, [c]), S = A(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const E = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === E && y((T) => ({
        identity: E,
        tick: T.identity === E ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), y((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const P = W(
    () => Math.max(m.source, m.translated),
    [m]
  ), M = w === "translated" ? m.translated : m.source || m.translated, L = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, O = `${c}-${p}-${L}-${n}-${m.source}-${m.translated}-${_}`;
  return {
    ...b,
    numPagesByPane: m,
    hudNumPages: P,
    primaryNumPages: M,
    metricsTick: p,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: O
  };
}
const Me = "data-reader-page", ke = "data-reader-pane", Vn = "data-natural-height", js = "reader-react-root", Ws = "reader-react-grid", Ks = "reader-react-scroll-shell", vn = "reader-react-pdf-pane", Vs = "reader-react-pdf-page", Bn = "reader-react-pdf-page-placeholder", qr = "reader-react-pdf-page-slot";
function Hn(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${ke}="${t}"]` : n;
}
function Jr() {
  return `.${qr}[${Me}]`;
}
function Un(e) {
  return Number(e.getAttribute(Me));
}
const qs = 0.25, jn = 1, ku = 0.05, wn = 0.5, Tu = 16, Eu = 8, Js = Tu + Eu, Pu = 720;
function Bt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Xs(e) {
  return Number.isFinite(e) && e < Pu;
}
function zt(e, t = Number.POSITIVE_INFINITY) {
  return Xs(t) && (e === "source" || e === "translated") ? jn : wn;
}
function ut(e) {
  return Number.isFinite(e) ? Math.min(jn, Math.max(qs, e)) : wn;
}
function fn(e, t) {
  const n = ut(Number(e) + t * ku);
  return Math.round(n * 100) / 100;
}
function Mu(e) {
  return Math.round(ut(e) * 100);
}
function Gs(e) {
  const n = (Number(e) || 0) - Js;
  return Math.max(160, Math.floor(n));
}
function Ru(e, t = wn) {
  const n = ut(t);
  return Gs((Number(e) || 0) * n);
}
function Iu(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${ke}]`)
  ).map((s) => ({
    pane: s,
    cx: s.scrollLeft + s.clientWidth / 2,
    hadOverflow: s.scrollWidth > s.clientWidth + 1
  })), a = () => {
    e.scrollLeft = Math.max(0, n * t - e.clientWidth / 2), e.scrollTop = Math.max(0, r * t - e.clientHeight / 2);
    for (const { pane: s, cx: i, hadOverflow: l } of o) {
      const c = Math.max(0, s.scrollWidth - s.clientWidth);
      if (c <= 0) {
        s.scrollLeft = 0;
        continue;
      }
      l ? s.scrollLeft = Math.min(
        c,
        Math.max(0, i * t - s.clientWidth / 2)
      ) : s.scrollLeft = c / 2;
    }
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(a);
  });
}
const xu = 8;
function Nu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < xu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ys = 200, Au = [
  "markdown"
], _u = Au;
function Zs(e) {
  return _u.includes(e);
}
const Lu = "retainpdf:reader:view:v1:", Ho = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Cu = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Qs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function vr(e) {
  return `${e || ""}`.trim();
}
function $u({
  documentId: e,
  jobId: t
}) {
  const n = vr(e);
  if (n) return `document:${n}`;
  const r = vr(t);
  return r ? `job:${r}` : "";
}
function ei(e) {
  const t = vr(e);
  return t ? `${Lu}${t}` : "";
}
function Du(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Ou(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ho.has(t) || !Ho.has(n) || t === n))
    return { left: t, right: n };
}
function zu(e) {
  return e === null ? null : Zs(e) ? e : void 0;
}
function Fu(e) {
  return Cu.has(e) ? e : void 0;
}
function ti(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Du(t.anchor), r = Number(t.zoom), o = Fu(t.mode), a = Ou(t.splitLayout), s = zu(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { splitLayout: a } : {},
    ...s !== void 0 ? { assistantPanel: s } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function ot(e, t = Qs()) {
  const n = ei(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ti(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function qn(e, t, n = Qs()) {
  const r = ei(e);
  if (!r || !n) return null;
  const o = ot(e, n), a = ti({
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
function Bu(e, t, n = "") {
  var f;
  const [r, o] = I(() => {
    var g;
    return ((g = ot(n)) == null ? void 0 : g.zoom) ?? zt(e, Bt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = ot(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var m;
    if (s.current === n) return;
    s.current = n;
    const g = (m = ot(n)) == null ? void 0 : m.zoom;
    l.current = g !== void 0;
    const y = g ?? zt(e, Bt());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const g = zt(e, Bt()), y = a.current;
    Math.abs(g - y) < 5e-4 || (i.current = 1, a.current = g, o(g));
  }, [e]);
  const c = N((g, y) => {
    const m = ut(g), p = a.current;
    Math.abs(m - p) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : m / (p || 1), a.current = m, l.current = !0, qn(s.current, { zoom: m }), o(m));
  }, []), u = N((g) => {
    c(fn(a.current, g));
  }, [c]), d = N((g) => {
    c(zt(g));
  }, [c]);
  return Ce(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, Iu(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const Hu = 160, Uu = 3e-3, Uo = 50, ju = 16, Wu = 800;
function Ku(e, t = 0) {
  const n = t === 1 ? ju : t === 2 ? Wu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Uo, Math.min(Uo, r));
  return Math.exp(-o * Uu);
}
function Vu(e, t, n = 0) {
  return ut(e * Ku(t, n));
}
function qu(e) {
  return Math.round(ut(e) * 100) / 100;
}
function Ju(e, t, n) {
  const r = ut(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return ut(t) / r;
  const a = (o + Js) / r;
  return Gs(a * ut(t)) / o;
}
function Xu(e) {
  return Array.from(e.querySelectorAll(Jr()));
}
function Gu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Yu(e, t, n) {
  let r = null;
  for (const s of Xu(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = Gu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Me) || "",
    pane: o.getAttribute(ke) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Zu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ni(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Jr()}[${Me}="${t.page}"][${ke}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Zu(n, e).scrollLeft += a);
}
function Qu(e, t, n, r) {
  const o = e.querySelector(`.${Ws}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Gt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const ed = 600, td = 1e3;
function nd(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || ni(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), td);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function rd(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  $(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = qu(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Gt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Gt(f.grid));
      }, ed), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var g, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (g = i.current) == null || g.call(i), i.current = null;
        const m = s.current;
        m && (m.fallback && clearTimeout(m.fallback), s.current = null, Gt(m.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Yu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Vu(d.target, u.deltaY, u.deltaMode);
      const f = Ju(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = Qu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Hu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Gt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Gt(l.grid), !(!e || !l.anchor) && (ni(e, l.anchor), (c = i.current) == null || c.call(i), i.current = nd(e, l.anchor)));
  }, [t, e]);
}
function od(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: N((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Xr = 56;
function ri(e, t = Xr) {
  return e.getBoundingClientRect().top + t;
}
function oi(e, t) {
  if (!e.length)
    return null;
  let n = null, r = -1 / 0;
  for (const l of e) {
    const c = l.getBoundingClientRect();
    c.height < 8 || c.width < 8 || c.top <= t + 1 && c.top >= r && (n = l, r = c.top);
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
  const o = Un(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Ht(e, t, n = Xr) {
  if (!e)
    return null;
  const r = Hn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = ri(e, n), i = oi(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Pt(e, t, n = "auto", r, o = Xr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Hn(a, r))), i || (i = e.querySelector(Hn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function ad(e, t, n = "smooth", r) {
  return Pt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function wr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Pt(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !s && (s = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const c of o)
    c <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(l);
    }) : i.push(setTimeout(l, c));
  return () => {
    a = !0;
    for (const c of i)
      clearTimeout(c);
  };
}
function sd(e, t, n) {
  return wr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Wn(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Je(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function id(e, t, n = !0, r = "", o) {
  const [a, s] = I(1);
  return $(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Hn(void 0, o), f = () => {
      if (l) return;
      const m = Array.from(i.querySelectorAll(d));
      if (!m.length)
        return;
      const p = ri(i), b = oi(m, p);
      b && s(b.page);
    }, g = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", g, { passive: !0 });
    };
    return y(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", g);
    };
  }, [e, t, n, r, o]), a;
}
const ld = `canvas, .react-pdf__Page, .${Vs}, .${Bn}`, jo = /* @__PURE__ */ new WeakMap();
function cd(e) {
  const t = Number(e.getAttribute(Vn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = jo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(ld), jo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function ud(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function dd(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Jr()).forEach((r) => {
    const o = Un(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = cd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function fd(e, t, n = "", r) {
  const [o, a] = I(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, Ce(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const v = e.current;
      if (!v) return;
      const S = dd(v);
      ud(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, g = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const y = window.setTimeout(g, 100), m = window.setTimeout(() => {
      u = !0, g();
    }, 300), p = window.setTimeout(g, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => g()), w.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(m), window.clearTimeout(p), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const hd = [0, 48, 140, 320, 560], md = 700, pd = [80, 200, 400], gd = 500, yd = 50, bd = /* @__PURE__ */ new Set([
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
]), vd = 180, Wo = [0, 48, 140, 320, 700, 1200];
function wd(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((T = ot(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), g = A(null), y = A(null), m = A(a), p = A(""), b = A(n);
  b.current = n;
  const w = N(() => {
    var x;
    (x = d.current) == null || x.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = N(() => {
    !c.current && l.current == null || (w(), g.current != null && (clearTimeout(g.current), g.current = null), l.current = null, c.current = !1);
  }, [w]), S = N((x = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const D = () => {
      y.current = null, qn(m.current, {
        anchor: Je(i.current)
      });
    };
    x ? D() : y.current = setTimeout(D, vd);
  }, []), k = N((x) => {
    i.current = Je(x), l.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, c.current = !1;
    }, yd);
  }, []);
  $(() => {
    if (!o)
      return;
    let x = !1, D = null, z = null, j = null;
    const K = () => {
      if (x) return;
      const te = e.current;
      if (!te) {
        j = setTimeout(K, 50);
        return;
      }
      D = te, z = () => {
        if (c.current)
          return;
        const se = Ht(D, b.current);
        se && (i.current = se, S());
      }, D.addEventListener("scroll", z, { passive: !0 }), c.current || z();
    };
    return K(), () => {
      x = !0, j != null && clearTimeout(j), D && z && D.removeEventListener("scroll", z);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const x = e.current;
    if (!x) return;
    const D = (z) => {
      z.metaKey || z.ctrlKey || z.altKey || bd.has(z.key) && v();
    };
    return x.addEventListener("wheel", v, { passive: !0 }), x.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", D), () => {
      x.removeEventListener("wheel", v), x.removeEventListener("touchmove", v), window.removeEventListener("keydown", D);
    };
  }, [o, e, v]), Ce(() => {
    var D;
    if (m.current === a) return;
    S(!0), w(), g.current != null && (clearTimeout(g.current), g.current = null), m.current = a, p.current = "";
    const x = (D = ot(a)) == null ? void 0 : D.anchor;
    i.current = x ? Je(x) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var D;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const x = Je(
      ((D = ot(a)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = x, l.current = x, c.current = !0, w(), d.current = wr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Wo,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Math.max(...Wo) + 160), () => w();
  }, [o, s, a, e, k, w]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const x = l.current ? Je(l.current) : Je(i.current);
    return c.current = !0, l.current = x, i.current = x, w(), d.current = wr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: hd,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, md), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), g.current != null && (clearTimeout(g.current), g.current = null), S(!0);
  }, [w, S]);
  const P = N(() => {
    const x = Ht(
      e.current,
      b.current
    );
    return Je(x || i.current);
  }, [e]), M = N(() => {
    c.current = !0;
    const x = Ht(
      e.current,
      b.current
    ), D = Je(x ?? i.current);
    return i.current = D, l.current = D, S(), D;
  }, [e, S]), L = N((x, D, z) => {
    const j = z || b.current, K = Wn(x, D || 1), te = { page: K, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, S(), w(), ad(e.current, K, "smooth", j), d.current = sd(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: j,
        delaysMs: pd,
        onDone: () => k(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(te);
    }, gd);
  }, [e, k, w, S]), _ = N(() => Je(i.current), []), O = N(() => c.current, []), E = N(() => {
    if (!c.current || !l.current)
      return;
    const x = Je(l.current);
    Pt(
      e.current,
      x,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: M,
    goToPage: L,
    getAnchor: _,
    isRestoring: O,
    repinIfRestoring: E
  };
}
function Sd(e, t) {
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
function ai(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const kd = [0, 80, 200, 400, 800], Td = 120, Ed = 400;
function Pd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const g = A(i);
  g.current = i;
  const y = A(n);
  y.current = n, $(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const m = yc(), p = Sd(m, f.current);
    if (p == null && (m != null && m.blockId) && !u) return;
    const b = ai(m, p, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (p == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, m && ((k = g.current) == null || k.call(g, m, p));
    const w = [];
    let v = 0;
    for (const P of kd)
      v = Math.max(v, P), w.push(
        setTimeout(() => {
          d.current(p);
        }, P)
      );
    return w.push(
      setTimeout(() => {
        var P;
        (P = y.current) == null || P.call(y);
      }, v + Td)
    ), () => {
      for (const P of w) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function Md(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Rd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Ed,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = A(a);
  u.current = a;
  const d = A(c);
  d.current = c;
  const f = A(0);
  $(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const g = setTimeout(() => {
      var b;
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", m = _l(y, o, u.current);
      if (f.current = o, m === null) return;
      const p = `${new URLSearchParams(m).get("block_id") || ""}`.trim();
      t.current = ai(
        { blockId: p },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Md)(m);
    }, s);
    return () => clearTimeout(g);
  }, [
    n,
    r,
    o,
    s,
    i,
    l,
    t
  ]);
}
function Id(e) {
  const t = A(""), [n, r] = I(!1), o = N(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Pd(a, t, o), Rd(e, t, n);
}
const Yt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function xd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ko(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function si(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ko(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ko(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Nd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = si(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const a = new Map(n.items.map((l) => [l.item_id, l])), s = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const l of t.changed_item_ids)
    a.has(l) && s.set(l, t.seq);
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
function Ad(e) {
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
function _d(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Ld(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Cd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function $d(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Vo = [250, 500, 1e3, 2e3, 4e3], Qn = [80, 160, 320, 640, 1e3, 1500], qo = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Sr(e, t) {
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
function Gr(e) {
  return zl(e) ? `${e.code || ""}`.trim() : "";
}
function En(e, t) {
  const n = Gr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Dd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (si(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Fl(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = Gr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Qn[Math.min(s, Qn.length - 1)];
    if (await Sr(i, r), s >= Qn.length + 2) throw a;
  }
}
function Od({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = I(Yt), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = dn(c) ? c : "";
  return $(() => {
    if (!n || !l) {
      i.current = "", s.current = Yt, a(Yt);
      return;
    }
    const d = r === void 0 ? Cs() : r, f = i.current === l;
    if (i.current = l, !d) {
      const v = {
        ...f ? s.current : Yt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const g = new AbortController();
    let y = !1;
    const m = {
      ...f ? s.current : Yt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = m, a(m);
    const p = (v) => {
      g.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !g.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: g.signal });
          y = !0, p((k) => ({
            ...k,
            layoutByPage: xd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Gr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: En(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          p((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: c,
            error: En(S, "正在等待 OCR 版面数据")
          })), await Sr(Vo[Math.min(v, Vo.length - 1)], g.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || g.signal.aborted) return;
      let v = 0;
      for (; !g.signal.aborted; ) {
        u || p((S) => ({
          ...S,
          connection: S.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: S.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: s.current.lastSeq,
            signal: g.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Dd(
                  l,
                  S,
                  s.current,
                  g.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || g.signal.aborted) throw P;
                p((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, S.seq),
                  error: En(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((P) => {
                const M = Nd(P, S, k);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...M,
                  jobStatus: c
                };
              }), v = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || g.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: En(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (g.signal.aborted) return;
        if (u) {
          p((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await Sr(qo[Math.min(v, qo.length - 1)], g.signal).catch(() => {
        }), v += 1;
      }
    })(), () => g.abort();
  }, [n, r, l, u]), o;
}
function zd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Fd(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ge().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(zd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Bd = 4500;
function Hd(e) {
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
const Ud = /* @__PURE__ */ new Set(["book", "translate"]);
function ii(e) {
  return !!(e.jobId && e.sourceUrl && Ud.has(e.workflow));
}
function jd(e) {
  return !!(ii(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Wd() {
  const e = pu(), t = ii({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = jd({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !dn(o) && (r.current.running = !0);
  const a = Od({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = vu(), u = Fd(e.jobId, !e.sourceOnly), d = $u({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: y } = Bu(e.mode, s, d);
  rd(i, g, y);
  const m = Su(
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
    { userZoom: g, shellWidth: l, identityKey: f }
  ), {
    beginModeSwitch: p,
    goToPage: b,
    repinIfRestoring: w
  } = wd(s, {
    primaryPane: m.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: m.primaryNumPages > 0
  });
  $(() => {
    w();
  }, [l, w]);
  const v = fd(
    s,
    m.compareMode,
    m.rowSyncRevision,
    w
  ), S = id(
    s,
    m.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${g}-${m.metricsTick}`,
    m.primaryPane
  ), k = N((K, te) => {
    var re, le;
    const se = Math.max(
      Number(m.hudNumPages) || 0,
      Number(m.primaryNumPages) || 0,
      Number((re = m.numPagesByPane) == null ? void 0 : re.source) || 0,
      Number((le = m.numPagesByPane) == null ? void 0 : le.translated) || 0
    );
    b(K, se, te);
  }, [b, m.hudNumPages, m.primaryNumPages, m.numPagesByPane]), [P, M] = I(null), L = A(null), _ = N((K) => {
    L.current && clearTimeout(L.current), M(K), K && (L.current = setTimeout(() => M(null), Bd));
  }, []);
  $(() => () => {
    L.current && clearTimeout(L.current);
  }, []);
  const O = N((K) => {
    const te = Gn(e.regions, K);
    return te ? xo(te, m.primaryPane).page : null;
  }, [e.regions, m.primaryPane]), E = N((K, te) => {
    const se = te || m.primaryPane, re = typeof K == "object" && K ? `${K.block_id || ""}`.trim() : "", le = typeof K == "object" && K ? `${K.image_url || ""}`.trim() : "", oe = typeof K == "object" && K ? K.page_idx != null ? Number(K.page_idx) + 1 : K.page != null ? Number(K.page) : null : typeof K == "number" ? K + 1 : null, Te = Cl(e.regions, le, oe) || Gn(e.regions, re) || (typeof K == "object" ? $l(e.regions, K) : null);
    let be = Te ? xo(Te, se).page : null;
    be == null && (be = Hd(K)), !(be == null || be < 1) && (_(Te), k(be, se));
  }, [_, k, m.primaryPane, e.regions]);
  Id({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: m.hudNumPages || 0,
    currentPage: S,
    goToPage: k,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (K) => {
      _(Gn(e.regions, K.blockId));
    }
  });
  const { setModeKeepingPage: T } = od({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: p
  });
  $(() => {
    _(null);
  }, [f, _]);
  const x = !e.boot.loading && !e.boot.failed, D = W(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), z = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), j = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: g,
    onZoomChange: y,
    shell: D,
    panes: m,
    sessionFiles: z,
    rowHeights: v,
    goToPage: k,
    activeRegion: P,
    jumpToAnchor: E,
    setModeKeepingPage: T,
    download: e.download,
    showHud: x,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, D, m, z, v, k, P, E, T, x, g, y, d, a, n, u]);
  return W(() => ({
    ...j,
    currentPage: S
  }), [j, S]);
}
const Kd = [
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
  { action: "doc-dark", keys: ["d"] }
], Vd = [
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
      { actions: ["doc-dark"], keys: "D", desc: "深色文档（书页黑底白字），再按一次换回来" }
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
function qd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Kd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Jd(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Xd = ".reader-notes-panel";
function Gd(e) {
  return e instanceof Element ? !!e.closest(Xd) : !1;
}
function Yd(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: a,
    currentPage: s,
    numPages: i,
    goToPage: l,
    toggleDocDark: c,
    enabled: u = !0
  } = e;
  $(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || Jd(f.target) || Gd(f.target))
        return;
      const g = f.key, y = qd(g);
      if (y) {
        if (y.mode) {
          if (n && y.mode !== "source")
            return;
          f.preventDefault(), r(y.mode);
          return;
        }
        if (y.action === "doc-dark") {
          if (!c || f.repeat) return;
          f.preventDefault(), c();
          return;
        }
        if (!(y.requiresPages && i <= 0))
          switch (f.preventDefault(), y.action) {
            case "zoom-in":
              a(fn(o, 1));
              return;
            case "zoom-out":
              a(fn(o, -1));
              return;
            case "zoom-reset":
              a(zt(t, Bt()));
              return;
            case "next-page":
              l(Wn(s + 1, i));
              return;
            case "prev-page":
              l(Wn(s - 1, i));
              return;
            case "first-page":
              l(1);
              return;
            case "last-page":
              l(i);
              return;
          }
      }
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [
    u,
    t,
    n,
    r,
    o,
    a,
    s,
    i,
    l,
    c
  ]);
}
const Ne = { size: 16, strokeWidth: 1.75 }, Jo = { size: 12, strokeWidth: 1.75 }, Zd = "retainpdf:soft-reader-close";
function Qd() {
  return new URL("./index.html", window.location.href).href;
}
function ef() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Zd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function tf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function nf() {
  if (!(typeof window > "u") && !ef()) {
    if (tf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Qd());
  }
}
function rf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function of({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ R(rf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), nf();
  }, children: [
    /* @__PURE__ */ h(gs, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const af = 3e3, sf = 8;
async function lf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function cf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function uf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = af;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = cf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = l ? `${l}.${u}` : `${u}`, y = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < sf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, g));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await lf(e, i);
  })), a;
}
function li(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function df(e, t) {
  let n = null;
  for (const r of li(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const bt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), ff = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, hf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, mf = {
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
}, Xo = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function pf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", ff)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", hf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => mf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function gf(e) {
  return bt(e.translatedBlockText) || bt(e.translated.text) || bt(e.source.text);
}
const yf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function bf(e) {
  const t = [];
  for (const n of e) {
    if (!yf(n)) continue;
    const r = pf(gf(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const vf = 24, wf = 60;
function Go(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - vf), o = Math.min(e.length, n + t.length + wf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Sf(e, t, n = 200) {
  const r = bt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = bt(a.translatedBlockText) || bt(a.translated.text), l = i ? Go(i, r) : null, c = l ?? Go(bt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function Pn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function nn(e, t) {
  const n = bt(t).toLowerCase();
  if (!n || !e) return Pn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Pn(e.slice(a, s))}<mark class="reader-find-mark">${Pn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Pn(e.slice(a));
}
function kf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Tf = /^data-[a-z0-9-]+$/;
function Yo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Ef(e, t, n = "") {
  if (!t.length) return nn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += nn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Tf.test(l)).map(([l, c]) => ` ${l}="${Yo(c)}"`).join("");
    o += `<mark class="${Yo(s.className)}"${i}>${nn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + nn(e.slice(a), n);
}
function Pe(e) {
  return typeof e == "string" ? e : "";
}
function Pf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Mf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Rf(e) {
  return {
    source: Pe(e == null ? void 0 : e.source_text) || Pe(e == null ? void 0 : e.unit_source_text),
    translated: Pe(e == null ? void 0 : e.protected_translated_text) || Pe(e == null ? void 0 : e.translated_text)
  };
}
const If = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ci(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function xf(e) {
  const t = ci(e).sort((r, o) => Pe(r.ts).localeCompare(Pe(o.ts)));
  return t.length ? [
    { text: Pe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Pe(r.new_text),
      label: If[Pe(r.source)] || Pe(r.source) || "修订",
      ts: Pe(r.ts),
      reason: Pe(r.reason)
    }))
  ].reverse() : [];
}
function Nf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Af(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Pe(r.finished_at) || Pe(n.finished_at) || "";
}
function _f(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ci(e).sort((a, s) => Pe(a.ts).localeCompare(Pe(s.ts)));
  for (const a of o) {
    const s = new Date(Pe(a.ts)).getTime(), i = Pe(a.reader_item_id) || Pe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Pe(a.new_text));
  }
  return n;
}
const Lf = {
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
function Cf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Lf[Pe(n.kind)] || Pe(n.kind) || "问题", o = Pe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const $f = /* @__PURE__ */ new Set(["text", "formula"]);
function Yr(e) {
  return $f.has(e);
}
function ui(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Yr(We(n));
}
function Df(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Yr(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Of = 300, zf = 72;
function Ff(e, t) {
  if (e.width >= Of && e.height >= zf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Bf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Hf(e, t, n) {
  return e.flatMap((r) => {
    if (!Bf.has(We(r.region))) return [];
    const o = ht(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Zo(e, t, n) {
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
async function Uf(e) {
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
const jf = "reader-text-hover-copy", Wf = "reader-text-hover-edit", Kf = "reader-text-hover-zoom", Vf = "reader-text-hover-id";
function qf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const di = "reader-text-hover-tools";
function Mn({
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
const Jf = 26, Xf = 220;
function Gf(e, t = Xf) {
  return e.height < Jf * 2 || e.width < t;
}
function Yf({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Fr : e === "failed" ? at : Br, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Zf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = I("idle"), [u, d] = I("idle"), [f] = I(() => qf()), g = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = g.current;
    return () => {
      k.forEach((P) => window.clearTimeout(P)), g.current = [];
    };
  }, [y]), !e) return null;
  const m = Dl(e.highlight.region, t), p = We(e.highlight.region), b = (k, P) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const L = await Uf(k);
    P(L ? "copied" : "failed"), g.current.push(window.setTimeout(() => P("idle"), 1200));
  }, w = p === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (Gf(v) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: v,
      children: /* @__PURE__ */ R(
        "div",
        {
          className: di,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              Mn,
              {
                className: Vf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Yr(p) ? /* @__PURE__ */ h(
              Mn,
              {
                className: Wf,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(On, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            m ? /* @__PURE__ */ h(
              Mn,
              {
                className: jf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: b(m, c),
                children: /* @__PURE__ */ h(Yf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              Mn,
              {
                className: Kf,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Hl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Qf(e, t) {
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
function eh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = ht(
      Qf(e, a),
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
const th = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', nh = 256, Zt = /* @__PURE__ */ new Map();
function rh(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function fi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ns(t, { bareLatex: !0 }), o = rh(n), a = fc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Zt.get(t);
  if (!s && (s = As(o, r), Zt.set(t, s), Zt.size > nh)) {
    const i = Zt.keys().next().value;
    i !== void 0 && Zt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function er(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function lt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function oh(e, t) {
  const n = e.typography, r = lt(t) || 1, o = lt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = er(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = lt(n == null ? void 0 : n.fit_min_font_size_pt), u = lt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), g = o ? o * r : l, y = lt(n == null ? void 0 : n.leading_em), m = [
    lt(n == null ? void 0 : n.padding_top_pt) || 0,
    lt(n == null ? void 0 : n.padding_right_pt) || 0,
    lt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    lt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || th,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (er(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : er(e.kind) ? "center" : "justify",
    padding: m,
    exact: !!o
  };
}
function ah(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: g, height: y } = e(d), m = g <= t + 0.5 && y <= n + 0.5;
    return s.set(d, m), m;
  };
  let l = o, c = a, u = Math.min(r.requestedFontSizePx, c);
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
const sh = 512, Qt = /* @__PURE__ */ new Map();
let kr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  kr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  kr += 1;
}));
function ih(e, t, n, r) {
  return [
    kr,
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
function Zr({ item: e, pageScale: t }) {
  const n = A(null), r = W(
    () => fi(e.translatedText),
    [e.translatedText]
  ), [o, a] = I(r.fallbackHtml), s = W(
    () => oh(e, t),
    [e, t]
  );
  $(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, g, y, m] = s.padding, p = Math.max(1, e.rect.width - m - g), b = Math.max(1, e.rect.height - f - y), w = ih(o, p, b, s);
    let v = Qt.get(w);
    if (v === void 0 && (v = ah(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Qt.set(w, v), Qt.size > sh)) {
      const S = Qt.keys().next().value;
      S !== void 0 && Qt.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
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
        padding: `${i}px ${l}px ${c}px ${u}px`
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
function lh({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => eh(e, t, n, r),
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
        Zr,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const ch = yn(lh);
function uh({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ R("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        Zr,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: We(a.highlight.region),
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
const dh = yn(uh), hi = 24, gt = hi * 2 + 4, ct = 24, fh = 4, hh = 6, Mt = (e) => e.left + e.width, wt = (e) => e.top + e.height;
function rn(e, t) {
  const n = Math.min(Mt(e), Mt(t)) - Math.max(e.left, t.left), r = Math.min(wt(e), wt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Qo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Mt(t) && r >= t.top && r <= wt(t);
}, mh = (e) => e.height > 40 && e.height > e.width * 2.5;
function ph(e, t, n) {
  if (!t.length || e.height < ct || e.width < n + 8) return null;
  const r = Math.max(...t.map(wt)), o = Mt(e) - 4 - n;
  for (const a of [r, wt(e) - 2]) {
    const s = Math.max(e.top, a - ct), i = { left: o, top: s, width: n, height: ct };
    if (!t.some((l) => rn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function gh(e, t) {
  const n = [], r = (a) => {
    const s = hi + fh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Mt(e), top: i, width: s, height: gt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: gt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ct - 3, width: gt, height: ct + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: wt(e), width: gt, height: ct + 3 } }), r(!0);
  const o = ph(e, t, gt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Mt(e) - 4 - gt, top: e.top + o, width: gt, height: ct } }), n;
}
function yh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !mh(w)), i = s.filter((w) => Qo(w, t)), l = s.filter((w) => !Qo(w, t)), c = n.filter((w) => w !== t && rn(w, t) < t.width * t.height * 0.5), u = gh(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? hh : 0;
    return w.left >= -S && Mt(w) <= r + S && w.top >= 0 && wt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !l.some((v) => rn(w, v) > 0), g = u.filter((w) => w.placement !== "tail"), y = g.find((w) => f(w) && !c.some((v) => rn(w.box, v) > 0));
  if (y) return d(y);
  const m = g.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (m) return d(m);
  let p = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = l.reduce((S, k) => S + rn(w.box, k), 0);
    v < b && (p = w, b = v);
  }
  return p ? d(p) : { placement: "outside" };
}
function bh(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ct - 3 : wt(r);
  return t >= r.left - 4 && t <= r.left + gt + 4 && n >= a && n <= a + ct + 3;
}
const tr = (e) => e.left + e.width, nr = (e) => e.top + e.height;
function vh(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > tr(e) || d < e.top || d > nr(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, tr(c)), i = Math.max(i, nr(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(tr(e) + r, s + n) - l.left, l.height = Math.min(nr(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function wh(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Sh(e, t, n, r) {
  const [o, a] = I(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? wh(s) : [], l = We(t.highlight.region) === "figure", c = i.length && !l ? vh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...yh({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function kh({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = I(null), [i, l] = I(!1), [c, u] = I([]), [d, f] = I(""), [g, y] = I(""), [m, p] = I(!1), [b, w] = I(null), [v, S] = I([]), k = r.drafts, P = r.generation, M = N(async (E, T) => {
    if (e)
      try {
        u(xf(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
      const x = T == null ? void 0 : T.item;
      if (!x) throw new Error("找不到这一段的译文。");
      const D = `${(T == null ? void 0 : T.item_id) || n}`, { source: z, translated: j } = Rf(x);
      s({ readerItemId: n, itemId: D, source: z, current: j }), f(k.get(n) ?? j);
    }).catch((T) => {
      E || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), M(t, n), () => {
      E = !0;
    };
  }, [e, t, n, M]);
  const L = N((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), _ = N(async (E, T) => {
    if (!e || !a || m) return !1;
    const x = E ?? d;
    if (!x.trim()) return !1;
    p(!0), w(null), S([]);
    try {
      const D = await e.revise(t, a.itemId, {
        translated_text: x,
        source: "user",
        reason: (T ?? g).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), z = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(z) && (P.current = z), k.delete(a.readerItemId), s({ ...a, current: x }), f(x), y(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, x), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch (D) {
      const z = D;
      return (z == null ? void 0 : z.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (z == null ? void 0 : z.message) || "保存失败，请稍后再试。" }), S(Cf(z == null ? void 0 : z.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, m, d, g, t, o, M, k, P]), O = N(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: L,
    reason: g,
    setReason: y,
    saving: m,
    status: b,
    issues: v,
    save: _,
    discardDraft: O
  };
}
const mi = "reader-inline-edit";
function Th({ text: e }) {
  const [t, n] = I("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = fi(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ R("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Eh({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = kh({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = I(!1), [u, d] = I(!1), f = A(null), g = Ff(e.rect, t), y = W(() => Df(o), [o]), m = y.indexOf(s), { loaded: p } = i, b = i.saving || i.loading, w = n.blockedReason, v = !p || i.draft === p.current, { close: S, select: k } = n, P = N((E) => {
    const T = y[m + E];
    T && (k(T), a == null || a(T));
  }, [y, m, k, a]), M = N(() => {
    i.discardDraft(), S();
  }, [i, S]), L = N(async (E, T) => {
    await i.save(E, T) && S();
  }, [i, S]);
  $(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), P(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [P]), Ce(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = g.mode === "inline" ? g.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, p, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const _ = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
  return /* @__PURE__ */ R(Se, { children: [
    g.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ R(
      "div",
      {
        className: `${mi} is-${g.mode}`,
        style: _,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": g.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: p.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            xs,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), v || L()) : E.key === "Escape" && (E.preventDefault(), M());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Th, { text: i.draft }) : null,
          /* @__PURE__ */ R("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Tt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: m <= 0, onClick: () => P(-1), children: /* @__PURE__ */ h(Ul, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Tt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: m < 0 || m >= y.length - 1, onClick: () => P(1), children: /* @__PURE__ */ h(zn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              jr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !p,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  E.key === "Enter" ? (E.preventDefault(), v || L()) : E.key === "Escape" && (E.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ R(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(jl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ h(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  L();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const x = E.text === p.current, D = [Nf(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ R("li", { "data-block-edit-history": E.label, "data-current": x ? "true" : void 0, children: [
              /* @__PURE__ */ R("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ R("span", { children: [
                  D,
                  x ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                x ? null : /* @__PURE__ */ h(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      L(E.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ea = 6e3;
function pi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function gi(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > ea && (s *= ea / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Sn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = A(null), [i, l] = I({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return $(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const g = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), m = gi(n, g, r, y), p = s.current, b = p == null ? void 0 : p.getContext("2d");
        if (!p || !b) return;
        p.width = m.canvasWidth, p.height = m.canvasHeight, l({ status: "loading", cssHeight: m.cssHeight });
        const w = f.getViewport({ scale: m.scale, offsetX: m.offsetX, offsetY: m.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || l({ status: "ready", cssHeight: m.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((g) => ({ status: "error", cssHeight: g.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ R(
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
const Ph = 1600, Jn = { left: 0, top: 0, width: 1, height: 1 };
function yi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Mh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Rh(e, t, n = Jn, r = Ph) {
  const o = await e.getPage(t), a = gi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, yi(s);
}
async function Ih(e, t = Jn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), yi(s);
}
function xh(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function bi(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const en = /* @__PURE__ */ new Map(), Nh = 512;
function ta(e) {
  let t = en.get(e);
  if (!t && (t = hc(e, !1).then(bi), en.set(e, t), en.size > Nh)) {
    const n = en.keys().next().value;
    n !== void 0 && en.delete(n);
  }
  return t;
}
function Ah(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const na = "rgb(40, 110, 215)", _h = 70, Lh = 1400, Ch = 520, $h = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Dh(e) {
  if ($h() || typeof e.animate != "function") return;
  const t = Ah(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: na }, { color: na, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Oh(e, t, n) {
  return !t || !n ? ta(e) : n(t).then((r) => bi(r) ?? ta(e));
}
function zh({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && p.set(S.tex, S.svg);
    return [...p];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  $(() => {
    let p = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await Oh(b, w, s)])).then((b) => {
      p && f(new Map(b));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const g = Date.now() - o < 1500, y = A(null);
  $(() => {
    const p = y.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const b = [...p.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const P = k.target;
        P.setAttribute("data-risen", "run"), v.unobserve(P);
        const M = P.querySelectorAll(".reader-layout-line").length, L = setTimeout(() => {
          w.delete(L), P.setAttribute("data-risen", "done");
        }, Math.min(M * _h, Lh) + Ch + 100);
        w.add(L);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const m = (p) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Dh(p.currentTarget);
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      ref: y,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, b) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: Xt(p.fill) }, `erase:${b}`)),
        e.covers.map((p, b) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: Xt(p.fill)
          },
          `${p.block}:${b}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((b) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${p.id}:cover`)),
          ...p.rules.map((b, w) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${p.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, b) => {
          const w = Xt(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: w,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: p.lines.map((v, S) => /* @__PURE__ */ R("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? Fh(v, l).map(([k, P], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - p.fontSize * 0.9,
                    width: P - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                v.items.map((k, P) => {
                  const M = `${S}:${P}`;
                  if ("tex" in k) {
                    const L = d.get(k.tex), _ = p.fontSize;
                    return L ? /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: v.baseline - k.h * _,
                        width: Math.max(0.01, k.w * _),
                        height: Math.max(0.01, (k.h + k.d) * _),
                        viewBox: L.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: m,
                        dangerouslySetInnerHTML: { __html: L.inner }
                      },
                      M
                    ) : null;
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: k.x,
                      y: v.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    M
                  );
                }),
                c ? Bh(v, c).map(({ mark: k, x0: P, x1: M }, L) => /* @__PURE__ */ R(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: P, y: v.baseline - p.fontSize * 0.9, width: M - P, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: P, x2: M, y1: v.baseline + p.fontSize * 0.18, y2: v.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${L}`
                )) : null
              ] }, S))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Fh(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Qr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(vi(e, s, s + n.length));
  return a;
}
function Qr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function vi(e, t, n) {
  const { starts: r } = Qr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Bh(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Qr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = vi(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function eo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = I(null), g = e.pages.has(t);
  $(() => {
    if (!g) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, g]);
  const y = W(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), m = W(() => (S) => e.loadMath(S), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ R(Se, { children: [
    i && w ? /* @__PURE__ */ h(Sn, { pdf: i, page: w, region: Jn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      zh,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: m,
        fontByKey: y,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const wi = bn(null), Si = bn(null);
function Hh({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(wi.Provider, { value: e, children: /* @__PURE__ */ h(Si.Provider, { value: t, children: n }) });
}
function Ye() {
  return Et(wi);
}
function to() {
  return Et(Si);
}
const ki = 1.414;
function Uh({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: a = !0,
  syncedMinHeight: s = 0,
  onMetrics: i,
  cachedAspect: l,
  onAspectChange: c,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: g,
  onHoverRegion: y,
  liveTranslationLayout: m,
  liveTranslationPage: p,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, ae;
  const v = Ye(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, P = k == null ? void 0 : k.pendingEdits, M = v == null ? void 0 : v.editBlock, L = (v == null ? void 0 : v.findTerm) || "", _ = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", O = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(O != null && O.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, x = W(
    () => T ? ({ str: H }) => Ef(H, T(H), L) : L ? ({ str: H }) => nn(H, L) : void 0,
    [L, T]
  ), D = A(l ?? ki), [z, j] = I(D.current);
  $(() => {
    l != null && Math.abs(l - D.current) >= 1e-3 && (D.current = l, j(l));
  }, [l]);
  const K = A(u);
  K.current = u;
  const te = A(null), se = A((H) => {
    var Q;
    te.current = H, (Q = K.current) == null || Q.call(K, H);
  }).current, re = A(null), le = A(`${t}@${n}`);
  Ce(() => {
    const H = `${t}@${n}`;
    le.current !== H && (le.current = H, o && Wh(te.current, re.current));
  }, [o, n, t]), $(() => {
    o || rr(re.current);
  }, [o]), $(() => () => rr(re.current), []);
  const oe = Math.max(120, Math.floor(t * z)), Te = Math.max(oe, Math.ceil(s || 0)), be = ht(d, t, oe), me = W(
    () => Hf(f, t, oe),
    [oe, f, t]
  ), [ue, Ae] = I(null), ce = typeof y == "function", pe = ce ? g ?? null : ue, xe = (H) => {
    ce ? H !== (g ?? null) && (y == null || y(H)) : Ae((Q) => Q === H ? Q : H);
  }, F = W(
    () => me.find((H) => H.itemId === pe) || null,
    [pe, me]
  ), J = r === "translated" && ((ve = k == null ? void 0 : k.target) == null ? void 0 : ve.itemId) || "", X = W(
    () => J && me.find((H) => H.itemId === J) || null,
    [J, me]
  ), ne = Sh(te, o ? F : null, me, t), de = (H) => {
    var $e, Ze, Be, De;
    if (H.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      xe(null);
      return;
    }
    if (H.buttons !== 0) {
      xe(null);
      return;
    }
    if ((Ze = ($e = H.target) == null ? void 0 : $e.closest) != null && Ze.call($e, `.${di}`) || (De = (Be = H.target) == null ? void 0 : Be.closest) != null && De.call(Be, `.${mi}`)) return;
    const Q = H.currentTarget.getBoundingClientRect(), fe = H.clientX - Q.left, Ie = H.clientY - Q.top;
    if (bh(ne, fe, Ie)) return;
    const _e = Zo(me, fe, Ie);
    xe((_e == null ? void 0 : _e.itemId) || null);
  }, ie = (H) => {
    if (H.pointerType === "mouse") return;
    const Q = H.currentTarget.getBoundingClientRect(), fe = Zo(
      me,
      H.clientX - Q.left,
      H.clientY - Q.top
    );
    xe((fe == null ? void 0 : fe.itemId) || null);
  }, ee = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(D.current - H) < 1e-3 || (D.current = H, j(H), c == null || c(e, H));
  };
  return /* @__PURE__ */ R(
    "div",
    {
      ref: se,
      [Me]: e,
      [ke]: r,
      [Vn]: oe,
      className: qr,
      onPointerMoveCapture: de,
      onPointerDown: ie,
      onDoubleClick: (H) => {
        const Q = v == null ? void 0 : v.zoomBlock;
        !Q || v != null && v.pointerTaken || !F || We(F.highlight.region) === "figure" && (H.preventDefault(), Q(F.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && xe(null);
      },
      style: {
        width: t,
        height: Te,
        minHeight: Te
      },
      children: [
        o ? /* @__PURE__ */ h(
          Pl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: x,
            renderAnnotationLayer: !1,
            className: Vs,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Bn,
                style: { width: t, height: oe }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const Q = H.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const fe = Q.height / Q.width;
                  ee(fe);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              rr(re.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Bn,
            style: { width: t, height: oe },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: re, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        be ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: be,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ h(
          ch,
          {
            layoutPage: m,
            pageState: p,
            width: t,
            height: oe
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ h(dh, { targets: me, edits: P, width: t, excludeId: X == null ? void 0 : X.itemId }) : null,
        o && X && k ? /* @__PURE__ */ h(
          Eh,
          {
            target: X,
            page: { width: t, height: oe },
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: me.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && O && E ? /* @__PURE__ */ h(
          eo,
          {
            source: O.source,
            page: e,
            width: t,
            height: oe,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: L,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (ae = v == null ? void 0 : v.pageLayers) == null ? void 0 : ae.map((H) => /* @__PURE__ */ h(Kn, { children: H.render({ page: e, width: t, height: oe, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ h(
          Zf,
          {
            target: o && !(v != null && v.pointerTaken) && (F == null ? void 0 : F.itemId) !== (X == null ? void 0 : X.itemId) ? F : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: F && (S == null ? void 0 : S.get(F.itemId)) || 0,
            onEdit: M,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: ne == null ? void 0 : ne.rect,
            placement: ne == null ? void 0 : ne.placement,
            tailTop: ne == null ? void 0 : ne.tailTop
          }
        )
      ]
    }
  );
}
const jh = yn(Uh);
function Wh(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function rr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const or = 5, Kh = "120% 0px", Vh = 120, qh = "25% 0px";
let ra = 1;
const oa = /* @__PURE__ */ new WeakMap();
function Jh(e) {
  if (!e) return 0;
  const t = oa.get(e);
  if (t) return t;
  const n = ra;
  return ra += 1, oa.set(e, n), n;
}
function Xh() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Gh = Tl(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: a = !0,
    emptyLabel: s = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    rowHeights: c,
    onMetrics: u,
    onLoadSuccess: d,
    onOutline: f,
    onDocument: g,
    onLoadError: y,
    onNumPagesChange: m,
    activeRegion: p = null,
    regions: b = [],
    readerMetadata: w = null,
    hoveredRegionId: v = null,
    onHoverRegion: S,
    liveTranslation: k,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: L
  }, _) {
    Os();
    const { file: O, loading: E, error: T } = Ac(n, r), x = `${n}\0${Jh(O)}`, D = A(x);
    D.current = x;
    const z = W(() => {
      const U = Pc(O);
      return U ? "ranged" in U ? { range: Ds(U.ranged) } : U : null;
    }, [O, n]), [j, K] = I(0), [te, se] = I(""), [re, le] = I(null), [oe, Te] = I(480), be = A(null), me = A(0), ue = W(() => Xh(), []), Ae = W(() => ({
      cMapUrl: Kt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Kt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: $s,
      disableAutoFetch: !0
    }), []);
    zr(_, () => re, [re]), $(() => {
      const U = (C) => {
        me.current = C, Te(C);
      }, Y = (C) => {
        const B = Nu(C, me.current);
        if (B !== "ignore") {
          if (be.current && clearTimeout(be.current), B === "immediate") {
            U(C);
            return;
          }
          be.current = setTimeout(() => U(C), Ys);
        }
      }, G = !!(l && l >= 80);
      Y(G ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const ge = !G && i && typeof ResizeObserver < "u" ? new ResizeObserver((C) => {
        var B, q;
        Y(((q = (B = C[0]) == null ? void 0 : B.contentRect) == null ? void 0 : q.width) ?? i.clientWidth);
      }) : null;
      return ge && i && ge.observe(i), () => {
        ge == null || ge.disconnect(), be.current && clearTimeout(be.current);
      };
    }, [l, i, a]);
    const ce = W(
      () => Ru(oe, o),
      [oe, o]
    ), [pe, xe] = I(() => /* @__PURE__ */ new Map()), [F, J] = I(() => /* @__PURE__ */ new Set()), [X, ne] = I(() => /* @__PURE__ */ new Set()), de = A(/* @__PURE__ */ new Map()), ie = A(null), ee = A(null), [ve, ae] = I(() => /* @__PURE__ */ new Set()), H = A(/* @__PURE__ */ new Map()), Q = N((U, Y) => {
      xe((G) => {
        if (G.get(U) === Y) return G;
        const Z = new Map(G);
        return Z.set(U, Y), Z;
      });
    }, []), fe = N((U, Y) => {
      const G = de.current, Z = G.get(U), ge = [ie.current, ee.current];
      if (Z)
        for (const C of ge)
          try {
            C == null || C.unobserve(Z);
          } catch {
          }
      if (Y) {
        G.set(U, Y);
        for (const C of ge)
          try {
            C == null || C.observe(Y);
          } catch {
          }
      } else
        G.delete(U);
    }, []), Ie = A(/* @__PURE__ */ new Map()), _e = N((U) => {
      const Y = Ie.current;
      let G = Y.get(U);
      return G || (G = (Z) => fe(U, Z), Y.set(U, G)), G;
    }, [fe]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = H.current, Y = new IntersectionObserver(
        (G) => {
          const Z = [], ge = [];
          for (const C of G) {
            const B = C.target, q = Un(B);
            Number.isFinite(q) && (C.isIntersecting ? Z : ge).push(q);
          }
          if ((Z.length || ge.length) && J((C) => {
            let B = null;
            for (const q of Z)
              C.has(q) || (B = B || new Set(C), B.add(q));
            for (const q of ge)
              C.has(q) && (B = B || new Set(C), B.delete(q));
            return B || C;
          }), Z.length) {
            for (const C of Z) {
              const B = U.get(C);
              B && (clearTimeout(B), U.delete(C));
            }
            ne((C) => {
              let B = null;
              for (const q of Z)
                C.has(q) || (B = B || new Set(C), B.add(q));
              return B || C;
            });
          }
          for (const C of ge)
            U.has(C) || U.set(C, setTimeout(() => {
              U.delete(C), ne((B) => {
                if (!B.has(C)) return B;
                const q = new Set(B);
                return q.delete(C), q;
              });
            }, Vh));
        },
        { root: i, rootMargin: Kh, threshold: 0 }
      );
      ie.current = Y;
      for (const G of de.current.values())
        try {
          Y.observe(G);
        } catch {
        }
      return () => {
        Y.disconnect(), ie.current === Y && (ie.current = null);
        for (const G of U.values()) clearTimeout(G);
        U.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = new IntersectionObserver(
        (Y) => {
          ae((G) => {
            let Z = null;
            for (const ge of Y) {
              const C = Un(ge.target);
              !Number.isFinite(C) || ge.isIntersecting === G.has(C) || (Z = Z || new Set(G), ge.isIntersecting ? Z.add(C) : Z.delete(C));
            }
            return Z || G;
          });
        },
        { root: i, rootMargin: qh, threshold: 0 }
      );
      ee.current = U;
      for (const Y of de.current.values())
        try {
          U.observe(Y);
        } catch {
        }
      return () => {
        U.disconnect(), ee.current === U && (ee.current = null);
      };
    }, [i]);
    const $e = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      K(0), se(""), J(/* @__PURE__ */ new Set()), ne(/* @__PURE__ */ new Set()), xe(/* @__PURE__ */ new Map()), de.current.clear();
      const U = H.current;
      for (const Y of U.values()) clearTimeout(Y);
      U.clear(), m == null || m(0, t);
    }, [x, m, t]);
    const Ze = N(
      (U) => {
        if (D.current !== x) return;
        const Y = U.numPages;
        K(Y), se(""), m == null || m(Y, t), d == null || d({ numPages: Y, pane: t }), g && typeof U.getPage == "function" && g(U, t), f && typeof U.getOutline == "function" && uf(U).then((G) => {
          D.current === x && f(G, t);
        }, () => {
        });
      },
      [x, d, f, g, m, t]
    ), Be = N(
      (U) => {
        if (D.current !== x) return;
        const Y = (U == null ? void 0 : U.message) || "PDF 解析失败";
        se(Y), K(0), m == null || m(0, t), y == null || y(U, t);
      },
      [x, y, m, t]
    ), De = W(
      () => j > 0 ? Array.from({ length: j }, (U, Y) => Y + 1) : [],
      [j]
    );
    $(() => {
      typeof IntersectionObserver < "u" || ne(new Set(De));
    }, [De]);
    const Ke = W(
      () => dt(p, w, t),
      [p, w, t]
    ), ze = W(() => {
      const U = /* @__PURE__ */ new Map();
      for (const Y of b) {
        const G = dt(Y, w, t);
        if (!G) continue;
        const Z = U.get(G.box.page) || [];
        Z.push(G), U.set(G.box.page, Z);
      }
      return U;
    }, [t, w, b]), Qe = W(() => {
      const U = /* @__PURE__ */ new Set();
      if (!v) return U;
      for (const [Y, G] of ze)
        G.some((Z) => Z.itemId === v) && U.add(Y);
      return U;
    }, [v, ze]), He = W(() => {
      if (j === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(De);
      if (F.size === 0) {
        const G = Math.min(j, or * 2 + 1);
        return new Set(Array.from({ length: G }, (Z, ge) => ge + 1));
      }
      const Y = /* @__PURE__ */ new Set();
      for (const G of F)
        for (let Z = -or; Z <= or; Z++) {
          const ge = G + Z;
          ge >= 1 && ge <= j && Y.add(ge);
        }
      return Y;
    }, [j, De, i, a, F]), Ue = !n || !!T || !!te, je = n && (T || te) || s;
    return /* @__PURE__ */ R(
      "section",
      {
        ref: le,
        className: `reader-panel ${vn}${a ? "" : " is-hidden"}`,
        [ke]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          M ? /* @__PURE__ */ R("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: M })
          ] }) : null,
          Ue && !E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: je }) : null,
          E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          z && !T ? /* @__PURE__ */ h("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ h(
            Ml,
            {
              file: z,
              loading: null,
              error: null,
              options: Ae,
              onLoadSuccess: Ze,
              onLoadError: Be,
              className: "reader-react-pdf-document",
              children: De.map((U) => {
                if (He.has(U))
                  return /* @__PURE__ */ h(
                    jh,
                    {
                      pane: t,
                      pageNumber: U,
                      width: ce,
                      devicePixelRatio: ue,
                      active: X.has(U),
                      textLayer: !$e || ve.has(U),
                      syncedMinHeight: (c == null ? void 0 : c.get(U)) || 0,
                      onMetrics: u,
                      cachedAspect: pe.get(U),
                      onAspectChange: Q,
                      sentinelRef: _e(U),
                      regionHighlight: (Ke == null ? void 0 : Ke.box.page) === U ? Ke : null,
                      regionTargets: ze.get(U),
                      hoveredRegionId: v && Qe.has(U) ? v : null,
                      onHoverRegion: S,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(U - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(U - 1),
                      showLiveTranslation: P,
                      liveTranslationMissing: Ld(k, U - 1)
                    },
                    `${t}-${U}`
                  );
                const G = pe.get(U) ?? ki, Z = Math.max(120, Math.floor(ce * G)), ge = Math.max(Z, Math.ceil((c == null ? void 0 : c.get(U)) || 0));
                return /* @__PURE__ */ h(
                  "div",
                  {
                    ref: _e(U),
                    [Me]: U,
                    [ke]: t,
                    [Vn]: Z,
                    className: `${qr} is-placeholder`,
                    style: {
                      width: ce,
                      height: ge,
                      minHeight: ge
                    },
                    children: /* @__PURE__ */ h(
                      "div",
                      {
                        className: Bn,
                        style: { width: ce, height: Z },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${U}`
                );
              })
            },
            x
          ) }) : null
        ]
      }
    );
  }
), aa = yn(Gh), Yh = 2e3, Zh = 6, Qh = 500, sa = "reader-react-resizing";
function em(e, t) {
  const n = A(null), r = A(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = tm(e), k = Ht(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, g = f, y = 0, m = c;
    const p = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const P of S) {
        const M = Math.round(P.contentRect.height);
        p.has(P.target) && p.get(P.target) !== M && (k = !0), p.set(P.target, M);
      }
      k && Pt(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(sa);
      for (const k of ia) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Pt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === g ? y + 1 : 0, g = S;
      const k = performance.now() - m;
      y >= Zh && (S !== f || k > Qh) || k > Yh ? w() : u = requestAnimationFrame(v);
    };
    for (const S of ia) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(sa), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, m = performance.now(), f = e.scrollHeight, g = f, y = 0, u = requestAnimationFrame(v);
    }, Ys);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function tm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(ke) || null;
  }
  return null;
}
const ia = ["wheel", "touchstart", "keydown", "pointerdown"];
function nm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function rm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(vn)) && ((n = e.hasAttribute) != null && n.call(e, ke)));
}
function om(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!rm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${vn}[${ke}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = nm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function am(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function sm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const la = 12;
function no(e) {
  return Array.from(e.querySelectorAll(`.${vn}[${ke}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function im(e) {
  const t = e.getBoundingClientRect();
  return no(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(ke) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function lm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function cm(e, t) {
  return e ? no(e).find((n) => n.getAttribute(ke) === t) ?? null : null;
}
function um({ shellEl: e }) {
  const [t, n] = I([]), r = A(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = im(e);
      n((i) => lm(i, s) ? i : s);
    }));
  }, [e]);
  $(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of no(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    l();
    const c = s && typeof s.MutationObserver < "u" ? new s.MutationObserver(() => {
      l(), o();
    }) : null, u = e.firstElementChild;
    return c && u && c.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), c == null || c.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const a = t.filter((s) => s.scrollWidth - s.width > 1);
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(dm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function dm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - la * 2), r = am(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const g = cm(t, e.pane);
    g && (g.scrollLeft = f);
  }, s = (f) => {
    var g, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (g = f.currentTarget).setPointerCapture) == null || y.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || a(g.startScroll + sm(e, n, r.size, f.clientX - g.startX));
  }, l = (f) => {
    var g, y, m;
    ((g = o.current) == null ? void 0 : g.pointerId) === f.pointerId && (o.current = null, (m = (y = f.currentTarget).releasePointerCapture) == null || m.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const g = f.currentTarget.getBoundingClientRect(), y = f.clientX - g.left, m = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -m : m));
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
      style: { left: e.left + la, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ h(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: s,
          onPointerMove: i,
          onPointerUp: l,
          onPointerCancel: l
        }
      )
    }
  );
}
function Ti(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function fm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function hm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ R("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(
        V,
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Ti(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Fr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Wl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ R("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ R(
        V,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(ys, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ R(
        V,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(Kl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ca({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = fm(t), a = [e === "compare" ? "对比" : "正在读", r, Ti(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ R("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function mm({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = I({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${ke}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${ke}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ R("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(ca, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(ca, { role: "reading", ...n }) }) : null
  ] });
}
const pm = () => () => {
}, ua = () => null;
function gm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function ym(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function bm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function vm(e) {
  const t = Ye(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, g = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, y = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, m = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), p = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, v = (t == null ? void 0 : t.compareVersion) ?? null, S = (v == null ? void 0 : v.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = v ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, _ = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, x = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), D = e.regions ?? (t == null ? void 0 : t.regions) ?? [], z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), j = (t == null ? void 0 : t.regionHover) ?? null, [K, te] = I(null), se = Nt(
    j ? j.subscribe : pm,
    j ? () => j.get().itemId : ua,
    j ? () => j.get().itemId : ua
  ), re = j ? se : K, le = N((me) => {
    j ? j.set(me, "pdf") : te(me);
  }, [j]), oe = gm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), be = Number.isFinite(y) && y > 0 ? ym(
    y,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !oe.compareMode,
    typeof document > "u" ? y * 2 : document.documentElement.clientWidth
  ) : null;
  return em(f, be), om(f, oe.compareMode), /* @__PURE__ */ R(
    "div",
    {
      ref: d,
      className: Ks,
      "data-reader-region-count": D.length,
      "data-reader-structured-region-count": D.filter(ps).length,
      "data-reader-metadata-ready": z ? "true" : "false",
      children: [
        /* @__PURE__ */ R(
          "main",
          {
            className: `${Ws} reader-mode-${oe.mode}`,
            "data-reader-mode": oe.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              p ? /* @__PURE__ */ h(
                aa,
                {
                  pane: "source",
                  url: S,
                  preloadedFile: M,
                  userZoom: g,
                  visible: oe.showSource,
                  scrollRoot: f,
                  pageWidthOverride: be,
                  rowHeights: oe.compareMode ? m : void 0,
                  onMetrics: _,
                  emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: O,
                  onOutline: v ? void 0 : E,
                  onDocument: v ? void 0 : T,
                  activeRegion: x,
                  regions: (v == null ? void 0 : v.regions) ?? D,
                  readerMetadata: z,
                  hoveredRegionId: re,
                  onHoverRegion: le,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? bm(o) : "",
                  paneAction: u && oe.showTranslated ? /* @__PURE__ */ R(Se, { children: [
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
                v ? `compare:${v.url}` : "source"
              ) : null,
              b ? /* @__PURE__ */ h(
                aa,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: L,
                  userZoom: g,
                  visible: oe.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: be,
                  rowHeights: oe.compareMode ? m : void 0,
                  onMetrics: _,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: O,
                  onOutline: k ? void 0 : E,
                  onDocument: k ? void 0 : T,
                  activeRegion: x,
                  regions: D,
                  readerMetadata: z,
                  hoveredRegionId: re,
                  onHoverRegion: le,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ h(um, { shellEl: f }),
        v ? /* @__PURE__ */ h(mm, { shellEl: f, left: v.left, right: v.right }) : null
      ]
    }
  );
}
const wm = 72, Rn = 1500, Sm = 2e3, km = 1200;
function Tm(e, t) {
  return e - t < wm;
}
function Em(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Pm(e, t) {
  const [n, r] = I(!0), o = A(null), a = A(!1), s = A(!1), i = N(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = N((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  $(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, g = (k) => {
      k.pointerType !== "touch" && (Tm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(Rn)));
    }, y = () => {
      a.current && (a.current = !1, l(Rn));
    }, m = (k) => {
      s.current = k.target instanceof Element && Em(k.target), s.current && (i(), r(!0));
    }, p = (k) => {
      var L;
      const P = k.relatedTarget;
      if (P instanceof Node && ((L = e.current) != null && L.contains(P))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(Rn);
    }, b = () => {
      a.current || (r(!0), l(Rn));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return l(Sm), v == null || v.addEventListener("focusin", m), v == null || v.addEventListener("focusout", p), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", m), v == null || v.removeEventListener("focusout", p), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(km)));
  }, [t, l]), n;
}
const Mm = [
  { id: "source", label: "原文", Icon: bs },
  { id: "compare", label: "对照", Icon: vs },
  { id: "translated", label: "译文", Icon: ws }
];
function Rm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Im(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function xm(e) {
  const t = Ye(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Rm(a.state) : "", c = A(null), u = Pm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ R("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ R("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Mm.map(({ id: d, label: f, Icon: g }) => {
          const y = n === d, m = Im({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ R(Kn, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: m ? `${f} 需要文档任务` : f,
                disabled: m,
                onClick: () => o(d),
                children: /* @__PURE__ */ h(g, { ...Ne, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ R("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ R(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ h(Vl, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ R(
            V,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ h(ql, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ R(
          V,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ h(Jl, { ...Ne, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Ei = [];
function Nm() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Ei;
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
function da(e, t) {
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
function Am(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function _m(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Lm(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Cm(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function $m(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Dm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Om(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Xn = bn(null), Pi = bn(null);
function zm({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Xn.Provider, { value: r, children: n });
}
function St() {
  const e = Et(Xn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Fm = () => () => {
}, fa = () => Ei;
function Bm(e) {
  return Nt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Mi() {
  var t;
  const e = (t = Et(Xn)) == null ? void 0 : t.store;
  return Nt((e == null ? void 0 : e.subscribe) ?? Fm, (e == null ? void 0 : e.getSnapshot) ?? fa, (e == null ? void 0 : e.getSnapshot) ?? fa);
}
function At(e) {
  var a;
  const t = (a = Et(Xn)) == null ? void 0 : a.store, n = Et(Pi);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Hm extends El {
  constructor() {
    super(...arguments);
    Po(this, "state", { failed: !1 });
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
const Um = yn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Se, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Hm, { id: n, children: /* @__PURE__ */ h(jm, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function jm({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Pi.Provider, { value: r, children: n });
}
function Wm({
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
      V,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = a.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${s.slice(0, 40)}`,
        title: `在这里问过：${s.slice(0, 80)}`,
        onPointerDown: (l) => l.stopPropagation(),
        onClick: () => r(a),
        children: "?"
      },
      a.key
    );
  }) }) : null;
}
const ha = 5e4, Km = 2e4;
function ar(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function w0(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Vm(e, t = null) {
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
function qm(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ri(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function S0(e, t) {
  var r;
  const n = Ri(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function k0(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Jm(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Xm(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Xm(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Gm(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Jm(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: qm(o.selection, n),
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
function Ym(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: ar(e.question.text, ha), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: ar(e.answer.text, ha),
      thought: e.answer.thought ? ar(e.answer.thought, Km) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Zm(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Qm(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function ep(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function tp(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const sn = "draft";
function sr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function hn(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function np({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [a, s] = I(null), [i, l] = I(null), [c, u] = I(""), d = A(t);
  d.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (v) => {
        w && o(sr(v));
      },
      (v) => {
        w && u(v instanceof Error ? v.message : String(v));
      }
    ), () => {
      w = !1;
    };
  }, [e, t, n]);
  const f = (w) => {
    throw u(w instanceof Error ? w.message : String(w)), w;
  }, g = N(async (w, v, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: v, ...S ? { source: S } : {} }).catch(f);
    return o((P) => sr([...P.filter((M) => M.id !== k.id), k])), k;
  }, [e]), y = N(async (w, v) => {
    if (!e) return;
    if (w === sn) {
      if (!i) return;
      const k = await g(i, v);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, w, { body: v }).catch(f);
    o((k) => sr(k.map((P) => P.id === S.id ? S : P))), s({ id: S.id, editing: !1 });
  }, [e, i, g]), m = N(async (w) => {
    if (w === sn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((v) => v.filter((S) => S.id !== w)), s((v) => (v == null ? void 0 : v.id) === w ? null : v));
  }, [e]), p = N((w) => {
    l(w), s({ id: sn, editing: !0 });
  }, []), b = N(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: g, save: y, remove: m, startDraft: p, close: b };
}
function rp(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function op(e, t, n) {
  var o;
  const r = Ri(e);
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
function ap({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Hr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function sp({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ h(Hr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ R("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(V, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ R("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function ip({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ h("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: hn(n.body, 120), children: [
    /* @__PURE__ */ h("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ h("span", { className: "reader-notes-title", children: hn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ h("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let In = null;
function lp() {
  return In || (In = import("marked").catch((e) => {
    throw In = null, e;
  })), In;
}
function cp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function up(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, cp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const dp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function fp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(dp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function hp({ body: e, onCite: t }) {
  const n = A(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await lp(), { text: s, slots: i } = Ns(fp(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await As(l, i) : l;
        o && up(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ h(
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
function mp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? sn, [i, l] = I((e == null ? void 0 : e.body) ?? ""), [c, u] = I(!1), [d, f] = I(!1);
  $(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const g = async (y) => {
    u(!0);
    try {
      await y();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ R(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${hn(e.body)}` : "记一笔",
      onPointerDown: (y) => y.stopPropagation(),
      onKeyDown: (y) => {
        y.key === "Escape" && (y.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Ss, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(at, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ R("form", { className: "reader-note-edit", onSubmit: (y) => {
          y.preventDefault(), i.trim() && g(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            xs,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (y) => l(y.target.value),
              onKeyDown: (y) => {
                y.key === "Enter" && (y.metaKey || y.ctrlKey) && (y.preventDefault(), i.trim() && g(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(V, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ R(Se, { children: [
          /* @__PURE__ */ h(hp, { body: e.body, onCite: a }),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Xl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ R(Se, { children: [
              /* @__PURE__ */ h("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ h(V, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ h(V, { variant: "danger", size: "sm", pending: c, onClick: () => void g(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ R(Se, { children: [
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ h(Ur, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Gl, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function pp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = e.notes.filter((d) => d.anchor.page === t), l = e.draft && e.draft.page === t ? e.draft : null;
  if (!i.length && !l) return null;
  const c = (d) => {
    var f;
    return Math.round((((f = d.point) == null ? void 0 : f.y) ?? 0.04) * n);
  }, u = [
    ...i.map((d) => ({ note: d, anchor: d.anchor, id: d.id })),
    ...l ? [{ note: null, anchor: l, id: sn }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: u.map(({ note: d, anchor: f, id: g }) => {
    var m, p;
    const y = ((m = e.open) == null ? void 0 : m.id) === g;
    return /* @__PURE__ */ R("div", { className: "reader-note-pin-slot", style: { top: c(f) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        V,
        {
          className: "reader-note-pin",
          "data-draft": d ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": d ? `笔记：${hn(d.body)}` : "正在记的这一笔",
          title: d ? hn(d.body, 80) : "正在记的这一笔",
          onPointerDown: (b) => b.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: g, editing: !d }),
          children: /* @__PURE__ */ h(Ss, { size: 12, "aria-hidden": !0 })
        }
      ),
      y && (s || !a || a === f.pane) ? /* @__PURE__ */ h(mp, { note: d, anchor: f, editing: ((p = e.open) == null ? void 0 : p.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, g);
  }) });
}
function gp([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Ii(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => gp(o, t));
}
function yp(e, t, n = 0.06) {
  var y, m;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, b) => p - b), s = (m = e.sentenceBoxes) != null && m.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((p) => p[1])) - s * 2, l = Math.max(...r.map((p) => p[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((p) => p[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((p) => p[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const p = (n - (l - i)) / 2;
    i = Math.max(0, i - p), l = Math.min(1, l + p);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), g = Math.max(0, i - d);
  return { left: f, top: g, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - g };
}
function bp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const vp = 4200, wp = 314, Sp = 1.1;
function kp(e) {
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
function Tp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? yp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(wp, Math.round(a.width * r.width * Sp));
  return /* @__PURE__ */ R("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Sn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Ii(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: bp(i, a) }, l))
  ] });
}
function Ep({ flash: e, page: t, width: n, height: r }) {
  const o = A(null), a = !!(e && e.page === t);
  return $(() => {
    var l;
    if (!a) return;
    const s = (l = o.current) == null ? void 0 : l.querySelector("span"), i = setTimeout(() => {
      var c;
      return (c = s == null ? void 0 : s.scrollIntoView) == null ? void 0 : c.call(s, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(i);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ h("div", { ref: o, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((s, i) => /* @__PURE__ */ h("span", { style: { left: s.left * n, top: s.top * r, width: s.width * n, height: s.height * r } }, i)) }, e.serial);
}
function Pp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a }) {
  const s = A(/* @__PURE__ */ new Map()), [i, l] = I(null), c = (e == null ? void 0 : e.citations) ?? null, u = A(/* @__PURE__ */ new Map()), d = A(() => null);
  d.current = (p) => {
    var w, v;
    const b = p.itemId ? n.find((S) => S.itemId === p.itemId) : null;
    return ((w = dt(b, r, "source")) == null ? void 0 : w.pageSize) ?? ((v = r == null ? void 0 : r.source) == null ? void 0 : v.pages.find((S) => S.page === p.page)) ?? null;
  };
  const f = N(async (p) => {
    const b = d.current(p);
    if (b || !p.page || !a) return b;
    const w = p.page;
    return u.current.has(w) || u.current.set(w, a.getPage(w).then((v) => v.getViewport({ scale: 1 }), () => null)), u.current.get(w);
  }, [a]);
  $(() => {
    if (!i) return;
    const p = setTimeout(() => l(null), vp);
    return () => clearTimeout(p);
  }, [i]), $(() => {
    s.current.clear(), u.current.clear();
  }, [t, a]);
  const g = N((p) => {
    if (!p.found || !p.page) return;
    o(p.page, "source", "出处");
    const b = p.page;
    f(p).then((w) => l({ page: b, boxes: Ii(p, w), serial: Date.now() }));
  }, [o, f]), y = N(async (p) => {
    let b = s.current.get(p);
    !b && c && t && ([b] = await c(t, [p]).catch(() => []), b && s.current.set(p, b)), b && g(b);
  }, [c, t, g]);
  return { citations: W(() => c && t ? {
    resolve: async (p) => {
      const b = await c(t, p);
      for (const w of b) s.current.set(w.ref, w);
      return b.map(kp);
    },
    open: (p) => {
      const b = s.current.get(p.ref);
      b && g(b);
    },
    preview: a ? (p) => {
      const b = s.current.get(p.ref);
      return b != null && b.page ? /* @__PURE__ */ h(Tp, { pdf: a, citation: b, sizeOf: f }) : null;
    } : void 0
  } : void 0, [c, t, g, a, f]), flash: i, openRef: c && t ? y : null };
}
const Mp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ma = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Rp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Mp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Ip(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Ip(e) {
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
    t += ma.test(o) || ma.test(a) ? r : ` ${r}`;
  }
  return t;
}
const xp = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function pa(e) {
  return xp.test(e);
}
function Np(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Ap(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (pa(l.text) || Np(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) pa(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function _p(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? ga(s) : null;
    i && Lp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = ga(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function ga(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Lp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Tr = ".textLayer, .reader-layout-page, .reader-html-page", xn = ".reader-layout-page", ya = "svg.reader-layout-math";
function Er(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Cp(e) {
  var t, n;
  return ((t = Er(e.startContainer)) == null ? void 0 : t.closest(Tr)) ?? ((n = Er(e.endContainer)) == null ? void 0 : n.closest(Tr)) ?? null;
}
const $p = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Dp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Op(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ya}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, g;
    if (c.matches(ya))
      u = `$${c.getAttribute("data-tex") || ""}$`, g = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const m = c.textContent || "", p = c.firstChild;
      let b = 0, w = m.length;
      p && p === e.startContainer && (b = e.startOffset), p && p === e.endContainer && (w = e.endOffset), u = m.slice(b, w), g = c.getAttribute("y");
      let v = 0;
      try {
        v = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && g !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const m = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > m * 0.2 && $p.test(n) && Dp.test(u) && (n += " ");
    }
    n += u, r = g, o = y, a = f;
  }
  return n;
}
function zp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Er(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(xn)) ?? (n != null && n.querySelector(xn) ? n : null);
  if (r) {
    const o = r.matches(xn) ? [r] : [...r.querySelectorAll(xn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Op(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function xi(e) {
  return Rp(zp(e));
}
const Fp = 4e3;
function Bp(e, t, n) {
  if (e.length) {
    const o = df(e, n), a = o ? li(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ba(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Me}]`)) ?? null;
  return r ? { text: xi(e).slice(0, Fp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ni(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = dt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = ht(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Hp({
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
  const l = Number(e.getAttribute(Me)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(ke) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? Ni(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: Bp(s, a, (g == null ? void 0 : g.source.page) ?? l),
    point: d
  };
}
const Up = 50, Pr = 1, jp = 200;
function Wp(e, t) {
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
function va(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function wa(e, t, n) {
  const r = (i) => {
    const l = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(l) : e.indexOf(l);
  };
  let o = 0, a = t.length;
  for (; o < a; ) {
    const i = Math.floor((o + a + 1) / 2);
    r(i) >= 0 ? o = i : a = i - 1;
  }
  const s = o ? r(o) : -1;
  return { start: s, end: s + o, length: o };
}
const Kp = 8;
function Sa(e, t) {
  const n = va(e), r = va(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = wa(n.chars, r, !1), s = wa(n.chars, r, !0), i = Math.min(Kp, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function ka(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Vp(e, t, n, r, o, a = 0) {
  var c;
  if (!e.length) return null;
  if (n === "translated" && a > 0 && e.every((u) => u.translated)) {
    const u = Math.min(a - 1, Math.max(0, Math.floor(o * a)));
    return ((c = e.find((d) => d.translated[1] > u)) == null ? void 0 : c.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const s = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let l = null;
  for (const u of e)
    for (const [d, f, g, y] of u.boxes) {
      const m = i < f ? f - i : i > y ? i - y : 0, p = s < d ? d - s : s > g ? s - g : 0, b = m * 4 + p;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function qp(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Pr), a = Math.min(r, n[1] + Pr);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function Jp(e, t, n) {
  if (e.selection) {
    const s = Sa(e.sourceText, e.selection);
    if (s) return ka(t, s, "source");
    const i = t.every((l) => l.translated) ? Sa(e.translatedText, e.selection) : null;
    return i ? ka(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Vp(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Xp = 1200;
function Gp(e, t, n = Xp) {
  return Promise.race([Yp(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Yp(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < jp) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || ps(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Pr || i > Up || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, m) => `${e.itemId}#${m + 1}`), c = Wp(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = dt(a, o, e.pane), f = d ? ht(d, 1, 1) : null, g = Jp(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return g ? qp(e, u, g) : e;
  } catch {
    return e;
  }
}
function Zp(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${ke}]`) ?? o).getAttribute(ke) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function Qp({ onDone: e, onCancel: t }) {
  const [n, r] = I(null), o = A(null), a = A(null);
  $(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Zp(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ R(
    "div",
    {
      ref: a,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var u, d;
        if (l.button !== 0) return;
        const c = s(l.clientX, l.clientY);
        c && (o.current = c, (d = (u = l.currentTarget).setPointerCapture) == null || d.call(u, l.pointerId), r({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        n && r({ from: n.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const c = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !c || !u) return;
        const d = Mh(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const eg = 50, Ai = 2, ir = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function tg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ta(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function ng({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = I(!1), [i, l] = I(ir), [c, u] = I(!1), [d, f] = I(""), [g, y] = I("idle"), [m, p] = I(null), [b, w] = I(0), [v, S] = I([]), k = N((F) => {
    p(F), S([]);
  }, []), P = N((F) => S((J) => [...J, F].slice(-Ai)), []), [M, L] = I(() => /* @__PURE__ */ new Map()), _ = A(/* @__PURE__ */ new Set()), O = A(/* @__PURE__ */ new Map()), E = (F) => {
    if (!F) return null;
    const J = O.current.get(F);
    return J || (T.current.records.some((X) => X.message_id === F) ? F : null);
  }, T = A(i);
  T.current = i;
  const x = A(t);
  x.current = t;
  const D = A(0), z = N(async (F, J, X, ne = []) => {
    if (!r) return;
    const de = await r.messages(F.conversation_id, { limit: eg, ...X ? { beforeSeq: X } : {} }), ie = [...de.messages, ...ne];
    D.current += 1;
    const ee = {
      conversation: F,
      main: J ?? F,
      records: ie,
      compactions: de.compactions || [],
      hasMore: de.has_more,
      key: `${F.conversation_id}:${D.current}`,
      initial: Gm(ie, de.compactions || [], x.current.documentId)
    };
    T.current = ee, l(ee);
  }, [r]), j = N(async () => {
    s(!0);
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const J = await r.main(x.current.documentId || void 0);
        await z(J, J);
      } catch (J) {
        f(J instanceof Error ? J.message : String(J));
      } finally {
        u(!1);
      }
    }
  }, [r, z]), K = N((F) => {
    k(F), j();
  }, [j]), te = A(t.documentId);
  $(() => {
    te.current !== t.documentId && (te.current = t.documentId, T.current = ir, l(ir), k(null), L(/* @__PURE__ */ new Map()), O.current.clear(), a && j());
  }, [t.documentId, a, j]);
  const se = N(async () => {
    const F = T.current, J = F.records[0];
    if (!(!F.conversation || !J || !F.hasMore)) {
      u(!0);
      try {
        await z(F.conversation, F.main, J.seq, F.records);
      } finally {
        u(!1);
      }
    }
  }, [z]), re = N(async (F) => {
    const J = () => T.current.records.some((X) => X.message_id === F);
    for (let X = 0; X < 20 && !J() && T.current.hasMore; X += 1) await se();
    for (const [X, ne] of O.current) if (ne === F) return X;
    return J() ? F : null;
  }, [se]), le = N(async (F) => {
    const X = T.current.conversation;
    if (!r || !X) return;
    for (const ae of F.memoryIds) _.current.add(ae);
    let ne = F.memoryIds;
    if (!ne.length && o && F.startedAt) {
      const ae = Qm(
        await o.list({ source_conversation_id: X.conversation_id, created_after: Zm(F.startedAt) }).catch(() => []),
        _.current
      );
      for (const Q of ae) _.current.add(Q.id);
      ne = ae.map((Q) => Q.id);
      const H = F.answerId;
      ae.length && H && L((Q) => new Map(Q).set(H, ae));
    }
    const de = Ym({ ...F, memoryIds: ne }, x.current.documentId, tg(), E(F.editedFrom));
    let ie;
    try {
      ie = await r.append(X.conversation_id, de);
    } catch (ae) {
      if (X.kind !== "side" || !/ask_conversation_not_open/.test(Ta(ae))) throw ae;
      await r.reopen(X.conversation_id), ie = await r.append(X.conversation_id, de);
    }
    const [ee, ve] = ie.messages;
    F.questionId && ee && O.current.set(F.questionId, ee.message_id), F.answerId && ve && O.current.set(F.answerId, ve.message_id), l((ae) => {
      var H;
      return ((H = ae.conversation) == null ? void 0 : H.conversation_id) === X.conversation_id ? { ...ae, conversation: ie.conversation, records: [...ae.records, ...ie.messages] } : ae;
    }), n == null || n(ie.messages), ie.compaction_due && X.kind === "main" && r.compact(X.conversation_id).then(() => w((ae) => ae + 1), () => {
    });
  }, [r, o, n]), oe = N(async (F) => {
    const J = T.current.conversation, X = E(F);
    if (!r || !J || !X) return null;
    try {
      await r.supersede(J.conversation_id, X);
    } catch (ie) {
      if (!/ask_message_superseded/.test(Ta(ie))) throw ie;
    }
    const ne = T.current.records.find((ie) => ie.message_id === X), de = T.current.records.findIndex((ie) => ie.message_id === X);
    return l((ie) => ({ ...ie, records: ie.records.map((ee, ve) => ve >= de && de >= 0 && !ee.superseded_at ? { ...ee, superseded_at: "now" } : ee) })), (ne == null ? void 0 : ne.selection) ?? null;
  }, [r]), Te = N((F) => {
    le(F).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [le]), be = N(async (F) => {
    var ne;
    const J = T.current, X = J.main;
    if (!(!r || !X || ((ne = J.conversation) == null ? void 0 : ne.kind) !== "main")) {
      f("");
      try {
        const de = ep(J.records, F), ie = await r.fork({
          parent_id: X.conversation_id,
          ...de ? { forked_from_message_id: de } : {},
          title: tp(F.text),
          ...x.current.documentId ? { document_id: x.current.documentId } : {}
        });
        await z(ie, X);
      } catch (de) {
        f(`开不了副对话：${de instanceof Error ? de.message : String(de)}`);
      }
    }
  }, [r, z]), me = N(async (F) => {
    const J = T.current.main;
    if (r)
      try {
        await z(await r.get(F), J);
      } catch (X) {
        f(`打不开副对话：${X instanceof Error ? X.message : String(X)}`);
      }
  }, [r, z]), ue = N(async () => {
    const F = T.current.main;
    F && await z(F, F).catch(() => {
    });
  }, [z]), Ae = N(async () => {
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      y("busy");
      try {
        await r.close(F.conversation_id), y("idle"), await ue();
      } catch {
        y("failed");
      }
    }
  }, [r, ue]), ce = N(async () => r != null && r.archived ? r.archived(x.current.documentId) : [], [r]), pe = N(async (F) => {
    f(""), k(null);
    try {
      await z(F, T.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [z, k]), xe = N(async () => {
    const F = T.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const J = await r.main(x.current.documentId || void 0);
    await z(J, J);
  }, [r, z]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: m,
    compacted: b,
    setPending: k,
    extras: v,
    addExtra: P,
    closingSide: g,
    notices: M,
    persistent: !!r,
    openMain: j,
    ask: K,
    close: N(() => s(!1), []),
    loadEarlier: se,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: Te,
    rewrite: oe,
    fork: be,
    openSide: me,
    backToMain: ue,
    closeSide: Ae,
    archiveMain: xe,
    listArchived: ce,
    viewArchived: pe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ea(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Vm({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function rg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = I([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var g, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (m) => {
      !d && m.length && a((p) => [...p, ...m]);
    };
    return (g = e.threads) == null || g.list(t).then(
      (m) => f(m.map((p) => ({ key: l(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (m) => f(m.map((p) => Ea(p, l(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = N((d) => {
    const f = d.filter((g) => !g.document_id || g.document_id === t).map((g) => Ea(g, l(), i.current)).filter((g) => !!g);
    f.length && a((g) => [...g.filter((y) => !f.some((m) => m.messageId === y.messageId)), ...f]);
  }, [t]), u = N((d) => a((f) => f.filter((g) => g.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const og = fs(() => import("./ReaderAskPanel-VJ1XBls4.js"));
function ag({
  port: e,
  documentId: t,
  jobId: n,
  versionId: r,
  regions: o,
  metadata: a,
  bookmarks: s,
  hoveredItemId: i,
  resetKey: l,
  goToPage: c,
  pageCount: u,
  editBlock: d,
  jumpToBlock: f,
  pdfDocuments: g,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: p,
  activePanel: b = null,
  panelHost: w = null
}) {
  const v = W(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((C, B, q) => {
    const ye = C ? o.find((Ct) => Ct.itemId === C) : null, Re = ye ? dt(ye, a, B) : null, et = Re && Re.box.page === q ? ht(Re, 1, 1) : null;
    return et ? { x: et.left, y: et.top } : null;
  }, [o, a]), k = rg({ port: e, documentId: t, resetKey: l, pointOf: S }), P = ng({ port: e, book: v, onAppended: k.addRecords }), M = np({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = Pp({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: g.source }), [_, O] = I(null), [E, T] = I(null), x = N(
    (C, B, q, ye) => Hp({
      pageElement: (C == null ? void 0 : C.closest(`[${Me}]`)) ?? null,
      clientX: B,
      clientY: q,
      itemId: i(),
      selection: ye,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), D = N(() => {
    var B;
    const C = ba(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !C.text || !C.element || !C.rect ? null : x(C.element, C.rect.left + C.rect.width / 2, C.rect.top + C.rect.height / 2, C.text);
  }, [x]), [z, j] = I(null), [K, te] = I(null), se = A({ visible: P.visible, pending: P.pending, legacy: E });
  se.current = { visible: P.visible, pending: P.pending, legacy: E };
  const re = A(0), le = N((C) => {
    const B = ++re.current;
    Gp(C, { citations: e == null ? void 0 : e.citations, jobId: n, regions: o, metadata: a }).then((q) => {
      B === re.current && oe(q);
    });
  }, [e, n, o, a, P.ask]), oe = (C) => {
    const { visible: B, pending: q, legacy: ye } = se.current;
    if (B && !ye && q && !sg(q, C)) {
      j(C);
      return;
    }
    j(null), T(null), P.ask(C);
  };
  $(() => {
    (!P.pending || !P.visible) && j(null);
  }, [P.pending, P.visible]);
  const Te = W(() => z ? {
    label: ig(z),
    replace: () => {
      j(null), P.setPending(z);
    },
    ...P.extras.length < Ai ? {
      add: () => {
        j(null), P.addExtra(z);
      }
    } : {},
    dismiss: () => j(null)
  } : null, [z, P.extras.length, P.setPending, P.addExtra]);
  $(() => {
    if (!e) return;
    const C = (B) => {
      var Re;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const q = B.target;
      if ((Re = q == null ? void 0 : q.closest) != null && Re.call(q, "input, textarea, select, [contenteditable='true']")) return;
      const ye = D();
      ye && (B.preventDefault(), B.stopImmediatePropagation(), le(ye));
    };
    return window.addEventListener("keydown", C, !0), () => window.removeEventListener("keydown", C, !0);
  }, [e, D, le]);
  const be = A(g);
  be.current = g;
  const me = A(y);
  me.current = y;
  const ue = N(async ({ page: C, pane: B, region: q, canvas: ye }) => {
    var Ct;
    const Re = be.current[B] ?? (B === "translated" ? await ((Ct = me.current) == null ? void 0 : Ct.call(me)) ?? null : null);
    let et;
    if (Re)
      et = await Rh(Re, C, q);
    else {
      const kn = ye ?? document.querySelector(`[${ke}="${B}"] [${Me}="${C}"] canvas`);
      if (!kn) throw new Error(`第 ${C} 页还没画出来，翻到那一页再试`);
      et = await Ih(kn, q);
    }
    return new File([et], xh(C, q), { type: "image/png" });
  }, []), [Ae, ce] = I(null), pe = A(P.pending);
  pe.current = P.pending;
  const xe = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Yl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const C = pe.current, B = (C == null ? void 0 : C.pane) || (p === "translated" ? "translated" : "source");
      return ue({ page: (C == null ? void 0 : C.page) || m() || 1, pane: B, region: Jn });
    }
  }], [ue, m, p]), [F, J] = I(!1), [X, ne] = I(""), de = N(async (C) => {
    J(!1), ne("");
    try {
      const B = await ue(C), q = x(C.point.target, C.point.x, C.point.y, "");
      ce((ye) => ({ id: ((ye == null ? void 0 : ye.id) || 0) + 1, files: [B] })), q ? le({ ...q, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (B) {
      ne(B instanceof Error ? B.message : String(B));
    }
  }, [ue, x, le]), ie = N(() => J(!1), []), ee = N(() => {
    ne(""), J((C) => !C);
  }, []), ve = N(async (C) => {
    if (C.threadId && (e != null && e.threads) && t) {
      try {
        const B = await e.threads.get(t, C.threadId);
        T({ anchor: B.anchor || C.anchor, messages: B.messages || [], mark: C });
      } catch {
        T({ anchor: C.anchor, messages: [], mark: C });
      }
      return;
    }
    await ae(C.messageId);
  }, [e, t]), ae = async (C) => {
    T(null), await P.openMain();
    const B = C ? await P.locate(C) : null;
    B && te((q) => ({ id: B, serial: ((q == null ? void 0 : q.serial) || 0) + 1 }));
  }, H = A(ae);
  H.current = ae;
  const Q = N((C) => {
    var B;
    return void H.current((B = C.source) == null ? void 0 : B.messageId);
  }, []), fe = W(() => M.enabled ? ap({
    anchorOf: (C) => op(C, S, p === "translated" ? "translated" : "source"),
    sourceOf: (C) => {
      var ye;
      const B = (ye = P.view.conversation) == null ? void 0 : ye.conversation_id, q = C ? P.storedIdOf(C) : null;
      return B && q ? { conversationId: B, messageId: q } : null;
    },
    save: (C, B, q) => {
      M.create(C, B, q).then(
        (ye) => O((Re) => ({ note: ye, error: "", serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 })),
        (ye) => O((Re) => ({ note: null, error: ye instanceof Error ? ye.message : String(ye), serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 }))
      );
    }
  }) : null, [M.enabled, M.create, S, p, P.view.conversation, P.storedIdOf]), Ie = N((C) => {
    c(C.anchor.page, C.anchor.pane, "笔记"), M.setOpen({ id: C.id, editing: !1 }), O(null);
  }, [c, M.setOpen]), _e = N((C) => {
    var ye;
    if (!e) return [];
    const B = ba(((ye = globalThis.getSelection) == null ? void 0 : ye.call(globalThis)) ?? null), q = x(C.target, C.clientX, C.clientY, B.element ? B.text : "");
    return q ? [{
      key: "ask",
      label: q.selection ? "问这段" : "在这里提问",
      hint: q.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: q.selection ? "提问" : void 0,
      onSelect: () => le(q)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ne(""), J(!0);
      }
    }, ...M.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => M.startDraft(rp(q, r))
    }] : []] : [];
  }, [e, x, le, M.enabled, M.startDraft, r]), $e = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(t, E.mark.threadId).catch(() => {
      }), k.removeMark(E.mark.key), T(null);
    } : void 0
  } : null, Ze = W(() => d ? (C, B) => {
    d(C, B ?? void 0), requestAnimationFrame(() => f(C, "translated"));
  } : null, [d, f]), Be = N((C) => ui(o, C), [o]), [De, Ke] = I(0), ze = N(({ mode: C, width: B }) => {
    Ke(C === "dock" ? Math.round(B) : 0);
  }, []), Qe = !P.persistent || !!P.view.conversation || !!P.error, [He, Ue] = I(0);
  $(() => {
    if (!P.visible) return;
    Ue(m());
    let C = 0;
    const B = () => {
      window.clearTimeout(C), C = window.setTimeout(() => Ue(m()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(C);
    };
  }, [P.visible, m]);
  const je = e && (P.visible && Qe || E) ? /* @__PURE__ */ h(ds, { fallback: null, children: /* @__PURE__ */ h(
    og,
    {
      port: e,
      jobId: n,
      book: v,
      ask: P,
      legacy: $e,
      onShowSelection: ({ page: C, pane: B }) => c(C, B, "提问"),
      onJumpToPage: (C) => c(C, void 0, "提问"),
      pageCount: u,
      onLayout: ze,
      dockTaken: b !== null,
      dockHost: w,
      onEditBlock: Ze,
      canEditBlock: Be,
      attachTools: xe,
      attachRequest: Ae,
      reading: He > 0 ? { page: He, pane: p === "translated" ? "translated" : "source" } : null,
      contextOffer: Te,
      focusMessage: K,
      extraAnswerActions: fe ? [fe] : void 0,
      citations: L.citations
    }
  ) }) : null, U = N(() => O(null), []), Y = F || X || _ ? /* @__PURE__ */ R(Se, { children: [
    F ? /* @__PURE__ */ h(Qp, { onDone: (C) => void de(C), onCancel: ie }) : null,
    X ? /* @__PURE__ */ R("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ne(""), children: [
      "截图没成：",
      X
    ] }) : null,
    /* @__PURE__ */ h(sp, { saved: _, onShow: Ie, onDone: U })
  ] }) : null, G = P.visible && Qe || !!E, Z = P.close, ge = N(() => {
    if (G) {
      T(null), Z();
      return;
    }
    P.openMain();
  }, [G, Z, P.openMain]);
  return { marks: k.marks, onMark: ve, menuItems: _e, panel: je, overlay: Y, cropping: F, toggleCrop: ee, open: P.openMain, toggle: ge, showing: G, reserveRight: G ? De : 0, enabled: !!e, notes: M, showNote: Ie, backToConversation: Q, citationFlash: L.flash, openCitation: L.openRef };
}
function sg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function ig(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const lg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function cg() {
  const e = St(), t = W(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = ag({
    port: t,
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: g, notes: y, showNote: m, backToConversation: p, citationFlash: b, openCitation: w } = n, v = y.enabled, S = W(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ks,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Zl,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...v ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Hr,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ h(ip, { notes: y, onPick: (P) => {
        k(), m(P);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || y.notes.length || y.draft || b ? ({ page: k, width: P, height: M, pane: L }) => /* @__PURE__ */ R(Se, { children: [
      L === "source" ? /* @__PURE__ */ h(Ep, { flash: b, page: k, width: P, height: M }) : null,
      r.length ? /* @__PURE__ */ h(Wm, { marks: r, page: k, height: M, onOpen: o }) : null,
      v ? /* @__PURE__ */ h(pp, { notes: y, page: k, height: M, onBack: p, onCite: w, pane: L, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: lg,
    reserveRight: g,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, g, l, c, v, y, m, p, e.visibleMode, b, w]);
  return At(S), /* @__PURE__ */ R(Se, { children: [
    s,
    i
  ] });
}
const ug = { id: "ask", title: "提问", Component: cg };
function Mr() {
  try {
    return Ge().translationVersions ?? null;
  } catch {
    return null;
  }
}
function dg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function fg(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function hg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function mg({ documentId: e, jobId: t }) {
  const [n, r] = I([]), [o, a] = I(null);
  $(() => {
    r([]);
    const i = Mr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = fg(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function pg({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = I(null), [s, i] = I(""), [l, c] = I(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = N((y) => {
    const m = Mr(), p = n.find((w) => w.versionId === y);
    if (!m || !p || !e) return;
    const b = ++u.current;
    i(y), c(""), (async () => {
      const w = Ge(), v = await m.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: p.name, jobId: v, url: k, regions: dg(ms(S.regionsPayload)) };
    })().then((w) => {
      b === u.current && a(w);
    }).catch((w) => {
      b === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = N(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), g = N(async () => {
    var p, b;
    const y = Mr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const m = (p = globalThis.location) == null ? void 0 : p.href;
    m && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", hg(m, o.jobId))), a(null);
  }, [o, e]);
  return W(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: l,
    choose: d,
    clear: f,
    adopt: g
  }), [n, r, o, s, l, d, f, g]);
}
function gg(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Ql,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(hm, { compare: e, onDone: t })
  } : null;
}
function yg(e) {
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
function bg() {
  var i;
  const e = St(), t = pg({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  $(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  $(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = W(() => {
    const l = gg(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: yg(t) };
  }, [t]);
  return At(s), null;
}
const vg = { id: "compare", title: "对比版本", Component: bg }, wg = "retainpdf:reader:favorites:v1:", Sg = 500, ro = 2e3;
function oo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function _i(e) {
  const t = `${e || ""}`.trim();
  return t ? `${wg}${t}` : "";
}
function kg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ro), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ut(e, t = oo()) {
  const n = _i(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = kg(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Rr = /* @__PURE__ */ new Set();
function Tg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Rr.add(n), () => {
    Rr.delete(n);
  };
}
function Li(e, t, n) {
  const r = _i(e), o = t.slice(0, Sg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Rr]) a(e);
  return o;
}
function ao(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, ro);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Ci(e, t, { storage: n = oo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Pg } = {}) {
  const a = Ut(e, n), s = `${t.text || ""}`.trim().slice(0, ro), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || ao(a, s, i) ? a : Li(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Eg(e, t, n = oo()) {
  return Li(e, Ut(e, n).filter((r) => r.id !== t), n);
}
function Pg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function $i(e) {
  const [t, n] = I(() => Ut(e));
  $(() => (n(Ut(e)), Tg(e, () => n(Ut(e)))), [e]);
  const r = N(
    (a) => n(Ci(e, a)),
    [e]
  ), o = N((a) => n(Eg(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Di(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(Tr);
    if (!c) continue;
    const u = c.closest(`.${vn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const g of f.getClientRects()) {
        const y = Math.max(g.left, d.left), m = Math.min(g.right, d.right);
        m - y > 0.5 && o.push({ left: y, top: g.top, right: m, bottom: g.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return _p(o);
}
const Nn = (e) => Math.min(1, Math.max(0, e));
function Mg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Nn((r.left - s.left) / s.width), l = Nn((r.top - s.top) / s.height), c = { x: i, y: l, w: Nn((r.right - s.left) / s.width) - i, h: Nn((r.bottom - s.top) / s.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Oi(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Vn)) || 0;
  return {
    page: Number(e.getAttribute(Me)) || 0,
    pane: e.getAttribute(ke) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Rg(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Di(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Me}][${ke}]`)) {
    const a = Oi(o);
    a && r.push(a);
  }
  return Mg(n, r);
}
const Ig = ".textLayer", Pa = 8, xg = 34, Ng = 56;
function Ag(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ln(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Cp(n);
  if (!r) return null;
  const o = xi(e);
  if (!o) return null;
  const a = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Me)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(ke)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function so(e) {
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
const zi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function _g(e) {
  const t = ln();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: zi ? "⌘C" : "Ctrl+C", onSelect: () => {
    so(t.text);
  } }];
  if (e) {
    const r = ao(Ut(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        Ci(e, t);
      }
    });
  }
  return n;
}
function Lg(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Cg(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function $g(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ma(e, t) {
  const n = Ag(e), r = n == null ? void 0 : n.closest(Ig), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Lg(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Ap(Cg(l), s - i);
  if (!c) return null;
  const u = $g(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Dg(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ma(t.startContainer, "start"), r = Ma(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Og({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = I(null), c = A(null), u = N(() => {
    var P;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const g = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, y = Di(g), m = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((M, L) => {
      const _ = f.children[L] ?? f.appendChild(document.createElement("div"));
      _.className = "reader-selection-band", _.style.left = `${M.left - m.left}px`, _.style.top = `${M.top - m.top}px`, _.style.width = `${M.right - M.left}px`, _.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const p = ln(g);
    if (!p || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const b = y[0], w = y[y.length - 1], v = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - m.left, S = b.top - m.top - Pa - xg, k = S >= Ng ? S : w.bottom - m.top + Pa;
    l((M) => {
      var E;
      const L = M && M.text === p.text ? M.actions : s.current({
        target: p.layer,
        clientX: (b.left + b.right) / 2,
        clientY: (b.top + b.bottom) / 2,
        page: p.page
      }).filter((T) => T.inSelectionBar), _ = ((E = c.current) == null ? void 0 : E.offsetWidth) || 220, O = Math.min(Math.max(v, _ / 2 + 8), m.width - _ / 2 - 8);
      return M && M.text === p.text && Math.abs(M.left - O) < 0.5 && Math.abs(M.top - k) < 0.5 ? M : { left: O, top: k, text: p.text, page: p.page, pane: p.pane, actions: L };
    });
  }, []), d = N(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return $(() => {
    const f = n.current, g = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${js}`);
    if (!f || !g) return;
    const m = () => {
      y && delete y.dataset.selectPane;
    }, p = (S) => {
      var M, L, _;
      const k = S.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      r.current = !1, l(null);
      const P = (_ = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Me}][${ke}]`)) == null ? void 0 : _.getAttribute(ke);
      o.current = !!P && S.button === 0, y && P && S.button === 0 && (y.dataset.selectPane = P);
    }, b = (S) => {
      var M;
      m();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const P = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      ln(P) && (Dg(P), r.current = !0, d());
    }, w = (S) => {
      const k = ln();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, v = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return g.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", m), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", v), g.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      m(), a.current && cancelAnimationFrame(a.current), g.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", m), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", v), g.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ h(
      zg,
      {
        ref: c,
        bar: i,
        scope: e,
        onDone: () => {
          r.current = !1, l(null);
        }
      }
    ) : null
  ] });
}
function zg({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = $i(t), s = !!t && !!ao(o, e.text, e.page), [i, l] = I(!1);
  return $(() => {
    if (!i) return;
    const c = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(c);
  }, [i]), /* @__PURE__ */ R(
    "div",
    {
      ref: r,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        /* @__PURE__ */ R(
          V,
          {
            className: "reader-selection-action",
            title: zi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              so(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ h(Fr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(Br, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ R(
          V,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ h(Ts, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => {
          const u = c.icon ?? ks;
          return /* @__PURE__ */ R(
            V,
            {
              className: "reader-selection-action",
              title: c.hint ? `${c.label}（${c.hint}）` : c.label,
              onClick: () => {
                n(), c.onSelect();
              },
              children: [
                /* @__PURE__ */ h(u, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { children: c.inSelectionBar })
              ]
            },
            c.key
          );
        })
      ]
    }
  );
}
const lr = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Fg(e, t) {
  const [n, r] = I([]), [o, a] = I(""), s = A(0);
  $(() => {
    if (r([]), !e || !t) return;
    let c = !1;
    return e.list(t).then(
      (u) => {
        c || r(u);
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (u) => {
        !c && (u == null ? void 0 : u.status) !== 404 && a(`高亮没读出来：${lr(u)}`);
      }
    ), () => {
      c = !0;
    };
  }, [e, t]), $(() => {
    if (!o) return;
    const c = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(c);
  }, [o]);
  const i = N(async (c) => {
    if (!e || !t) return;
    s.current += 1;
    const u = { ...c, id: `pending-${s.current}`, createdAt: "" };
    r((d) => [...d, u]);
    try {
      const d = await e.create(t, c);
      r((f) => f.map((g) => g.id === u.id ? d : g));
    } catch (d) {
      r((f) => f.filter((g) => g.id !== u.id)), a(lr(d));
    }
  }, [e, t]), l = N(async (c) => {
    if (!e || !t || c.startsWith("pending-")) return;
    let u;
    r((d) => (u = d.find((f) => f.id === c), d.filter((f) => f.id !== c)));
    try {
      await e.remove(t, c);
    } catch (d) {
      if ((d == null ? void 0 : d.missing) === "highlight") return;
      u && r((f) => [...f, u]), a(lr(d));
    }
  }, [e, t]);
  return { highlights: n, add: i, remove: l, error: o };
}
function Ra(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Bg(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Hg(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Ug = 4e3;
function jg() {
  try {
    return Ge().highlights ?? null;
  } catch {
    return null;
  }
}
function Wg(e, t) {
  const n = ln();
  if (!n) return [];
  const r = Rg().filter((s) => s.pane === "source" || s.pane === "translated");
  if (!r.length) return [];
  const o = n.text.slice(0, Ug), a = r.every((s) => Hg(t.highlights, s.page, s.pane, o));
  return [{
    key: "highlight",
    label: a ? "已高亮" : "高亮这段",
    inSelectionBar: a ? void 0 : "高亮",
    icon: Es,
    onSelect: () => {
      var s, i;
      if (!a) {
        for (const l of r) {
          const c = l.pane, u = l.rects[0], d = Ni(e.regions, e.metadata, c, l.page, { x: u.x + Math.min(u.w, 0.01), y: u.y + u.h / 2 });
          t.add({
            page: l.page,
            pane: c,
            versionId: c === "translated" ? e.versionId : null,
            itemId: (d == null ? void 0 : d.itemId) ?? null,
            rects: l.rects.slice(0, 200),
            text: o,
            color: "yellow"
          });
        }
        (i = (s = globalThis.getSelection) == null ? void 0 : s.call(globalThis)) == null || i.removeAllRanges();
      }
    }
  }];
}
function Kg({ highlights: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((r) => r.rects.map((o, a) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${r.color}`,
      style: { left: o.x * t, top: o.y * n, width: o.w * t, height: o.h * n }
    },
    `${r.id}-${a}`
  ))) }) : null;
}
function Vg({ picked: e, onRemove: t, onClose: n }) {
  const [r, o] = I(!1);
  return /* @__PURE__ */ R(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ R(V, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          so(e.highlight.text).then((a) => {
            o(a), a && setTimeout(n, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Br, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ R(V, { className: "reader-selection-action", title: "删除这条高亮", onClick: t, children: [
          /* @__PURE__ */ h(Ur, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除高亮" })
        ] })
      ]
    }
  );
}
function qg() {
  const e = St(), t = W(jg, []), n = Fg(t, e.documentId), [r, o] = I(null), { shellEl: a, versionId: s } = e, i = !!(t && e.documentId);
  $(() => {
    if (!a || !i) return;
    const y = (b) => {
      var P, M, L, _;
      if (b.button !== 0 || !((M = (P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) != null && M.isCollapsed)) return;
      const w = (_ = (L = b.target) == null ? void 0 : L.closest) == null ? void 0 : _.call(L, `[${Me}][${ke}]`), v = w ? Oi(w) : null;
      if (!v) return;
      const S = Ra(n.highlights, v.page, v.pane, s), k = Bg(S, (b.clientX - v.left) / v.width, (b.clientY - v.top) / v.height);
      o(k ? { highlight: k, left: b.clientX, top: Math.max(8, b.clientY - 42) } : null);
    }, m = () => o(null), p = (b) => {
      b.key === "Escape" && m();
    };
    return a.addEventListener("click", y), a.addEventListener("scroll", m, { passive: !0 }), document.addEventListener("keydown", p), () => {
      a.removeEventListener("click", y), a.removeEventListener("scroll", m), document.removeEventListener("keydown", p);
    };
  }, [a, i, n.highlights, s]);
  const { highlights: l, add: c } = n, { regions: u, metadata: d } = e, f = N(() => Wg({ regions: u, metadata: d, versionId: s }, { highlights: l, add: c }), [u, d, s, l, c]), g = W(() => i ? {
    menuItems: f,
    pageLayer: ({ page: y, pane: m, width: p, height: b, active: w }) => w && m !== "compare" ? /* @__PURE__ */ h(Kg, { highlights: Ra(l, y, m, s), width: p, height: b }) : null
  } : {}, [i, f, l, s]);
  return At(g), /* @__PURE__ */ R(Se, { children: [
    r ? /* @__PURE__ */ h(
      Vg,
      {
        picked: r,
        onClose: () => o(null),
        onRemove: () => {
          o(null), n.remove(r.highlight.id);
        }
      }
    ) : null,
    n.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: n.error }) : null
  ] });
}
const Jg = { id: "highlights", title: "高亮", Component: qg }, Xg = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', An = 1.5;
function Gg(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Yg(e) {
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
function Zg({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = W(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((g, y) => (g.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const g of d) {
      const y = Gg(g, a);
      if (!y) continue;
      const m = dt(g, o, "source");
      if (!m || m.box.page !== e) continue;
      const p = ht(m, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = m.pageSize) != null && f.width) && (u = t / m.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: g.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: g.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: Xg } : void 0,
          rect: {
            left: p.left - An,
            top: p.top - An,
            width: p.width + An * 2,
            height: p.height + An * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Zr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const Qg = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ia = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function ey() {
  var P;
  const e = St(), [t, n] = I(null), [r, o] = I(0), [a, s] = I(!1), i = W(() => Yg(e.regions), [e.regions]), l = lu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", g = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [y, m] = I(null);
  $(() => {
    if (m(null), !g) return;
    const M = new AbortController();
    return zs(g, M.signal).then((L) => {
      !M.signal.aborted && L && m(L);
    }).catch((L) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", L);
    }), () => M.abort();
  }, [g]);
  const p = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = W(() => {
    const M = (L) => {
      n(L), o(Date.now()), L && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: ec,
        pressed: !!t,
        popup: (L) => /* @__PURE__ */ R("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Qg.filter((_) => _.value !== "translated" || p).map((_) => /* @__PURE__ */ h(
            V,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === _.value,
              title: _.hint,
              onClick: () => {
                M(_.value), L();
              },
              children: _.label
            },
            _.label
          )),
          t === "translated" && d ? /* @__PURE__ */ R(Se, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ R("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ia[d.reason] || Ia.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              V,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), L();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ R(Se, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ R(Se, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), L();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ R(Se, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((_) => !_), t || M("translated"), L();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: L, width: _, height: O, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        eo,
        {
          source: c.source,
          page: L,
          width: _,
          height: O,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ h(
        Zg,
        {
          page: L,
          width: _,
          height: O,
          regions: i.get(L) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, p, w, v, c, a, d, f, u, y, S]);
  return At(k), null;
}
const ty = { id: "html-page", title: "HTML 页", Component: ey }, Fi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], xa = { pen: 35e-4, highlighter: 0.018 }, Na = 0.015, Ir = "retainpdf.reader.ink.v1:";
function Aa(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Ir + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function ny(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Ir + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Ir + e);
    } catch {
    }
}
function ry(e, t, n, r, o, a) {
  const s = Na * Na;
  return e.filter((i) => Bi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Bi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function oy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function ay(e) {
  const [t, n] = I(null), [r, o] = I(Fi[0].key), [a, s] = I(() => Aa(e)), i = A(a), l = A([]);
  $(() => {
    const m = Aa(e);
    i.current = m, s(m), l.current = [];
  }, [e]);
  const c = N((m) => {
    i.current = m, s(m), ny(e, m);
  }, [e]), u = N((m) => {
    const p = i.current, b = m(p);
    b !== p && (l.current = [...l.current.slice(-49), p], c(b));
  }, [c]), d = N((m) => {
    m.points.length < 1 || u((p) => [...p, { ...m, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((m) => {
    m.length && u((p) => p.filter((b) => !m.includes(b.id)));
  }, [u]), g = N((m) => {
    u((p) => p.some((b) => b.page === m) ? p.filter((b) => b.page !== m) : p);
  }, [u]), y = N(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: g }),
    [t, r, a, d, f, y, g]
  );
}
const sy = [
  { tool: "pen", label: "画笔", Icon: On },
  { tool: "highlighter", label: "荧光笔", Icon: Es },
  { tool: "eraser", label: "橡皮", Icon: tc }
];
function iy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ly({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ R(Se, { children: [
    sy.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ h(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": a,
        title: a,
        "aria-pressed": e.tool === o,
        "data-ink-tool": o,
        onClick: () => {
          e.setTool(e.tool === o ? null : o), r();
        },
        children: /* @__PURE__ */ h(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Fi.map((o) => /* @__PURE__ */ h(
      V,
      {
        className: "reader-ink-color",
        "aria-label": `${o.label}色`,
        title: `${o.label}色`,
        "aria-pressed": e.color === o.key,
        "data-ink-color": o.key,
        style: { color: `var(--${o.key})` },
        onClick: () => {
          e.setColor(o.key), (!e.tool || e.tool === "eraser") && e.setTool("pen"), r();
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(nc, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Ur, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(at, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function _a({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(ly, { ink: e, page: t, onPick: n }) });
}
function cy(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (iy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const uy = "reader-ink-layer";
function dy(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function La({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: dy(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function fy({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = I(null), i = A(!1), l = o.strokes.filter((m) => Bi(m, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (m) => {
    const p = m.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (m.clientX - p.left) / Math.max(1, p.width))),
      Math.min(1, Math.max(0, (m.clientY - p.top) / Math.max(1, p.height)))
    ];
  }, d = (m, p) => o.erase(ry(o.strokes, e, t, m, p, r / Math.max(1, n))), f = (m) => {
    if (!o.tool || m.button !== 0) return;
    m.preventDefault(), m.stopPropagation(), m.currentTarget.setPointerCapture(m.pointerId), i.current = !0;
    const [p, b] = u(m);
    o.tool === "eraser" ? d(p, b) : s([[p, b]]);
  }, g = (m) => {
    if (!i.current || !o.tool) return;
    m.stopPropagation();
    const [p, b] = u(m);
    o.tool === "eraser" ? d(p, b) : s((w) => w ? oy(w, p, b) : [[p, b]]);
  }, y = (m) => {
    i.current && (i.current = !1, m.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: xa[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      className: uy,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: g,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((m) => /* @__PURE__ */ h(La, { stroke: m, width: n, height: r }, m.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(La, { stroke: { tool: o.tool, color: o.color, width: xa[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const hy = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function my(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: On,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ R("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(On, { ...Ne }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ h(_a, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ h(_a, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ h(fy, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: hy
  };
}
function py() {
  const e = St(), t = ay(e.resetKey);
  cy(t);
  const n = W(() => my(t), [t]);
  return At(n), null;
}
const gy = { id: "ink", title: "画笔", Component: py };
function yy(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const by = fs(() => import("./ReaderMarkdownPanel-BqXEzH9g.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Hi = { id: "markdown", label: "Markdown", short: "MD", Icon: rc, needsJob: !0 };
function vy() {
  const e = St(), t = e.activePanel === Hi.id;
  if (!yy(t)) return null;
  const r = /* @__PURE__ */ h(ds, { fallback: null, children: /* @__PURE__ */ h(by, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? _s(r, e.panelHost) : r;
}
const wy = {
  id: "markdown",
  title: "Markdown",
  Component: vy,
  panels: [Hi]
}, Ui = "reader-xref", xr = "data-xref", on = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Sy = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${on})`), ky = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Nr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ty(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Ey(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Py(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = We(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function My(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Ry(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = We(r), s = Ey(r);
    if (a === "formula") {
      for (const y of s.matchAll(ky)) {
        const m = Nr(y[1]);
        m && n({ key: `equation:${m}`, kind: "equation", label: m, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Sy.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Ty(i[1]), u = Nr(i[2]), d = Py(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], g = new Map(e.map((y, m) => [y.itemId, m]));
    f.sort((y, m) => (g.get(y) ?? 0) - (g.get(m) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: My(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Iy = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${on})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${on})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${on})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${on})\s*[）)]`, "g"), kind: () => "equation" }
];
function xy(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Iy) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = Nr(s[s.length - 1]), c = `${a(i)}:${l}`;
      if (!t.has(c)) continue;
      const u = s.index ?? 0;
      n.push({ start: u, end: u + s[0].length, key: c });
    }
  }
  n.sort((o, a) => o.start - a.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function Ny(e, t) {
  return xy(e, t).map((n) => ({ start: n.start, end: n.end, className: Ui, attrs: { [xr]: n.key } }));
}
const Ay = { figure: "图", table: "表", equation: "式" };
function Ca(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Ay[e.kind]} ${e.label}`;
}
const $a = { figure: "图", table: "表", formula: "公式", text: "文字" }, pt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function _y(e, t, n) {
  const r = dt(e, t, n), o = r ? ht(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = pi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Ly(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = dt(u, t, n), f = d ? ht(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = pi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Cy(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function $y(e, t) {
  const n = (o) => {
    const a = We(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Dy({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var O;
  const l = t.find((E) => E.itemId === e) ?? null, c = W(() => l ? $y(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = I(pt.indexOf(1)), g = pt[d], y = A(null), [m, p] = I(0);
  Ce(() => {
    const E = y.current;
    if (!E) return;
    const T = () => p(E.clientWidth);
    T();
    const x = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return x == null || x.observe(E), () => x == null ? void 0 : x.disconnect();
  }, []);
  const b = N((E) => {
    const T = c[u + E];
    T && s(T.itemId);
  }, [c, u, s]);
  $(() => {
    const E = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), b(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), b(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((x) => Math.min(pt.length - 1, x + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((x) => Math.max(0, x - 1));
      else if (T.key === "0")
        T.preventDefault(), f(pt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, b]), $(() => {
    const E = y.current;
    if (!E) return;
    const T = (x) => {
      !x.ctrlKey && !x.metaKey || (x.preventDefault(), f((D) => Math.max(0, Math.min(pt.length - 1, D + (x.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const w = A(null);
  if (!l) return null;
  const v = We(l), S = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: _y(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, P = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, P * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), L = S.length ? Cy(Math.max(120, (m - k * (S.length - 1) - 32) / S.length), M, S.map((E) => E.where.aspect)) : 0, _ = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ R("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${$a[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ R("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ R("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ R("span", { className: "reader-zoom-title", children: [
          $a[v] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ R("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ h(gs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ h(Ps, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(Ms, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(pt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === pt.length - 1, onClick: () => f((E) => Math.min(pt.length - 1, E + 1)), children: /* @__PURE__ */ h(Rs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(at, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const T = y.current;
            !T || E.button !== 0 || (w.current = { x: E.clientX, y: E.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const T = y.current, x = w.current;
            !T || !x || (T.scrollLeft = x.left - (E.clientX - x.x), T.scrollTop = x.top - (E.clientY - x.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && m ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: E, pdf: T, where: x }) => /* @__PURE__ */ R("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ h(ji, { layout: a, pdf: T, where: x, cssWidth: L * g }) : /* @__PURE__ */ h(
              Sn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: x.page,
                region: x.fraction,
                cssWidth: L * g,
                label: `${E === "source" ? "原文" : "译文"}第 ${x.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: m ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function ji({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ R("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Sn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          eo,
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
const Oy = 380, zy = 320, $t = 8;
function Fy(e, t, n) {
  const r = Math.max($t, Math.min(e.left, n.width - t.width - $t)), o = e.bottom + $t, a = o + t.height <= n.height - $t ? o : Math.max($t, e.top - $t - t.height);
  return { left: r, top: a };
}
function By({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((g) => t.find((y) => y.itemId === g)).filter((g) => !!g);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const g of s) {
    const y = g === "translated" && !r.translated ? o : null, m = y ? r.source : r[g], p = m ? Ly(a, n, g) : null;
    if (m && p) {
      i = { pdf: m, where: p, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Oy, zy / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Fy(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ R("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ R("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Ca(e.target) }),
      /* @__PURE__ */ R("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(ji, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(Sn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: Ca(e.target) })
  ] });
}
const Hy = 250;
function Uy(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function jy(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Wy({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = I(null), [s, i] = I({ back: [], forward: [] }), l = A(s);
  l.current = s;
  const c = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = N(() => {
    const { shellEl: g, primaryPane: y } = u.current;
    return Ht(g, y);
  }, []);
  $(() => {
    if (!e) return;
    const g = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${Ui}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, m = (v) => {
      var M;
      const S = g(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(xr) || "");
      if (!k) return;
      const P = ((M = S.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const L = S.getBoundingClientRect();
        a({ target: k, pane: P, anchor: { left: L.left, top: L.top, right: L.right, bottom: L.bottom } });
      }, Hy);
    }, p = (v) => {
      const S = g(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var L, _;
      const S = g(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((L = window.getSelection) == null ? void 0 : L.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(xr) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const P = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((O) => Uy(O, M)), u.current.follow(k, P);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", m), e.addEventListener("pointerout", p), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", m), e.removeEventListener("pointerout", p), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = N((g) => {
    const y = d();
    if (!y) return !1;
    const m = jy(l.current, y, g);
    if (!m) return !1;
    const { shellEl: p, primaryPane: b } = u.current;
    return Pt(p, m.to, "auto", b) ? (i(m.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
const Ky = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Vy() {
  const e = St(), t = W(() => Ry(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = Wy({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Ny(s, t) : void 0,
    shortcuts: Ky
  }), [t]);
  return At(a), /* @__PURE__ */ R(Se, { children: [
    o.preview ? /* @__PURE__ */ h(By, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ R(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(oc, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const qy = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Vy }, Da = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Wi = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Jy = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Xy(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function cr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Xe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Xy(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function tt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Oa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Gy(e) {
  return e.role === "reviewer" ? `审校${cr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${cr(e.range)}` : `翻译${cr(e.range)}`;
}
function Yy(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Wi[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Xe(c, r, u.map((d) => d.id), (d) => tt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Xe(l, r, [c], (d) => tt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Xe({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: Gy(c) }, r, o, (g) => tt(
        g,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Xe(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Xe(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => tt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Xe(a, r, t.ok_ids, (f) => tt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Xe(u, r, d, (f) => tt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Xe(a, r, o, (u) => tt(u, n, `${Jy[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Xe(a, r, o.slice(0, 1), (c) => tt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? Oa(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Xe(a, r, o.slice(0, 1), (c) => tt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? Oa(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Xe(a, r, o.slice(0, 1), (c) => tt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Zy(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Qy(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const eb = Wi, tb = 1800;
function nb() {
  let e = Da, t = [];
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
      s && t.push(a), e = Yy(e, a), o();
    },
    finish() {
      e = Zy(e), o();
    },
    reset(a = !0) {
      e = Da, a || (t = []), o();
    },
    recorded: () => t
  };
}
function rb(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), tb) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Ki(e, t) {
  return Nt(e.subscribe, () => e.get().pages[t]);
}
function ob(e) {
  return Nt(e.subscribe, e.get);
}
function ab({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => nb(), [r]), a = Nt(o.subscribe, () => o.get().started), [s, i] = I(!0), [l, c] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = A(null), [g, y] = I("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const m = g === r;
  $(() => {
    if (!e || !t || !m) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, m, o]), $(() => {
    if (!a || !t) return;
    const b = Cs();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (v) => c(new Map(v.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), $(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const p = N((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = rb(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: p };
}
const sb = 58;
function ib(e) {
  const [t, n] = I(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + sb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function lb({ trace: e, shellEl: t, total: n }) {
  const r = ob(e.store), o = ib(t), [a, s] = I(0);
  if ($(() => {
    r.counts.terms && s((g) => g + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const g of Object.values(r.pages))
    for (const y of Object.values(g.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return _s(
    /* @__PURE__ */ R(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ R("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ R(Se, { children: [
              /* @__PURE__ */ R(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(ac, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(at, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const cb = 45, ub = 0.9;
function db() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function fb(e, t = !0) {
  const n = [...e], r = !t || db() || typeof requestAnimationFrame != "function", [o, a] = I(r ? n.length : 0), s = A(e), i = A(o);
  return $(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const g = (f - u) / 1e3;
      u = f;
      const y = l - i.current, m = Math.max(cb, y / ub);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(m * g))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const za = {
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
function hb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function mb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = fb(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function pb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ R("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ R("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(at, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ R("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function gb({ store: e, pageIdx: t }) {
  const n = Ki(e, t);
  if (!n) return null;
  const { done: r, active: o } = Qy(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${eb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ R("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function yb({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ R("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && hb(t) ? /* @__PURE__ */ h(mb, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${za.skipped} · ${t.note}` : za[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(pb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function bb({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Ki(e, o), [s, i] = I(null), l = A(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ R("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(yb, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(gb, { store: e, pageIdx: o })
  ] });
}
function vb() {
  const e = St(), t = W(() => {
    try {
      return Ge().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = ab({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: sc,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ h(bb, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return At(c), o && a ? /* @__PURE__ */ h(lb, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const wb = { id: "translation-trace", title: "翻译过程", Component: vb }, io = [gy, wy, vg, qy, Jg, ug, wb, ty];
function lo(e = io) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Sb(e) {
  const t = Ye(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Se, { children: (e.tabs ?? lo()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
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
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function kb(e) {
  const t = Ye(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = lo().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ R("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: g, onClick: y }) => /* @__PURE__ */ R(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: y,
        children: [
          /* @__PURE__ */ h(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: c }),
          g ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: g }) : null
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
        onClick: s,
        children: /* @__PURE__ */ h(at, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Tb(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Eb(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Pb(e) {
  return e / 100 * window.innerHeight;
}
function Mb(e) {
  return e / 100 * window.innerWidth;
}
function Rb(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function an({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = Rb(n);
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
      r = Eb(t, o);
      break;
    }
    case "em": {
      r = Tb(t, o);
      break;
    }
    case "vh": {
      r = Pb(o);
      break;
    }
    case "vw": {
      r = Mb(o);
      break;
    }
  }
  return r;
}
function Oe(e) {
  return parseFloat(e.toFixed(3));
}
function Vt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Ar(e) {
  const { panels: t } = e, n = Vt({ group: e });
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
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Oe(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Oe(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Oe(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = Oe(u / n * 100);
    }
    return {
      groupResizeBehavior: a.groupResizeBehavior,
      collapsedSize: s,
      collapsible: a.collapsible === !0,
      defaultSize: i,
      disabled: a.disabled,
      minSize: l,
      maxSize: c,
      panelId: r.id
    };
  });
}
function we(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function _r(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Ib : xb
  );
}
function Ib(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function xb(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Vi(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function qi(e, t) {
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
function Nb({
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
    const { x: i, y: l } = qi(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return we(o, "No rect found"), o;
}
let _n;
function Ab() {
  return _n === void 0 && (typeof matchMedia == "function" ? _n = !!matchMedia("(pointer:coarse)").matches : _n = !1), _n;
}
function Ji(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = _r(
    n,
    Array.from(t.children).filter(Vi).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, g = [];
  {
    let y = -1;
    for (const m of a)
      m.hasAttribute("data-panel") && (y++, m.hasAttribute("data-disabled") || (d++, c === -1 && (c = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const m of a)
      if (m.hasAttribute("data-panel")) {
        y++;
        const p = r.find(
          (b) => b.element === m
        );
        if (p) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = m.getBoundingClientRect();
            let v;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (g.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const P = g[0], M = Nb({
                    orientation: n,
                    rects: [b, w],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  v = [
                    P,
                    M === b ? k : S
                  ];
                  break;
                }
                default: {
                  v = g;
                  break;
                }
              }
            } else
              g.length ? v = g : v = [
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
            for (const S of v) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const P = Ab() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < P) {
                const L = P - k.width;
                k = new DOMRect(
                  k.x - L / 2,
                  k.y,
                  k.width + L,
                  k.height
                );
              }
              if (k.height < P) {
                const L = P - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - L / 2,
                  k.width,
                  k.height + L
                );
              }
              const M = y <= c || y > u;
              !i && !M && s.push({
                group: e,
                groupSize: Vt({ group: e }),
                panels: [f, p],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = p, g = [];
        }
      } else if (m.hasAttribute("data-separator")) {
        m.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (b) => b.element === m
        );
        p ? g.push(p) : (f = void 0, g = []);
      } else
        l = !0;
  }
  return s;
}
var yt;
class Xi {
  constructor() {
    Ro(this, yt, {});
  }
  addListener(t, n) {
    const r = Jt(this, yt)[t];
    return r === void 0 ? Jt(this, yt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Jt(this, yt)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, a = null;
        const s = Array.from(r);
        for (let i = 0; i < s.length; i++) {
          const l = s[i];
          try {
            l.call(null, n);
          } catch (c) {
            a === null && (o = !0, a = c);
          }
        }
        if (o)
          throw a;
      }
  }
  removeAllListeners() {
    Io(this, yt, {});
  }
  removeListener(t, n) {
    const r = Jt(this, yt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
yt = new WeakMap();
let jt = {
  cursorFlags: 0,
  state: "inactive"
};
const co = new Xi();
function Rt() {
  return jt;
}
function _b(e) {
  return co.addListener("change", e);
}
function Lb(e) {
  const t = jt, n = { ...jt };
  n.cursorFlags = e, jt = n, co.emit("change", {
    prev: t,
    next: n
  });
}
function Wt(e) {
  const t = jt;
  jt = e, co.emit("change", {
    prev: t,
    next: e
  });
}
const Cb = (e) => e, ur = () => {
}, Gi = 1, Yi = 2, Zi = 4, Qi = 8, Fa = 3, Ba = 12;
let Ln;
function Ha() {
  return Ln === void 0 && (Ln = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Ln = !0)), Ln;
}
function $b({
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
        if (e && Ha()) {
          const a = (e & Gi) !== 0, s = (e & Yi) !== 0, i = (e & Zi) !== 0, l = (e & Qi) !== 0;
          if (a)
            return i ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (s)
            return i ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (l)
            return "n-resize";
        }
        break;
      }
    }
    return Ha() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ua = /* @__PURE__ */ new WeakMap();
function uo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ua.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Rt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = $b({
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
  Ua.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let rt = /* @__PURE__ */ new Map();
const el = new Xi();
function Db(e) {
  rt = new Map(rt), rt.delete(e);
}
function ja(e, t) {
  for (const [n] of rt)
    if (n.id === e)
      return n;
}
function vt(e, t) {
  for (const [n, r] of rt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function _t() {
  return rt;
}
function fo(e, t) {
  return el.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function ft(e, t, n) {
  const r = rt.get(e);
  rt = new Map(rt), rt.set(e, t), el.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function tl(e) {
  const t = Rt();
  let n = !1;
  switch (t.state) {
    case "active":
      Wt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (uo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = vt(r.group.id, !0);
        ft(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Wa(e) {
  e.defaultPrevented || tl(e.currentTarget);
}
function Ob(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = qi(n, a.rect);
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
function zb(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Fb(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: qa(e),
    b: qa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  we(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Va(Ka(n.a)),
    b: Va(Ka(n.b))
  };
  if (o.a === o.b) {
    const a = r.childNodes, s = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = a.length;
    for (; i--; ) {
      const l = a[i];
      if (l === s.a) return 1;
      if (l === s.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const Bb = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Hb(e) {
  const t = getComputedStyle(nl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Ub(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Hb(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Bb.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ka(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (we(n, "Missing node"), Ub(n)) return n;
  }
  return null;
}
function Va(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function qa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = nl(e);
  return t;
}
function nl(e) {
  const { parentNode: t } = e;
  return zb(t) ? t.host : t;
}
function jb(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Wb({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Vi(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Fb(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (jb(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ho(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Ji(o), s = Ob(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Wb({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Kb(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Le(e, t, n = 0) {
  return Math.abs(Oe(e) - Oe(t)) <= n;
}
function nt(e, t) {
  return Le(e, t) ? 0 : e > t ? 1 : -1;
}
function Ft({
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
    minSize: l = 0
  } = t;
  if (s && !e)
    return n;
  if (nt(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      nt(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Oe(r), r;
}
function mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Le(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  we(u != null, "Invalid first pivot index"), we(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const m = e < 0 ? d : u, p = n[m];
        we(
          p,
          `Panel constraints not found for index ${m}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const S = i[m];
          if (we(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), Le(S, b)) {
            const k = v - S;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const m = e < 0 ? u : d, p = n[m];
        we(
          p,
          `No panel constraints found for index ${m}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const S = i[m];
          if (we(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), Le(S, v)) {
            const k = S - b;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const m = e < 0 ? d : u, p = n[m];
      we(
        p,
        `Panel constraints not found for index ${m}`
      );
      const b = i[m], { collapsible: w, collapsedSize: v, minSize: S } = p;
      if (w && nt(b, S) < 0)
        if (e > 0) {
          const k = S - v, P = k / 2, M = b + e;
          nt(M, S) < 0 && (e = nt(e, P) <= 0 ? 0 : k);
        } else {
          const k = S - v, P = 100 - k / 2, M = b - e;
          nt(M, S) < 0 && (e = nt(100 + e, P) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const m = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[p];
      we(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const S = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, p += m, p < 0 || p >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let m = e < 0 ? u : d;
    for (; m >= 0 && m < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), b = i[m];
      we(
        b != null,
        `Previous layout not found for panel index ${m}`
      );
      const w = b - p, v = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[m],
        prevSize: b,
        size: w
      });
      if (!Le(b, v) && (f += b - v, c[m] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? m-- : m++;
    }
  }
  if (Kb(l, c))
    return o;
  {
    const m = e < 0 ? d : u, p = i[m];
    we(
      p != null,
      `Previous layout not found for panel index ${m}`
    );
    const b = p + f, w = Ft({
      overrideDisabledPanels: s,
      panelConstraints: n[m],
      prevSize: p,
      size: b
    });
    if (c[m] = w, !Le(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        we(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const P = k + v, M = Ft({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: P
        });
        if (Le(k, M) || (v -= M - k, c[S] = M), Le(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const g = Object.values(c).reduce(
    (m, p) => p + m,
    0
  );
  if (!Le(g, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((m, p, b) => (m[y[b]] = p, m), {});
}
function It(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || nt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function xt({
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
  if (!Le(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      we(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    we(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    we(c != null, `No layout data found for index ${i}`);
    const u = Ft({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Le(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      we(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Ft({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Le(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function rl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = _t();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: g,
        separatorToPanels: y
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: g,
          layout: f,
          separatorToPanels: y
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
  }, a = () => {
    const l = n().layout[t];
    if (l !== void 0)
      return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, s = ({
    nextSize: l,
    panels: c,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = a(), g = c.findIndex((p) => p.id === t), y = g === 0, m = g === c.length - 1;
    if (m && l < f && (y || c.slice(0, g).every((p, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && Le(w.collapsedSize, u[w.panelId]);
    }))) {
      const p = c.slice(0, g).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: Oe(100 - p)
      };
    }
    return mn({
      delta: m ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: m ? [g - 1, g] : [g, g + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (l) => {
    const c = a();
    if (l === c)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: g,
      layout: y,
      separatorToPanels: m
    } = n(), p = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = xt({
      layout: p,
      panelConstraints: d
    });
    It(y, b) || ft(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
      layout: b,
      separatorToPanels: m
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: c } = r(), { mutableValues: u } = o(), d = a();
      l && d !== c && (u.expandToSize = d, i(c));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: c, minSize: u } = r(), { mutableValues: d } = o(), f = a();
      if (l && f === c) {
        let g = d.expandToSize ?? u;
        g === 0 && (g = 1), i(g);
      }
    },
    getSize: () => {
      const { group: l } = n(), c = a(), { element: u } = o(), d = l.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: c,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: c } = r(), u = a();
      return l && Le(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Vt({ group: c }), f = an({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), g = Oe(f / d * 100);
      i(g);
    }
  };
}
function Ja(e) {
  if (e.defaultPrevented)
    return;
  const t = _t();
  ho(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = rl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Cn(e) {
  const t = _t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function ol({
  groupId: e
}) {
  const t = () => {
    const n = _t();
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
        separatorToPanels: l
      } = t(), c = xt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (It(i, c) || ft(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function kt(e, t) {
  const n = Cn(e), r = vt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  we(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  we(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = ol({ groupId: n.id }).getLayout(), l = mn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = xt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  It(i, c) || ft(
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
function Xa(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Cn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && kt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && kt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && kt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && kt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), kt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Cn(t), o = vt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        we(l, "Matching separator not found");
        const c = i.get(l);
        we(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (we(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], g = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          kt(t, g - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Cn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        we(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), kt(t, -100);
        break;
      }
    }
}
function Ga(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = _t(), n = ho(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Wt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function al({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: a,
  prevCursorFlags: s
}) {
  let i = 0;
  n.forEach((c) => {
    const { group: u, groupSize: d } = c, { orientation: f, panels: g } = u, { disableCursor: y } = u.mutableState;
    let m = 0;
    a ? f === "horizontal" ? m = (t.clientX - a.x) / d * 100 : m = (t.clientY - a.y) / d * 100 : f === "horizontal" ? m = t.clientX < 0 ? -100 : 100 : m = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), b = o.get(u);
    if (!p || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: P
    } = b;
    if (v && k && P) {
      const M = mn({
        delta: m,
        initialLayout: p,
        panelConstraints: v,
        pivotIndices: c.panels.map((L) => g.indexOf(L)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (It(M, k)) {
        if (m !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= m < 0 ? Gi : Yi;
              break;
            }
            case "vertical": {
              i |= m < 0 ? Zi : Qi;
              break;
            }
          }
      } else
        ft(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: M,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Fa : l |= i & Fa, t.movementY === 0 ? l |= s & Ba : l |= i & Ba, Lb(l), uo(e);
}
function Ya(e) {
  const t = _t(), n = Rt();
  switch (n.state) {
    case "active":
      al({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Za(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Rt(), n = _t();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Wt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = vt(a.group.id, !0);
          ft(a.group, s, {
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
      al({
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
      const a = ho(e, n);
      a.length === 0 ? t.state !== "inactive" && Wt({
        cursorFlags: 0,
        state: "inactive"
      }) : Wt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), uo(e.currentTarget);
      break;
    }
  }
}
function Qa(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Rt().state) {
      case "hover":
        Wt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function es(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || tl(e.currentTarget) && e.preventDefault();
}
function ts(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Oe(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Oe((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function Vb(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Vt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Oe(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function qb(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Jb({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, a = 0, s = !1;
  const i = /* @__PURE__ */ new Map(), l = [];
  for (const d of e.panels) {
    const f = r[d.id] ?? 0;
    switch (d.panelConstraints.groupResizeBehavior) {
      case "preserve-pixel-size": {
        s = !0;
        const g = f / 100 * n, y = Oe(
          g / t * 100
        );
        i.set(d.id, y), o += y;
        break;
      }
      case "preserve-relative-size":
      default: {
        l.push(d.id), a += f;
        break;
      }
    }
  }
  if (!s || l.length === 0)
    return r;
  const c = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), a > 0)
    for (const d of l) {
      const f = r[d] ?? 0;
      u[d] = Oe(
        f / a * c
      );
    }
  else {
    const d = Oe(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Xb(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Dt = /* @__PURE__ */ new Map();
function Gb(e) {
  let t = !0;
  we(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const m of y) {
      const { borderBoxSize: p, target: b } = m;
      if (b === e.element) {
        if (t) {
          const w = Vt({ group: e });
          if (w === 0)
            return;
          const v = vt(e.id);
          if (!v)
            return;
          const S = Ar(e), k = v.defaultLayoutDeferred ? ts(S) : v.layout, P = Jb({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), M = xt({
            layout: P,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && It(v.layout, M) && qb(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          ft(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: M,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        Vb(e, b, p);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    we(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = Vt({ group: e }), i = Ar(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Xb(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? ts(i), d = xt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Dt.set(
    f,
    (Dt.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return Ji(e).forEach((y) => {
    y.separator && g.set(y.separator, y.panels);
  }), ft(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: g
  }), e.separators.forEach((y) => {
    we(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", Xa);
  }), Dt.get(f) === 1 && (f.addEventListener("contextmenu", Wa, !0), f.addEventListener("dblclick", Ja, !0), f.addEventListener("pointerdown", Ga, !0), f.addEventListener("pointerleave", Ya), f.addEventListener("pointermove", Za), f.addEventListener("pointerout", Qa), f.addEventListener("pointerup", es, !0)), function() {
    t = !1, Dt.set(
      f,
      Math.max(0, (Dt.get(f) ?? 0) - 1)
    ), Db(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", Xa);
    }), Dt.get(f) || (f.removeEventListener(
      "contextmenu",
      Wa,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ja,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ga,
      !0
    ), f.removeEventListener("pointerleave", Ya), f.removeEventListener("pointermove", Za), f.removeEventListener("pointerout", Qa), f.removeEventListener("pointerup", es, !0)), a.disconnect();
  };
}
function Yb() {
  const [e, t] = I({}), n = N(() => t({}), []);
  return [e, n];
}
function mo(e) {
  const t = hs();
  return `${e ?? t}`;
}
const Lt = typeof window < "u" ? Ce : $;
function cn(e) {
  const t = A(e);
  return Lt(() => {
    t.current = e;
  }, [e]), N(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function po(...e) {
  return cn((t) => {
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
function go(e) {
  const t = A({ ...e });
  return Lt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const sl = bn(null);
function Zb(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Cb
  });
  zr(t, () => n.current, []), Lt(() => {
    Object.assign(
      n.current,
      ol({ groupId: e })
    );
  });
}
function il({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: a,
  groupRef: s,
  id: i,
  onLayoutChange: l,
  onLayoutChanged: c,
  orientation: u = "horizontal",
  resizeTargetMinimumSize: d = {
    coarse: 20,
    fine: 10
  },
  style: f,
  ...g
}) {
  const y = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), m = cn((E) => {
    It(y.current.onLayoutChange, E) || (y.current.onLayoutChange = E, l == null || l(E));
  }), p = cn(
    (E, T) => {
      It(y.current.onLayoutChanged, E) || (y.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), b = mo(i), w = A(null), [v, S] = Yb(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = po(w, a);
  Zb(b, s);
  const M = cn(
    (E, T) => {
      const x = Rt(), D = ja(E), z = vt(E);
      if (z) {
        let j = !1;
        switch (x.state) {
          case "active": {
            j = x.hitRegions.some(
              (K) => K.group === D
            );
            break;
          }
        }
        return {
          flexGrow: z.layout[T] ?? 1,
          pointerEvents: j ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), L = go({
    defaultLayout: n,
    disableCursor: r
  }), _ = W(
    () => ({
      get disableCursor() {
        return !!L.disableCursor;
      },
      getPanelStyles: M,
      id: b,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = _r(u, [
          ...T.panels,
          E
        ]), S(), () => {
          T.panels = T.panels.filter(
            (x) => x !== E
          ), S();
        };
      },
      registerSeparator: (E) => {
        const T = k.current;
        return T.separators = _r(u, [
          ...T.separators,
          E
        ]), S(), () => {
          T.separators = T.separators.filter(
            (x) => x !== E
          ), S();
        };
      },
      updatePanelProps: (E, { disabled: T }) => {
        const x = k.current.panels.find(
          (j) => j.id === E
        );
        x && (x.panelConstraints.disabled = T);
        const D = ja(b), z = vt(b);
        D && z && ft(D, {
          ...z,
          derivedPanelConstraints: Ar(D)
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: x
      }) => {
        const D = k.current.separators.find(
          (z) => z.id === E
        );
        D && (D.disabled = T, D.disableDoubleClick = x);
      }
    }),
    [M, b, S, u, L]
  ), O = A(null);
  return Lt(() => {
    const E = w.current;
    if (E === null)
      return;
    const T = k.current;
    let x;
    if (L.defaultLayout !== void 0 && Object.keys(L.defaultLayout).length === T.panels.length) {
      x = {};
      for (const re of T.panels) {
        const le = L.defaultLayout[re.id];
        le !== void 0 && (x[re.id] = le);
      }
    }
    const D = {
      disabled: !!o,
      element: E,
      id: b,
      mutableState: {
        defaultLayout: x,
        disableCursor: !!L.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    O.current = D;
    const z = Gb(D), { defaultLayoutDeferred: j, derivedPanelConstraints: K, layout: te } = vt(D.id, !0);
    !j && K.length > 0 && (m(te), p(te, !1));
    const se = fo(b, (re) => {
      const { defaultLayoutDeferred: le, derivedPanelConstraints: oe, layout: Te } = re.next;
      if (le || oe.length === 0)
        return;
      const be = D.panels.map(({ id: ue }) => ue).join(",");
      D.mutableState.layouts[be] = Te, oe.forEach((ue) => {
        if (ue.collapsible) {
          const { layout: Ae } = re.prev ?? {};
          if (Ae) {
            const ce = Le(
              ue.collapsedSize,
              Te[ue.panelId]
            ), pe = Le(
              ue.collapsedSize,
              Ae[ue.panelId]
            );
            ce && !pe && (D.mutableState.expandedPanelSizes[ue.panelId] = Ae[ue.panelId]);
          }
        }
      });
      const me = Rt().state !== "active";
      m(Te), me && p(Te, re.isUserInteraction);
    });
    return () => {
      O.current = null, z(), se();
    };
  }, [
    o,
    b,
    p,
    m,
    u,
    v,
    L
  ]), $(() => {
    const E = O.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(sl.Provider, { value: _, children: /* @__PURE__ */ h(
    "div",
    {
      ...g,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: P,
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
il.displayName = "Group";
function yo() {
  const e = Et(sl);
  return we(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Qb(e, t) {
  const { id: n } = yo(), r = A({
    collapse: ur,
    expand: ur,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: ur
  });
  zr(t, () => r.current, []), Lt(() => {
    Object.assign(
      r.current,
      rl({ groupId: n, panelId: e })
    );
  });
}
function Lr({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: a,
  elementRef: s,
  groupResizeBehavior: i = "preserve-relative-size",
  id: l,
  maxSize: c = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: g,
  ...y
}) {
  const m = !!l, p = mo(l), b = go({
    disabled: a
  }), w = A(null), v = po(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: P,
    registerPanel: M,
    updatePanelProps: L
  } = yo(), _ = d !== null, O = cn(
    (D, z, j) => {
      d == null || d(D, l, j);
    }
  );
  Lt(() => {
    const D = w.current;
    if (D !== null) {
      const z = {
        element: D,
        id: p,
        idIsStable: m,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: _ ? O : void 0,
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
      return M(z);
    }
  }, [
    i,
    n,
    r,
    o,
    _,
    p,
    m,
    c,
    u,
    O,
    M,
    b
  ]), $(() => {
    L(p, { disabled: a });
  }, [a, p, L]), Qb(p, f);
  const E = () => {
    const D = S(k, p);
    if (D)
      return JSON.stringify(D);
  }, T = Nt(
    (D) => fo(k, D),
    E,
    E
  );
  let x;
  return T ? x = JSON.parse(T) : o !== void 0 ? x = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : x = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: v,
      style: {
        ...ev,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...x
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
            ...g,
            // Inform the browser that the library is handling touch events for this element
            // but still allow users to scroll content within panels in the non-resizing direction
            // NOTE This is not an inherited style
            // See github.com/bvaughn/react-resizable-panels/issues/662
            touchAction: P === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Lr.displayName = "Panel";
const ev = {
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
function tv({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, a;
  const s = e[n], i = t.find(
    (l) => l.panelId === n
  );
  if (i) {
    const l = i.maxSize, c = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    a = xt({
      layout: mn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = xt({
      layout: mn({
        delta: l - s,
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
function ll({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = mo(a), c = go({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = I({}), [f, g] = I("inactive"), [y, m] = I(!1), p = A(null), b = po(p, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: P
  } = yo(), M = S === "horizontal" ? "vertical" : "horizontal";
  Lt(() => {
    const O = p.current;
    if (O !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, T = k(E), x = _b(
        (z) => {
          g(
            z.next.state !== "inactive" && z.next.hitRegions.some(
              (j) => j.separator === E
            ) ? z.next.state : "inactive"
          );
        }
      ), D = fo(
        v,
        (z) => {
          const { derivedPanelConstraints: j, layout: K, separatorToPanels: te } = z.next, se = te.get(E);
          if (se) {
            const re = se[0], le = se.indexOf(re);
            d(
              tv({
                layout: K,
                panelConstraints: j,
                panelId: re.id,
                panelIndex: le
              })
            );
          }
        }
      );
      return () => {
        x(), D(), T();
      };
    }
  }, [v, l, k, c]), $(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let L;
  n && !w && (L = "not-allowed");
  let _;
  if (n)
    _ = "disabled";
  else
    switch (f) {
      case "active": {
        _ = "active";
        break;
      }
      default:
        y ? _ = "focus" : _ = f;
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
      "data-separator": _,
      "data-testid": l,
      id: l,
      onBlur: () => m(!1),
      onFocus: () => m(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: L,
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
ll.displayName = "Separator";
const bo = 30, vo = 65, pn = 50, nv = 100 - vo, rv = 100 - bo;
function ov(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(vo, Math.max(bo, t)) : pn;
}
function wo(e) {
  return 100 - e;
}
function Ot(e) {
  return `${e}%`;
}
const So = "reader-document", gn = "reader-assistant", cl = "retainpdf.reader.ai-split-layout.v1", av = {
  [So]: wo(pn),
  [gn]: pn
};
function ko(e) {
  const t = ov(e == null ? void 0 : e[gn]);
  return {
    [So]: wo(t),
    [gn]: t
  };
}
function sv() {
  try {
    const e = JSON.parse(localStorage.getItem(cl) || "null");
    return ko(e);
  } catch {
    return av;
  }
}
function iv(e) {
  try {
    localStorage.setItem(cl, JSON.stringify(ko(e)));
  } catch {
  }
}
function dr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ko(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[gn]}vw`
  );
}
function lv() {
  const e = A(null), [t] = I(sv);
  Ce(() => {
    const o = e.current;
    return dr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = N((o) => {
    dr(e.current, o);
  }, []), r = N((o, a) => {
    dr(e.current, o), a.isUserInteraction && iv(o);
  }, []);
  return /* @__PURE__ */ R(
    il,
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
          Lr,
          {
            id: So,
            defaultSize: Ot(wo(pn)),
            minSize: Ot(nv),
            maxSize: Ot(rv)
          }
        ),
        /* @__PURE__ */ h(
          ll,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Lr,
          {
            id: gn,
            defaultSize: Ot(pn),
            minSize: Ot(bo),
            maxSize: Ot(vo)
          }
        )
      ]
    }
  );
}
function cv({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = I(!1);
  if ($(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ R("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ R("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(V, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function uv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(cv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ R(Se, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ R("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ R("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(V, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function dv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function fv() {
  const [e, t] = I(!1), n = hs(), r = A(null), o = Mi(), a = W(() => [...Vd, ...Om(o)], [o]);
  return $(() => {
    if (!e) return;
    const s = (l) => {
      const c = r.current;
      c && l.target instanceof Node && !c.contains(l.target) && t(!1);
    }, i = (l) => {
      l.key === "Escape" && (l.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", s), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", s), window.removeEventListener("keydown", i);
    };
  }, [e]), $(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || dv(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ R("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(ic, { ...Ne, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ R(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ R("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ R("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ R("li", { children: [
              /* @__PURE__ */ h("kbd", { children: i.keys }),
              /* @__PURE__ */ h("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const hv = ["source", "sideBySide", "translated"], mv = { source: "", translated: "", sideBySide: "" };
function pv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Dn(e.sourceUrl), n = Dn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Sc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function gv(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? pv(e) : mv,
    [e]
  ), o = W(
    () => hv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = Dn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? wc(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await kc(
          e.fetchProtected,
          i,
          l,
          l,
          null,
          (c) => n((u) => {
            const d = new Set(u);
            return c ? d.add(s) : d.delete(s), d;
          })
        );
      } catch (l) {
        const c = l instanceof Error ? l.message : "下载失败";
        Tc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const yv = {
  source: bs,
  sideBySide: vs,
  translated: ws
}, bv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function vv(e) {
  const t = Ye(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = gv(n), i = A(null);
  return $(() => {
    const l = () => {
      var d;
      (d = i.current) != null && d.open && (i.current.open = !1);
    }, c = (d) => {
      i.current && !i.current.contains(d.target) && l();
    }, u = (d) => {
      d.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    };
  }, []), /* @__PURE__ */ R("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ R("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(lc, { ...Ne, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = xl[l], u = Dn(r[l]), d = a.has(l), f = !!u && !d, g = f ? "" : Nl(l, r), y = yv[l];
      return /* @__PURE__ */ R(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : g,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ h(y, { ...Ne, "aria-hidden": !0 }),
            /* @__PURE__ */ R("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ R("span", { className: "reader-download-action-label", children: [
                bv[l],
                " PDF"
              ] }),
              g ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: g }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const wv = "retainpdf:reader:bookmarks:v1:", Sv = 200;
function To() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ul(e) {
  const t = `${e || ""}`.trim();
  return t ? `${wv}${t}` : "";
}
function kv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function un(e, t = To()) {
  const n = ul(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = kv(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Cr = /* @__PURE__ */ new Set();
function Tv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Cr.add(n), () => {
    Cr.delete(n);
  };
}
function $r(e, t, n) {
  const r = ul(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Sv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Cr]) a(e);
  return o;
}
function Ev(e, t, n = "", { storage: r = To(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = un(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? $r(e, a.filter((i) => i.page !== s), r) : $r(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Pv(e, t, n = To()) {
  return $r(e, un(e, n).filter((r) => r.page !== t), n);
}
function Mv(e, t) {
  var r, o, a, s;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const l = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(l) || l > t) continue;
    const c = `${((a = i.translated) == null ? void 0 : a.text) || i.markdown || ((s = i.source) == null ? void 0 : s.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!c) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || l > n.page || l === n.page && u >= n.order) && (n = { page: l, order: u, text: c });
  }
  return n ? n.text.slice(0, 60) : "";
}
function dl(e, t) {
  const [n, r] = I(() => un(e));
  $(() => (r(un(e)), Tv(e, () => r(un(e)))), [e]);
  const o = N((s) => {
    r(Ev(e, s, Mv(t, s)));
  }, [e, t]), a = N((s) => r(Pv(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Rv({ filled: e }) {
  return /* @__PURE__ */ h(cc, { ...Ne, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Iv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = dl(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ R("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ h(Rv, { filled: i })
      }
    ),
    /* @__PURE__ */ h(xv, { scope: e })
  ] });
}
function xv({ scope: e }) {
  var l;
  const [t, n] = I(!1), r = A(null), { favorites: o, remove: a } = $i(e), s = (l = Ye()) == null ? void 0 : l.goToPage;
  $(() => {
    if (!t) return;
    const c = (d) => {
      var f;
      (f = r.current) != null && f.contains(d.target) || n(!1);
    }, u = (d) => {
      d.key === "Escape" && n(!1);
    };
    return document.addEventListener("pointerdown", c, !0), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c, !0), document.removeEventListener("keydown", u);
    };
  }, [t]);
  const i = o.length;
  return /* @__PURE__ */ R("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ h(
      V,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ h(Ts, { ...Ne, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ R("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ R("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ h("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ h("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ R("li", { children: [
        /* @__PURE__ */ R(
          V,
          {
            className: "reader-favorites-jump",
            "data-reader-peek": "",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ h("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ R("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ h(
          V,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ h(at, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ h("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function Nv(e) {
  const t = Ye(), n = to(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Mu(a), d = a > qs + 1e-3, f = a < jn - 1e-3, g = zt(r, Bt()), y = g >= jn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, p] = I(!1), [b, w] = I(`${i}`);
  $(() => {
    m || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, m]);
  const v = () => {
    if (p(!1), !c || l <= 0)
      return;
    const S = Number(`${b}`.trim());
    c(Wn(S, l));
  };
  return /* @__PURE__ */ R("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ R("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Iv,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "页码", children: m ? /* @__PURE__ */ R(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), v();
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
                value: b,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: v,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), p(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ R("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ h(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (w(`${i}`), p(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ h(
        V,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ h(uc, { ...Ne, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(fn(a, -1)),
            children: /* @__PURE__ */ h(Ms, { ...Ne, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ R(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${y}`,
            title: y,
            onClick: () => s(g),
            children: [
              u,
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
            disabled: !f,
            onClick: () => s(fn(a, 1)),
            children: /* @__PURE__ */ h(Rs, { ...Ne, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ h(fv, {}) })
    ] })
  ] });
}
function ns(e) {
  var t, n;
  return Zs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Av(e) {
  const [t, n] = I(() => ({
    scope: e,
    panel: ns(ot(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: ns(ot(e))
    });
  }, [e]), $(() => {
    t.scope === e && qn(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = N((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Dr = "download-toast";
function _v({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ R("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ R("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Lv(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    hr.dismiss(Dr);
    return;
  }
  hr.custom(
    () => /* @__PURE__ */ h(_v, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Dr, duration: 1 / 0 }
  );
}
function Cv() {
  const e = N((t) => {
    t && (t.setState = Lv, t.hide = () => hr.dismiss(Dr));
  }, []);
  return /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ h(Bl, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const rs = { itemId: null, origin: null };
function $v() {
  let e = rs;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? rs : { itemId: n, origin: r };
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
const os = ["ask"];
function Dv(e) {
  const t = (n) => {
    const r = os.indexOf(n.id);
    return r < 0 ? os.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Or({
  place: e,
  active: t = null,
  extensions: n = io
}) {
  const r = e === "side" ? Dv(n) : n, [o, a] = I(null), s = Mi(), i = (f) => {
    var g;
    return (((g = s.find((y) => y.id === f)) == null ? void 0 : g.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const g of i(f)) {
        if (`${f}:${g.key}:popup` === o && g.popup) return g.popup(l);
        if (`${f}:${g.key}:dropdown` === o && g.dropdown) return g.dropdown(l);
      }
    return null;
  })(), u = A(null);
  $(() => {
    if (!o) return;
    const f = (y) => {
      var m;
      (m = u.current) != null && m.contains(y.target) || l();
    }, g = (y) => {
      y.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", g), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", g);
    };
  }, [o]);
  const d = r.map((f) => {
    const g = i(f.id), y = e === "side" ? lo([f]) : [];
    return !g.length && !y.length ? null : /* @__PURE__ */ R(Kn, { children: [
      g.map((m) => {
        const p = `${f.id}:${m.key}`, b = m.Icon;
        return /* @__PURE__ */ R("span", { className: "reader-bar-tool-group", "data-has-dropdown": m.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": m.label,
              title: m.title || m.label,
              "aria-pressed": !!m.pressed || o === `${p}:popup`,
              "aria-expanded": m.popup ? o === `${p}:popup` : void 0,
              "data-bar-tool": m.key,
              onClick: () => {
                var w;
                if (m.popup) {
                  a((v) => v === `${p}:popup` ? null : `${p}:popup`);
                  return;
                }
                (w = m.onClick) == null || w.call(m), l();
              },
              children: e === "compare" ? /* @__PURE__ */ h(zn, { ...Jo, "aria-hidden": !0 }) : m.mark ?? /* @__PURE__ */ h(b, { ...Ne, "aria-hidden": !0 })
            }
          ),
          m.dropdown ? /* @__PURE__ */ h(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${m.label}：选项`,
              title: `${m.label}的选项`,
              "aria-expanded": o === `${p}:dropdown`,
              "data-bar-tool-caret": m.key,
              onClick: () => a((w) => w === `${p}:dropdown` ? null : `${p}:dropdown`),
              children: /* @__PURE__ */ h(zn, { ...Jo, "aria-hidden": !0 })
            }
          ) : null
        ] }, p);
      }),
      y.length ? /* @__PURE__ */ h(Sb, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ R("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const as = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Ov = [];
function zv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ R("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ R(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Is, { ...Ne, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Fv({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: a,
  term: s,
  focusSignal: i = 0,
  pinned: l = !1,
  bookmarkPane: c,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var L;
  const g = ((L = Ye()) == null ? void 0 : L.regions) ?? Ov, y = W(() => Sf(g, s), [g, s]), [m, p] = I(-1);
  $(() => p(-1), [s]);
  const b = A(null), w = A(null), v = A(n);
  v.current = n, $(() => {
    if (l) return;
    const _ = (E) => {
      var x, D;
      const T = E.target;
      !T || (x = w.current) != null && x.contains(T) || (D = T.closest) != null && D.call(T, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, O = (E) => {
      E.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", O);
    };
  }, [l]);
  const S = A(null);
  $(() => {
    var _;
    e === "search" && ((_ = b.current) == null || _.focus());
  }, [e, i]), $(() => {
    var _, O, E;
    e === "search" && m >= 0 && ((E = (O = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : O.scrollIntoView) == null || E.call(O, { block: "nearest" }));
  }, [e, m]);
  const k = (_) => {
    const O = y[_];
    O && (p(_), r(O.itemId));
  }, P = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], M = P.includes(e) ? e : "search";
  return /* @__PURE__ */ R("aside", { ref: w, className: "reader-finder", "data-finder-tab": M, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${as[M]}`, children: [
    /* @__PURE__ */ R("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((_) => /* @__PURE__ */ R(V, { className: "reader-finder-tab", role: "tab", "aria-selected": M === _, onClick: () => t(_), children: [
        as[_],
        _ === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ h(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(at, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    M === "bookmarks" ? c : M === "visited" ? u : M === "issues" ? d : null,
    M !== "search" ? null : /* @__PURE__ */ R(Se, { children: [
      /* @__PURE__ */ R("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          jr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (_) => a(_.target.value),
            onKeyDown: (_) => {
              _.key === "Enter" ? (_.preventDefault(), k(kf(m, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), l ? _.currentTarget.blur() : n()), _.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${m >= 0 ? `第 ${m + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${m < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: S, className: "reader-finder-list", children: y.map((_, O) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": O === m ? "true" : void 0, onClick: () => k(O), children: [
        /* @__PURE__ */ R("span", { className: "reader-finder-entry-text", children: [
          _.snippet.slice(0, _.at),
          /* @__PURE__ */ h("mark", { children: _.snippet.slice(_.at, _.at + _.length) }),
          _.snippet.slice(_.at + _.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: _.page })
      ] }) }, _.itemId)) })
    ] })
  ] });
}
function fl(e, t = []) {
  for (const n of e)
    t.push(n), fl(n.children, t);
  return t;
}
const Bv = 24, tn = 28, ss = 15;
function hl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Hv(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: fl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Uv(e, t) {
  let n = null, r = null, o = !1;
  for (const a of e) {
    const s = (i, l) => {
      if (i.page === null || i.page > t) return;
      const c = !l && o && (r == null ? void 0 : r.id) === a.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && c) && (r = i, o = l, n = a.id);
    };
    s(a, !0);
    for (const i of a.children) s(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function jv(e, t) {
  const n = hl(e) > Bv, r = Math.max(1, Math.ceil(e.length / tn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= tn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(tn / 2)), o.length - tn);
  return o.slice(s, s + tn);
}
function Wv(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Kv = [];
function is({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, E;
  const s = ((O = Ye()) == null ? void 0 : O.regions) ?? Kv, i = ((E = to()) == null ? void 0 : E.currentPage) ?? 1, l = W(() => Hv(e, bf(s)), [e, s]), c = W(() => Uv(l, i), [l, i]), u = W(() => jv(l, c), [l, c]), d = hl(l), [f, g] = I(""), y = W(() => Wv(l, f), [l, f]), [m, p] = I(() => /* @__PURE__ */ new Set()), b = A(null), w = A(!1), v = () => {
    c.chapterId && !m.has(c.chapterId) && p((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && v();
  }, [r, o]), Ce(() => {
    var T, x, D;
    w.current && (w.current = !1, (D = (x = (T = b.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || D.call(x, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => p((x) => {
    const D = new Set(x);
    return D.has(T) ? D.delete(T) : D.add(T), D;
  }), k = (T, x) => {
    p((D) => D.has(x) ? D : new Set(D).add(x)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, P = !!f.trim(), M = (T, x) => /* @__PURE__ */ R(
    V,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, x),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ R("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), L = r ? "取消固定" : "固定在左边", _ = /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ R("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(V, { className: "reader-toc-pin", "aria-label": L, title: L, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(dc, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(ys, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ss ? /* @__PURE__ */ R("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Is, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        jr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => g(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? g("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ h(at, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((T) => {
      const x = P || m.has(T.id);
      return /* @__PURE__ */ R("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ R("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ h(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: x ? /* @__PURE__ */ h(zn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ps, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          M(T, T.id)
        ] }),
        x ? T.children.map((D) => /* @__PURE__ */ h("div", { children: M(D, T.id) }, D.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: _ }) : /* @__PURE__ */ R(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= ss ? "true" : void 0, children: _ })
      ]
    }
  );
}
function Vv({ active: e }) {
  return /* @__PURE__ */ R("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ h(Or, { place: "side", active: e }),
    /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(vv, {})
  ] });
}
function qv(e) {
  const [t, n] = I([]);
  return $(() => {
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
function Jv(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Xv = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Gv = ["failed", "content", "layout"];
function Yv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Zv(e, t, n) {
  const r = qv(e), [o, a] = I(-1);
  $(() => a(-1), [r]);
  const s = N((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || Yv(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, y = Jv(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), g(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Qv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ew(e) {
  var r;
  if (e.shiftKey || Qv(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ks}`))) return null;
  const n = Number((r = t.closest(`[${Me}]`)) == null ? void 0 : r.getAttribute(Me)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function tw({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
  if ($(() => {
    if (!e) return;
    const l = (u) => {
      var d;
      (d = o.current) != null && d.contains(u.target) || t();
    }, c = (u) => {
      u.key === "Escape" && t();
    };
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c);
    };
  }, [e, t]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ R("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ R(
      V,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: l.hint,
        onClick: () => {
          l.onSelect(), t();
        },
        children: [
          l.label,
          l.hint ? /* @__PURE__ */ h("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ h(Kn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function nw({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ R("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
      V,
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
const ml = "retainpdf:reader:doc-theme:v1", ls = "data-reader-doc";
function pl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function rw(e = pl()) {
  try {
    return (e == null ? void 0 : e.getItem(ml)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function ow(e, t = pl()) {
  try {
    t == null || t.setItem(ml, e);
  } catch {
  }
}
function cs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ls, "dark") : t.removeAttribute(ls));
}
function aw() {
  const [e, t] = I(() => rw());
  $(() => {
    cs(e);
  }, [e]), $(() => () => cs("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return ow(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function sw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = dl(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ R("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ R(
      V,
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
    /* @__PURE__ */ h(V, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function iw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ R("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Gv.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ R("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ R("h4", { children: [
          Xv[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ R("span", { className: "reader-issues-page", children: [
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
function lw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function cw(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function uw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ R("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = lw(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ R(
        V,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ R("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ R("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                cw(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function dw({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, y = Ye(), m = to(), p = (m == null ? void 0 : m.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ h(Se, { children: a ? /* @__PURE__ */ h(
    Fv,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: g,
      bookmarkPane: t ? /* @__PURE__ */ h(
        sw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: p,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        uw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ h(iw, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function fw({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Se, { children: n ? /* @__PURE__ */ h(
    Dy,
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
function hw(e) {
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
const mw = 720;
function pw(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= mw;
}
function gw(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function yw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = I(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = hw({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Ad({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  $(() => {
    a(!1);
  }, [e.viewStateKey]), $(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return $(() => {
    d.current !== e.viewStateKey && Cd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function bw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = _d(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = I(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && $d({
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
  return { latestLivePage: s, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
function vw() {
  const [e] = I(Nm), t = Bm(e), n = $m(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ww(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Sw(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: a,
  closeAssistant: s,
  visiblePdfMode: i,
  changeWorkspace: l,
  jumpToBlockIn: c,
  zoomDocuments: u,
  editBlock: d,
  translatedPane: f,
  panelHost: g = null,
  goToPage: y
}) {
  const { session: m, panes: p } = e, b = A(e.currentPage);
  b.current = e.currentPage;
  const w = N(() => b.current, []), v = W(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: p.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    panelHost: g,
    visibleMode: i,
    setWorkspace: l,
    jumpToBlock: c,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: u,
    editBlock: d,
    currentPage: w,
    translatedPane: f
  }), [
    m.documentId,
    m.jobId,
    n,
    m.regions,
    m.readerMetadata,
    r,
    p.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
    e.sourceOnly,
    e.liveTranslationAvailable,
    a,
    s,
    i,
    l,
    c,
    e.shell.shellEl,
    e.panes.primaryPane,
    u,
    d,
    g,
    f
  ]), { contributionStore: S, contributions: k, reserveRight: P } = t, M = W(() => Am(k), [k]), L = W(() => Dm(k), [k]), _ = W(() => Cm(k), [k]), O = W(() => _m(k), [k]), E = Lm(k);
  return { readerApi: v, contributionStore: S, contributions: k, pageLayers: M, compareVersion: L, textMarks: _, menuSections: O, pointerTakenId: E, reserveRight: P };
}
function kw() {
  try {
    return Ge().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Tw = "这本书正在处理（翻译或排版），处理完才能改。", Ew = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Pw({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = kw(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Pf(s), c = !t || dn(t), u = Af(n), [d, f] = I(""), [g, y] = I(null), [m, p] = I(() => /* @__PURE__ */ new Map()), [b, w] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = I(() => /* @__PURE__ */ new Map()), [k, P] = I({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), M.drafts.clear(), M.generation.current = null, S(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let z = !1;
    return a.resolveOwnerJobId(s).then((j) => {
      z || f(`${j || s}`.trim() || s);
    }).catch(() => {
      z || f(s);
    }), () => {
      z = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let z = !1;
    return a.fetchRevisions(d).then((j) => {
      z || p(_f(j, u));
    }).catch(() => {
    }), () => {
      z = !0;
    };
  }, [a, d, u, c]);
  const L = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!c) {
        L || P({ phase: "running", seenActive: !0 });
        return;
      }
      L && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, L, c, t]);
  const _ = W(() => {
    const z = new Map(m);
    if (b.renderedAt === u)
      for (const [j, K] of b.edits) z.set(j, K);
    return z;
  }, [m, b, u]), O = N((z) => {
    const j = `${z || ""}`.trim();
    j && y({ itemId: j, page: Mf(j) });
  }, []), E = N(() => y(null), []), T = N((z, j) => {
    w((K) => {
      const te = new Map(K.renderedAt === u ? K.edits : []);
      return te.set(z, j), { renderedAt: u, edits: te };
    }), S((K) => new Map(K).set(z, (K.get(z) || 0) + 1));
  }, [u]), x = N(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (z) {
        P({ phase: "failed", message: (z == null ? void 0 : z.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), D = l ? Ew : !c || k.phase === "running" || k.phase === "submitting" ? Tw : "";
  return W(() => ({
    available: i,
    blockedReason: D,
    port: a,
    ownerJobId: d,
    target: g,
    select: O,
    close: E,
    memory: M,
    pendingEdits: _,
    savedCounts: v,
    markSaved: T,
    rerender: k,
    startRerender: x
  }), [i, D, a, d, g, O, E, M, _, v, T, k, x]);
}
function Mw(e, t) {
  $(() => {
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
function Rw(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = Pw({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = N((f, g) => {
    ui(l, f) && (t === "source" && i("compare"), g != null && g.trim() && c.set(f, g), s(f));
  }, [l, s, t, i, c]);
  Mw(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, y] of a.savedCounts) f.set(g, (f.get(g) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const Iw = "reader-finder-input";
function xw(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Nw(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!xw(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(Iw) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const gl = "retainpdf.reader.sidebar.v1", Aw = ["search", "bookmarks", "visited", "issues"], _w = 900;
function Lw() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(gl)) || "{}");
    return { tab: Aw.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Cw(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(gl, JSON.stringify(e));
  } catch {
  }
}
function $w() {
  const e = `(min-width: ${_w}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return $(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function Dw(e, t) {
  const [n] = I(Lw), [r, o] = I(null), [a, s] = I(n.tab), l = $w(), c = N((P) => {
    o(P), P && s(P);
  }, []);
  $(() => {
    Cw({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((P) => P ? null : a), [a]), d = N((P) => {
    o((M) => M === P ? null : P), s(P);
  }, []), [f, g] = I(""), [y, m] = I("");
  $(() => {
    const P = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => m(P), P ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [p, b] = I(0), w = N(() => {
    c("search"), b((P) => P + 1);
  }, [c]);
  Nw(w);
  const v = N(() => {
    l || o(null);
  }, [l]), S = N((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), v();
  }, [e.jumpToAnchor, v, t]), k = N((P) => {
    t == null || t("书签"), e.goToPage(P), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: g,
    findTerm: y,
    findFocus: p,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const Ow = 1500, zw = 30, Fw = 450, us = { back: [], forward: [], visited: [] };
function yl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, zw);
}
function Bw(e, t, n) {
  const r = yl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Hw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function Uw(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function jw({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(us), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), l = A(null);
  $(() => {
    o(us), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = N(() => Ht(a.current.shellEl, a.current.pane), []), u = N((m) => Pt(a.current.shellEl, m, "auto", a.current.pane), []), d = N((m) => {
    if (i.current) return;
    const p = c();
    if (!p) return;
    const b = Date.now(), w = b - s.current < Ow;
    s.current = b, o((v) => Bw(v, { ...p, at: b, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const v = c();
      v && !i.current && o((S) => ({ ...S, visited: yl(S.visited, { ...v, at: Date.now(), source: m }) }));
    }, Fw);
  }, [c]), f = N((m, p) => (...b) => {
    d(m), p(...b);
  }, [d]), g = N((m) => {
    const p = c();
    if (!p) return !1;
    const b = Hw(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, m);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [c, u]);
  $(() => {
    const m = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Uw(p.target) || g(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [g]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: c, restore: u, pause: y };
}
const Ww = 250, Kw = 6, Vw = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function qw(e) {
  const [t, n] = I(null), r = A(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: p, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(p) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), b();
        });
      };
      v(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var w, v;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const b = (v = (w = p.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, Vw);
      b && (b.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: b }, c(), o = window.setTimeout(() => {
        var P, M;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (M = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || M.removeAllRanges(), a.target.click();
      }, Ww));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > Kw && (c(), a = null);
    }, g = () => {
      s ? u() : (c(), a = null);
    }, y = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, m = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", g, !0), window.addEventListener("pointercancel", g, !0), window.addEventListener("blur", g), window.addEventListener("click", y, !0), window.addEventListener("keydown", m, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", g, !0), window.removeEventListener("pointercancel", g, !0), window.removeEventListener("blur", g), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", m, !0);
    };
  }, []), { peekingFrom: t };
}
function Jw({ page: e }) {
  return e ? /* @__PURE__ */ R("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Xw(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Xs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Gw(e, t) {
  return t === null || e !== t;
}
function Yw(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = ot(e.viewStateKey), s = Xw({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Bt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Gw(e.mode, o.current) && (o.current = null, qn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Zw = [];
function Qw(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((p, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : Zw;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = I(0), u = N((p, b) => {
    i.current[b] = { url: o.current[b], pdf: p }, c((w) => w + 1);
  }, []), [d, f] = I(null), g = N((p) => f(p), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const m = W(() => {
    const p = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: y, zoomDocuments: m };
}
function e0() {
  const e = Wd(), { boot: t, panes: n, session: r } = e, o = jw({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = qw(o), i = N((he, Fe, mt = "跳转") => {
    a(mt), e.goToPage(he, Fe);
  }, [a, e.goToPage]), l = N((he, Fe, mt = "跳转") => {
    a(mt), e.jumpToAnchor({ block_id: he }, Fe);
  }, [a, e.jumpToAnchor]), c = N((he) => i(he, void 0, "目录"), [i]), u = N((he) => l(he, void 0, "目录"), [l]), d = N((he) => i(he, void 0, "页码"), [i]), f = N((he, Fe) => i(he, Fe, "收藏"), [i]), g = Av(e.viewStateKey), y = g.panel, m = g.setPanel, p = y !== null, b = vw(), { reserveRight: w } = b, v = p || w > 0, S = Dw(e, a), { finder: k, findTerm: P } = S, M = !!k && S.pinned, [L, _] = I(!1), O = L && S.pinned, E = N(() => {
    m(null);
  }, []);
  ww(w, y, E);
  const { liveTranslationVisible: T, setLiveTranslationVisible: x, paneComposition: D, liveToggles: z, sourceViewOnly: j, visiblePdfMode: K } = yw(
    e,
    p,
    pw(e.shell.shellWidth, v || M || O)
  );
  Yw(e, j);
  const te = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: se, toggleDocDark: re } = aw();
  Yd({
    toggleDocDark: re,
    mode: K,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: d,
    enabled: e.showHud
  });
  const { latestLivePage: le, jumpToLatestLivePage: oe, offerCompletion: Te, setCompletionDismissedKey: be, sourcePaneAction: me } = bw(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: x,
    liveToggles: z,
    sourceViewOnly: j,
    visiblePdfMode: K
  }), ue = N((he) => {
    const Fe = gw(he, e.liveTranslationAvailable);
    Fe !== null && x(Fe), e.setModeKeepingPage(he);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Ae = N((he) => {
    m(he);
  }, []), [ce] = I($v), pe = N((he) => e.jumpToAnchor({ block_id: he }), [e.jumpToAnchor]), xe = N((he) => l(he, void 0, "待改"), [l]), F = Zv(e.sourceOnly ? "" : r.jobId, e.currentPage, xe), [J, X] = I(null), ne = l, { bookmarks: de, onPdfOutline: ie, onPdfDocument: ee, zoomItem: ve, setZoomItem: ae, zoomBlock: H, closeZoom: Q, zoomDocuments: fe } = Qw(e), { blockEdit: Ie, editBlock: _e, revisedBlocks: $e } = Rw(e, K, ce), [Ze, Be] = I(null), De = N(() => Be(null), []), Ke = mg({ documentId: r.documentId, jobId: r.jobId }), [ze, Qe] = I(!1), He = ze ? null : r.translatedLayout, Ue = e.sessionFiles.translatedUrl, je = A(null), U = N(() => {
    var he;
    if (!Ue) return Promise.resolve(null);
    if (((he = je.current) == null ? void 0 : he.url) !== Ue) {
      const Fe = zs(Ue).catch((mt) => (console.warn("[reader] 译文 PDF 没读到：", mt), je.current = null, null));
      je.current = { url: Ue, promise: Fe };
    }
    return je.current.promise;
  }, [Ue]), Y = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: ze,
      setUsePdf: Qe,
      layout: He,
      loadPdf: U
    }),
    [r.translatedLayout, ze, He, U]
  ), {
    readerApi: G,
    contributionStore: Z,
    contributions: ge,
    pageLayers: C,
    compareVersion: B,
    textMarks: q,
    menuSections: ye,
    pointerTakenId: Re
  } = Sw(e, b, {
    translationVersions: Ke,
    bookmarks: de,
    regionHover: ce,
    assistantPanel: y,
    closeAssistant: E,
    visiblePdfMode: K,
    changeWorkspace: ue,
    jumpToBlockIn: ne,
    zoomDocuments: fe,
    editBlock: Ie.available && !Ie.blockedReason ? _e : null,
    translatedPane: Y,
    panelHost: J,
    goToPage: i
  }), et = !!Re, [Ct, kn] = I([]), bl = W(() => ({
    bindShell: e.shell.bindShell,
    shellEl: e.shell.shellEl,
    shellWidth: e.shell.shellWidth,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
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
    regionHover: ce,
    jumpToBlock: pe,
    revisedBlocks: $e,
    onPdfOutline: ie,
    onPdfDocument: ee,
    zoomBlock: H,
    textMarks: q,
    pageLayers: C,
    editBlock: Ie.available ? _e : void 0,
    blockEdit: Ie,
    editShowsSource: K !== "compare",
    findTerm: k === "search" ? P : "",
    compareVersion: B,
    translatedLayout: He,
    pointerTaken: et,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: j,
    download: e.download,
    goToPage: f,
    assistant: { select: Ae, close: E },
    docDark: se,
    toggleDocDark: re
  }), [
    e.shell,
    e.userZoom,
    e.onZoomChange,
    e.rowHeights,
    e.panes,
    e.sessionFiles,
    r.regions,
    r.readerMetadata,
    e.activeRegion,
    ce,
    pe,
    $e,
    ie,
    ee,
    H,
    q,
    C,
    Ie,
    _e,
    K,
    k,
    P,
    B,
    He,
    et,
    e.sourceOnly,
    j,
    e.download,
    f,
    Ae,
    E,
    se,
    re
  ]), vl = W(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), wl = [
    js,
    `is-workspace-${te}`,
    p ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    O ? "is-toc-docked" : "",
    D.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(zm, { api: G, store: Z, children: /* @__PURE__ */ h(Hh, { value: bl, hud: vl, children: /* @__PURE__ */ R(
    "div",
    {
      className: wl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": te,
      "data-pointer-taken": Re || void 0,
      onContextMenu: (he) => {
        const Fe = ew(he);
        if (!Fe) return;
        const mt = [
          ..._g(e.viewStateKey),
          ...da(ge, { target: he.target, clientX: he.clientX, clientY: he.clientY, page: Fe.page })
        ];
        !mt.length && !ye.length || (he.preventDefault(), kn(mt), Be(Fe));
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-workspace", children: [
          O ? /* @__PURE__ */ h(is, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: _ }) : null,
          /* @__PURE__ */ h(dw, { state: S, bookmarkScope: e.viewStateKey, issues: F, journal: o, outline: de }),
          /* @__PURE__ */ R("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              xm,
              {
                mode: K,
                documentReady: !!r.jobId,
                sourceViewOnly: j,
                onModeChange: ue,
                compareExtra: /* @__PURE__ */ h(Or, { place: "compare" }),
                liveTranslation: z.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => x((he) => !he),
                  latestPage: T ? le : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: oe
                } : null,
                completion: Te ? {
                  onOpenCompare: () => {
                    be(e.viewStateKey), ue("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(of, { onBeforeClose: r.prepareClose })
              }
            ),
            O ? null : /* @__PURE__ */ h(is, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: _ }),
            /* @__PURE__ */ h(Vv, { active: y }),
            /* @__PURE__ */ h(Og, { scope: e.viewStateKey, menuItemsAt: (he) => da(ge, he) }),
            /* @__PURE__ */ h(vm, { paneComposition: D, markdownSplit: p, assistantSplit: v, liveTranslation: e.liveTranslation, sourcePaneAction: me }),
            /* @__PURE__ */ h(uv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              Nv,
              {
                mode: K,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(zv, { open: k, onToggle: S.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(nw, { edit: Ie }),
                toolsSlot: /* @__PURE__ */ h(Or, { place: "bottom" })
              }
            )
          ] }),
          /* @__PURE__ */ R(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": p ? "panel" : w ? "extension" : void 0,
              style: !p && w ? { "--reader-dock-width": `${w}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(kb, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: X })
              ]
            }
          )
        ] }),
        p ? /* @__PURE__ */ h(lv, {}) : null,
        /* @__PURE__ */ h(
          fw,
          {
            session: r,
            zoomDocuments: fe,
            translatedLayout: He,
            zoomItem: ve,
            setZoomItem: ae,
            closeZoom: Q,
            visiblePdfMode: K
          }
        ),
        /* @__PURE__ */ h(tw, { menu: Ze, onClose: De, actions: Ct, sections: ye }),
        /* @__PURE__ */ h(Um, { extensions: io }),
        /* @__PURE__ */ h(Cv, {}),
        /* @__PURE__ */ h(Jw, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function T0() {
  return /* @__PURE__ */ h(e0, {});
}
export {
  T0 as R,
  e0 as a,
  w0 as b,
  S0 as c,
  Vm as d,
  Ri as e,
  Ao as f,
  v0 as g,
  y0 as h,
  lp as l,
  up as m,
  b0 as r,
  k0 as s,
  Ye as u
};
//# sourceMappingURL=ReaderApp-BFqZSE9f.js.map

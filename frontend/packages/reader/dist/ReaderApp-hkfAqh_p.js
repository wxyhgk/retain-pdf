var Tl = Object.defineProperty;
var To = (e) => {
  throw TypeError(e);
};
var El = (e, t, n) => t in e ? Tl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Eo = (e, t, n) => El(e, typeof t != "symbol" ? t + "" : t, n), Mo = (e, t, n) => t.has(e) || To("Cannot " + n);
var Jt = (e, t, n) => (Mo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Po = (e, t, n) => t.has(e) ? To("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ro = (e, t, n, r) => (Mo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as R, jsx as h, Fragment as we } from "react/jsx-runtime";
import { useState as I, useEffect as $, useMemo as j, useCallback as N, useRef as A, useLayoutEffect as Le, memo as yn, createContext as bn, useContext as Et, Fragment as Kn, forwardRef as Ml, useImperativeHandle as Or, useSyncExternalStore as Nt, Component as Pl, Suspense as ds, lazy as fs, useId as hs } from "react";
import { pdfjs as Dn, Page as Rl, Document as Il } from "react-pdf";
import { getReaderAdapters as qe, requireAdapter as qt } from "./adapters.js";
import { resolveReaderDownloadName as xl, resolveReaderDownloadUrls as Nl, READER_PROGRESS_COPY as lt, trimString as On, READER_DOWNLOAD_ACTIONS as Al, disabledReason as _l } from "./runtime/state.js";
import { r as Ll, b as $l } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as dr, isFinishedJobStatus as dn } from "@retainpdf/domain/job";
import { n as ms, d as Cl, f as Xn, k as Io, b as Dl, c as Ol, j as je, p as at, g as Fl, l as ot, i as ps } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as zl } from "@retainpdf/api/documents";
import { isReaderTransportError as Bl, createReaderTransportError as Hl } from "./contracts.js";
import { toast as fr, Toaster as Ul } from "sonner";
import { ChevronLeft as gs, PenLine as Fn, ZoomIn as jl, Check as Fr, X as st, Copy as zr, ChevronUp as Wl, ChevronDown as zn, History as Kl, LoaderCircle as Vl, Pin as ys, LogOut as ql, FileText as bs, Columns2 as vs, Languages as ws, Radio as Jl, ArrowDownToLine as Xl, CheckCircle2 as Gl, NotebookPen as Br, StickyNote as Ss, MessageSquareText as Yl, Trash2 as Hr, Pencil as Zl, FileImage as Ql, MessageCircle as ks, Scan as ec, GitCompareArrows as tc, Star as Ts, Highlighter as Es, CodeXml as nc, Eraser as rc, Undo2 as oc, BookText as ac, ChevronRight as Ms, Minus as Ps, Plus as Rs, ArrowLeft as sc, Play as ic, Activity as lc, CircleHelp as cc, Download as uc, Bookmark as dc, BookOpen as fc, Contrast as hc, Search as Is, PinOff as mc } from "lucide-react";
import { Button as V, Textarea as xs, IconButton as Tt, Input as Ur } from "@retainpdf/ui";
import { e as Ns, m as pc, a as As, c as gc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as _s } from "react-dom";
const yc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, bc = "", vc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), jr = (e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, I0 = (...e) => {
  var n;
  return (((n = qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, x0 = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ct = () => qt("defaultReaderDataPort"), xo = () => qt("defaultReaderPageConfigPort"), No = {
  get apiPrefix() {
    return ct().apiPrefix;
  },
  fetchProtected: (...e) => ct().fetchProtected(...e),
  loadMarkdownPayload: (e) => ct().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => ct().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => ct().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => ct().loadJobPayload(e),
  loadReaderPayload: (e, t) => ct().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => ct().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return ct().liveTranslation;
  }
}, Ls = {
  messageTargetOrigin: () => xo().messageTargetOrigin(),
  readerJobId: () => xo().readerJobId()
}, $s = () => {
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
}, Ye = () => {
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
}, wc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Sc = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, kc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Tc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? xl(...e);
}, Ec = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Nl(...e);
}, Mc = (...e) => qt("downloadProtectedResource")(...e), Pc = (...e) => qt("failDownloadToast")(...e), N0 = (e, t) => qt("resolveMarkdownAssetUrl")(e, t), Ao = "/api/v1", Cs = 2 * 1024 * 1024;
function Ds(e) {
  const t = new Dn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let _o = !1;
function Os() {
  if (_o)
    return;
  const e = Kt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Dn.GlobalWorkerOptions.workerSrc = e, _o = !0);
}
const Rc = 48 * 1024 * 1024;
function Ic(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const xc = 2, Ke = /* @__PURE__ */ new Map();
function hr(e, t) {
  Ke.delete(e), Ke.set(e, t);
}
function Lo(e) {
  if (Ke.size < xc) return;
  const t = Ke.keys().next().value;
  t && Ke.delete(t);
}
async function Nc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Wr(e, t = Kt().fetchProtected, n = {}) {
  var u, d, f, g, y, m, p, w, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ke.has(r)) {
    const b = Ke.get(r);
    return hr(r, b), b;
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
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const S = await Nc(s);
    throw S && (b.reason = S), b;
  }
  const i = Ac(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return Lo(), Ke.set(r, b), b;
  }
  (p = (m = n.signal) == null ? void 0 : m.addEventListener) == null || p.call(m, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (v = (w = n.signal) == null ? void 0 : w.removeEventListener) == null || v.call(w, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ke.has(r) ? hr(r, c) : (Lo(), Ke.set(r, c)), c;
}
function Ac(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Rc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const _c = { file: null, loading: !1, error: "" }, Lc = { file: null, loading: !0, error: "" };
function $c(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = I(null);
  if ($(() => {
    if (t || !n) return;
    const s = Ke.get(n);
    if (s) {
      hr(n, s);
      return;
    }
    const i = new AbortController();
    return Wr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return _c;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ke.get(n);
  return a ? { file: a, loading: !1, error: "" } : Lc;
}
async function Fs(e, t) {
  Os();
  const n = await Wr(jr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Kt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Cs,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? Dn.getDocument({ ...o, range: Ds(n.ranged) }) : Dn.getDocument({ ...o, data: n.data })).promise;
}
function Cc() {
  const e = () => {
    var r;
    return Ll(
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
function Dc() {
  const e = Cc(), t = j(() => kc(Ls), [e]), n = j(() => Sc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Oc(e) {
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
  }), w = m.jobId === y ? m.documentId : "", v = t || w, b = !!t && !y, [S, k] = I(null), T = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === v ? S : null, P = b || !!T, L = N((O) => {
    const M = `${O.documentId || ""}`.trim();
    if (!M || a.current && a.current !== M) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: M
      });
    else if (!a.current)
      return;
    const E = `${O.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: M,
      revision: E,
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
        p((M) => M.jobId === O.jobId && M.documentId === O.documentId ? M : { jobId: O.jobId, documentId: O.documentId });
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
    jobDocumentId: w,
    documentId: v,
    sourceOnly: b,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: T,
    sourceViewOnly: P,
    refreshCommittedDocument: L,
    applyIdentityEvent: _
  };
}
function $o(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Fc(e) {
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
function Co(e, t) {
  return jr(dr(e, t));
}
function zc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Bc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !zc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function mr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: vc.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ls.messageTargetOrigin()
    );
  } catch {
  }
}
function Bn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), mr({ percent: t, text: n, stage: r });
}
function Hc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = I(null), [c, u] = I(null), [d, f] = I(""), [g, y] = I(0), m = d === n ? i : null, p = d === n ? c : null, w = $o(m), v = dn(w), b = N(() => {
    y((_) => _ + 1);
  }, []), S = N((_) => {
    l(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = N((_) => {
    l(null), u(null), f(_);
  }, []), T = A(""), P = A(""), L = N(async () => {
    const _ = o.current;
    if (!_ || T.current === _) return;
    const O = Ye().loadJobPayload;
    if (typeof O != "function") return;
    const M = a.current.value;
    T.current = _;
    try {
      const E = await O(_);
      if (s.current || a.current.value !== M || o.current !== _ || !E || typeof E != "object")
        return;
      const x = $o(E);
      l(E), f(r.current), !dn(x) && P.current === _ && (P.current = ""), x === "succeeded" && P.current !== _ && (P.current = _, y((C) => C + 1));
    } catch {
    } finally {
      T.current === _ && (T.current = "");
    }
  }, []);
  return $(() => {
    P.current = "";
  }, [n]), $(() => {
    if (!t || v || !m) return;
    const _ = window.setInterval(() => {
      document.visibilityState !== "hidden" && L();
    }, 1e3);
    return () => window.clearInterval(_);
  }, [v, L, m, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: m,
    scopedManifestPayload: p,
    jobStatus: w,
    jobTerminal: v,
    jobRefreshRevision: g,
    refreshJobArtifacts: b,
    refreshJobStatus: L,
    publishPayload: S,
    clearPayload: k
  };
}
function pr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Uc(e, t) {
  e(t), pr(t);
}
function jc(e) {
  const [t, n] = I(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), pr(a));
  }, [e]), o = N((a) => {
    Uc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), pr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Do(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Wc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Do(n.active_job_id),
    activeVersionId: Do(n.active_version_id)
  };
}
function Kc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Vc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function qc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Jc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Xc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Jc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Gc(e) {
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
async function gr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Bn(s, r, n, "download");
  const i = await Wr(t, Kt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Bn(s, o, n, "download"), i);
}
async function Yc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Bn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    gr({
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
    gr({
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
function Zc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Qc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = zl,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Zc(o.href, t, a)), !0);
}
function eu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const ke = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Kr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [ke(t[0]), ke(t[1]), ke(t[2])];
};
function Xt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function zs(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(ke(t.index));
  if (n < 0 || !(ke(t.width) > 0) || !(ke(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(ke) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Kr(l.fill) }] : [];
  }), o = Oo(t.blocks), a = Gn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Gn([l.cover])[0] ?? null, rules: Gn(l.rules), blocks: Oo(l.blocks) }] : [];
  });
  return { index: n, width: ke(t.width), height: ke(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Gn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(ke) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Kr(n.fill) }] : [];
  });
}
function Oo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = ke(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: ke(c.x),
          tex: c.tex,
          display: !!c.display,
          w: ke(c.w),
          h: ke(c.h),
          d: ke(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: ke(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: ke(s.x), baseline: ke(s.baseline), width: ke(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Kr(n.color), lines: o }];
  });
}
function tu(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = zs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function nu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: ke(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return tu(a, o);
}
const ru = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), ou = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function au(e) {
  const t = `${e || ""}`.trim();
  return ru.has(t) ? t : "not_kept";
}
const Fo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, su = (e) => `RPR ${e}`;
async function yr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Fo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: au(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const w of Array.isArray(a.pages) ? a.pages : []) {
    const v = w, b = Math.floor(ke(v.index));
    b >= 0 && l.set(b + 1, `${v.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((w) => {
    const v = w;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: su(`${v.family}`), weight: ke(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((w) => `${w}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((w) => Math.floor(ke(w))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(w) {
      const v = f.indexOf(w - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: g,
    loadPage(w) {
      const v = l.get(w);
      if (!v) return Promise.resolve(null);
      let b = y.get(w);
      return b || (b = n(v).then(async (S) => S.ok ? zs(Fo(await S.json())) : null).catch(() => null), y.set(w, b)), b;
    },
    loadMath(w) {
      let v = m.get(w);
      return v || (v = n(`${r}/${w.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), m.set(w, v)), v;
    },
    async loadFont(w) {
      const v = await n(w.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function iu(e, t = fetch) {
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
const zo = /* @__PURE__ */ new Set();
async function lu(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (zo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), zo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Hs(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await lu(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function cu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const uu = 5e3, du = 360;
function Us() {
  try {
    const e = No.fetchProtected;
    return {
      apiPrefix: No.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? jr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function fu(e, t) {
  const [n, r] = I({ status: "idle" }), [o, a] = I(0), s = A(cu()).current, i = A(Us()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await nu(s);
        d = y ? iu(y) : null;
      } else {
        const y = await yr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const m = ou.has(y.reason || "");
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
      if (u += 1, u > du) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      yr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((g) => g + 1));
      }).catch(() => {
      });
    }, uu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const hu = 3e3, mu = ["erase", "tables"];
function pu(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function gu(e) {
  return !!(e && e.fonts.length && mu.every((t) => e.features.has(t)));
}
async function yu(e, { signal: t, waitMs: n = hu } = {}) {
  const r = Us();
  if (!e || !r || pu()) return null;
  const o = (async () => {
    const l = (await yr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !gu(l) || t != null && t.aborted ? null : await Hs(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Bs(l.fonts) } : null;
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
const En = {
  regions: null,
  metadata: null
};
function bu(e) {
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
    activeLoadAbortRef: w
  } = e, [v, b] = I(""), [S, k] = I(""), [T, P] = I(null), [L, _] = I(null), [O, M] = I(null), [E, x] = I(!1), [C, F] = I(""), [W, q] = I([]), [se, he] = I(!1), [de, me] = I(() => ({
    source: null,
    translated: null
  })), [X, ce] = I(
    En
  ), [Me, re] = I({
    loading: !0,
    percent: 4,
    text: lt.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const te = new AbortController(), Ie = m.current.value, fe = Gc({
      sessionEpochRef: m,
      closingRef: p,
      abort: te,
      sessionEpoch: Ie
    });
    w.current = te;
    const oe = Ye();
    if (p.current)
      return te.abort(), () => {
        w.current === te && (w.current = null);
      };
    let Ne = !1;
    function B(ne, be) {
      fe.markFailed(), he(!0), re({
        loading: !1,
        percent: 100,
        text: ne,
        stage: "failed",
        failed: !0
      }), mr({ percent: 100, text: be, stage: "failed" });
    }
    function J() {
      x(!0), Ne || he(!0), re({
        loading: !1,
        percent: 100,
        text: lt.ready,
        stage: "ready",
        failed: !1
      }), mr({ percent: 100, text: lt.ready, stage: "ready" });
    }
    function G() {
      return c != null && c.documentId ? Co(
        c.documentId,
        c.revision
      ) : yc() ? bc : oe.resolveResourceUrl(dr(r));
    }
    async function ie() {
      var ee;
      let ne = { activeJobId: "", activeVersionId: "" };
      try {
        const ye = await ((ee = oe.fetchDocument) == null ? void 0 : ee.call(oe, r));
        ye && (ne = Wc(ye));
      } catch {
      }
      const be = Kc({
        link: ne,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (be.kind === "follow-active-job") {
        if (fe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: be.jobId
        }), be.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: be.activeVersionId,
          sessionIdentity: l
        }), g("source")) : g("compare");
        return;
      }
      if (be.kind === "open-committed-source") {
        if (fe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: be.revision,
          sessionIdentity: l
        }), g("source");
        return;
      }
      const le = G();
      if (fe.isInactive()) return;
      b(le), k(""), F(""), f(l);
      const H = await gr({
        url: le,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: fe,
        setBoot: re
      });
      if (!fe.isInactive()) {
        if (!H) {
          B("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        P(H), J();
      }
    }
    async function pe() {
      var Z;
      const ne = !c, be = !!(ne && oe.loadSessionSnapshot && oe.loadReaderOptionalArtifacts), le = be ? oe.loadReaderOptionalArtifacts(t) : null, H = await ((Z = oe.loadSessionSnapshot) == null ? void 0 : Z.call(oe, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: ne && !be
      })), ee = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await oe.loadReaderPayload(t, {
        includeOptionalArtifacts: ne
      });
      if (fe.isInactive()) return;
      let ye = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          ye = H.linkedDocument;
        else {
          try {
            ye = await oe.fetchDocumentByJobId(Ao, t);
          } catch {
          }
          if (fe.isInactive()) return;
        }
      const Pe = Fc(ee.jobPayload) || `${(ye == null ? void 0 : ye.document_id) || ""}`.trim();
      Pe && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Pe
      });
      const $e = Vc({
        payloadDocumentId: Pe,
        linkedActiveJobId: `${(ye == null ? void 0 : ye.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ye == null ? void 0 : ye.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if ($e.kind === "restore-committed-source") {
        if (fe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: $e.documentId,
          revision: $e.revision,
          sessionIdentity: l
        }), g("source");
        return;
      }
      const Ae = oe.resolveReaderSourcePdf(ee.manifestPayload), Qe = oe.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), Fe = typeof Ae == "string" ? Ae : oe.resolveReaderArtifactUrl(Ae), Je = r || Pe, ze = c != null && c.documentId ? Co(
        c.documentId,
        c.revision
      ) : Fe || (Je ? oe.resolveResourceUrl(dr(Je)) : ""), Ce = c ? "" : Qe || "";
      b(ze || ""), k(Ce), F(Bc(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: l
      });
      let We = null;
      const Be = () => (We = Ce ? yu(t, { signal: fe.signal }) : Promise.resolve(null), Yc({
        sourceFinal: ze || "",
        translatedFinal: We.then((Y) => Y ? "" : Ce),
        fence: fe,
        setBoot: re
      })), He = !!(ze || Ce), Ue = le && He ? Be() : null;
      Ue == null || Ue.catch(() => {
      });
      const it = (Y) => {
        fe.isInactive() || (q(c ? [] : ms(Y.regionsPayload)), me(c ? { source: null, translated: null } : Cl(Y.readerMetadata)), ce(c ? En : Y.readerErrors ?? En), he(!0));
      };
      if (le ? (Ne = !0, le.then(it)) : it(ee), !He) {
        B(lt.failed, lt.failed);
        return;
      }
      const U = await (Ue ?? Be());
      if (U.status !== "inactive") {
        if (U.status === "incomplete") {
          B("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        P(U.sourceBytes), _(U.translatedBytes), M(await We ?? null), J();
      }
    }
    async function ue() {
      x(!1), P(null), _(null), M(null), q([]), he(!1), me({ source: null, translated: null }), ce(En), Bn(re, 8, lt.metadata, "metadata");
      try {
        if (s) {
          await ie();
          return;
        }
        if (!t) {
          B(lt.failed, lt.failed);
          return;
        }
        await pe();
      } catch (ne) {
        if (fe.isClosedOrStale() || (ne == null ? void 0 : ne.name) === "AbortError") return;
        fe.markFailed();
        const be = Number(ne == null ? void 0 : ne.status), le = `${(ne == null ? void 0 : ne.reason) || ""}`, H = Xc({ status: be, reason: le, sessionJobId: t });
        if (H && (await Qc({
          apiPrefix: Ao,
          documentId: H,
          expiredJobId: t
        }) || fe.isClosedOrStale()))
          return;
        if (qc({
          status: be,
          reason: le,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), g("source");
          return;
        }
        const ee = ne instanceof Error ? ne.message : lt.failed;
        B(ee, ee);
      }
    }
    return ue(), () => {
      te.abort(), w.current === te && (w.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, g]), {
    sourceUrl: v,
    translatedUrl: S,
    sourceFile: T,
    translatedFile: L,
    translatedLayout: O,
    assetsReady: E,
    title: C,
    regions: W,
    regionsSettled: se,
    readerMetadata: de,
    readerErrors: X,
    boot: Me
  };
}
function vu() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Dc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = N(() => u.current(), []), f = Oc({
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
  } = f, { mode: w, setMode: v, switchSessionMode: b } = jc(p);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = y, c.current = g;
  const S = Hc({
    sessionJobId: g,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: T,
    jobStatus: P,
    jobTerminal: L,
    jobRefreshRevision: _,
    refreshJobArtifacts: O,
    refreshJobStatus: M
  } = S, E = bu({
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
    switchSessionMode: b,
    jobRefreshRevision: _,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), x = N(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), C = j(
    () => ({
      fetchProtected: Ye().fetchProtected,
      jobId: g,
      jobPayload: k,
      manifestPayload: T,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: p
    }),
    [g, k, T, E.sourceUrl, E.translatedUrl, p]
  );
  return {
    jobId: g,
    jobStatus: P,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: L,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: m,
    mode: w,
    setMode: v,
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
    refreshJobArtifacts: O,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: x
  };
}
const wu = 160, Su = 8, ku = 0;
function Tu() {
  const e = A(null), [t, n] = I(null), [r, o] = I(ku), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < wu || o((u) => Math.abs(u - c) < Su ? u : c);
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
function Eu(e) {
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
const Yn = { source: 0, translated: 0 };
function Mu(e, t) {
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
    pages: Yn
  })), [g, y] = I(() => ({ identity: c, tick: 0 })), m = d.identity === c ? d.pages : Yn, p = g.identity === c ? g.tick : 0, w = Eu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: v } = w, b = N((M, E) => {
    u.current === c && f((x) => {
      const C = x.identity === c ? x.pages : Yn;
      return C[E] === M && x.identity === c ? x : {
        identity: c,
        pages: { ...C, [E]: M }
      };
    });
  }, [c]), S = A(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const M = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === M && y((E) => ({
        identity: M,
        tick: E.identity === M ? E.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((M) => M.identity === c && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: c, pages: { source: 0, translated: 0 } }), y((M) => M.identity === c && M.tick === 0 ? M : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const T = j(
    () => Math.max(m.source, m.translated),
    [m]
  ), P = v === "translated" ? m.translated : m.source || m.translated, L = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, O = `${c}-${p}-${L}-${n}-${m.source}-${m.translated}-${_}`;
  return {
    ...w,
    numPagesByPane: m,
    hudNumPages: T,
    primaryNumPages: P,
    metricsTick: p,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: O
  };
}
const Ee = "data-reader-page", Se = "data-reader-pane", Vn = "data-natural-height", js = "reader-react-root", Ws = "reader-react-grid", Ks = "reader-react-scroll-shell", vn = "reader-react-pdf-pane", Vs = "reader-react-pdf-page", Hn = "reader-react-pdf-page-placeholder", Vr = "reader-react-pdf-page-slot";
function Un(e, t) {
  const n = e != null ? `[${Ee}="${e}"]` : `[${Ee}]`;
  return t ? `${n}[${Se}="${t}"]` : n;
}
function qr() {
  return `.${Vr}[${Ee}]`;
}
function jn(e) {
  return Number(e.getAttribute(Ee));
}
const qs = 0.25, Wn = 1, Pu = 0.05, wn = 0.5, Ru = 16, Iu = 8, Js = Ru + Iu, xu = 720;
function Bt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Xs(e) {
  return Number.isFinite(e) && e < xu;
}
function Ft(e, t = Number.POSITIVE_INFINITY) {
  return Xs(t) && (e === "source" || e === "translated") ? Wn : wn;
}
function ft(e) {
  return Number.isFinite(e) ? Math.min(Wn, Math.max(qs, e)) : wn;
}
function fn(e, t) {
  const n = ft(Number(e) + t * Pu);
  return Math.round(n * 100) / 100;
}
function Nu(e) {
  return Math.round(ft(e) * 100);
}
function Gs(e) {
  const n = (Number(e) || 0) - Js;
  return Math.max(160, Math.floor(n));
}
function Au(e, t = wn) {
  const n = ft(t);
  return Gs((Number(e) || 0) * n);
}
function _u(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Se}]`)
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
const Lu = 8;
function $u(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Lu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ys = 200, Cu = 960;
function Du(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Ou(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Cu ? "off" : e;
}
function Fu(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function zu(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Bo(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = zu(Fu(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Bu = [
  "markdown"
], Hu = Bu;
function Zs(e) {
  return Hu.includes(e);
}
const Uu = "retainpdf:reader:view:v1:", Ho = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), ju = /* @__PURE__ */ new Set([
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
function br(e) {
  return `${e || ""}`.trim();
}
function Wu({
  documentId: e,
  jobId: t
}) {
  const n = br(e);
  if (n) return `document:${n}`;
  const r = br(t);
  return r ? `job:${r}` : "";
}
function ei(e) {
  const t = br(e);
  return t ? `${Uu}${t}` : "";
}
function Ku(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Vu(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ho.has(t) || !Ho.has(n) || t === n))
    return { left: t, right: n };
}
function qu(e) {
  return e === null ? null : Zs(e) ? e : void 0;
}
function Ju(e) {
  return ju.has(e) ? e : void 0;
}
function ti(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Ku(t.anchor), r = Number(t.zoom), o = Ju(t.mode), a = Du(t.spread), s = Vu(t.splitLayout), i = qu(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...s !== void 0 ? { splitLayout: s } : {},
    ...i !== void 0 ? { assistantPanel: i } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ve(e, t = Qs()) {
  const n = ei(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ti(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Sn(e, t, n = Qs()) {
  const r = ei(e);
  if (!r || !n) return null;
  const o = Ve(e, n), a = ti({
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
function Xu(e, t, n = "") {
  var f;
  const [r, o] = I(() => {
    var g;
    return ((g = Ve(n)) == null ? void 0 : g.zoom) ?? Ft(e, Bt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Ve(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var m;
    if (s.current === n) return;
    s.current = n;
    const g = (m = Ve(n)) == null ? void 0 : m.zoom;
    l.current = g !== void 0;
    const y = g ?? Ft(e, Bt());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const g = Ft(e, Bt()), y = a.current;
    Math.abs(g - y) < 5e-4 || (i.current = 1, a.current = g, o(g));
  }, [e]);
  const c = N((g, y) => {
    const m = ft(g), p = a.current;
    Math.abs(m - p) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : m / (p || 1), a.current = m, l.current = !0, Sn(s.current, { zoom: m }), o(m));
  }, []), u = N((g) => {
    c(fn(a.current, g));
  }, [c]), d = N((g) => {
    c(Ft(g));
  }, [c]);
  return Le(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, _u(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function Gu(e, t) {
  const [n, r] = I(() => {
    var u;
    return ((u = Ve(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), a = A(e), s = A(n);
  s.current = n;
  const i = A(t);
  i.current = t, $(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = Ve(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = N((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Sn(a.current, { spread: u }), r(u));
  }, []), c = N(() => {
    l(s.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const Yu = 160, Zu = 3e-3, Uo = 50, Qu = 16, ed = 800;
function td(e, t = 0) {
  const n = t === 1 ? Qu : t === 2 ? ed : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Uo, Math.min(Uo, r));
  return Math.exp(-o * Zu);
}
function nd(e, t, n = 0) {
  return ft(e * td(t, n));
}
function rd(e) {
  return Math.round(ft(e) * 100) / 100;
}
function od(e, t, n) {
  const r = ft(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return ft(t) / r;
  const a = (o + Js) / r;
  return Gs(a * ft(t)) / o;
}
function ad(e) {
  return Array.from(e.querySelectorAll(qr()));
}
function sd(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function id(e, t, n) {
  let r = null;
  for (const s of ad(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = sd(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ee) || "",
    pane: o.getAttribute(Se) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function ld(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ni(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${qr()}[${Ee}="${t.page}"][${Se}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (ld(n, e).scrollLeft += a);
}
function cd(e, t, n, r) {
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
const ud = 600, dd = 1e3;
function fd(e, t) {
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
  const l = r.setTimeout(() => c(), dd);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function hd(e, t, n) {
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
      const d = rd(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Gt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Gt(f.grid));
      }, ud), s.current = f, o.current(d, { keepScroll: !1 });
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
          anchor: id(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = nd(d.target, u.deltaY, u.deltaMode);
      const f = od(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = cd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Yu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Gt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Le(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Gt(l.grid), !(!e || !l.anchor) && (ni(e, l.anchor), (c = i.current) == null || c.call(i), i.current = fd(e, l.anchor)));
  }, [t, e]);
}
function md(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: N((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Jr = 56;
function ri(e, t = Jr) {
  return e.getBoundingClientRect().top + t;
}
function oi(e, t) {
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
  const o = jn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Ht(e, t, n = Jr) {
  if (!e)
    return null;
  const r = Un(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = ri(e, n), i = oi(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Mt(e, t, n = "auto", r, o = Jr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Un(a, r))), i || (i = e.querySelector(Un(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function pd(e, t, n = "smooth", r) {
  return Mt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function vr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Mt(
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
function gd(e, t, n) {
  return vr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function ai(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Xe(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function yd(e, t, n = !0, r = "", o) {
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
    const d = Un(void 0, o), f = () => {
      if (l) return;
      const m = Array.from(i.querySelectorAll(d));
      if (!m.length)
        return;
      const p = ri(i), w = oi(m, p);
      w && s(w.page);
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
const bd = `canvas, .react-pdf__Page, .${Vs}, .${Hn}`, jo = /* @__PURE__ */ new WeakMap();
function vd(e) {
  const t = Number(e.getAttribute(Vn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = jo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(bd), jo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function wd(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Sd(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(qr()).forEach((r) => {
    const o = jn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = vd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function kd(e, t, n = "", r) {
  const [o, a] = I(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, Le(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const b = e.current;
      if (!b) return;
      const S = Sd(b);
      wd(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, g = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const y = window.setTimeout(g, 100), m = window.setTimeout(() => {
      u = !0, g();
    }, 300), p = window.setTimeout(g, 700), w = e.current;
    let v = null;
    return w && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => g()), v.observe(w)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(m), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Td = [0, 48, 140, 320, 560], Ed = 700, Md = [80, 200, 400], Pd = 500, Rd = 50, Id = /* @__PURE__ */ new Set([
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
]), xd = 180, Wo = [0, 48, 140, 320, 700, 1200];
function Nd(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((E = Ve(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), g = A(null), y = A(null), m = A(a), p = A(""), w = A(n);
  w.current = n;
  const v = N(() => {
    var x;
    (x = d.current) == null || x.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = N(() => {
    !c.current && l.current == null || (v(), g.current != null && (clearTimeout(g.current), g.current = null), l.current = null, c.current = !1);
  }, [v]), S = N((x = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const C = () => {
      y.current = null, Sn(m.current, {
        anchor: Xe(i.current)
      });
    };
    x ? C() : y.current = setTimeout(C, xd);
  }, []), k = N((x) => {
    i.current = Xe(x), l.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, c.current = !1;
    }, Rd);
  }, []);
  $(() => {
    if (!o)
      return;
    let x = !1, C = null, F = null, W = null;
    const q = () => {
      if (x) return;
      const se = e.current;
      if (!se) {
        W = setTimeout(q, 50);
        return;
      }
      C = se, F = () => {
        if (c.current)
          return;
        const he = Ht(C, w.current);
        he && (i.current = he, S());
      }, C.addEventListener("scroll", F, { passive: !0 }), c.current || F();
    };
    return q(), () => {
      x = !0, W != null && clearTimeout(W), C && F && C.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const x = e.current;
    if (!x) return;
    const C = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Id.has(F.key) && b();
    };
    return x.addEventListener("wheel", b, { passive: !0 }), x.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      x.removeEventListener("wheel", b), x.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), Le(() => {
    var C;
    if (m.current === a) return;
    S(!0), v(), g.current != null && (clearTimeout(g.current), g.current = null), m.current = a, p.current = "";
    const x = (C = Ve(a)) == null ? void 0 : C.anchor;
    i.current = x ? Xe(x) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, v]), $(() => {
    var C;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const x = Xe(
      ((C = Ve(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = x, l.current = x, c.current = !0, v(), d.current = vr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: w.current,
        delaysMs: Wo,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Math.max(...Wo) + 160), () => v();
  }, [o, s, a, e, k, v]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, v();
      return;
    }
    const x = l.current ? Xe(l.current) : Xe(i.current);
    return c.current = !0, l.current = x, i.current = x, v(), d.current = vr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Td,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Ed), () => {
      v();
    };
  }, [r, o, n, e, k, v]), $(() => () => {
    v(), g.current != null && (clearTimeout(g.current), g.current = null), S(!0);
  }, [v, S]);
  const T = N(() => {
    const x = Ht(
      e.current,
      w.current
    );
    return Xe(x || i.current);
  }, [e]), P = N(() => {
    c.current = !0;
    const x = Ht(
      e.current,
      w.current
    ), C = Xe(x ?? i.current);
    return i.current = C, l.current = C, S(), C;
  }, [e, S]), L = N((x, C, F) => {
    const W = F || w.current, q = ai(x, C || 1), se = { page: q, fraction: 0 };
    i.current = se, c.current = !0, l.current = se, S(), v(), pd(e.current, q, "smooth", W), d.current = gd(
      () => e.current,
      q,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Md,
        onDone: () => k(se)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(se);
    }, Pd);
  }, [e, k, v, S]), _ = N(() => Xe(i.current), []), O = N(() => c.current, []), M = N(() => {
    if (!c.current || !l.current)
      return;
    const x = Xe(l.current);
    Mt(
      e.current,
      x,
      "auto",
      w.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: P,
    goToPage: L,
    getAnchor: _,
    isRestoring: O,
    repinIfRestoring: M
  };
}
function Ad(e, t) {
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
function si(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const _d = [0, 80, 200, 400, 800], Ld = 120, $d = 400;
function Cd(e, t, n) {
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
    const m = wc(), p = Ad(m, f.current);
    if (p == null && (m != null && m.blockId) && !u) return;
    const w = si(m, p, { jobId: l, documentId: c });
    if (t.current === w)
      return;
    if (p == null) {
      t.current = w, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = w, m && ((k = g.current) == null || k.call(g, m, p));
    const v = [];
    let b = 0;
    for (const T of _d)
      b = Math.max(b, T), v.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return v.push(
      setTimeout(() => {
        var T;
        (T = y.current) == null || T.call(y);
      }, b + Ld)
    ), () => {
      for (const T of v) clearTimeout(T);
    };
  }, [r, o, l, c, t, u]);
}
function Dd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Od(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = $d,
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
      var w;
      const y = ((w = globalThis.location) == null ? void 0 : w.search) || "", m = $l(y, o, u.current);
      if (f.current = o, m === null) return;
      const p = `${new URLSearchParams(m).get("block_id") || ""}`.trim();
      t.current = si(
        { blockId: p },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Dd)(m);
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
function Fd(e) {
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
  Cd(a, t, o), Od(e, t, n);
}
const Yt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function zd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ko(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ii(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ko(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ko(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Bd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ii(r, t, n);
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
function Hd(e) {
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
function Ud(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function jd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Wd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Kd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Vo = [250, 500, 1e3, 2e3, 4e3], Zn = [80, 160, 320, 640, 1e3, 1500], qo = [250, 500, 1e3, 2e3, 4e3, 5e3];
function wr(e, t) {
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
function Xr(e) {
  return Bl(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = Xr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Vd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ii(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Hl(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = Xr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Zn[Math.min(s, Zn.length - 1)];
    if (await wr(i, r), s >= Zn.length + 2) throw a;
  }
}
function qd({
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
    const d = r === void 0 ? $s() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Yt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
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
    const p = (b) => {
      g.signal.aborted || a((S) => {
        const k = b(S);
        return s.current = k, k;
      });
    }, w = async () => {
      let b = 0;
      for (; !g.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: g.signal });
          y = !0, p((k) => ({
            ...k,
            layoutByPage: zd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Xr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((P) => ({
              ...P,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Mn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((P) => ({
              ...P,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          p((P) => ({
            ...P,
            connection: "connecting",
            jobStatus: c,
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await wr(Vo[Math.min(b, Vo.length - 1)], g.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await w(), !y || g.signal.aborted) return;
      let b = 0;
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
                k = await Vd(
                  l,
                  S,
                  s.current,
                  g.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || g.signal.aborted) throw T;
                p((P) => ({
                  ...P,
                  lastSeq: Math.max(P.lastSeq, S.seq),
                  error: Mn(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const P = Bd(T, S, k);
                return u ? {
                  ...P,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...P,
                  jobStatus: c
                };
              }), b = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || g.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Mn(S, "实时译文连接已中断，正在重连")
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
        await wr(qo[Math.min(b, qo.length - 1)], g.signal).catch(() => {
        }), b += 1;
      }
    })(), () => g.abort();
  }, [n, r, l, u]), o;
}
function Jd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Xd(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ye().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Jd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Gd = 4500;
function Yd(e) {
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
const Zd = /* @__PURE__ */ new Set(["book", "translate"]);
function li(e) {
  return !!(e.jobId && e.sourceUrl && Zd.has(e.workflow));
}
function Qd(e) {
  return !!(li(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function ef() {
  const e = vu(), t = li({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Qd({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !dn(o) && (r.current.running = !0);
  const a = qd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Tu(), u = Xd(e.jobId, !e.sourceOnly), d = Wu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: y } = Xu(e.mode, s, d);
  hd(i, g, y);
  const m = Mu(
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
  ), p = A(null), { spread: w, toggleSpread: v } = Gu(d, () => {
    var X;
    return (X = p.current) == null ? void 0 : X.call(p);
  }), b = Ou(w, m.compareMode, l), S = b === "off" ? e.mode : `${e.mode}:${b}`, {
    beginModeSwitch: k,
    goToPage: T,
    repinIfRestoring: P
  } = Nd(s, {
    primaryPane: m.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: m.primaryNumPages > 0
  });
  p.current = k, $(() => {
    P();
  }, [l, P]);
  const L = kd(
    s,
    m.compareMode,
    m.rowSyncRevision,
    P
  ), _ = yd(
    s,
    m.primaryNumPages,
    !e.boot.loading,
    `${S}-${g}-${m.metricsTick}`,
    m.primaryPane
  ), O = N((X, ce) => {
    var re, te;
    const Me = Math.max(
      Number(m.hudNumPages) || 0,
      Number(m.primaryNumPages) || 0,
      Number((re = m.numPagesByPane) == null ? void 0 : re.source) || 0,
      Number((te = m.numPagesByPane) == null ? void 0 : te.translated) || 0
    );
    T(X, Me, ce);
  }, [T, m.hudNumPages, m.primaryNumPages, m.numPagesByPane]), [M, E] = I(null), x = A(null), C = N((X) => {
    x.current && clearTimeout(x.current), E(X), X && (x.current = setTimeout(() => E(null), Gd));
  }, []);
  $(() => () => {
    x.current && clearTimeout(x.current);
  }, []);
  const F = N((X) => {
    const ce = Xn(e.regions, X);
    return ce ? Io(ce, m.primaryPane).page : null;
  }, [e.regions, m.primaryPane]), W = N((X, ce) => {
    const Me = ce || m.primaryPane, re = typeof X == "object" && X ? `${X.block_id || ""}`.trim() : "", te = typeof X == "object" && X ? `${X.image_url || ""}`.trim() : "", Ie = typeof X == "object" && X ? X.page_idx != null ? Number(X.page_idx) + 1 : X.page != null ? Number(X.page) : null : typeof X == "number" ? X + 1 : null, fe = Dl(e.regions, te, Ie) || Xn(e.regions, re) || (typeof X == "object" ? Ol(e.regions, X) : null);
    let oe = fe ? Io(fe, Me).page : null;
    oe == null && (oe = Yd(X)), !(oe == null || oe < 1) && (C(fe), O(oe, Me));
  }, [C, O, m.primaryPane, e.regions]);
  Fd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: m.hudNumPages || 0,
    currentPage: _,
    goToPage: O,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (X) => {
      C(Xn(e.regions, X.blockId));
    }
  });
  const { setModeKeepingPage: q } = md({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  $(() => {
    C(null);
  }, [f, C]);
  const se = !e.boot.loading && !e.boot.failed, he = j(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), de = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), me = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: g,
    onZoomChange: y,
    spread: w,
    layoutSpread: b,
    toggleSpread: v,
    shell: he,
    panes: m,
    sessionFiles: de,
    rowHeights: L,
    goToPage: O,
    activeRegion: M,
    jumpToAnchor: W,
    setModeKeepingPage: q,
    download: e.download,
    showHud: se,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, he, m, de, L, O, M, W, q, se, g, y, w, b, v, d, a, n, u]);
  return j(() => ({
    ...me,
    currentPage: _
  }), [me, _]);
}
const tf = [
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
], nf = [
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
function rf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of tf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function of(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const af = ".reader-notes-panel";
function sf(e) {
  return e instanceof Element ? !!e.closest(af) : !1;
}
function lf(e) {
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
    spread: u = "off",
    toggleSpread: d,
    enabled: f = !0
  } = e;
  $(() => {
    if (!f)
      return;
    const g = (y) => {
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || of(y.target) || sf(y.target))
        return;
      const m = y.key, p = rf(m);
      if (p) {
        if (p.mode) {
          if (n && p.mode !== "source")
            return;
          y.preventDefault(), r(p.mode);
          return;
        }
        if (p.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (p.action === "doc-dark") {
          if (!c || y.repeat) return;
          y.preventDefault(), c();
          return;
        }
        if (!(p.requiresPages && i <= 0))
          switch (y.preventDefault(), p.action) {
            case "zoom-in":
              a(fn(o, 1));
              return;
            case "zoom-out":
              a(fn(o, -1));
              return;
            case "zoom-reset":
              a(Ft(t, Bt()));
              return;
            case "next-page":
              l(Bo(s, 1, u, i));
              return;
            case "prev-page":
              l(Bo(s, -1, u, i));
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
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [
    f,
    t,
    n,
    r,
    o,
    a,
    s,
    i,
    l,
    c,
    u,
    d
  ]);
}
const xe = { size: 16, strokeWidth: 1.75 }, Jo = { size: 12, strokeWidth: 1.75 }, cf = "retainpdf:soft-reader-close";
function uf() {
  return new URL("./index.html", window.location.href).href;
}
function df() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: cf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function ff(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function hf() {
  if (!(typeof window > "u") && !df()) {
    if (ff(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(uf());
  }
}
function mf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function pf({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ R(mf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), hf();
  }, children: [
    /* @__PURE__ */ h(gs, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const gf = 3e3, yf = 8;
async function bf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function vf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function wf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = gf;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = vf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = l ? `${l}.${u}` : `${u}`, y = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < yf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, g));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await bf(e, i);
  })), a;
}
function ci(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Sf(e, t) {
  let n = null;
  for (const r of ci(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const bt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), kf = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Tf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Ef = {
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
function Mf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", kf)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", Tf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Ef[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Pf(e) {
  return bt(e.translatedBlockText) || bt(e.translated.text) || bt(e.source.text);
}
const Rf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function If(e) {
  const t = [];
  for (const n of e) {
    if (!Rf(n)) continue;
    const r = Mf(Pf(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const xf = 24, Nf = 60;
function Go(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - xf), o = Math.min(e.length, n + t.length + Nf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Af(e, t, n = 200) {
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
function _f(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Lf = /^data-[a-z0-9-]+$/;
function Yo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function $f(e, t, n = "") {
  if (!t.length) return nn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += nn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Lf.test(l)).map(([l, c]) => ` ${l}="${Yo(c)}"`).join("");
    o += `<mark class="${Yo(s.className)}"${i}>${nn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + nn(e.slice(a), n);
}
function Te(e) {
  return typeof e == "string" ? e : "";
}
function Cf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Df(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Of(e) {
  return {
    source: Te(e == null ? void 0 : e.source_text) || Te(e == null ? void 0 : e.unit_source_text),
    translated: Te(e == null ? void 0 : e.protected_translated_text) || Te(e == null ? void 0 : e.translated_text)
  };
}
const Ff = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ui(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function zf(e) {
  const t = ui(e).sort((r, o) => Te(r.ts).localeCompare(Te(o.ts)));
  return t.length ? [
    { text: Te(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Te(r.new_text),
      label: Ff[Te(r.source)] || Te(r.source) || "修订",
      ts: Te(r.ts),
      reason: Te(r.reason)
    }))
  ].reverse() : [];
}
function Bf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Hf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Te(r.finished_at) || Te(n.finished_at) || "";
}
function Uf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ui(e).sort((a, s) => Te(a.ts).localeCompare(Te(s.ts)));
  for (const a of o) {
    const s = new Date(Te(a.ts)).getTime(), i = Te(a.reader_item_id) || Te(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Te(a.new_text));
  }
  return n;
}
const jf = {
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
function Wf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = jf[Te(n.kind)] || Te(n.kind) || "问题", o = Te(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Kf = /* @__PURE__ */ new Set(["text", "formula"]);
function Gr(e) {
  return Kf.has(e);
}
function di(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Gr(je(n));
}
function Vf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Gr(je(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const qf = 300, Jf = 72;
function Xf(e, t) {
  if (e.width >= qf && e.height >= Jf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Gf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Yf(e, t, n) {
  return e.flatMap((r) => {
    if (!Gf.has(je(r.region))) return [];
    const o = at(r, t, n);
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
async function Zf(e) {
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
const Qf = "reader-text-hover-copy", eh = "reader-text-hover-edit", th = "reader-text-hover-zoom", nh = "reader-text-hover-id";
function rh(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const fi = "reader-text-hover-tools";
function Rn({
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
const oh = 26, ah = 220;
function sh(e, t = ah) {
  return e.height < oh * 2 || e.width < t;
}
function ih({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Fr : e === "failed" ? st : zr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function lh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = I("idle"), [u, d] = I("idle"), [f] = I(() => rh()), g = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = g.current;
    return () => {
      k.forEach((T) => window.clearTimeout(T)), g.current = [];
    };
  }, [y]), !e) return null;
  const m = Fl(e.highlight.region, t), p = je(e.highlight.region), w = (k, T) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const L = await Zf(k);
    T(L ? "copied" : "failed"), g.current.push(window.setTimeout(() => T("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, S = s || (sh(b) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: b,
      children: /* @__PURE__ */ R(
        "div",
        {
          className: fi,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              Rn,
              {
                className: nh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: w(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Gr(p) ? /* @__PURE__ */ h(
              Rn,
              {
                className: eh,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Fn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            m ? /* @__PURE__ */ h(
              Rn,
              {
                className: Qf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : v,
                onClick: w(m, c),
                children: /* @__PURE__ */ h(ih, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              Rn,
              {
                className: th,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(jl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function ch(e, t) {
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
function uh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = at(
      ch(e, a),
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
const dh = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', fh = 256, Zt = /* @__PURE__ */ new Map();
function hh(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function hi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ns(t, { bareLatex: !0 }), o = hh(n), a = pc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Zt.get(t);
  if (!s && (s = As(o, r), Zt.set(t, s), Zt.size > fh)) {
    const i = Zt.keys().next().value;
    i !== void 0 && Zt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Qn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ut(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function mh(e, t) {
  const n = e.typography, r = ut(t) || 1, o = ut(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Qn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ut(n == null ? void 0 : n.fit_min_font_size_pt), u = ut(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), g = o ? o * r : l, y = ut(n == null ? void 0 : n.leading_em), m = [
    ut(n == null ? void 0 : n.padding_top_pt) || 0,
    ut(n == null ? void 0 : n.padding_right_pt) || 0,
    ut(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ut(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || dh,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Qn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Qn(e.kind) ? "center" : "justify",
    padding: m,
    exact: !!o
  };
}
function ph(e, t, n, r) {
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
const gh = 512, Qt = /* @__PURE__ */ new Map();
let Sr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Sr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Sr += 1;
}));
function yh(e, t, n, r) {
  return [
    Sr,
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
function Yr({ item: e, pageScale: t }) {
  const n = A(null), r = j(
    () => hi(e.translatedText),
    [e.translatedText]
  ), [o, a] = I(r.fallbackHtml), s = j(
    () => mh(e, t),
    [e, t]
  );
  $(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Le(() => {
    const d = n.current;
    if (!d) return;
    const [f, g, y, m] = s.padding, p = Math.max(1, e.rect.width - m - g), w = Math.max(1, e.rect.height - f - y), v = yh(o, p, w, s);
    let b = Qt.get(v);
    if (b === void 0 && (b = ph(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      w,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Qt.set(v, b), Qt.size > gh)) {
      const S = Qt.keys().next().value;
      S !== void 0 && Qt.delete(S);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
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
function bh({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => uh(e, t, n, r),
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
        Yr,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const vh = yn(bh);
function wh({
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
        Yr,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: je(a.highlight.region),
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
const Sh = yn(wh), mi = 24, gt = mi * 2 + 4, dt = 24, kh = 4, Th = 6, Pt = (e) => e.left + e.width, wt = (e) => e.top + e.height;
function rn(e, t) {
  const n = Math.min(Pt(e), Pt(t)) - Math.max(e.left, t.left), r = Math.min(wt(e), wt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Qo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Pt(t) && r >= t.top && r <= wt(t);
}, Eh = (e) => e.height > 40 && e.height > e.width * 2.5;
function Mh(e, t, n) {
  if (!t.length || e.height < dt || e.width < n + 8) return null;
  const r = Math.max(...t.map(wt)), o = Pt(e) - 4 - n;
  for (const a of [r, wt(e) - 2]) {
    const s = Math.max(e.top, a - dt), i = { left: o, top: s, width: n, height: dt };
    if (!t.some((l) => rn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Ph(e, t) {
  const n = [], r = (a) => {
    const s = mi + kh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Pt(e), top: i, width: s, height: gt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: gt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - dt - 3, width: gt, height: dt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: wt(e), width: gt, height: dt + 3 } }), r(!0);
  const o = Mh(e, t, gt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Pt(e) - 4 - gt, top: e.top + o, width: gt, height: dt } }), n;
}
function Rh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((v) => v.width > 0 && v.height > 0 && !Eh(v)), i = s.filter((v) => Qo(v, t)), l = s.filter((v) => !Qo(v, t)), c = n.filter((v) => v !== t && rn(v, t) < t.width * t.height * 0.5), u = Ph(t, i).filter(({ box: v, overhang: b }) => {
    const S = b ? Th : 0;
    return v.left >= -S && Pt(v) <= r + S && v.top >= 0 && wt(v) <= o;
  }), d = ({ placement: v, tailTop: b }) => b === void 0 ? { placement: v } : { placement: v, tailTop: b }, f = ({ box: v }) => !l.some((b) => rn(v, b) > 0), g = u.filter((v) => v.placement !== "tail"), y = g.find((v) => f(v) && !c.some((b) => rn(v.box, b) > 0));
  if (y) return d(y);
  const m = g.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (m) return d(m);
  let p = null, w = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const b = l.reduce((S, k) => S + rn(v.box, k), 0);
    b < w && (p = v, w = b);
  }
  return p ? d(p) : { placement: "outside" };
}
function Ih(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - dt - 3 : wt(r);
  return t >= r.left - 4 && t <= r.left + gt + 4 && n >= a && n <= a + dt + 3;
}
const er = (e) => e.left + e.width, tr = (e) => e.top + e.height;
function xh(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > er(e) || d < e.top || d > tr(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, er(c)), i = Math.max(i, tr(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(er(e) + r, s + n) - l.left, l.height = Math.min(tr(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Nh(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Ah(e, t, n, r) {
  const [o, a] = I(null);
  return Le(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Nh(s) : [], l = je(t.highlight.region) === "figure", c = i.length && !l ? xh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Rh({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function _h({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = I(null), [i, l] = I(!1), [c, u] = I([]), [d, f] = I(""), [g, y] = I(""), [m, p] = I(!1), [w, v] = I(null), [b, S] = I([]), k = r.drafts, T = r.generation, P = N(async (M, E) => {
    if (e)
      try {
        u(zf(await e.fetchRevisions(M, E)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), v(null), S([]), y(""), !e || !t || !n) return;
    let M = !1;
    return l(!0), e.loadItem(t, n).then((E) => {
      if (M) return;
      const x = E == null ? void 0 : E.item;
      if (!x) throw new Error("找不到这一段的译文。");
      const C = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: W } = Of(x);
      s({ readerItemId: n, itemId: C, source: F, current: W }), f(k.get(n) ?? W);
    }).catch((E) => {
      M || v({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || l(!1);
    }), P(t, n), () => {
      M = !0;
    };
  }, [e, t, n, P]);
  const L = N((M) => {
    f(M), n && k.set(n, M);
  }, [n, k]), _ = N(async (M, E) => {
    if (!e || !a || m) return !1;
    const x = M ?? d;
    if (!x.trim()) return !1;
    p(!0), v(null), S([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: x,
        source: "user",
        reason: (E ?? g).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), F = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(F) && (T.current = F), k.delete(a.readerItemId), s({ ...a, current: x }), f(x), y(""), (C == null ? void 0 : C.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, x), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), P(t, a.readerItemId), !0;
    } catch (C) {
      const F = C;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (T.current = null), v({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), S(Wf(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, m, d, g, t, o, P, k, T]), O = N(() => {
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
    status: w,
    issues: b,
    save: _,
    discardDraft: O
  };
}
const pi = "reader-inline-edit";
function Lh({ text: e }) {
  const [t, n] = I("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = hi(e);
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
function $h({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = _h({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = I(!1), [u, d] = I(!1), f = A(null), g = Xf(e.rect, t), y = j(() => Vf(o), [o]), m = y.indexOf(s), { loaded: p } = i, w = i.saving || i.loading, v = n.blockedReason, b = !p || i.draft === p.current, { close: S, select: k } = n, T = N((M) => {
    const E = y[m + M];
    E && (k(E), a == null || a(E));
  }, [y, m, k, a]), P = N(() => {
    i.discardDraft(), S();
  }, [i, S]), L = N(async (M, E) => {
    await i.save(M, E) && S();
  }, [i, S]);
  $(() => {
    const M = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), T(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [T]), Le(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const E = g.mode === "inline" ? g.minHeight : 0;
    M.style.height = `${Math.max(E, M.scrollHeight + 2)}px`;
  }, [i.draft, p, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const _ = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
  return /* @__PURE__ */ R(we, { children: [
    g.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ R(
      "div",
      {
        className: `${pi} is-${g.mode}`,
        style: _,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": g.mode,
        onPointerDown: (M) => M.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((M) => !M),
              children: p.source
            }
          ) : null,
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            xs,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: w || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (M) => i.setDraft(M.target.value),
              onKeyDown: (M) => {
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), b || L()) : M.key === "Escape" && (M.preventDefault(), P());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Lh, { text: i.draft }) : null,
          /* @__PURE__ */ R("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Tt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: m <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(Wl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Tt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: m < 0 || m >= y.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(zn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ur,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: w || !!v || !p,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  M.key === "Enter" ? (M.preventDefault(), b || L()) : M.key === "Escape" && (M.preventDefault(), P());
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
                onClick: () => d((M) => !M),
                children: [
                  /* @__PURE__ */ h(Kl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: P, children: "取消" }),
            /* @__PURE__ */ h(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: w || !!v || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  L();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ h("li", { children: M }, M)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, E) => {
            const x = M.text === p.current, C = [Bf(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ R("li", { "data-block-edit-history": M.label, "data-current": x ? "true" : void 0, children: [
              /* @__PURE__ */ R("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ R("span", { children: [
                  C,
                  x ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                x ? null : /* @__PURE__ */ h(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: w || !!v,
                    onClick: () => {
                      L(M.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ea = 6e3;
function gi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function yi(e, t, n, r) {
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
function kn({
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
        const g = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), m = yi(n, g, r, y), p = s.current, w = p == null ? void 0 : p.getContext("2d");
        if (!p || !w) return;
        p.width = m.canvasWidth, p.height = m.canvasHeight, l({ status: "loading", cssHeight: m.cssHeight });
        const v = f.getViewport({ scale: m.scale, offsetX: m.offsetX, offsetY: m.offsetY }), b = f.render({ canvasContext: w, viewport: v });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: m.cssHeight });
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
const Ch = 1600, qn = { left: 0, top: 0, width: 1, height: 1 };
function bi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Dh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Oh(e, t, n = qn, r = Ch) {
  const o = await e.getPage(t), a = yi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, bi(s);
}
async function Fh(e, t = qn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), bi(s);
}
function zh(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function vi(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const en = /* @__PURE__ */ new Map(), Bh = 512;
function ta(e) {
  let t = en.get(e);
  if (!t && (t = gc(e, !1).then(vi), en.set(e, t), en.size > Bh)) {
    const n = en.keys().next().value;
    n !== void 0 && en.delete(n);
  }
  return t;
}
function Hh(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const na = "rgb(40, 110, 215)", Uh = 70, jh = 1400, Wh = 520, Kh = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Vh(e) {
  if (Kh() || typeof e.animate != "function") return;
  const t = Hh(e), n = Math.min(220, 1200 / Math.max(1, t.length));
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
function qh(e, t, n) {
  return !t || !n ? ta(e) : n(t).then((r) => vi(r) ?? ta(e));
}
function Jh({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), w = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of w) for (const b of v.lines) for (const S of b.items) "tex" in S && p.set(S.tex, S.svg);
    return [...p];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  $(() => {
    let p = !0;
    return Promise.all(u.map(async ([w, v]) => [w, await qh(w, v, s)])).then((w) => {
      p && f(new Map(w));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const g = Date.now() - o < 1500, y = A(null);
  $(() => {
    const p = y.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const w = [...p.querySelectorAll(".reader-layout-block")];
    for (const S of w) S.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), b = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const T = k.target;
        T.setAttribute("data-risen", "run"), b.unobserve(T);
        const P = T.querySelectorAll(".reader-layout-line").length, L = setTimeout(() => {
          v.delete(L), T.setAttribute("data-risen", "done");
        }, Math.min(P * Uh, jh) + Wh + 100);
        v.add(L);
      }
    }, { threshold: 0.2 });
    for (const S of w) b.observe(S);
    return () => {
      b.disconnect();
      for (const S of v) clearTimeout(S);
    };
  }, [a, e]);
  const m = (p) => {
    var w;
    `${((w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) || ""}`.trim() || Vh(p.currentTarget);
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
        e.erase.map((p, w) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: Xt(p.fill) }, `erase:${w}`)),
        e.covers.map((p, w) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: Xt(p.fill)
          },
          `${p.block}:${w}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((w) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: Xt(w.fill) }, `${p.id}:cover`)),
          ...p.rules.map((w, v) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: Xt(w.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, w) => {
          const v = Xt(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": w, color: v },
              children: p.lines.map((b, S) => /* @__PURE__ */ R("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? Xh(b, l).map(([k, T], P) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - p.fontSize * 0.9,
                    width: T - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${P}`
                )) : null,
                b.items.map((k, T) => {
                  const P = `${S}:${T}`;
                  if ("tex" in k) {
                    const L = d.get(k.tex);
                    if (!L) return null;
                    const _ = eu(k, b.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: _.y,
                        width: _.width,
                        height: _.height,
                        viewBox: L.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": b.baseline,
                        onClick: m,
                        dangerouslySetInnerHTML: { __html: L.inner }
                      },
                      P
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
                    P
                  );
                }),
                c ? Gh(b, c).map(({ mark: k, x0: T, x1: P }, L) => /* @__PURE__ */ R(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: b.baseline - p.fontSize * 0.9, width: P - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: P, y1: b.baseline + p.fontSize * 0.18, y2: b.baseline + p.fontSize * 0.18 })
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
function Xh(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Zr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(wi(e, s, s + n.length));
  return a;
}
function Zr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function wi(e, t, n) {
  const { starts: r } = Zr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Gh(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Zr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = wi(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Qr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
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
  const y = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), m = j(() => (S) => e.loadMath(S), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const w = d.data;
  if (!w) return null;
  const v = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ R(we, { children: [
    i && v ? /* @__PURE__ */ h(kn, { pdf: i, page: v, region: qn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Jh,
      {
        page: w,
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
const Si = bn(null), ki = bn(null);
function Yh({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Si.Provider, { value: e, children: /* @__PURE__ */ h(ki.Provider, { value: t, children: n }) });
}
function Ze() {
  return Et(Si);
}
function eo() {
  return Et(ki);
}
const Ti = 1.414;
function Zh({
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
  showLiveTranslation: w = r === "source",
  liveTranslationMissing: v = !1
}) {
  var be, le;
  const b = Ze(), S = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, T = k == null ? void 0 : k.pendingEdits, P = b == null ? void 0 : b.editBlock, L = (b == null ? void 0 : b.findTerm) || "", _ = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", O = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, M = !!(O != null && O.source.pages.has(e)), E = b == null ? void 0 : b.textMarks, x = j(
    () => E ? ({ str: H }) => $f(H, E(H), L) : L ? ({ str: H }) => nn(H, L) : void 0,
    [L, E]
  ), C = A(l ?? Ti), [F, W] = I(C.current);
  $(() => {
    l != null && Math.abs(l - C.current) >= 1e-3 && (C.current = l, W(l));
  }, [l]);
  const q = A(u);
  q.current = u;
  const se = A(null), he = A((H) => {
    var ee;
    se.current = H, (ee = q.current) == null || ee.call(q, H);
  }).current, de = A(null), me = A(`${t}@${n}`);
  Le(() => {
    const H = `${t}@${n}`;
    me.current !== H && (me.current = H, o && em(se.current, de.current));
  }, [o, n, t]), $(() => {
    o || nr(de.current);
  }, [o]), $(() => () => nr(de.current), []);
  const X = Math.max(120, Math.floor(t * F)), ce = Math.max(X, Math.ceil(s || 0)), Me = at(d, t, X), re = j(
    () => Yf(f, t, X),
    [X, f, t]
  ), [te, Ie] = I(null), fe = typeof y == "function", oe = fe ? g ?? null : te, Ne = (H) => {
    fe ? H !== (g ?? null) && (y == null || y(H)) : Ie((ee) => ee === H ? ee : H);
  }, B = j(
    () => re.find((H) => H.itemId === oe) || null,
    [oe, re]
  ), J = r === "translated" && ((be = k == null ? void 0 : k.target) == null ? void 0 : be.itemId) || "", G = j(
    () => J && re.find((H) => H.itemId === J) || null,
    [J, re]
  ), ie = Ah(se, o ? B : null, re, t), pe = (H) => {
    var Ae, Qe, Fe, Je;
    if (H.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      Ne(null);
      return;
    }
    if (H.buttons !== 0) {
      Ne(null);
      return;
    }
    if ((Qe = (Ae = H.target) == null ? void 0 : Ae.closest) != null && Qe.call(Ae, `.${fi}`) || (Je = (Fe = H.target) == null ? void 0 : Fe.closest) != null && Je.call(Fe, `.${pi}`)) return;
    const ee = H.currentTarget.getBoundingClientRect(), ye = H.clientX - ee.left, Pe = H.clientY - ee.top;
    if (Ih(ie, ye, Pe)) return;
    const $e = Zo(re, ye, Pe);
    Ne(($e == null ? void 0 : $e.itemId) || null);
  }, ue = (H) => {
    if (H.pointerType === "mouse") return;
    const ee = H.currentTarget.getBoundingClientRect(), ye = Zo(
      re,
      H.clientX - ee.left,
      H.clientY - ee.top
    );
    Ne((ye == null ? void 0 : ye.itemId) || null);
  }, ne = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(C.current - H) < 1e-3 || (C.current = H, W(H), c == null || c(e, H));
  };
  return /* @__PURE__ */ R(
    "div",
    {
      ref: he,
      [Ee]: e,
      [Se]: r,
      [Vn]: X,
      className: Vr,
      onPointerMoveCapture: pe,
      onPointerDown: ue,
      onDoubleClick: (H) => {
        const ee = b == null ? void 0 : b.zoomBlock;
        !ee || b != null && b.pointerTaken || !B || je(B.highlight.region) === "figure" && (H.preventDefault(), ee(B.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && Ne(null);
      },
      style: {
        width: t,
        height: ce,
        minHeight: ce
      },
      children: [
        o ? /* @__PURE__ */ h(
          Rl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !M,
            customTextRenderer: x,
            renderAnnotationLayer: !1,
            className: Vs,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Hn,
                style: { width: t, height: X }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const ee = H.getViewport({ scale: 1 });
                if (ee.width > 0) {
                  const ye = ee.height / ee.width;
                  ne(ye);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              nr(de.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Hn,
            style: { width: t, height: X },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: de, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        Me ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: Me,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && w ? /* @__PURE__ */ h(
          vh,
          {
            layoutPage: m,
            pageState: p,
            width: t,
            height: X
          }
        ) : null,
        o && w && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(Sh, { targets: re, edits: T, width: t, excludeId: G == null ? void 0 : G.itemId }) : null,
        o && G && k ? /* @__PURE__ */ h(
          $h,
          {
            target: G,
            page: { width: t, height: X },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: re.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && O && M ? /* @__PURE__ */ h(
          Qr,
          {
            source: O.source,
            page: e,
            width: t,
            height: X,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: L,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (le = b == null ? void 0 : b.pageLayers) == null ? void 0 : le.map((H) => /* @__PURE__ */ h(Kn, { children: H.render({ page: e, width: t, height: X, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ h(
          lh,
          {
            target: o && !(b != null && b.pointerTaken) && (B == null ? void 0 : B.itemId) !== (G == null ? void 0 : G.itemId) ? B : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: B && (S == null ? void 0 : S.get(B.itemId)) || 0,
            onEdit: P,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: ie == null ? void 0 : ie.rect,
            placement: ie == null ? void 0 : ie.placement,
            tailTop: ie == null ? void 0 : ie.tailTop
          }
        )
      ]
    }
  );
}
const Qh = yn(Zh);
function em(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function nr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const rr = 5, tm = "120% 0px", nm = 120, rm = "25% 0px";
let ra = 1;
const oa = /* @__PURE__ */ new WeakMap();
function om(e) {
  if (!e) return 0;
  const t = oa.get(e);
  if (t) return t;
  const n = ra;
  return ra += 1, oa.set(e, n), n;
}
function am() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const sm = Ml(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: a = !0,
    emptyLabel: s = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    spread: c = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: g,
    onDocument: y,
    onLoadError: m,
    onNumPagesChange: p,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: b = null,
    hoveredRegionId: S = null,
    onHoverRegion: k,
    liveTranslation: T,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: L = "",
    paneAction: _
  }, O) {
    Os();
    const { file: M, loading: E, error: x } = $c(n, r), C = `${n}\0${om(M)}`, F = A(C);
    F.current = C;
    const W = j(() => {
      const U = Ic(M);
      return U ? "ranged" in U ? { range: Ds(U.ranged) } : U : null;
    }, [M, n]), [q, se] = I(0), [he, de] = I(""), [me, X] = I(null), [ce, Me] = I(480), re = A(null), te = A(0), Ie = j(() => am(), []), fe = j(() => ({
      cMapUrl: Kt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Kt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Cs,
      disableAutoFetch: !0
    }), []);
    Or(O, () => me, [me]), $(() => {
      const U = (z) => {
        te.current = z, Me(z);
      }, Z = (z) => {
        const K = $u(z, te.current);
        if (K !== "ignore") {
          if (re.current && clearTimeout(re.current), K === "immediate") {
            U(z);
            return;
          }
          re.current = setTimeout(() => U(z), Ys);
        }
      }, Y = !!(l && l >= 80);
      Z(Y ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const D = !Y && i && typeof ResizeObserver < "u" ? new ResizeObserver((z) => {
        var K, Q;
        Z(((Q = (K = z[0]) == null ? void 0 : K.contentRect) == null ? void 0 : Q.width) ?? i.clientWidth);
      }) : null;
      return D && i && D.observe(i), () => {
        D == null || D.disconnect(), re.current && clearTimeout(re.current);
      };
    }, [l, i, a]);
    const oe = j(
      () => Au(ce, o),
      [ce, o]
    ), [Ne, B] = I(() => /* @__PURE__ */ new Map()), [J, G] = I(() => /* @__PURE__ */ new Set()), [ie, pe] = I(() => /* @__PURE__ */ new Set()), ue = A(/* @__PURE__ */ new Map()), ne = A(null), be = A(null), [le, H] = I(() => /* @__PURE__ */ new Set()), ee = A(/* @__PURE__ */ new Map()), ye = N((U, Z) => {
      B((Y) => {
        if (Y.get(U) === Z) return Y;
        const ae = new Map(Y);
        return ae.set(U, Z), ae;
      });
    }, []), Pe = N((U, Z) => {
      const Y = ue.current, ae = Y.get(U), D = [ne.current, be.current];
      if (ae)
        for (const z of D)
          try {
            z == null || z.unobserve(ae);
          } catch {
          }
      if (Z) {
        Y.set(U, Z);
        for (const z of D)
          try {
            z == null || z.observe(Z);
          } catch {
          }
      } else
        Y.delete(U);
    }, []), $e = A(/* @__PURE__ */ new Map()), Ae = N((U) => {
      const Z = $e.current;
      let Y = Z.get(U);
      return Y || (Y = (ae) => Pe(U, ae), Z.set(U, Y)), Y;
    }, [Pe]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = ee.current, Z = new IntersectionObserver(
        (Y) => {
          const ae = [], D = [];
          for (const z of Y) {
            const K = z.target, Q = jn(K);
            Number.isFinite(Q) && (z.isIntersecting ? ae : D).push(Q);
          }
          if ((ae.length || D.length) && G((z) => {
            let K = null;
            for (const Q of ae)
              z.has(Q) || (K = K || new Set(z), K.add(Q));
            for (const Q of D)
              z.has(Q) && (K = K || new Set(z), K.delete(Q));
            return K || z;
          }), ae.length) {
            for (const z of ae) {
              const K = U.get(z);
              K && (clearTimeout(K), U.delete(z));
            }
            pe((z) => {
              let K = null;
              for (const Q of ae)
                z.has(Q) || (K = K || new Set(z), K.add(Q));
              return K || z;
            });
          }
          for (const z of D)
            U.has(z) || U.set(z, setTimeout(() => {
              U.delete(z), pe((K) => {
                if (!K.has(z)) return K;
                const Q = new Set(K);
                return Q.delete(z), Q;
              });
            }, nm));
        },
        { root: i, rootMargin: tm, threshold: 0 }
      );
      ne.current = Z;
      for (const Y of ue.current.values())
        try {
          Z.observe(Y);
        } catch {
        }
      return () => {
        Z.disconnect(), ne.current === Z && (ne.current = null);
        for (const Y of U.values()) clearTimeout(Y);
        U.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const U = new IntersectionObserver(
        (Z) => {
          H((Y) => {
            let ae = null;
            for (const D of Z) {
              const z = jn(D.target);
              !Number.isFinite(z) || D.isIntersecting === Y.has(z) || (ae = ae || new Set(Y), D.isIntersecting ? ae.add(z) : ae.delete(z));
            }
            return ae || Y;
          });
        },
        { root: i, rootMargin: rm, threshold: 0 }
      );
      be.current = U;
      for (const Z of ue.current.values())
        try {
          U.observe(Z);
        } catch {
        }
      return () => {
        U.disconnect(), be.current === U && (be.current = null);
      };
    }, [i]);
    const Qe = !!i && typeof IntersectionObserver < "u";
    Le(() => {
      se(0), de(""), G(/* @__PURE__ */ new Set()), pe(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), ue.current.clear();
      const U = ee.current;
      for (const Z of U.values()) clearTimeout(Z);
      U.clear(), p == null || p(0, t);
    }, [C, p, t]);
    const Fe = N(
      (U) => {
        if (F.current !== C) return;
        const Z = U.numPages;
        se(Z), de(""), p == null || p(Z, t), f == null || f({ numPages: Z, pane: t }), y && typeof U.getPage == "function" && y(U, t), g && typeof U.getOutline == "function" && wf(U).then((Y) => {
          F.current === C && g(Y, t);
        }, () => {
        });
      },
      [C, f, g, y, p, t]
    ), Je = N(
      (U) => {
        if (F.current !== C) return;
        const Z = (U == null ? void 0 : U.message) || "PDF 解析失败";
        de(Z), se(0), p == null || p(0, t), m == null || m(U, t);
      },
      [C, m, p, t]
    ), ze = j(
      () => q > 0 ? Array.from({ length: q }, (U, Z) => Z + 1) : [],
      [q]
    );
    $(() => {
      typeof IntersectionObserver < "u" || pe(new Set(ze));
    }, [ze]);
    const Ce = j(
      () => ot(w, b, t),
      [w, b, t]
    ), We = j(() => {
      const U = /* @__PURE__ */ new Map();
      for (const Z of v) {
        const Y = ot(Z, b, t);
        if (!Y) continue;
        const ae = U.get(Y.box.page) || [];
        ae.push(Y), U.set(Y.box.page, ae);
      }
      return U;
    }, [t, b, v]), Be = j(() => {
      const U = /* @__PURE__ */ new Set();
      if (!S) return U;
      for (const [Z, Y] of We)
        Y.some((ae) => ae.itemId === S) && U.add(Z);
      return U;
    }, [S, We]), He = j(() => {
      if (q === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(ze);
      if (J.size === 0) {
        const ae = Math.min(q, rr * 2 + 1);
        return new Set(Array.from({ length: ae }, (D, z) => z + 1));
      }
      const Z = /* @__PURE__ */ new Set(), Y = c === "off" ? rr : rr * 2;
      for (const ae of J)
        for (let D = -Y; D <= Y; D++) {
          const z = ae + D;
          z >= 1 && z <= q && Z.add(z);
        }
      return Z;
    }, [q, ze, i, a, J, c]), Ue = !n || !!x || !!he, it = n && (x || he) || s;
    return /* @__PURE__ */ R(
      "section",
      {
        ref: X,
        className: `reader-panel ${vn}${a ? "" : " is-hidden"}`,
        [Se]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          _ ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: _ }) : null,
          L ? /* @__PURE__ */ R("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: L })
          ] }) : null,
          Ue && !E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: it }) : null,
          E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          W && !x ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${oe}px` },
              children: /* @__PURE__ */ h(
                Il,
                {
                  file: W,
                  loading: null,
                  error: null,
                  options: fe,
                  onLoadSuccess: Fe,
                  onLoadError: Je,
                  className: "reader-react-pdf-document",
                  children: ze.map((U) => {
                    if (He.has(U))
                      return /* @__PURE__ */ h(
                        Qh,
                        {
                          pane: t,
                          pageNumber: U,
                          width: oe,
                          devicePixelRatio: Ie,
                          active: ie.has(U),
                          textLayer: !Qe || le.has(U),
                          syncedMinHeight: (u == null ? void 0 : u.get(U)) || 0,
                          onMetrics: d,
                          cachedAspect: Ne.get(U),
                          onAspectChange: ye,
                          sentinelRef: Ae(U),
                          regionHighlight: (Ce == null ? void 0 : Ce.box.page) === U ? Ce : null,
                          regionTargets: We.get(U),
                          hoveredRegionId: S && Be.has(U) ? S : null,
                          onHoverRegion: k,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(U - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(U - 1),
                          showLiveTranslation: P,
                          liveTranslationMissing: jd(T, U - 1)
                        },
                        `${t}-${U}`
                      );
                    const Y = Ne.get(U) ?? Ti, ae = Math.max(120, Math.floor(oe * Y)), D = Math.max(ae, Math.ceil((u == null ? void 0 : u.get(U)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ae(U),
                        [Ee]: U,
                        [Se]: t,
                        [Vn]: ae,
                        className: `${Vr} is-placeholder`,
                        style: {
                          width: oe,
                          height: D,
                          minHeight: D
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Hn,
                            style: { width: oe, height: ae },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${U}`
                    );
                  })
                },
                C
              )
            }
          ) : null
        ]
      }
    );
  }
), aa = yn(sm), im = 2e3, lm = 6, cm = 500, sa = "reader-react-resizing";
function um(e, t) {
  const n = A(null), r = A(null);
  Le(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = dm(e), k = Ht(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, g = f, y = 0, m = c;
    const p = /* @__PURE__ */ new WeakMap(), w = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const T of S) {
        const P = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== P && (k = !0), p.set(T.target, P);
      }
      k && Mt(e, l, "auto", i);
    }), v = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), w == null || w.disconnect(), e.classList.remove(sa);
      for (const k of ia) e.removeEventListener(k, v);
      ((S = r.current) == null ? void 0 : S.stop) === v && (r.current = null);
    }, b = () => {
      Mt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === g ? y + 1 : 0, g = S;
      const k = performance.now() - m;
      y >= lm && (S !== f || k > cm) || k > im ? v() : u = requestAnimationFrame(b);
    };
    for (const S of ia) e.addEventListener(S, v, { passive: !0 });
    for (const S of Array.from(e.children)) w == null || w.observe(S);
    e.classList.add(sa), r.current = { ...s, stop: v }, d = setTimeout(() => {
      d = null, m = performance.now(), f = e.scrollHeight, g = f, y = 0, u = requestAnimationFrame(b);
    }, Ys);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function dm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ee}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Se) || null;
  }
  return null;
}
const ia = ["wheel", "touchstart", "keydown", "pointerdown"];
function fm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function hm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(vn)) && ((n = e.hasAttribute) != null && n.call(e, Se)));
}
function mm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!hm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${vn}[${Se}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = fm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function pm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function gm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const la = 12;
function to(e) {
  return Array.from(e.querySelectorAll(`.${vn}[${Se}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function ym(e) {
  const t = e.getBoundingClientRect();
  return to(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Se) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function bm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function vm(e, t) {
  return e ? to(e).find((n) => n.getAttribute(Se) === t) ?? null : null;
}
function wm({ shellEl: e }) {
  const [t, n] = I([]), r = A(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = ym(e);
      n((i) => bm(i, s) ? i : s);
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
        for (const d of to(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(Sm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Sm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - la * 2), r = pm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const g = vm(t, e.pane);
    g && (g.scrollLeft = f);
  }, s = (f) => {
    var g, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (g = f.currentTarget).setPointerCapture) == null || y.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || a(g.startScroll + gm(e, n, r.size, f.clientX - g.startX));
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
function Ei(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function km(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Tm({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Ei(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Fr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Vl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(ql, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ca({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = km(t), a = [e === "compare" ? "对比" : "正在读", r, Ei(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ R("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Em({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = I({ source: null, translated: null });
  return Le(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Se}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Se}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ R("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(ca, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(ca, { role: "reading", ...n }) }) : null
  ] });
}
const Mm = () => () => {
}, ua = () => null;
function Pm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Rm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Im(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function xm(e) {
  const t = Ze(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, g = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, y = i ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, b = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, k = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, P = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", L = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, _ = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, O = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, x = t == null ? void 0 : t.onPdfDocument, C = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), F = e.regions ?? (t == null ? void 0 : t.regions) ?? [], W = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [se, he] = I(null), de = Nt(
    q ? q.subscribe : Mm,
    q ? () => q.get().itemId : ua,
    q ? () => q.get().itemId : ua
  ), me = q ? de : se, X = N((te) => {
    q ? q.set(te, "pdf") : he(te);
  }, [q]), ce = Pm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), re = Number.isFinite(m) && m > 0 ? Rm(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ce.compareMode && y === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth
  ) : null;
  return um(f, re), mm(f, ce.compareMode), /* @__PURE__ */ R(
    "div",
    {
      ref: d,
      className: Ks,
      "data-reader-region-count": F.length,
      "data-reader-structured-region-count": F.filter(ps).length,
      "data-reader-metadata-ready": W ? "true" : "false",
      children: [
        /* @__PURE__ */ R(
          "main",
          {
            className: `${Ws} reader-mode-${ce.mode}`,
            "data-reader-mode": ce.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              w ? /* @__PURE__ */ h(
                aa,
                {
                  pane: "source",
                  url: k,
                  preloadedFile: L,
                  userZoom: g,
                  visible: ce.showSource,
                  scrollRoot: f,
                  pageWidthOverride: re,
                  spread: y,
                  rowHeights: ce.compareMode ? p : void 0,
                  onMetrics: O,
                  emptyLabel: b ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: M,
                  onOutline: S ? void 0 : E,
                  onDocument: S ? void 0 : x,
                  activeRegion: C,
                  regions: (S == null ? void 0 : S.regions) ?? F,
                  readerMetadata: W,
                  hoveredRegionId: me,
                  onHoverRegion: X,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Im(o) : "",
                  paneAction: u && ce.showTranslated ? /* @__PURE__ */ R(we, { children: [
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
                aa,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: _,
                  userZoom: g,
                  visible: ce.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: re,
                  spread: y,
                  rowHeights: ce.compareMode ? p : void 0,
                  onMetrics: O,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: M,
                  onOutline: T ? void 0 : E,
                  onDocument: T ? void 0 : x,
                  activeRegion: C,
                  regions: F,
                  readerMetadata: W,
                  hoveredRegionId: me,
                  onHoverRegion: X,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                T ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ h(wm, { shellEl: f }),
        S ? /* @__PURE__ */ h(Em, { shellEl: f, left: S.left, right: S.right }) : null
      ]
    }
  );
}
const Nm = 72, In = 1500, Am = 2e3, _m = 1200;
function Lm(e, t) {
  return e - t < Nm;
}
function $m(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Cm(e, t) {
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
      k.pointerType !== "touch" && (Lm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(In)));
    }, y = () => {
      a.current && (a.current = !1, l(In));
    }, m = (k) => {
      s.current = k.target instanceof Element && $m(k.target), s.current && (i(), r(!0));
    }, p = (k) => {
      var L;
      const T = k.relatedTarget;
      if (T instanceof Node && ((L = e.current) != null && L.contains(T))) return;
      const P = s.current;
      s.current = !1, P && !a.current && l(In);
    }, w = () => {
      a.current || (r(!0), l(In));
    }, v = () => {
      s.current = !1;
    }, b = e.current;
    return l(Am), b == null || b.addEventListener("focusin", m), b == null || b.addEventListener("focusout", p), b == null || b.addEventListener("pointerdown", v), u.addEventListener("scroll", w, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", m), b == null || b.removeEventListener("focusout", p), b == null || b.removeEventListener("pointerdown", v), u.removeEventListener("scroll", w, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(_m)));
  }, [t, l]), n;
}
const Dm = [
  { id: "source", label: "原文", Icon: bs },
  { id: "compare", label: "对照", Icon: vs },
  { id: "translated", label: "译文", Icon: ws }
];
function Om(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Fm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function zm(e) {
  const t = Ze(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Om(a.state) : "", c = A(null), u = Cm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ R("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ R("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Dm.map(({ id: d, label: f, Icon: g }) => {
          const y = n === d, m = Fm({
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
                children: /* @__PURE__ */ h(g, { ...xe, "aria-hidden": !0 })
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
                /* @__PURE__ */ h(Jl, { ...xe, "aria-hidden": !0 }),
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
                /* @__PURE__ */ h(Xl, { ...xe, "aria-hidden": !0 }),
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
              /* @__PURE__ */ h(Gl, { ...xe, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Mi = [];
function Bm() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Mi;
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
function Hm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Um(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function jm(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Wm(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Km(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Vm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function qm(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Jn = bn(null), Pi = bn(null);
function Jm({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Jn.Provider, { value: r, children: n });
}
function St() {
  const e = Et(Jn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Xm = () => () => {
}, fa = () => Mi;
function Gm(e) {
  return Nt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Ri() {
  var t;
  const e = (t = Et(Jn)) == null ? void 0 : t.store;
  return Nt((e == null ? void 0 : e.subscribe) ?? Xm, (e == null ? void 0 : e.getSnapshot) ?? fa, (e == null ? void 0 : e.getSnapshot) ?? fa);
}
function At(e) {
  var a;
  const t = (a = Et(Jn)) == null ? void 0 : a.store, n = Et(Pi);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Ym extends Pl {
  constructor() {
    super(...arguments);
    Eo(this, "state", { failed: !1 });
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
const Zm = yn(function({ extensions: t }) {
  return /* @__PURE__ */ h(we, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Ym, { id: n, children: /* @__PURE__ */ h(Qm, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Qm({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Pi.Provider, { value: r, children: n });
}
function ep({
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
const ha = 5e4, tp = 2e4;
function or(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function A0(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function np(e, t = null) {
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
function rp(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ii(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function _0(e, t) {
  var r;
  const n = Ii(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function L0(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function op(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? ap(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function ap(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function sp(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = op(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: rp(o.selection, n),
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
function ip(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: or(e.question.text, ha), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: or(e.answer.text, ha),
      thought: e.answer.thought ? or(e.answer.thought, tp) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function lp(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function cp(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function up(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function dp(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const sn = "draft";
function ar(e) {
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
function fp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [a, s] = I(null), [i, l] = I(null), [c, u] = I(""), d = A(t);
  d.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let v = !0;
    return e.list(t).then(
      (b) => {
        v && o(ar(b));
      },
      (b) => {
        v && u(b instanceof Error ? b.message : String(b));
      }
    ), () => {
      v = !1;
    };
  }, [e, t, n]);
  const f = (v) => {
    throw u(v instanceof Error ? v.message : String(v)), v;
  }, g = N(async (v, b, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: v, body: b, ...S ? { source: S } : {} }).catch(f);
    return o((T) => ar([...T.filter((P) => P.id !== k.id), k])), k;
  }, [e]), y = N(async (v, b) => {
    if (!e) return;
    if (v === sn) {
      if (!i) return;
      const k = await g(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, v, { body: b }).catch(f);
    o((k) => ar(k.map((T) => T.id === S.id ? S : T))), s({ id: S.id, editing: !1 });
  }, [e, i, g]), m = N(async (v) => {
    if (v === sn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, v).catch(f), o((b) => b.filter((S) => S.id !== v)), s((b) => (b == null ? void 0 : b.id) === v ? null : b));
  }, [e]), p = N((v) => {
    l(v), s({ id: sn, editing: !0 });
  }, []), w = N(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: g, save: y, remove: m, startDraft: p, close: w };
}
function hp(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function mp(e, t, n) {
  var o;
  const r = Ii(e);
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
function pp({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Br, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function gp({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ h(Br, { size: 13, "aria-hidden": !0 }),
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
function yp({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ h("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: hn(n.body, 120), children: [
    /* @__PURE__ */ h("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ h("span", { className: "reader-notes-title", children: hn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ h("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let xn = null;
function bp() {
  return xn || (xn = import("marked").catch((e) => {
    throw xn = null, e;
  })), xn;
}
function vp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function wp(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, vp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Sp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function kp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Sp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Tp({ body: e, onCite: t }) {
  const n = A(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await bp(), { text: s, slots: i } = Ns(kp(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await As(l, i) : l;
        o && wp(r, c, "");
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
function Ep({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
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
          /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(st, { size: 13, "aria-hidden": !0 }) })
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
        ] }) : e ? /* @__PURE__ */ R(we, { children: [
          /* @__PURE__ */ h(Tp, { body: e.body, onCite: a }),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Yl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ h("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ h(V, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ h(V, { variant: "danger", size: "sm", pending: c, onClick: () => void g(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ h(Hr, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Zl, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Mp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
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
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: g, editing: !d }),
          children: /* @__PURE__ */ h(Ss, { size: 12, "aria-hidden": !0 })
        }
      ),
      y && (s || !a || a === f.pane) ? /* @__PURE__ */ h(Ep, { note: d, anchor: f, editing: ((p = e.open) == null ? void 0 : p.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, g);
  }) });
}
function xi([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Pp(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Ni(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => xi(o, t));
}
function Rp(e, t, n = 0.06) {
  var y, m;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, w) => p - w), s = (m = e.sentenceBoxes) != null && m.length ? a[Math.floor(a.length / 2)] : 0;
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
function Ip(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const xp = 4200, Np = 314, Ap = 1.1;
function _p(e) {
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
function Lp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Rp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Np, Math.round(a.width * r.width * Ap));
  return /* @__PURE__ */ R("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(kn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Ni(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Ip(i, a) }, l))
  ] });
}
function $p({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = A(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return $(() => {
    var c;
    if (!s) return;
    const i = (c = a.current) == null ? void 0 : c.querySelector("span"), l = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(l);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, l) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, l)) }, e.serial);
}
function Cp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [l, c] = I(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var S, k;
    const b = v.itemId ? n.find((T) => T.itemId === v.itemId) : null;
    return ((S = ot(b, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((T) => T.page === v.page)) ?? null;
  };
  const g = A(() => null);
  g.current = (v, b) => {
    const S = v.itemId ? n.find((P) => P.itemId === v.itemId) : null, k = ot(S, r, "translated"), T = k && k.box.page === b ? at(k, 1, 1) : null;
    return T ? [T] : null;
  };
  const y = N(async (v) => {
    const b = f.current(v);
    if (b || !v.page || !a) return b;
    const S = v.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  $(() => {
    if (!l) return;
    const v = setTimeout(() => c(null), xp);
    return () => clearTimeout(v);
  }, [l]), $(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const m = N((v) => {
    const b = Pp(v, s);
    if (!b) return;
    const { pane: S, page: k } = b;
    o(k, S, "出处");
    const T = Date.now();
    if (S === "translated") {
      const P = g.current(v, k);
      P ? c({ pane: S, page: k, boxes: P, serial: T }) : y(v).then((L) => c({ pane: S, page: k, boxes: L && v.blockBox ? [xi(v.blockBox, L)] : [], serial: T }));
      return;
    }
    y(v).then((P) => c({ pane: S, page: k, boxes: Ni(v, P), serial: T }));
  }, [o, y, s]), p = N(async (v) => {
    let b = i.current.get(v);
    !b && u && t && ([b] = await u(t, [v]).catch(() => []), b && i.current.set(v, b)), b && m(b);
  }, [u, t, m]);
  return { citations: j(() => u && t ? {
    resolve: async (v) => {
      const b = await u(t, v);
      for (const S of b) i.current.set(S.ref, S);
      return b.map(_p);
    },
    open: (v) => {
      const b = i.current.get(v.ref);
      b && m(b);
    },
    preview: a ? (v) => {
      const b = i.current.get(v.ref);
      return b != null && b.page ? /* @__PURE__ */ h(Lp, { pdf: a, citation: b, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, m, a, y]), flash: l, openRef: u && t ? p : null };
}
const Dp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ma = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Op(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Dp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Fp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Fp(e) {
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
const zp = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function pa(e) {
  return zp.test(e);
}
function Bp(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Hp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (pa(l.text) || Bp(l.text));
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
function Up(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? ga(s) : null;
    i && jp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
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
function jp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const kr = ".textLayer, .reader-layout-page, .reader-html-page", Nn = ".reader-layout-page", ya = "svg.reader-layout-math";
function Tr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Wp(e) {
  var t, n;
  return ((t = Tr(e.startContainer)) == null ? void 0 : t.closest(kr)) ?? ((n = Tr(e.endContainer)) == null ? void 0 : n.closest(kr)) ?? null;
}
const Kp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Vp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function qp(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ya}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, g;
    if (c.matches(ya))
      u = `$${c.getAttribute("data-tex") || ""}$`, g = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const m = c.textContent || "", p = c.firstChild;
      let w = 0, v = m.length;
      p && p === e.startContainer && (w = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = m.slice(w, v), g = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, w > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && g !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const m = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > m * 0.2 && Kp.test(n) && Vp.test(u) && (n += " ");
    }
    n += u, r = g, o = y, a = f;
  }
  return n;
}
function Jp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Tr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Nn)) ?? (n != null && n.querySelector(Nn) ? n : null);
  if (r) {
    const o = r.matches(Nn) ? [r] : [...r.querySelectorAll(Nn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => qp(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ai(e) {
  return Op(Jp(e));
}
const Xp = 4e3;
function Gp(e, t, n) {
  if (e.length) {
    const o = Sf(e, n), a = o ? ci(e).find((s) => s.id === o) : null;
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
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ee}]`)) ?? null;
  return r ? { text: Ai(e).slice(0, Xp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function _i(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = ot(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = at(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Yp({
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
  const l = Number(e.getAttribute(Ee)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Se) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? _i(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: Gp(s, a, (g == null ? void 0 : g.source.page) ?? l),
    point: d
  };
}
const Zp = 50, Er = 1, Qp = 200;
function eg(e, t) {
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
const tg = 8;
function Sa(e, t) {
  const n = va(e), r = va(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = wa(n.chars, r, !1), s = wa(n.chars, r, !0), i = Math.min(tg, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function ka(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function ng(e, t, n, r, o, a = 0) {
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
      const m = i < f ? f - i : i > y ? i - y : 0, p = s < d ? d - s : s > g ? s - g : 0, w = m * 4 + p;
      (!l || w < l.distance) && (l = { index: u.index, distance: w });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function rg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Er), a = Math.min(r, n[1] + Er);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function og(e, t, n) {
  if (e.selection) {
    const s = Sa(e.sourceText, e.selection);
    if (s) return ka(t, s, "source");
    const i = t.every((l) => l.translated) ? Sa(e.translatedText, e.selection) : null;
    return i ? ka(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = ng(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const ag = 1200;
function sg(e, t, n = ag) {
  return Promise.race([ig(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function ig(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Qp) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || ps(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Er || i > Zp || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, m) => `${e.itemId}#${m + 1}`), c = eg(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = ot(a, o, e.pane), f = d ? at(d, 1, 1) : null, g = og(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return g ? rg(e, u, g) : e;
  } catch {
    return e;
  }
}
function lg(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ee}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ee)) || 0, i = (o.closest(`[${Se}]`) ?? o).getAttribute(Se) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function cg({ onDone: e, onCancel: t }) {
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
      return lg(l, c);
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
        const d = Dh(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const ug = 50, Li = 2, sr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function dg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ta(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function fg({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = I(!1), [i, l] = I(sr), [c, u] = I(!1), [d, f] = I(""), [g, y] = I("idle"), [m, p] = I(null), [w, v] = I(0), [b, S] = I([]), k = N((B) => {
    p(B), S([]);
  }, []), T = N((B) => S((J) => [...J, B].slice(-Li)), []), [P, L] = I(() => /* @__PURE__ */ new Map()), _ = A(/* @__PURE__ */ new Set()), O = A(/* @__PURE__ */ new Map()), M = (B) => {
    if (!B) return null;
    const J = O.current.get(B);
    return J || (E.current.records.some((G) => G.message_id === B) ? B : null);
  }, E = A(i);
  E.current = i;
  const x = A(t);
  x.current = t;
  const C = A(0), F = N(async (B, J, G, ie = []) => {
    if (!r) return;
    const pe = await r.messages(B.conversation_id, { limit: ug, ...G ? { beforeSeq: G } : {} }), ue = [...pe.messages, ...ie];
    C.current += 1;
    const ne = {
      conversation: B,
      main: J ?? B,
      records: ue,
      compactions: pe.compactions || [],
      hasMore: pe.has_more,
      key: `${B.conversation_id}:${C.current}`,
      initial: sp(ue, pe.compactions || [], x.current.documentId)
    };
    E.current = ne, l(ne);
  }, [r]), W = N(async () => {
    s(!0);
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived")) {
      u(!0), f("");
      try {
        const J = await r.main(x.current.documentId || void 0);
        await F(J, J);
      } catch (J) {
        f(J instanceof Error ? J.message : String(J));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), q = N((B) => {
    k(B), W();
  }, [W]), se = A(t.documentId);
  $(() => {
    se.current !== t.documentId && (se.current = t.documentId, E.current = sr, l(sr), k(null), L(/* @__PURE__ */ new Map()), O.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const he = N(async () => {
    const B = E.current, J = B.records[0];
    if (!(!B.conversation || !J || !B.hasMore)) {
      u(!0);
      try {
        await F(B.conversation, B.main, J.seq, B.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), de = N(async (B) => {
    const J = () => E.current.records.some((G) => G.message_id === B);
    for (let G = 0; G < 20 && !J() && E.current.hasMore; G += 1) await he();
    for (const [G, ie] of O.current) if (ie === B) return G;
    return J() ? B : null;
  }, [he]), me = N(async (B) => {
    const G = E.current.conversation;
    if (!r || !G) return;
    for (const le of B.memoryIds) _.current.add(le);
    let ie = B.memoryIds;
    if (!ie.length && o && B.startedAt) {
      const le = cp(
        await o.list({ source_conversation_id: G.conversation_id, created_after: lp(B.startedAt) }).catch(() => []),
        _.current
      );
      for (const ee of le) _.current.add(ee.id);
      ie = le.map((ee) => ee.id);
      const H = B.answerId;
      le.length && H && L((ee) => new Map(ee).set(H, le));
    }
    const pe = ip({ ...B, memoryIds: ie }, x.current.documentId, dg(), M(B.editedFrom));
    let ue;
    try {
      ue = await r.append(G.conversation_id, pe);
    } catch (le) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(Ta(le))) throw le;
      await r.reopen(G.conversation_id), ue = await r.append(G.conversation_id, pe);
    }
    const [ne, be] = ue.messages;
    B.questionId && ne && O.current.set(B.questionId, ne.message_id), B.answerId && be && O.current.set(B.answerId, be.message_id), l((le) => {
      var H;
      return ((H = le.conversation) == null ? void 0 : H.conversation_id) === G.conversation_id ? { ...le, conversation: ue.conversation, records: [...le.records, ...ue.messages] } : le;
    }), n == null || n(ue.messages), ue.compaction_due && G.kind === "main" && r.compact(G.conversation_id).then(() => v((le) => le + 1), () => {
    });
  }, [r, o, n]), X = N(async (B) => {
    const J = E.current.conversation, G = M(B);
    if (!r || !J || !G) return null;
    try {
      await r.supersede(J.conversation_id, G);
    } catch (ue) {
      if (!/ask_message_superseded/.test(Ta(ue))) throw ue;
    }
    const ie = E.current.records.find((ue) => ue.message_id === G), pe = E.current.records.findIndex((ue) => ue.message_id === G);
    return l((ue) => ({ ...ue, records: ue.records.map((ne, be) => be >= pe && pe >= 0 && !ne.superseded_at ? { ...ne, superseded_at: "now" } : ne) })), (ie == null ? void 0 : ie.selection) ?? null;
  }, [r]), ce = N((B) => {
    me(B).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [me]), Me = N(async (B) => {
    var ie;
    const J = E.current, G = J.main;
    if (!(!r || !G || ((ie = J.conversation) == null ? void 0 : ie.kind) !== "main")) {
      f("");
      try {
        const pe = up(J.records, B), ue = await r.fork({
          parent_id: G.conversation_id,
          ...pe ? { forked_from_message_id: pe } : {},
          title: dp(B.text),
          ...x.current.documentId ? { document_id: x.current.documentId } : {}
        });
        await F(ue, G);
      } catch (pe) {
        f(`开不了副对话：${pe instanceof Error ? pe.message : String(pe)}`);
      }
    }
  }, [r, F]), re = N(async (B) => {
    const J = E.current.main;
    if (r)
      try {
        await F(await r.get(B), J);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, F]), te = N(async () => {
    const B = E.current.main;
    B && await F(B, B).catch(() => {
    });
  }, [F]), Ie = N(async () => {
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) !== "side")) {
      y("busy");
      try {
        await r.close(B.conversation_id), y("idle"), await te();
      } catch {
        y("failed");
      }
    }
  }, [r, te]), fe = N(async () => r != null && r.archived ? r.archived(x.current.documentId) : [], [r]), oe = N(async (B) => {
    f(""), k(null);
    try {
      await F(B, E.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [F, k]), Ne = N(async () => {
    const B = E.current.main;
    if (!r || !B) return;
    await r.archive(B.conversation_id);
    const J = await r.main(x.current.documentId || void 0);
    await F(J, J);
  }, [r, F]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: m,
    compacted: w,
    setPending: k,
    extras: b,
    addExtra: T,
    closingSide: g,
    notices: P,
    persistent: !!r,
    openMain: W,
    ask: q,
    close: N(() => s(!1), []),
    loadEarlier: he,
    locate: de,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: ce,
    rewrite: X,
    fork: Me,
    openSide: re,
    backToMain: te,
    closeSide: Ie,
    archiveMain: Ne,
    listArchived: fe,
    viewArchived: oe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ea(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = np({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function hg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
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
const mg = fs(() => import("./ReaderAskPanel-DSfwMYO0.js"));
function pg({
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
  activePanel: w = null,
  panelHost: v = null
}) {
  const b = j(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((D, z, K) => {
    const Q = D ? o.find(($t) => $t.itemId === D) : null, Re = Q ? ot(Q, a, z) : null, et = Re && Re.box.page === K ? at(Re, 1, 1) : null;
    return et ? { x: et.left, y: et.top } : null;
  }, [o, a]), k = hg({ port: e, documentId: t, resetKey: l, pointOf: S }), T = fg({ port: e, book: b, onAppended: k.addRecords }), P = fp({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = Cp({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: g.source, visibleMode: p }), [_, O] = I(null), [M, E] = I(null), x = N(
    (D, z, K, Q) => Yp({
      pageElement: (D == null ? void 0 : D.closest(`[${Ee}]`)) ?? null,
      clientX: z,
      clientY: K,
      itemId: i(),
      selection: Q,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), C = N(() => {
    var z;
    const D = ba(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !D.text || !D.element || !D.rect ? null : x(D.element, D.rect.left + D.rect.width / 2, D.rect.top + D.rect.height / 2, D.text);
  }, [x]), [F, W] = I(null), [q, se] = I(null), he = A({ visible: T.visible, pending: T.pending, legacy: M });
  he.current = { visible: T.visible, pending: T.pending, legacy: M };
  const de = A(0), me = N((D) => {
    const z = ++de.current;
    sg(D, { citations: e == null ? void 0 : e.citations, jobId: n, regions: o, metadata: a }).then((K) => {
      z === de.current && X(K);
    });
  }, [e, n, o, a, T.ask]), X = (D) => {
    const { visible: z, pending: K, legacy: Q } = he.current;
    if (z && !Q && K && !gg(K, D)) {
      W(D);
      return;
    }
    W(null), E(null), T.ask(D);
  };
  $(() => {
    (!T.pending || !T.visible) && W(null);
  }, [T.pending, T.visible]);
  const ce = j(() => F ? {
    label: yg(F),
    replace: () => {
      W(null), T.setPending(F);
    },
    ...T.extras.length < Li ? {
      add: () => {
        W(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  $(() => {
    if (!e) return;
    const D = (z) => {
      var Re;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const K = z.target;
      if ((Re = K == null ? void 0 : K.closest) != null && Re.call(K, "input, textarea, select, [contenteditable='true']")) return;
      const Q = C();
      Q && (z.preventDefault(), z.stopImmediatePropagation(), me(Q));
    };
    return window.addEventListener("keydown", D, !0), () => window.removeEventListener("keydown", D, !0);
  }, [e, C, me]);
  const Me = A(g);
  Me.current = g;
  const re = A(y);
  re.current = y;
  const te = N(async ({ page: D, pane: z, region: K, canvas: Q }) => {
    var $t;
    const Re = Me.current[z] ?? (z === "translated" ? await (($t = re.current) == null ? void 0 : $t.call(re)) ?? null : null);
    let et;
    if (Re)
      et = await Oh(Re, D, K);
    else {
      const Tn = Q ?? document.querySelector(`[${Se}="${z}"] [${Ee}="${D}"] canvas`);
      if (!Tn) throw new Error(`第 ${D} 页还没画出来，翻到那一页再试`);
      et = await Fh(Tn, K);
    }
    return new File([et], zh(D, K), { type: "image/png" });
  }, []), [Ie, fe] = I(null), oe = A(T.pending);
  oe.current = T.pending;
  const Ne = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Ql, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const D = oe.current, z = (D == null ? void 0 : D.pane) || (p === "translated" ? "translated" : "source");
      return te({ page: (D == null ? void 0 : D.page) || m() || 1, pane: z, region: qn });
    }
  }], [te, m, p]), [B, J] = I(!1), [G, ie] = I(""), pe = N(async (D) => {
    J(!1), ie("");
    try {
      const z = await te(D), K = x(D.point.target, D.point.x, D.point.y, "");
      fe((Q) => ({ id: ((Q == null ? void 0 : Q.id) || 0) + 1, files: [z] })), K ? me({ ...K, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      ie(z instanceof Error ? z.message : String(z));
    }
  }, [te, x, me]), ue = N(() => J(!1), []), ne = N(() => {
    ie(""), J((D) => !D);
  }, []), be = N(async (D) => {
    if (D.threadId && (e != null && e.threads) && t) {
      try {
        const z = await e.threads.get(t, D.threadId);
        E({ anchor: z.anchor || D.anchor, messages: z.messages || [], mark: D });
      } catch {
        E({ anchor: D.anchor, messages: [], mark: D });
      }
      return;
    }
    await le(D.messageId);
  }, [e, t]), le = async (D) => {
    E(null), await T.openMain();
    const z = D ? await T.locate(D) : null;
    z && se((K) => ({ id: z, serial: ((K == null ? void 0 : K.serial) || 0) + 1 }));
  }, H = A(le);
  H.current = le;
  const ee = N((D) => {
    var z;
    return void H.current((z = D.source) == null ? void 0 : z.messageId);
  }, []), ye = j(() => P.enabled ? pp({
    anchorOf: (D) => mp(D, S, p === "translated" ? "translated" : "source"),
    sourceOf: (D) => {
      var Q;
      const z = (Q = T.view.conversation) == null ? void 0 : Q.conversation_id, K = D ? T.storedIdOf(D) : null;
      return z && K ? { conversationId: z, messageId: K } : null;
    },
    save: (D, z, K) => {
      P.create(D, z, K).then(
        (Q) => O((Re) => ({ note: Q, error: "", serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 })),
        (Q) => O((Re) => ({ note: null, error: Q instanceof Error ? Q.message : String(Q), serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 }))
      );
    }
  }) : null, [P.enabled, P.create, S, p, T.view.conversation, T.storedIdOf]), Pe = N((D) => {
    c(D.anchor.page, D.anchor.pane, "笔记"), P.setOpen({ id: D.id, editing: !1 }), O(null);
  }, [c, P.setOpen]), $e = N((D) => {
    var Q;
    if (!e) return [];
    const z = ba(((Q = globalThis.getSelection) == null ? void 0 : Q.call(globalThis)) ?? null), K = x(D.target, D.clientX, D.clientY, z.element ? z.text : "");
    return K ? [{
      key: "ask",
      label: K.selection ? "问这段" : "在这里提问",
      hint: K.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: K.selection ? "提问" : void 0,
      onSelect: () => me(K)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ie(""), J(!0);
      }
    }, ...P.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => P.startDraft(hp(K, r))
    }] : []] : [];
  }, [e, x, me, P.enabled, P.startDraft, r]), Ae = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(t, M.mark.threadId).catch(() => {
      }), k.removeMark(M.mark.key), E(null);
    } : void 0
  } : null, Qe = j(() => d ? (D, z) => {
    d(D, z ?? void 0), requestAnimationFrame(() => f(D, "translated"));
  } : null, [d, f]), Fe = N((D) => di(o, D), [o]), [Je, ze] = I(0), Ce = N(({ mode: D, width: z }) => {
    ze(D === "dock" ? Math.round(z) : 0);
  }, []), We = !T.persistent || !!T.view.conversation || !!T.error, [Be, He] = I(0);
  $(() => {
    if (!T.visible) return;
    He(m());
    let D = 0;
    const z = () => {
      window.clearTimeout(D), D = window.setTimeout(() => He(m()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(D);
    };
  }, [T.visible, m]);
  const Ue = e && (T.visible && We || M) ? /* @__PURE__ */ h(ds, { fallback: null, children: /* @__PURE__ */ h(
    mg,
    {
      port: e,
      jobId: n,
      book: b,
      ask: T,
      legacy: Ae,
      onShowSelection: ({ page: D, pane: z }) => c(D, z, "提问"),
      onJumpToPage: (D) => c(D, void 0, "提问"),
      pageCount: u,
      onLayout: Ce,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Qe,
      canEditBlock: Fe,
      attachTools: Ne,
      attachRequest: Ie,
      reading: Be > 0 ? { page: Be, pane: p === "translated" ? "translated" : "source" } : null,
      contextOffer: ce,
      focusMessage: q,
      extraAnswerActions: ye ? [ye] : void 0,
      citations: L.citations
    }
  ) }) : null, it = N(() => O(null), []), U = B || G || _ ? /* @__PURE__ */ R(we, { children: [
    B ? /* @__PURE__ */ h(cg, { onDone: (D) => void pe(D), onCancel: ue }) : null,
    G ? /* @__PURE__ */ R("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ie(""), children: [
      "截图没成：",
      G
    ] }) : null,
    /* @__PURE__ */ h(gp, { saved: _, onShow: Pe, onDone: it })
  ] }) : null, Z = T.visible && We || !!M, Y = T.close, ae = N(() => {
    if (Z) {
      E(null), Y();
      return;
    }
    T.openMain();
  }, [Z, Y, T.openMain]);
  return { marks: k.marks, onMark: be, menuItems: $e, panel: Ue, overlay: U, cropping: B, toggleCrop: ne, open: T.openMain, toggle: ae, showing: Z, reserveRight: Z ? Je : 0, enabled: !!e, notes: P, showNote: Pe, backToConversation: ee, citationFlash: L.flash, openCitation: L.openRef };
}
function gg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function yg(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const bg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function vg() {
  const e = St(), t = j(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = pg({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: g, notes: y, showNote: m, backToConversation: p, citationFlash: w, openCitation: v } = n, b = y.enabled, S = j(() => u ? {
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
      Icon: ec,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...b ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Br,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ h(yp, { notes: y, onPick: (T) => {
        k(), m(T);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || y.notes.length || y.draft || w ? ({ page: k, width: T, height: P, pane: L }) => /* @__PURE__ */ R(we, { children: [
      /* @__PURE__ */ h($p, { flash: w, page: k, pane: L, width: T, height: P }),
      r.length ? /* @__PURE__ */ h(ep, { marks: r, page: k, height: P, onOpen: o }) : null,
      b ? /* @__PURE__ */ h(Mp, { notes: y, page: k, height: P, onBack: p, onCite: v, pane: L, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: bg,
    reserveRight: g,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, g, l, c, b, y, m, p, e.visibleMode, w, v]);
  return At(S), /* @__PURE__ */ R(we, { children: [
    s,
    i
  ] });
}
const wg = { id: "ask", title: "提问", Component: vg };
function Mr() {
  try {
    return Ye().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Sg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function kg(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Tg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Eg({ documentId: e, jobId: t }) {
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
  const s = kg(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Mg({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = I(null), [s, i] = I(""), [l, c] = I(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = N((y) => {
    const m = Mr(), p = n.find((v) => v.versionId === y);
    if (!m || !p || !e) return;
    const w = ++u.current;
    i(y), c(""), (async () => {
      const v = Ye(), b = await m.resolveJob(e, y);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const S = await v.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: p.name, jobId: b, url: k, regions: Sg(ms(S.regionsPayload)) };
    })().then((v) => {
      w === u.current && a(v);
    }).catch((v) => {
      w === u.current && c((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      w === u.current && i("");
    });
  }, [e, n]), f = N(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), g = N(async () => {
    var p, w;
    const y = Mr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (v) {
      c((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const m = (p = globalThis.location) == null ? void 0 : p.href;
    m && ((w = globalThis.history) == null || w.replaceState(globalThis.history.state, "", Tg(m, o.jobId))), a(null);
  }, [o, e]);
  return j(() => ({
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
function Pg(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: tc,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Tm, { compare: e, onDone: t })
  } : null;
}
function Rg(e) {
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
function Ig() {
  var i;
  const e = St(), t = Mg({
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
  const s = j(() => {
    const l = Pg(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Rg(t) };
  }, [t]);
  return At(s), null;
}
const xg = { id: "compare", title: "对比版本", Component: Ig }, Ng = "retainpdf:reader:favorites:v1:", Ag = 500, no = 2e3;
function ro() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $i(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Ng}${t}` : "";
}
function _g(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, no), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ut(e, t = ro()) {
  const n = $i(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = _g(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Pr = /* @__PURE__ */ new Set();
function Lg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Pr.add(n), () => {
    Pr.delete(n);
  };
}
function Ci(e, t, n) {
  const r = $i(e), o = t.slice(0, Ag);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Pr]) a(e);
  return o;
}
function oo(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, no);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Di(e, t, { storage: n = ro(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Cg } = {}) {
  const a = Ut(e, n), s = `${t.text || ""}`.trim().slice(0, no), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || oo(a, s, i) ? a : Ci(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function $g(e, t, n = ro()) {
  return Ci(e, Ut(e, n).filter((r) => r.id !== t), n);
}
function Cg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Oi(e) {
  const [t, n] = I(() => Ut(e));
  $(() => (n(Ut(e)), Lg(e, () => n(Ut(e)))), [e]);
  const r = N(
    (a) => n(Di(e, a)),
    [e]
  ), o = N((a) => n($g(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Fi(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(kr);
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
  return Up(o);
}
const An = (e) => Math.min(1, Math.max(0, e));
function Dg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = An((r.left - s.left) / s.width), l = An((r.top - s.top) / s.height), c = { x: i, y: l, w: An((r.right - s.left) / s.width) - i, h: An((r.bottom - s.top) / s.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function zi(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Vn)) || 0;
  return {
    page: Number(e.getAttribute(Ee)) || 0,
    pane: e.getAttribute(Se) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Og(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Fi(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ee}][${Se}]`)) {
    const a = zi(o);
    a && r.push(a);
  }
  return Dg(n, r);
}
const Fg = ".textLayer", Ma = 8, zg = 34, Bg = 56;
function Hg(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ln(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Wp(n);
  if (!r) return null;
  const o = Ai(e);
  if (!o) return null;
  const a = r.closest(`[${Ee}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ee)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Se)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function ao(e) {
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
const Bi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Ug(e) {
  const t = ln();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Bi ? "⌘C" : "Ctrl+C", onSelect: () => {
    ao(t.text);
  } }];
  if (e) {
    const r = oo(Ut(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        Di(e, t);
      }
    });
  }
  return n;
}
function jg(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Wg(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Kg(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Pa(e, t) {
  const n = Hg(e), r = n == null ? void 0 : n.closest(Fg), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = jg(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Hp(Wg(l), s - i);
  if (!c) return null;
  const u = Kg(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Vg(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Pa(t.startContainer, "start"), r = Pa(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function qg({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = I(null), c = A(null), u = N(() => {
    var T;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const g = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null, y = Fi(g), m = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((P, L) => {
      const _ = f.children[L] ?? f.appendChild(document.createElement("div"));
      _.className = "reader-selection-band", _.style.left = `${P.left - m.left}px`, _.style.top = `${P.top - m.top}px`, _.style.width = `${P.right - P.left}px`, _.style.height = `${P.bottom - P.top}px`;
    }), !r.current) return;
    const p = ln(g);
    if (!p || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const w = y[0], v = y[y.length - 1], b = (Math.min(...y.map((P) => P.left)) + Math.max(...y.map((P) => P.right))) / 2 - m.left, S = w.top - m.top - Ma - zg, k = S >= Bg ? S : v.bottom - m.top + Ma;
    l((P) => {
      var M;
      const L = P && P.text === p.text ? P.actions : s.current({
        target: p.layer,
        clientX: (w.left + w.right) / 2,
        clientY: (w.top + w.bottom) / 2,
        page: p.page
      }).filter((E) => E.inSelectionBar), _ = ((M = c.current) == null ? void 0 : M.offsetWidth) || 220, O = Math.min(Math.max(b, _ / 2 + 8), m.width - _ / 2 - 8);
      return P && P.text === p.text && Math.abs(P.left - O) < 0.5 && Math.abs(P.top - k) < 0.5 ? P : { left: O, top: k, text: p.text, page: p.page, pane: p.pane, actions: L };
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
      var P, L, _;
      const k = S.target;
      if (k && ((P = c.current) != null && P.contains(k))) return;
      r.current = !1, l(null);
      const T = (_ = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Ee}][${Se}]`)) == null ? void 0 : _.getAttribute(Se);
      o.current = !!T && S.button === 0, y && T && S.button === 0 && (y.dataset.selectPane = T);
    }, w = (S) => {
      var P;
      m();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const T = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      ln(T) && (Vg(T), r.current = !0, d());
    }, v = (S) => {
      const k = ln();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, b = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return g.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", w), window.addEventListener("pointercancel", m), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", b), g.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      m(), a.current && cancelAnimationFrame(a.current), g.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", m), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", b), g.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ h(
      Jg,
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
function Jg({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = Oi(t), s = !!t && !!oo(o, e.text, e.page), [i, l] = I(!1);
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
            title: Bi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ao(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ h(Fr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(zr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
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
const ir = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Xg(e, t) {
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
        !c && (u == null ? void 0 : u.status) !== 404 && a(`高亮没读出来：${ir(u)}`);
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
      r((f) => f.filter((g) => g.id !== u.id)), a(ir(d));
    }
  }, [e, t]), l = N(async (c) => {
    if (!e || !t || c.startsWith("pending-")) return;
    let u;
    r((d) => (u = d.find((f) => f.id === c), d.filter((f) => f.id !== c)));
    try {
      await e.remove(t, c);
    } catch (d) {
      if ((d == null ? void 0 : d.missing) === "highlight") return;
      u && r((f) => [...f, u]), a(ir(d));
    }
  }, [e, t]);
  return { highlights: n, add: i, remove: l, error: o };
}
function Ra(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Gg(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Yg(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Zg = 4e3;
function Qg() {
  try {
    return Ye().highlights ?? null;
  } catch {
    return null;
  }
}
function ey(e, t) {
  const n = ln();
  if (!n) return [];
  const r = Og().filter((s) => s.pane === "source" || s.pane === "translated");
  if (!r.length) return [];
  const o = n.text.slice(0, Zg), a = r.every((s) => Yg(t.highlights, s.page, s.pane, o));
  return [{
    key: "highlight",
    label: a ? "已高亮" : "高亮这段",
    inSelectionBar: a ? void 0 : "高亮",
    icon: Es,
    onSelect: () => {
      var s, i;
      if (!a) {
        for (const l of r) {
          const c = l.pane, u = l.rects[0], d = _i(e.regions, e.metadata, c, l.page, { x: u.x + Math.min(u.w, 0.01), y: u.y + u.h / 2 });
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
function ty({ highlights: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((r) => r.rects.map((o, a) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${r.color}`,
      style: { left: o.x * t, top: o.y * n, width: o.w * t, height: o.h * n }
    },
    `${r.id}-${a}`
  ))) }) : null;
}
function ny({ picked: e, onRemove: t, onClose: n }) {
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
          ao(e.highlight.text).then((a) => {
            o(a), a && setTimeout(n, 600);
          });
        }, children: [
          /* @__PURE__ */ h(zr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ R(V, { className: "reader-selection-action", title: "删除这条高亮", onClick: t, children: [
          /* @__PURE__ */ h(Hr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除高亮" })
        ] })
      ]
    }
  );
}
function ry() {
  const e = St(), t = j(Qg, []), n = Xg(t, e.documentId), [r, o] = I(null), { shellEl: a, versionId: s } = e, i = !!(t && e.documentId);
  $(() => {
    if (!a || !i) return;
    const y = (w) => {
      var T, P, L, _;
      if (w.button !== 0 || !((P = (T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) != null && P.isCollapsed)) return;
      const v = (_ = (L = w.target) == null ? void 0 : L.closest) == null ? void 0 : _.call(L, `[${Ee}][${Se}]`), b = v ? zi(v) : null;
      if (!b) return;
      const S = Ra(n.highlights, b.page, b.pane, s), k = Gg(S, (w.clientX - b.left) / b.width, (w.clientY - b.top) / b.height);
      o(k ? { highlight: k, left: w.clientX, top: Math.max(8, w.clientY - 42) } : null);
    }, m = () => o(null), p = (w) => {
      w.key === "Escape" && m();
    };
    return a.addEventListener("click", y), a.addEventListener("scroll", m, { passive: !0 }), document.addEventListener("keydown", p), () => {
      a.removeEventListener("click", y), a.removeEventListener("scroll", m), document.removeEventListener("keydown", p);
    };
  }, [a, i, n.highlights, s]);
  const { highlights: l, add: c } = n, { regions: u, metadata: d } = e, f = N(() => ey({ regions: u, metadata: d, versionId: s }, { highlights: l, add: c }), [u, d, s, l, c]), g = j(() => i ? {
    menuItems: f,
    pageLayer: ({ page: y, pane: m, width: p, height: w, active: v }) => v && m !== "compare" ? /* @__PURE__ */ h(ty, { highlights: Ra(l, y, m, s), width: p, height: w }) : null
  } : {}, [i, f, l, s]);
  return At(g), /* @__PURE__ */ R(we, { children: [
    r ? /* @__PURE__ */ h(
      ny,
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
const oy = { id: "highlights", title: "高亮", Component: ry }, ay = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', _n = 1.5;
function sy(e, t) {
  const n = je(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function iy(e) {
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
function ly({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((g, y) => (g.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const g of d) {
      const y = sy(g, a);
      if (!y) continue;
      const m = ot(g, o, "source");
      if (!m || m.box.page !== e) continue;
      const p = at(m, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = m.pageSize) != null && f.width) && (u = t / m.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: g.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: g.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: ay } : void 0,
          rect: {
            left: p.left - _n,
            top: p.top - _n,
            width: p.width + _n * 2,
            height: p.height + _n * 2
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
      children: /* @__PURE__ */ h(Yr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const cy = [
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
function uy() {
  var T;
  const e = St(), [t, n] = I(null), [r, o] = I(0), [a, s] = I(!1), i = j(() => iy(e.regions), [e.regions]), l = fu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", g = ((T = c == null ? void 0 : c.source.background) == null ? void 0 : T.url) || "", [y, m] = I(null);
  $(() => {
    if (m(null), !g) return;
    const P = new AbortController();
    return Fs(g, P.signal).then((L) => {
      !P.signal.aborted && L && m(L);
    }).catch((L) => {
      P.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", L);
    }), () => P.abort();
  }, [g]);
  const p = !e.sourceOnly, { metadata: w, visibleMode: v, setWorkspace: b, translatedPane: S } = e, k = j(() => {
    const P = (L) => {
      n(L), o(Date.now()), L && v === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: nc,
        pressed: !!t,
        popup: (L) => /* @__PURE__ */ R("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          cy.filter((_) => _.value !== "translated" || p).map((_) => /* @__PURE__ */ h(
            V,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === _.value,
              title: _.hint,
              onClick: () => {
                P(_.value), L();
              },
              children: _.label
            },
            _.label
          )),
          t === "translated" && d ? /* @__PURE__ */ R(we, { children: [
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
          t === "translated" && f ? /* @__PURE__ */ R(we, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ R(we, { children: [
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
          c ? /* @__PURE__ */ R(we, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((_) => !_), t || P("translated"), L();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: L, width: _, height: O, pane: M, active: E }) => !E || M !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        Qr,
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
        ly,
        {
          page: L,
          width: _,
          height: O,
          regions: i.get(L) ?? [],
          metadata: w,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, w, p, v, b, c, a, d, f, u, y, S]);
  return At(k), null;
}
const dy = { id: "html-page", title: "HTML 页", Component: uy }, Hi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], xa = { pen: 35e-4, highlighter: 0.018 }, Na = 0.015, Rr = "retainpdf.reader.ink.v1:";
function Aa(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Rr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function fy(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Rr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Rr + e);
    } catch {
    }
}
function hy(e, t, n, r, o, a) {
  const s = Na * Na;
  return e.filter((i) => Ui(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Ui(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function my(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function py(e) {
  const [t, n] = I(null), [r, o] = I(Hi[0].key), [a, s] = I(() => Aa(e)), i = A(a), l = A([]);
  $(() => {
    const m = Aa(e);
    i.current = m, s(m), l.current = [];
  }, [e]);
  const c = N((m) => {
    i.current = m, s(m), fy(e, m);
  }, [e]), u = N((m) => {
    const p = i.current, w = m(p);
    w !== p && (l.current = [...l.current.slice(-49), p], c(w));
  }, [c]), d = N((m) => {
    m.points.length < 1 || u((p) => [...p, { ...m, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((m) => {
    m.length && u((p) => p.filter((w) => !m.includes(w.id)));
  }, [u]), g = N((m) => {
    u((p) => p.some((w) => w.page === m) ? p.filter((w) => w.page !== m) : p);
  }, [u]), y = N(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: g }),
    [t, r, a, d, f, y, g]
  );
}
const gy = [
  { tool: "pen", label: "画笔", Icon: Fn },
  { tool: "highlighter", label: "荧光笔", Icon: Es },
  { tool: "eraser", label: "橡皮", Icon: rc }
];
function yy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function by({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ R(we, { children: [
    gy.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ h(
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
    Hi.map((o) => /* @__PURE__ */ h(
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
    /* @__PURE__ */ h(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(oc, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Hr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(st, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function _a({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(by, { ink: e, page: t, onPick: n }) });
}
function vy(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (yy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const wy = "reader-ink-layer";
function Sy(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function La({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Sy(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function ky({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = I(null), i = A(!1), l = o.strokes.filter((m) => Ui(m, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (m) => {
    const p = m.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (m.clientX - p.left) / Math.max(1, p.width))),
      Math.min(1, Math.max(0, (m.clientY - p.top) / Math.max(1, p.height)))
    ];
  }, d = (m, p) => o.erase(hy(o.strokes, e, t, m, p, r / Math.max(1, n))), f = (m) => {
    if (!o.tool || m.button !== 0) return;
    m.preventDefault(), m.stopPropagation(), m.currentTarget.setPointerCapture(m.pointerId), i.current = !0;
    const [p, w] = u(m);
    o.tool === "eraser" ? d(p, w) : s([[p, w]]);
  }, g = (m) => {
    if (!i.current || !o.tool) return;
    m.stopPropagation();
    const [p, w] = u(m);
    o.tool === "eraser" ? d(p, w) : s((v) => v ? my(v, p, w) : [[p, w]]);
  }, y = (m) => {
    i.current && (i.current = !1, m.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: xa[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      className: wy,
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
const Ty = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Ey(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Fn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ R("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Fn, { ...xe }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ h(_a, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ h(_a, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ h(ky, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Ty
  };
}
function My() {
  const e = St(), t = py(e.resetKey);
  vy(t);
  const n = j(() => Ey(t), [t]);
  return At(n), null;
}
const Py = { id: "ink", title: "画笔", Component: My };
function Ry(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Iy = fs(() => import("./ReaderMarkdownPanel-ctzCbRVf.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), ji = { id: "markdown", label: "Markdown", short: "MD", Icon: ac, needsJob: !0 };
function xy() {
  const e = St(), t = e.activePanel === ji.id;
  if (!Ry(t)) return null;
  const r = /* @__PURE__ */ h(ds, { fallback: null, children: /* @__PURE__ */ h(Iy, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? _s(r, e.panelHost) : r;
}
const Ny = {
  id: "markdown",
  title: "Markdown",
  Component: xy,
  panels: [ji]
}, Wi = "reader-xref", Ir = "data-xref", on = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Ay = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${on})`), _y = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function xr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ly(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function $y(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Cy(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = je(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function Dy(e, t, n) {
  return (e.find((o) => je(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Oy(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = je(r), s = $y(r);
    if (a === "formula") {
      for (const y of s.matchAll(_y)) {
        const m = xr(y[1]);
        m && n({ key: `equation:${m}`, kind: "equation", label: m, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Ay.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Ly(i[1]), u = xr(i[2]), d = Cy(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], g = new Map(e.map((y, m) => [y.itemId, m]));
    f.sort((y, m) => (g.get(y) ?? 0) - (g.get(m) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Dy(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Fy = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${on})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${on})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${on})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${on})\s*[）)]`, "g"), kind: () => "equation" }
];
function zy(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Fy) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = xr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function By(e, t) {
  return zy(e, t).map((n) => ({ start: n.start, end: n.end, className: Wi, attrs: { [Ir]: n.key } }));
}
const Hy = { figure: "图", table: "表", equation: "式" };
function $a(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Hy[e.kind]} ${e.label}`;
}
const Ca = { figure: "图", table: "表", formula: "公式", text: "文字" }, pt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Uy(e, t, n) {
  const r = ot(e, t, n), o = r ? at(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = gi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function jy(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = ot(u, t, n), f = d ? at(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = gi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Wy(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Ky(e, t) {
  const n = (o) => {
    const a = je(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Vy({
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
  const l = t.find((M) => M.itemId === e) ?? null, c = j(() => l ? Ky(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = I(pt.indexOf(1)), g = pt[d], y = A(null), [m, p] = I(0);
  Le(() => {
    const M = y.current;
    if (!M) return;
    const E = () => p(M.clientWidth);
    E();
    const x = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return x == null || x.observe(M), () => x == null ? void 0 : x.disconnect();
  }, []);
  const w = N((M) => {
    const E = c[u + M];
    E && s(E.itemId);
  }, [c, u, s]);
  $(() => {
    const M = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), w(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), w(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((x) => Math.min(pt.length - 1, x + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((x) => Math.max(0, x - 1));
      else if (E.key === "0")
        E.preventDefault(), f(pt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, w]), $(() => {
    const M = y.current;
    if (!M) return;
    const E = (x) => {
      !x.ctrlKey && !x.metaKey || (x.preventDefault(), f((C) => Math.max(0, Math.min(pt.length - 1, C + (x.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", E, { passive: !1 }), () => M.removeEventListener("wheel", E);
  }, []);
  const v = A(null);
  if (!l) return null;
  const b = je(l), S = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && a ? r.source : r[M]) ?? null,
    where: Uy(l, n, M)
  })).filter((M) => !!(M.pdf && M.where)), k = 16, T = typeof window > "u" ? 800 : window.innerHeight, P = Math.min(880, T * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), L = S.length ? Wy(Math.max(120, (m - k * (S.length - 1) - 32) / S.length), P, S.map((M) => M.where.aspect)) : 0, _ = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ R("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ca[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ R("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ R("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ R("span", { className: "reader-zoom-title", children: [
          Ca[b] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ R("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => w(-1), children: /* @__PURE__ */ h(gs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => w(1), children: /* @__PURE__ */ h(Ms, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ h(Ps, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(pt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === pt.length - 1, onClick: () => f((M) => Math.min(pt.length - 1, M + 1)), children: /* @__PURE__ */ h(Rs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Tt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(st, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const E = y.current;
            !E || M.button !== 0 || (v.current = { x: M.clientX, y: M.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const E = y.current, x = v.current;
            !E || !x || (E.scrollLeft = x.left - (M.clientX - x.x), E.scrollTop = x.top - (M.clientY - x.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: S.length && m ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: M, pdf: E, where: x }) => /* @__PURE__ */ R("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ h("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && a ? /* @__PURE__ */ h(Ki, { layout: a, pdf: E, where: x, cssWidth: L * g }) : /* @__PURE__ */ h(
              kn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: x.page,
                region: x.fraction,
                cssWidth: L * g,
                label: `${M === "source" ? "原文" : "译文"}第 ${x.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: m ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Ki({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ R("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(kn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          Qr,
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
const qy = 380, Jy = 320, Ct = 8;
function Xy(e, t, n) {
  const r = Math.max(Ct, Math.min(e.left, n.width - t.width - Ct)), o = e.bottom + Ct, a = o + t.height <= n.height - Ct ? o : Math.max(Ct, e.top - Ct - t.height);
  return { left: r, top: a };
}
function Gy({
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
    const y = g === "translated" && !r.translated ? o : null, m = y ? r.source : r[g], p = m ? jy(a, n, g) : null;
    if (m && p) {
      i = { pdf: m, where: p, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(qy, Jy / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Xy(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ R("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ R("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: $a(e.target) }),
      /* @__PURE__ */ R("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Ki, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(kn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: $a(e.target) })
  ] });
}
const Yy = 250;
function Zy(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Qy(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function eb({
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
    const g = (b) => {
      var S, k;
      return (k = (S = b.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${Wi}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, m = (b) => {
      var P;
      const S = g(b);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Ir) || "");
      if (!k) return;
      const T = ((P = S.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const L = S.getBoundingClientRect();
        a({ target: k, pane: T, anchor: { left: L.left, top: L.top, right: L.right, bottom: L.bottom } });
      }, Yy);
    }, p = (b) => {
      const S = g(b);
      !S || S.contains(b.relatedTarget) || (y(), a(null));
    }, w = (b) => {
      var L, _;
      const S = g(b);
      if (!S || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((L = window.getSelection) == null ? void 0 : L.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Ir) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), y(), a(null);
      const T = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, P = d();
      P && i((O) => Zy(O, P)), u.current.follow(k, T);
    }, v = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", m), e.addEventListener("pointerout", p), e.addEventListener("click", w, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", m), e.removeEventListener("pointerout", p), e.removeEventListener("click", w, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = N((g) => {
    const y = d();
    if (!y) return !1;
    const m = Qy(l.current, y, g);
    if (!m) return !1;
    const { shellEl: p, primaryPane: w } = u.current;
    return Mt(p, m.to, "auto", w) ? (i(m.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
const tb = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function nb() {
  const e = St(), t = j(() => Oy(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = eb({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => By(s, t) : void 0,
    shortcuts: tb
  }), [t]);
  return At(a), /* @__PURE__ */ R(we, { children: [
    o.preview ? /* @__PURE__ */ h(Gy, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ R(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(sc, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const rb = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: nb }, Da = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Vi = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, ob = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function ab(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function lr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ge(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? ab(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function tt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Oa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function sb(e) {
  return e.role === "reviewer" ? `审校${lr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${lr(e.range)}` : `翻译${lr(e.range)}`;
}
function ib(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Vi[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Ge(c, r, u.map((d) => d.id), (d) => tt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Ge(l, r, [c], (d) => tt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Ge({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: sb(c) }, r, o, (g) => tt(
        g,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ge(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ge(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => tt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ge(a, r, t.ok_ids, (f) => tt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ge(u, r, d, (f) => tt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ge(a, r, o, (u) => tt(u, n, `${ob[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Ge(a, r, o.slice(0, 1), (c) => tt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? Oa(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Ge(a, r, o.slice(0, 1), (c) => tt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? Oa(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Ge(a, r, o.slice(0, 1), (c) => tt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function lb(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function cb(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const ub = Vi, db = 1800;
function fb() {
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
      s && t.push(a), e = ib(e, a), o();
    },
    finish() {
      e = lb(e), o();
    },
    reset(a = !0) {
      e = Da, a || (t = []), o();
    },
    recorded: () => t
  };
}
function hb(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), db) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function qi(e, t) {
  return Nt(e.subscribe, () => e.get().pages[t]);
}
function mb(e) {
  return Nt(e.subscribe, e.get);
}
function pb({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => fb(), [r]), a = Nt(o.subscribe, () => o.get().started), [s, i] = I(!0), [l, c] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = A(null), [g, y] = I("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const m = g === r;
  $(() => {
    if (!e || !t || !m) return;
    const w = new AbortController();
    return e.stream(t, { signal: w.signal, onEvent: (v) => o.push(v) }).then(() => {
      w.signal.aborted || o.finish();
    }, () => {
    }), () => w.abort();
  }, [e, t, m, o]), $(() => {
    if (!a || !t) return;
    const w = $s();
    if (!w) return;
    const v = new AbortController();
    return w.fetchLayout(t, { signal: v.signal }).then(
      (b) => c(new Map(b.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => v.abort();
  }, [a, t]), $(() => () => {
    var w;
    return (w = f.current) == null ? void 0 : w.call(f);
  }, [o]);
  const p = N((w) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = hb(o, w, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: p };
}
const gb = 58;
function yb(e) {
  const [t, n] = I(null);
  return Le(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + gb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function bb({ trace: e, shellEl: t, total: n }) {
  const r = mb(e.store), o = yb(t), [a, s] = I(0);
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ R(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(ic, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(st, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const vb = 45, wb = 0.9;
function Sb() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function kb(e, t = !0) {
  const n = [...e], r = !t || Sb() || typeof requestAnimationFrame != "function", [o, a] = I(r ? n.length : 0), s = A(e), i = A(o);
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
      const y = l - i.current, m = Math.max(vb, y / wb);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(m * g))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Fa = {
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
function Tb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Eb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = kb(e.draft, !n), o = { fontSize: `${t}px` };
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
function Mb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ R("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ R("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(st, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ R("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Pb({ store: e, pageIdx: t }) {
  const n = qi(e, t);
  if (!n) return null;
  const { done: r, active: o } = cb(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${ub[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ R("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Rb({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ R("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Tb(t) ? /* @__PURE__ */ h(Eb, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Fa.skipped} · ${t.note}` : Fa[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(Mb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Ib({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = qi(e, o), [s, i] = I(null), l = A(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ R("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(Rb, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(Pb, { store: e, pageIdx: o })
  ] });
}
function xb() {
  const e = St(), t = j(() => {
    try {
      return Ye().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = pb({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: lc,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ h(Ib, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return At(c), o && a ? /* @__PURE__ */ h(bb, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const Nb = { id: "translation-trace", title: "翻译过程", Component: xb }, so = [Py, Ny, xg, rb, oy, wg, Nb, dy];
function io(e = so) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Ab(e) {
  const t = Ze(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(we, { children: (e.tabs ?? io()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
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
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function _b(e) {
  const t = Ze(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = io().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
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
        children: /* @__PURE__ */ h(st, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Lb(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function $b(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Cb(e) {
  return e / 100 * window.innerHeight;
}
function Db(e) {
  return e / 100 * window.innerWidth;
}
function Ob(e) {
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
  const [o, a] = Ob(n);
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
      r = $b(t, o);
      break;
    }
    case "em": {
      r = Lb(t, o);
      break;
    }
    case "vh": {
      r = Cb(o);
      break;
    }
    case "vw": {
      r = Db(o);
      break;
    }
  }
  return r;
}
function De(e) {
  return parseFloat(e.toFixed(3));
}
function Vt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Nr(e) {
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
      s = De(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = De(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = De(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = De(u / n * 100);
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
function ve(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Ar(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Fb : zb
  );
}
function Fb(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function zb(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ji(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Xi(e, t) {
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
function Bb({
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
    const { x: i, y: l } = Xi(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ve(o, "No rect found"), o;
}
let Ln;
function Hb() {
  return Ln === void 0 && (typeof matchMedia == "function" ? Ln = !!matchMedia("(pointer:coarse)").matches : Ln = !1), Ln;
}
function Gi(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Ar(
    n,
    Array.from(t.children).filter(Ji).map((y) => ({ element: y }))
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
          (w) => w.element === m
        );
        if (p) {
          if (f) {
            const w = f.element.getBoundingClientRect(), v = m.getBoundingClientRect();
            let b;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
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
              switch (g.length) {
                case 0: {
                  b = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const T = g[0], P = Bb({
                    orientation: n,
                    rects: [w, v],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  b = [
                    T,
                    P === w ? k : S
                  ];
                  break;
                }
                default: {
                  b = g;
                  break;
                }
              }
            } else
              g.length ? b = g : b = [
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
            for (const S of b) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const T = Hb() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < T) {
                const L = T - k.width;
                k = new DOMRect(
                  k.x - L / 2,
                  k.y,
                  k.width + L,
                  k.height
                );
              }
              if (k.height < T) {
                const L = T - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - L / 2,
                  k.width,
                  k.height + L
                );
              }
              const P = y <= c || y > u;
              !i && !P && s.push({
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
          (w) => w.element === m
        );
        p ? g.push(p) : (f = void 0, g = []);
      } else
        l = !0;
  }
  return s;
}
var yt;
class Yi {
  constructor() {
    Po(this, yt, {});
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
    Ro(this, yt, {});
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
const lo = new Yi();
function Rt() {
  return jt;
}
function Ub(e) {
  return lo.addListener("change", e);
}
function jb(e) {
  const t = jt, n = { ...jt };
  n.cursorFlags = e, jt = n, lo.emit("change", {
    prev: t,
    next: n
  });
}
function Wt(e) {
  const t = jt;
  jt = e, lo.emit("change", {
    prev: t,
    next: e
  });
}
const Wb = (e) => e, cr = () => {
}, Zi = 1, Qi = 2, el = 4, tl = 8, za = 3, Ba = 12;
let $n;
function Ha() {
  return $n === void 0 && ($n = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && ($n = !0)), $n;
}
function Kb({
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
          const a = (e & Zi) !== 0, s = (e & Qi) !== 0, i = (e & el) !== 0, l = (e & tl) !== 0;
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
function co(e) {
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
      const o = Kb({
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
const nl = new Yi();
function Vb(e) {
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
function uo(e, t) {
  return nl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function ht(e, t, n) {
  const r = rt.get(e);
  rt = new Map(rt), rt.set(e, t), nl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function rl(e) {
  const t = Rt();
  let n = !1;
  switch (t.state) {
    case "active":
      Wt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (co(e), n = !0, t.hitRegions.forEach((r) => {
        const o = vt(r.group.id, !0);
        ht(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Wa(e) {
  e.defaultPrevented || rl(e.currentTarget);
}
function qb(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Xi(n, a.rect);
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
function Jb(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Xb(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: qa(e),
    b: qa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ve(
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
const Gb = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Yb(e) {
  const t = getComputedStyle(ol(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Zb(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Yb(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Gb.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ka(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ve(n, "Missing node"), Zb(n)) return n;
  }
  return null;
}
function Va(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function qa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = ol(e);
  return t;
}
function ol(e) {
  const { parentNode: t } = e;
  return Jb(t) ? t.host : t;
}
function Qb(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function ev({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ji(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Xb(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Qb(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function fo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Gi(o), s = qb(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && ev({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function tv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function _e(e, t, n = 0) {
  return Math.abs(De(e) - De(t)) <= n;
}
function nt(e, t) {
  return _e(e, t) ? 0 : e > t ? 1 : -1;
}
function zt({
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
  return r = Math.min(i, r), r = De(r), r;
}
function mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (_e(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  ve(u != null, "Invalid first pivot index"), ve(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const m = e < 0 ? d : u, p = n[m];
        ve(
          p,
          `Panel constraints not found for index ${m}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = p;
        if (v) {
          const S = i[m];
          if (ve(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), _e(S, w)) {
            const k = b - S;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const m = e < 0 ? u : d, p = n[m];
        ve(
          p,
          `No panel constraints found for index ${m}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = p;
        if (v) {
          const S = i[m];
          if (ve(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), _e(S, b)) {
            const k = S - w;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const m = e < 0 ? d : u, p = n[m];
      ve(
        p,
        `Panel constraints not found for index ${m}`
      );
      const w = i[m], { collapsible: v, collapsedSize: b, minSize: S } = p;
      if (v && nt(w, S) < 0)
        if (e > 0) {
          const k = S - b, T = k / 2, P = w + e;
          nt(P, S) < 0 && (e = nt(e, T) <= 0 ? 0 : k);
        } else {
          const k = S - b, T = 100 - k / 2, P = w - e;
          nt(P, S) < 0 && (e = nt(100 + e, T) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const m = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, w = 0;
    for (; ; ) {
      const b = i[p];
      ve(
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const S = zt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: b,
        size: 100
      }) - b;
      if (w += S, p += m, p < 0 || p >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(w));
    e = e < 0 ? 0 - v : v;
  }
  {
    let m = e < 0 ? u : d;
    for (; m >= 0 && m < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), w = i[m];
      ve(
        w != null,
        `Previous layout not found for panel index ${m}`
      );
      const v = w - p, b = zt({
        overrideDisabledPanels: s,
        panelConstraints: n[m],
        prevSize: w,
        size: v
      });
      if (!_e(w, b) && (f += w - b, c[m] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? m-- : m++;
    }
  }
  if (tv(l, c))
    return o;
  {
    const m = e < 0 ? d : u, p = i[m];
    ve(
      p != null,
      `Previous layout not found for panel index ${m}`
    );
    const w = p + f, v = zt({
      overrideDisabledPanels: s,
      panelConstraints: n[m],
      prevSize: p,
      size: w
    });
    if (c[m] = v, !_e(v, w)) {
      let b = w - v, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        ve(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const T = k + b, P = zt({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: T
        });
        if (_e(k, P) || (b -= P - k, c[S] = P), _e(b, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const g = Object.values(c).reduce(
    (m, p) => p + m,
    0
  );
  if (!_e(g, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((m, p, w) => (m[y[w]] = p, m), {});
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
  if (!_e(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ve(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    ve(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ve(c != null, `No layout data found for index ${i}`);
    const u = zt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!_e(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ve(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = zt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, _e(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function al({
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
    if (m && l < f && (y || c.slice(0, g).every((p, w) => {
      const v = d[w];
      return (v == null ? void 0 : v.collapsible) && _e(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = c.slice(0, g).reduce((w, v) => w + u[v.id], 0);
      return {
        ...u,
        [t]: De(100 - p)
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
    }), w = xt({
      layout: p,
      panelConstraints: d
    });
    It(y, w) || ht(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
      layout: w,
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
      return l && _e(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Vt({ group: c }), f = an({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), g = De(f / d * 100);
      i(g);
    }
  };
}
function Ja(e) {
  if (e.defaultPrevented)
    return;
  const t = _t();
  fo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = al({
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
function sl({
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
      return r ? i : (It(i, c) || ht(a, {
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
  ve(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ve(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = sl({ groupId: n.id }).getLayout(), l = mn({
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
  It(i, c) || ht(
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
        ve(l, "Matching separator not found");
        const c = i.get(l);
        ve(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ve(d, "Panel metadata not found"), d.collapsible) {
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
        ve(o !== null, "Index not found");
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
  const t = _t(), n = fo(e, t), r = /* @__PURE__ */ new Map();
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
function il({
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
    const p = r.get(u), w = o.get(u);
    if (!p || !w)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: b,
      groupSize: S,
      layout: k,
      separatorToPanels: T
    } = w;
    if (b && k && T) {
      const P = mn({
        delta: m,
        initialLayout: p,
        panelConstraints: b,
        pivotIndices: c.panels.map((L) => g.indexOf(L)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (It(P, k)) {
        if (m !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= m < 0 ? Zi : Qi;
              break;
            }
            case "vertical": {
              i |= m < 0 ? el : tl;
              break;
            }
          }
      } else
        ht(c.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: b,
          groupSize: S,
          layout: P,
          separatorToPanels: T
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & za : l |= i & za, t.movementY === 0 ? l |= s & Ba : l |= i & Ba, jb(l), co(e);
}
function Ya(e) {
  const t = _t(), n = Rt();
  switch (n.state) {
    case "active":
      il({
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
          ht(a.group, s, {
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
      il({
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
      const a = fo(e, n);
      a.length === 0 ? t.state !== "inactive" && Wt({
        cursorFlags: 0,
        state: "inactive"
      }) : Wt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), co(e.currentTarget);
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
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || rl(e.currentTarget) && e.preventDefault();
}
function ts(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = De(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = De((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function nv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Vt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: De(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function rv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function ov({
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
        const g = f / 100 * n, y = De(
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
      u[d] = De(
        f / a * c
      );
    }
  else {
    const d = De(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function av(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Dt = /* @__PURE__ */ new Map();
function sv(e) {
  let t = !0;
  ve(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const m of y) {
      const { borderBoxSize: p, target: w } = m;
      if (w === e.element) {
        if (t) {
          const v = Vt({ group: e });
          if (v === 0)
            return;
          const b = vt(e.id);
          if (!b)
            return;
          const S = Nr(e), k = b.defaultLayoutDeferred ? ts(S) : b.layout, T = ov({
            group: e,
            nextGroupSize: v,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), P = xt({
            layout: T,
            panelConstraints: S
          });
          if (!b.defaultLayoutDeferred && It(b.layout, P) && rv(
            b.derivedPanelConstraints,
            S
          ) && b.groupSize === v)
            return;
          ht(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: v,
            layout: P,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        nv(e, w, p);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    ve(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = Vt({ group: e }), i = Nr(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (av(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? ts(i), d = xt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Dt.set(
    f,
    (Dt.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return Gi(e).forEach((y) => {
    y.separator && g.set(y.separator, y.panels);
  }), ht(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: g
  }), e.separators.forEach((y) => {
    ve(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", Xa);
  }), Dt.get(f) === 1 && (f.addEventListener("contextmenu", Wa, !0), f.addEventListener("dblclick", Ja, !0), f.addEventListener("pointerdown", Ga, !0), f.addEventListener("pointerleave", Ya), f.addEventListener("pointermove", Za), f.addEventListener("pointerout", Qa), f.addEventListener("pointerup", es, !0)), function() {
    t = !1, Dt.set(
      f,
      Math.max(0, (Dt.get(f) ?? 0) - 1)
    ), Vb(e), e.separators.forEach((y) => {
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
function iv() {
  const [e, t] = I({}), n = N(() => t({}), []);
  return [e, n];
}
function ho(e) {
  const t = hs();
  return `${e ?? t}`;
}
const Lt = typeof window < "u" ? Le : $;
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
function mo(...e) {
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
function po(e) {
  const t = A({ ...e });
  return Lt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const ll = bn(null);
function lv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Wb
  });
  Or(t, () => n.current, []), Lt(() => {
    Object.assign(
      n.current,
      sl({ groupId: e })
    );
  });
}
function cl({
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
  }), m = cn((M) => {
    It(y.current.onLayoutChange, M) || (y.current.onLayoutChange = M, l == null || l(M));
  }), p = cn(
    (M, E) => {
      It(y.current.onLayoutChanged, M) || (y.current.onLayoutChanged = M, c == null || c(M, { isUserInteraction: E }));
    }
  ), w = ho(i), v = A(null), [b, S] = iv(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = mo(v, a);
  lv(w, s);
  const P = cn(
    (M, E) => {
      const x = Rt(), C = ja(M), F = vt(M);
      if (F) {
        let W = !1;
        switch (x.state) {
          case "active": {
            W = x.hitRegions.some(
              (q) => q.group === C
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[E] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), L = po({
    defaultLayout: n,
    disableCursor: r
  }), _ = j(
    () => ({
      get disableCursor() {
        return !!L.disableCursor;
      },
      getPanelStyles: P,
      id: w,
      orientation: u,
      registerPanel: (M) => {
        const E = k.current;
        return E.panels = Ar(u, [
          ...E.panels,
          M
        ]), S(), () => {
          E.panels = E.panels.filter(
            (x) => x !== M
          ), S();
        };
      },
      registerSeparator: (M) => {
        const E = k.current;
        return E.separators = Ar(u, [
          ...E.separators,
          M
        ]), S(), () => {
          E.separators = E.separators.filter(
            (x) => x !== M
          ), S();
        };
      },
      updatePanelProps: (M, { disabled: E }) => {
        const x = k.current.panels.find(
          (W) => W.id === M
        );
        x && (x.panelConstraints.disabled = E);
        const C = ja(w), F = vt(w);
        C && F && ht(C, {
          ...F,
          derivedPanelConstraints: Nr(C)
        });
      },
      updateSeparatorProps: (M, {
        disabled: E,
        disableDoubleClick: x
      }) => {
        const C = k.current.separators.find(
          (F) => F.id === M
        );
        C && (C.disabled = E, C.disableDoubleClick = x);
      }
    }),
    [P, w, S, u, L]
  ), O = A(null);
  return Lt(() => {
    const M = v.current;
    if (M === null)
      return;
    const E = k.current;
    let x;
    if (L.defaultLayout !== void 0 && Object.keys(L.defaultLayout).length === E.panels.length) {
      x = {};
      for (const de of E.panels) {
        const me = L.defaultLayout[de.id];
        me !== void 0 && (x[de.id] = me);
      }
    }
    const C = {
      disabled: !!o,
      element: M,
      id: w,
      mutableState: {
        defaultLayout: x,
        disableCursor: !!L.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    O.current = C;
    const F = sv(C), { defaultLayoutDeferred: W, derivedPanelConstraints: q, layout: se } = vt(C.id, !0);
    !W && q.length > 0 && (m(se), p(se, !1));
    const he = uo(w, (de) => {
      const { defaultLayoutDeferred: me, derivedPanelConstraints: X, layout: ce } = de.next;
      if (me || X.length === 0)
        return;
      const Me = C.panels.map(({ id: te }) => te).join(",");
      C.mutableState.layouts[Me] = ce, X.forEach((te) => {
        if (te.collapsible) {
          const { layout: Ie } = de.prev ?? {};
          if (Ie) {
            const fe = _e(
              te.collapsedSize,
              ce[te.panelId]
            ), oe = _e(
              te.collapsedSize,
              Ie[te.panelId]
            );
            fe && !oe && (C.mutableState.expandedPanelSizes[te.panelId] = Ie[te.panelId]);
          }
        }
      });
      const re = Rt().state !== "active";
      m(ce), re && p(ce, de.isUserInteraction);
    });
    return () => {
      O.current = null, F(), he();
    };
  }, [
    o,
    w,
    p,
    m,
    u,
    b,
    L
  ]), $(() => {
    const M = O.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(ll.Provider, { value: _, children: /* @__PURE__ */ h(
    "div",
    {
      ...g,
      className: t,
      "data-group": !0,
      "data-testid": w,
      id: w,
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
cl.displayName = "Group";
function go() {
  const e = Et(ll);
  return ve(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function cv(e, t) {
  const { id: n } = go(), r = A({
    collapse: cr,
    expand: cr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: cr
  });
  Or(t, () => r.current, []), Lt(() => {
    Object.assign(
      r.current,
      al({ groupId: n, panelId: e })
    );
  });
}
function _r({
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
  const m = !!l, p = ho(l), w = po({
    disabled: a
  }), v = A(null), b = mo(v, s), {
    getPanelStyles: S,
    id: k,
    orientation: T,
    registerPanel: P,
    updatePanelProps: L
  } = go(), _ = d !== null, O = cn(
    (C, F, W) => {
      d == null || d(C, l, W);
    }
  );
  Lt(() => {
    const C = v.current;
    if (C !== null) {
      const F = {
        element: C,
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
          disabled: w.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return P(F);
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
    P,
    w
  ]), $(() => {
    L(p, { disabled: a });
  }, [a, p, L]), cv(p, f);
  const M = () => {
    const C = S(k, p);
    if (C)
      return JSON.stringify(C);
  }, E = Nt(
    (C) => uo(k, C),
    M,
    M
  );
  let x;
  return E ? x = JSON.parse(E) : o !== void 0 ? x = {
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
      ref: b,
      style: {
        ...uv,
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
            touchAction: T === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
_r.displayName = "Panel";
const uv = {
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
function dv({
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
function ul({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = ho(a), c = po({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = I({}), [f, g] = I("inactive"), [y, m] = I(!1), p = A(null), w = mo(p, o), {
    disableCursor: v,
    id: b,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: T
  } = go(), P = S === "horizontal" ? "vertical" : "horizontal";
  Lt(() => {
    const O = p.current;
    if (O !== null) {
      const M = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, E = k(M), x = Ub(
        (F) => {
          g(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (W) => W.separator === M
            ) ? F.next.state : "inactive"
          );
        }
      ), C = uo(
        b,
        (F) => {
          const { derivedPanelConstraints: W, layout: q, separatorToPanels: se } = F.next, he = se.get(M);
          if (he) {
            const de = he[0], me = he.indexOf(de);
            d(
              dv({
                layout: q,
                panelConstraints: W,
                panelId: de.id,
                panelIndex: me
              })
            );
          }
        }
      );
      return () => {
        x(), C(), E();
      };
    }
  }, [b, l, k, c]), $(() => {
    T(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, T]);
  let L;
  n && !v && (L = "not-allowed");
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
      "aria-orientation": P,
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
      ref: w,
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
ul.displayName = "Separator";
const yo = 30, bo = 65, pn = 50, fv = 100 - bo, hv = 100 - yo;
function mv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(bo, Math.max(yo, t)) : pn;
}
function vo(e) {
  return 100 - e;
}
function Ot(e) {
  return `${e}%`;
}
const wo = "reader-document", gn = "reader-assistant", dl = "retainpdf.reader.ai-split-layout.v1", pv = {
  [wo]: vo(pn),
  [gn]: pn
};
function So(e) {
  const t = mv(e == null ? void 0 : e[gn]);
  return {
    [wo]: vo(t),
    [gn]: t
  };
}
function gv() {
  try {
    const e = JSON.parse(localStorage.getItem(dl) || "null");
    return So(e);
  } catch {
    return pv;
  }
}
function yv(e) {
  try {
    localStorage.setItem(dl, JSON.stringify(So(e)));
  } catch {
  }
}
function ur(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = So(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[gn]}vw`
  );
}
function bv() {
  const e = A(null), [t] = I(gv);
  Le(() => {
    const o = e.current;
    return ur(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = N((o) => {
    ur(e.current, o);
  }, []), r = N((o, a) => {
    ur(e.current, o), a.isUserInteraction && yv(o);
  }, []);
  return /* @__PURE__ */ R(
    cl,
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
          _r,
          {
            id: wo,
            defaultSize: Ot(vo(pn)),
            minSize: Ot(fv),
            maxSize: Ot(hv)
          }
        ),
        /* @__PURE__ */ h(
          ul,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          _r,
          {
            id: gn,
            defaultSize: Ot(pn),
            minSize: Ot(yo),
            maxSize: Ot(bo)
          }
        )
      ]
    }
  );
}
function vv({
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
function wv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(vv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ R(we, { children: [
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
function Sv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function kv() {
  const [e, t] = I(!1), n = hs(), r = A(null), o = Ri(), a = j(() => [...nf, ...qm(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Sv(i.target)) return;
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
        children: /* @__PURE__ */ h(cc, { ...xe, "aria-hidden": !0 })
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
const Tv = ["source", "sideBySide", "translated"], Ev = { source: "", translated: "", sideBySide: "" };
function Mv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = On(e.sourceUrl), n = On(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Ec({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Pv(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Mv(e) : Ev,
    [e]
  ), o = j(
    () => Tv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = On(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Tc(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Mc(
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
        Pc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Rv = {
  source: bs,
  sideBySide: vs,
  translated: ws
}, Iv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function xv(e) {
  const t = Ze(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Pv(n), i = A(null);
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
      /* @__PURE__ */ h(uc, { ...xe, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = Al[l], u = On(r[l]), d = a.has(l), f = !!u && !d, g = f ? "" : _l(l, r), y = Rv[l];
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
            /* @__PURE__ */ h(y, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ R("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ R("span", { className: "reader-download-action-label", children: [
                Iv[l],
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
const Nv = "retainpdf:reader:bookmarks:v1:", Av = 200;
function ko() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function fl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Nv}${t}` : "";
}
function _v(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function un(e, t = ko()) {
  const n = fl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = _v(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Lr = /* @__PURE__ */ new Set();
function Lv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Lr.add(n), () => {
    Lr.delete(n);
  };
}
function $r(e, t, n) {
  const r = fl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Av);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Lr]) a(e);
  return o;
}
function $v(e, t, n = "", { storage: r = ko(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = un(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? $r(e, a.filter((i) => i.page !== s), r) : $r(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Cv(e, t, n = ko()) {
  return $r(e, un(e, n).filter((r) => r.page !== t), n);
}
function Dv(e, t) {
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
function hl(e, t) {
  const [n, r] = I(() => un(e));
  $(() => (r(un(e)), Lv(e, () => r(un(e)))), [e]);
  const o = N((s) => {
    r($v(e, s, Dv(t, s)));
  }, [e, t]), a = N((s) => r(Cv(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Ov({ filled: e }) {
  return /* @__PURE__ */ h(dc, { ...xe, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Fv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = hl(e, r);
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
        children: /* @__PURE__ */ h(Ov, { filled: i })
      }
    ),
    /* @__PURE__ */ h(zv, { scope: e })
  ] });
}
function zv({ scope: e }) {
  var l;
  const [t, n] = I(!1), r = A(null), { favorites: o, remove: a } = Oi(e), s = (l = Ze()) == null ? void 0 : l.goToPage;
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
        children: /* @__PURE__ */ h(Ts, { ...xe, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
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
            children: /* @__PURE__ */ h(st, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ h("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function Bv(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Hv(e) {
  const t = Ze(), n = eo(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Nu(a), d = a > qs + 1e-3, f = a < Wn - 1e-3, g = Ft(r, Bt()), y = g >= Wn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, p] = I(!1), [w, v] = I(`${i}`);
  $(() => {
    m || v(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, m]);
  const b = () => {
    if (p(!1), !c || l <= 0)
      return;
    const S = Number(`${w}`.trim());
    c(ai(S, l));
  };
  return /* @__PURE__ */ R("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ R("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Fv,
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
            S.preventDefault(), b();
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
                value: w,
                autoFocus: !0,
                onChange: (S) => v(S.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), p(!1), v(`${i}`));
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
            !c || l <= 0 || (v(`${i}`), p(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread ? /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ h(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available ? "true" : "false",
            "aria-label": "双页",
            title: Bv(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ h(fc, { ...xe, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ h(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ h(hc, { ...xe, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(fn(a, -1)),
            children: /* @__PURE__ */ h(Ps, { ...xe, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ h(Rs, { ...xe, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ h(kv, {}) })
    ] })
  ] });
}
function ns(e) {
  var t, n;
  return Zs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Uv(e) {
  const [t, n] = I(() => ({
    scope: e,
    panel: ns(Ve(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: ns(Ve(e))
    });
  }, [e]), $(() => {
    t.scope === e && Sn(t.scope, {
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
const Cr = "download-toast";
function jv({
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
function Wv(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    fr.dismiss(Cr);
    return;
  }
  fr.custom(
    () => /* @__PURE__ */ h(jv, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Cr, duration: 1 / 0 }
  );
}
function Kv() {
  const e = N((t) => {
    t && (t.setState = Wv, t.hide = () => fr.dismiss(Cr));
  }, []);
  return /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ h(Ul, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const rs = { itemId: null, origin: null };
function Vv() {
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
function qv(e) {
  const t = (n) => {
    const r = os.indexOf(n.id);
    return r < 0 ? os.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Dr({
  place: e,
  active: t = null,
  extensions: n = so
}) {
  const r = e === "side" ? qv(n) : n, [o, a] = I(null), s = Ri(), i = (f) => {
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
    const g = i(f.id), y = e === "side" ? io([f]) : [];
    return !g.length && !y.length ? null : /* @__PURE__ */ R(Kn, { children: [
      g.map((m) => {
        const p = `${f.id}:${m.key}`, w = m.Icon;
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
                var v;
                if (m.popup) {
                  a((b) => b === `${p}:popup` ? null : `${p}:popup`);
                  return;
                }
                (v = m.onClick) == null || v.call(m), l();
              },
              children: e === "compare" ? /* @__PURE__ */ h(zn, { ...Jo, "aria-hidden": !0 }) : m.mark ?? /* @__PURE__ */ h(w, { ...xe, "aria-hidden": !0 })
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
              onClick: () => a((v) => v === `${p}:dropdown` ? null : `${p}:dropdown`),
              children: /* @__PURE__ */ h(zn, { ...Jo, "aria-hidden": !0 })
            }
          ) : null
        ] }, p);
      }),
      y.length ? /* @__PURE__ */ h(Ab, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ R("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const as = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Jv = [];
function Xv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ R("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ R(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Is, { ...xe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Gv({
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
  const g = ((L = Ze()) == null ? void 0 : L.regions) ?? Jv, y = j(() => Af(g, s), [g, s]), [m, p] = I(-1);
  $(() => p(-1), [s]);
  const w = A(null), v = A(null), b = A(n);
  b.current = n, $(() => {
    if (l) return;
    const _ = (M) => {
      var x, C;
      const E = M.target;
      !E || (x = v.current) != null && x.contains(E) || (C = E.closest) != null && C.call(E, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, O = (M) => {
      M.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", O);
    };
  }, [l]);
  const S = A(null);
  $(() => {
    var _;
    e === "search" && ((_ = w.current) == null || _.focus());
  }, [e, i]), $(() => {
    var _, O, M;
    e === "search" && m >= 0 && ((M = (O = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : O.scrollIntoView) == null || M.call(O, { block: "nearest" }));
  }, [e, m]);
  const k = (_) => {
    const O = y[_];
    O && (p(_), r(O.itemId));
  }, T = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], P = T.includes(e) ? e : "search";
  return /* @__PURE__ */ R("aside", { ref: v, className: "reader-finder", "data-finder-tab": P, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${as[P]}`, children: [
    /* @__PURE__ */ R("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((_) => /* @__PURE__ */ R(V, { className: "reader-finder-tab", role: "tab", "aria-selected": P === _, onClick: () => t(_), children: [
        as[_],
        _ === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ h(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(st, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? c : P === "visited" ? u : P === "issues" ? d : null,
    P !== "search" ? null : /* @__PURE__ */ R(we, { children: [
      /* @__PURE__ */ R("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Ur,
          {
            ref: w,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (_) => a(_.target.value),
            onKeyDown: (_) => {
              _.key === "Enter" ? (_.preventDefault(), k(_f(m, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), l ? _.currentTarget.blur() : n()), _.stopPropagation();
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
function ml(e, t = []) {
  for (const n of e)
    t.push(n), ml(n.children, t);
  return t;
}
const Yv = 24, tn = 28, ss = 15;
function pl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Zv(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: ml(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Qv(e, t) {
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
function ew(e, t) {
  const n = pl(e) > Yv, r = Math.max(1, Math.ceil(e.length / tn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= tn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(tn / 2)), o.length - tn);
  return o.slice(s, s + tn);
}
function tw(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const nw = [];
function is({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, M;
  const s = ((O = Ze()) == null ? void 0 : O.regions) ?? nw, i = ((M = eo()) == null ? void 0 : M.currentPage) ?? 1, l = j(() => Zv(e, If(s)), [e, s]), c = j(() => Qv(l, i), [l, i]), u = j(() => ew(l, c), [l, c]), d = pl(l), [f, g] = I(""), y = j(() => tw(l, f), [l, f]), [m, p] = I(() => /* @__PURE__ */ new Set()), w = A(null), v = A(!1), b = () => {
    c.chapterId && !m.has(c.chapterId) && p((E) => new Set(E).add(c.chapterId)), v.current = !0;
  };
  if ($(() => {
    (r || o) && b();
  }, [r, o]), Le(() => {
    var E, x, C;
    v.current && (v.current = !1, (C = (x = (E = w.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || C.call(x, { block: "center" }));
  }), !l.length) return null;
  const S = (E) => p((x) => {
    const C = new Set(x);
    return C.has(E) ? C.delete(E) : C.add(E), C;
  }), k = (E, x) => {
    p((C) => C.has(x) ? C : new Set(C).add(x)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, T = !!f.trim(), P = (E, x) => /* @__PURE__ */ R(
    V,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === c.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => k(E, x),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ R("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), L = r ? "取消固定" : "固定在左边", _ = /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ R("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(V, { className: "reader-toc-pin", "aria-label": L, title: L, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(mc, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(ys, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ss ? /* @__PURE__ */ R("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Is, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Ur,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => g(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? g("") : (E.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ h(st, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: w, children: y.length ? y.map((E) => {
      const x = T || m.has(E.id);
      return /* @__PURE__ */ R("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ R("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ h(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${E.title}」`,
              onClick: () => S(E.id),
              children: x ? /* @__PURE__ */ h(zn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ms, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          P(E, E.id)
        ] }),
        x ? E.children.map((C) => /* @__PURE__ */ h("div", { children: P(C, E.id) }, C.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: _ }) : /* @__PURE__ */ R(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= ss ? "true" : void 0, children: _ })
      ]
    }
  );
}
function rw({ active: e }) {
  return /* @__PURE__ */ R("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ h(Dr, { place: "side", active: e }),
    /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(xv, {})
  ] });
}
function ow(e) {
  const [t, n] = I([]);
  return $(() => {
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
function aw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const sw = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, iw = ["failed", "content", "layout"];
function lw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function cw(e, t, n) {
  const r = ow(e), [o, a] = I(-1);
  $(() => a(-1), [r]);
  const s = N((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || lw(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, y = aw(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), g(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function uw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dw(e) {
  var r;
  if (e.shiftKey || uw(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ks}`))) return null;
  const n = Number((r = t.closest(`[${Ee}]`)) == null ? void 0 : r.getAttribute(Ee)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function fw({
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
function hw({ edit: e }) {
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
const gl = "retainpdf:reader:doc-theme:v1", ls = "data-reader-doc";
function yl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function mw(e = yl()) {
  try {
    return (e == null ? void 0 : e.getItem(gl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function pw(e, t = yl()) {
  try {
    t == null || t.setItem(gl, e);
  } catch {
  }
}
function cs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ls, "dark") : t.removeAttribute(ls));
}
function gw() {
  const [e, t] = I(() => mw());
  $(() => {
    cs(e);
  }, [e]), $(() => () => cs("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return pw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function yw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = hl(e, t);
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
function bw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ R("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    iw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ R("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ R("h4", { children: [
          sw[o],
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
function vw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function ww(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Sw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ R("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = vw(t, a.page);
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
                ww(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function kw({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, y = Ze(), m = eo(), p = (m == null ? void 0 : m.currentPage) ?? 1, w = n.issues.length;
  return /* @__PURE__ */ h(we, { children: a ? /* @__PURE__ */ h(
    Gv,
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
        yw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: p,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        Sw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: w ? /* @__PURE__ */ h(bw, { nav: n }) : void 0,
      issueCount: w
    }
  ) : null });
}
function Tw({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(we, { children: n ? /* @__PURE__ */ h(
    Vy,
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
function Ew(e) {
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
const Mw = 720;
function Pw(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Mw;
}
function Rw(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Iw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = I(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Ew({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Hd({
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
    d.current !== e.viewStateKey && Wd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function xw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Ud(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = I(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && Kd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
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
  return { latestLivePage: s, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
function Nw() {
  const [e] = I(Bm), t = Gm(e), n = Km(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Aw(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function _w(e, t, {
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
  const { session: m, panes: p } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const v = N(() => w.current, []), b = j(() => ({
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
    currentPage: v,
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
  ]), { contributionStore: S, contributions: k, reserveRight: T } = t, P = j(() => Hm(k), [k]), L = j(() => Vm(k), [k]), _ = j(() => Wm(k), [k]), O = j(() => Um(k), [k]), M = jm(k);
  return { readerApi: b, contributionStore: S, contributions: k, pageLayers: P, compareVersion: L, textMarks: _, menuSections: O, pointerTakenId: M, reserveRight: T };
}
function Lw() {
  try {
    return Ye().translationEdit ?? null;
  } catch {
    return null;
  }
}
const $w = "这本书正在处理（翻译或排版），处理完才能改。", Cw = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Dw({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = Lw(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Cf(s), c = !t || dn(t), u = Hf(n), [d, f] = I(""), [g, y] = I(null), [m, p] = I(() => /* @__PURE__ */ new Map()), [w, v] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, S] = I(() => /* @__PURE__ */ new Map()), [k, T] = I({ phase: "idle" }), P = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), P.drafts.clear(), P.generation.current = null, S(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      F || f(`${W || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let F = !1;
    return a.fetchRevisions(d).then((W) => {
      F || p(Uf(W, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, c]);
  const L = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!c) {
        L || T({ phase: "running", seenActive: !0 });
        return;
      }
      L && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, L, c, t]);
  const _ = j(() => {
    const F = new Map(m);
    if (w.renderedAt === u)
      for (const [W, q] of w.edits) F.set(W, q);
    return F;
  }, [m, w, u]), O = N((F) => {
    const W = `${F || ""}`.trim();
    W && y({ itemId: W, page: Df(W) });
  }, []), M = N(() => y(null), []), E = N((F, W) => {
    v((q) => {
      const se = new Map(q.renderedAt === u ? q.edits : []);
      return se.set(F, W), { renderedAt: u, edits: se };
    }), S((q) => new Map(q).set(F, (q.get(F) || 0) + 1));
  }, [u]), x = N(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await a.rerender(s), T({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        T({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), C = l ? Cw : !c || k.phase === "running" || k.phase === "submitting" ? $w : "";
  return j(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: g,
    select: O,
    close: M,
    memory: P,
    pendingEdits: _,
    savedCounts: b,
    markSaved: E,
    rerender: k,
    startRerender: x
  }), [i, C, a, d, g, O, M, P, _, b, E, k, x]);
}
function Ow(e, t) {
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
function Fw(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = Dw({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = N((f, g) => {
    di(l, f) && (t === "source" && i("compare"), g != null && g.trim() && c.set(f, g), s(f));
  }, [l, s, t, i, c]);
  Ow(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, y] of a.savedCounts) f.set(g, (f.get(g) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const zw = "reader-finder-input";
function Bw(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Hw(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Bw(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(zw) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const bl = "retainpdf.reader.sidebar.v1", Uw = ["search", "bookmarks", "visited", "issues"], jw = 900;
function Ww() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(bl)) || "{}");
    return { tab: Uw.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Kw(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(bl, JSON.stringify(e));
  } catch {
  }
}
function Vw() {
  const e = `(min-width: ${jw}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function qw(e, t) {
  const [n] = I(Ww), [r, o] = I(null), [a, s] = I(n.tab), l = Vw(), c = N((T) => {
    o(T), T && s(T);
  }, []);
  $(() => {
    Kw({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((T) => T ? null : a), [a]), d = N((T) => {
    o((P) => P === T ? null : T), s(T);
  }, []), [f, g] = I(""), [y, m] = I("");
  $(() => {
    const T = f.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => m(T), T ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [f]);
  const [p, w] = I(0), v = N(() => {
    c("search"), w((T) => T + 1);
  }, [c]);
  Hw(v);
  const b = N(() => {
    l || o(null);
  }, [l]), S = N((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), b();
  }, [e.jumpToAnchor, b, t]), k = N((T) => {
    t == null || t("书签"), e.goToPage(T), b();
  }, [e.goToPage, b, t]);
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
const Jw = 1500, Xw = 30, Gw = 450, us = { back: [], forward: [], visited: [] };
function vl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Xw);
}
function Yw(e, t, n) {
  const r = vl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Zw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function Qw(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function e0({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(us), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), l = A(null);
  $(() => {
    o(us), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = N(() => Ht(a.current.shellEl, a.current.pane), []), u = N((m) => Mt(a.current.shellEl, m, "auto", a.current.pane), []), d = N((m) => {
    if (i.current) return;
    const p = c();
    if (!p) return;
    const w = Date.now(), v = w - s.current < Jw;
    s.current = w, o((b) => Yw(b, { ...p, at: w, source: "跳走前" }, v)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const b = c();
      b && !i.current && o((S) => ({ ...S, visited: vl(S.visited, { ...b, at: Date.now(), source: m }) }));
    }, Gw);
  }, [c]), f = N((m, p) => (...w) => {
    d(m), p(...w);
  }, [d]), g = N((m) => {
    const p = c();
    if (!p) return !1;
    const w = Zw(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, m);
    return !w || !u(w.to) ? !1 : (s.current = 0, o(w.history), !0);
  }, [c, u]);
  $(() => {
    const m = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Qw(p.target) || g(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [g]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: c, restore: u, pause: y };
}
const t0 = 250, n0 = 6, r0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function o0(e) {
  const [t, n] = I(null), r = A(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: p, release: w } = s;
      s = null;
      let v = 0;
      const b = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), w();
        });
      };
      b(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var v, b;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const w = (b = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : b.call(v, r0);
      w && (w.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: w }, c(), o = window.setTimeout(() => {
        var T, P;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (P = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || P.removeAllRanges(), a.target.click();
      }, t0));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > n0 && (c(), a = null);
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
function a0({ page: e }) {
  return e ? /* @__PURE__ */ R("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function s0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Xs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function i0(e, t) {
  return t === null || e !== t;
}
function l0(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Ve(e.viewStateKey), s = s0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Bt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      i0(e.mode, o.current) && (o.current = null, Sn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const c0 = [];
function u0(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((p, w) => {
    r((v) => ({ ...v, [w]: { url: o.current[w], nodes: p } }));
  }, []), s = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const w = n.translated;
    return w && w.url === t.translatedUrl && w.nodes.length ? w.nodes : c0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = I(0), u = N((p, w) => {
    i.current[w] = { url: o.current[w], pdf: p }, c((v) => v + 1);
  }, []), [d, f] = I(null), g = N((p) => f(p), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const m = j(() => {
    const p = (w, v) => {
      const b = i.current[w];
      return b && b.url === v ? b.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: y, zoomDocuments: m };
}
function d0() {
  const e = ef(), { boot: t, panes: n, session: r } = e, o = e0({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = o0(o), i = N((ge, Oe, mt = "跳转") => {
    a(mt), e.goToPage(ge, Oe);
  }, [a, e.goToPage]), l = N((ge, Oe, mt = "跳转") => {
    a(mt), e.jumpToAnchor({ block_id: ge }, Oe);
  }, [a, e.jumpToAnchor]), c = N((ge) => i(ge, void 0, "目录"), [i]), u = N((ge) => l(ge, void 0, "目录"), [l]), d = N((ge) => i(ge, void 0, "页码"), [i]), f = N((ge, Oe) => i(ge, Oe, "收藏"), [i]), g = Uv(e.viewStateKey), y = g.panel, m = g.setPanel, p = y !== null, w = Nw(), { reserveRight: v } = w, b = p || v > 0, S = qw(e, a), { finder: k, findTerm: T } = S, P = !!k && S.pinned, [L, _] = I(!1), O = L && S.pinned, M = N(() => {
    m(null);
  }, []);
  Aw(v, y, M);
  const { liveTranslationVisible: E, setLiveTranslationVisible: x, paneComposition: C, liveToggles: F, sourceViewOnly: W, visiblePdfMode: q } = Iw(
    e,
    p,
    Pw(e.shell.shellWidth, b || P || O)
  );
  l0(e, W);
  const se = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: he, toggleDocDark: de } = gw();
  lf({
    toggleDocDark: de,
    mode: q,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: d,
    spread: e.layoutSpread,
    toggleSpread: e.toggleSpread,
    enabled: e.showHud
  });
  const { latestLivePage: me, jumpToLatestLivePage: X, offerCompletion: ce, setCompletionDismissedKey: Me, sourcePaneAction: re } = xw(e, {
    liveTranslationVisible: E,
    setLiveTranslationVisible: x,
    liveToggles: F,
    sourceViewOnly: W,
    visiblePdfMode: q
  }), te = N((ge) => {
    const Oe = Rw(ge, e.liveTranslationAvailable);
    Oe !== null && x(Oe), e.setModeKeepingPage(ge);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Ie = N((ge) => {
    m(ge);
  }, []), [fe] = I(Vv), oe = N((ge) => e.jumpToAnchor({ block_id: ge }), [e.jumpToAnchor]), Ne = N((ge) => l(ge, void 0, "待改"), [l]), B = cw(e.sourceOnly ? "" : r.jobId, e.currentPage, Ne), [J, G] = I(null), ie = l, { bookmarks: pe, onPdfOutline: ue, onPdfDocument: ne, zoomItem: be, setZoomItem: le, zoomBlock: H, closeZoom: ee, zoomDocuments: ye } = u0(e), { blockEdit: Pe, editBlock: $e, revisedBlocks: Ae } = Fw(e, q, fe), [Qe, Fe] = I(null), Je = N(() => Fe(null), []), ze = Eg({ documentId: r.documentId, jobId: r.jobId }), [Ce, We] = I(!1), Be = Ce ? null : r.translatedLayout, He = e.sessionFiles.translatedUrl, Ue = A(null), it = N(() => {
    var ge;
    if (!He) return Promise.resolve(null);
    if (((ge = Ue.current) == null ? void 0 : ge.url) !== He) {
      const Oe = Fs(He).catch((mt) => (console.warn("[reader] 译文 PDF 没读到：", mt), Ue.current = null, null));
      Ue.current = { url: He, promise: Oe };
    }
    return Ue.current.promise;
  }, [He]), U = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ce,
      setUsePdf: We,
      layout: Be,
      loadPdf: it
    }),
    [r.translatedLayout, Ce, Be, it]
  ), {
    readerApi: Z,
    contributionStore: Y,
    contributions: ae,
    pageLayers: D,
    compareVersion: z,
    textMarks: K,
    menuSections: Q,
    pointerTakenId: Re
  } = _w(e, w, {
    translationVersions: ze,
    bookmarks: pe,
    regionHover: fe,
    assistantPanel: y,
    closeAssistant: M,
    visiblePdfMode: q,
    changeWorkspace: te,
    jumpToBlockIn: ie,
    zoomDocuments: ye,
    editBlock: Pe.available && !Pe.blockedReason ? $e : null,
    translatedPane: U,
    panelHost: J,
    goToPage: i
  }), et = !!Re, [$t, Tn] = I([]), wl = j(() => ({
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
    jumpToBlock: oe,
    revisedBlocks: Ae,
    onPdfOutline: ue,
    onPdfDocument: ne,
    zoomBlock: H,
    textMarks: K,
    pageLayers: D,
    editBlock: Pe.available ? $e : void 0,
    blockEdit: Pe,
    editShowsSource: q !== "compare",
    findTerm: k === "search" ? T : "",
    compareVersion: z,
    translatedLayout: Be,
    pointerTaken: et,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: W,
    download: e.download,
    goToPage: f,
    assistant: { select: Ie, close: M },
    docDark: he,
    toggleDocDark: de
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
    oe,
    Ae,
    ue,
    ne,
    H,
    K,
    D,
    Pe,
    $e,
    q,
    k,
    T,
    z,
    Be,
    et,
    e.sourceOnly,
    W,
    e.download,
    f,
    Ie,
    M,
    he,
    de
  ]), Sl = j(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), kl = [
    js,
    `is-workspace-${se}`,
    p ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    O ? "is-toc-docked" : "",
    C.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(Jm, { api: Z, store: Y, children: /* @__PURE__ */ h(Yh, { value: wl, hud: Sl, children: /* @__PURE__ */ R(
    "div",
    {
      className: kl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": se,
      "data-pointer-taken": Re || void 0,
      onContextMenu: (ge) => {
        const Oe = dw(ge);
        if (!Oe) return;
        const mt = [
          ...Ug(e.viewStateKey),
          ...da(ae, { target: ge.target, clientX: ge.clientX, clientY: ge.clientY, page: Oe.page })
        ];
        !mt.length && !Q.length || (ge.preventDefault(), Tn(mt), Fe(Oe));
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-workspace", children: [
          O ? /* @__PURE__ */ h(is, { bookmarks: pe, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: _ }) : null,
          /* @__PURE__ */ h(kw, { state: S, bookmarkScope: e.viewStateKey, issues: B, journal: o, outline: pe }),
          /* @__PURE__ */ R("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              zm,
              {
                mode: q,
                documentReady: !!r.jobId,
                sourceViewOnly: W,
                onModeChange: te,
                compareExtra: /* @__PURE__ */ h(Dr, { place: "compare" }),
                liveTranslation: F.topBarPill ? {
                  visible: E,
                  state: e.liveTranslation,
                  onToggle: () => x((ge) => !ge),
                  latestPage: E ? me : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: X
                } : null,
                completion: ce ? {
                  onOpenCompare: () => {
                    Me(e.viewStateKey), te("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(pf, { onBeforeClose: r.prepareClose })
              }
            ),
            O ? null : /* @__PURE__ */ h(is, { bookmarks: pe, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: _ }),
            /* @__PURE__ */ h(rw, { active: y }),
            /* @__PURE__ */ h(qg, { scope: e.viewStateKey, menuItemsAt: (ge) => da(ae, ge) }),
            /* @__PURE__ */ h(xm, { paneComposition: C, markdownSplit: p, assistantSplit: b, liveTranslation: e.liveTranslation, sourcePaneAction: re }),
            /* @__PURE__ */ h(wv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              Hv,
              {
                mode: q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Xv, { open: k, onToggle: S.toggleSidebar, issueCount: B.issues.length }),
                leftSlot: /* @__PURE__ */ h(hw, { edit: Pe }),
                toolsSlot: /* @__PURE__ */ h(Dr, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: q !== "compare", onToggle: e.toggleSpread }
              }
            )
          ] }),
          /* @__PURE__ */ R(
            "aside",
            {
              className: "reader-dock",
              hidden: !b,
              "data-dock": p ? "panel" : v ? "extension" : void 0,
              style: !p && v ? { "--reader-dock-width": `${v}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(_b, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: G })
              ]
            }
          )
        ] }),
        p ? /* @__PURE__ */ h(bv, {}) : null,
        /* @__PURE__ */ h(
          Tw,
          {
            session: r,
            zoomDocuments: ye,
            translatedLayout: Be,
            zoomItem: be,
            setZoomItem: le,
            closeZoom: ee,
            visiblePdfMode: q
          }
        ),
        /* @__PURE__ */ h(fw, { menu: Qe, onClose: Je, actions: $t, sections: Q }),
        /* @__PURE__ */ h(Zm, { extensions: so }),
        /* @__PURE__ */ h(Kv, {}),
        /* @__PURE__ */ h(a0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function $0() {
  return /* @__PURE__ */ h(d0, {});
}
export {
  $0 as R,
  d0 as a,
  A0 as b,
  _0 as c,
  np as d,
  Ii as e,
  No as f,
  N0 as g,
  I0 as h,
  bp as l,
  wp as m,
  x0 as r,
  L0 as s,
  Ze as u
};
//# sourceMappingURL=ReaderApp-hkfAqh_p.js.map

var kl = Object.defineProperty;
var To = (e) => {
  throw TypeError(e);
};
var Tl = (e, t, n) => t in e ? kl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Eo = (e, t, n) => Tl(e, typeof t != "symbol" ? t + "" : t, n), Mo = (e, t, n) => t.has(e) || To("Cannot " + n);
var Jt = (e, t, n) => (Mo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Po = (e, t, n) => t.has(e) ? To("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ro = (e, t, n, r) => (Mo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as R, jsx as m, Fragment as we } from "react/jsx-runtime";
import { useState as I, useEffect as $, useMemo as j, useCallback as N, useRef as A, useLayoutEffect as Le, memo as yn, createContext as bn, useContext as Et, Fragment as Kn, forwardRef as El, useImperativeHandle as Or, useSyncExternalStore as Nt, Component as Ml, Suspense as ds, lazy as fs, useId as hs } from "react";
import { pdfjs as Dn, Page as Pl, Document as Rl } from "react-pdf";
import { getReaderAdapters as qe, requireAdapter as qt } from "./adapters.js";
import { resolveReaderDownloadName as Il, resolveReaderDownloadUrls as xl, READER_PROGRESS_COPY as st, trimString as On, READER_DOWNLOAD_ACTIONS as Nl, disabledReason as Al } from "./runtime/state.js";
import { r as _l, b as Ll } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as dr, isFinishedJobStatus as dn } from "@retainpdf/domain/job";
import { n as ms, d as $l, f as Xn, k as Io, b as Cl, c as Dl, j as je, p as ht, g as Ol, l as dt, i as ps } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as zl } from "@retainpdf/api/documents";
import { isReaderTransportError as Fl, createReaderTransportError as Bl } from "./contracts.js";
import { toast as fr, Toaster as Hl } from "sonner";
import { ChevronLeft as gs, PenLine as zn, ZoomIn as Ul, Check as zr, X as ot, Copy as Fr, ChevronUp as jl, ChevronDown as Fn, History as Wl, LoaderCircle as Kl, Pin as ys, LogOut as Vl, FileText as bs, Columns2 as vs, Languages as ws, Radio as ql, ArrowDownToLine as Jl, CheckCircle2 as Xl, NotebookPen as Br, StickyNote as Ss, MessageSquareText as Gl, Trash2 as Hr, Pencil as Yl, FileImage as Zl, MessageCircle as ks, Scan as Ql, GitCompareArrows as ec, Star as Ts, Highlighter as Es, CodeXml as tc, Eraser as nc, Undo2 as rc, BookText as oc, ChevronRight as Ms, Minus as Ps, Plus as Rs, ArrowLeft as ac, Play as sc, Activity as ic, CircleHelp as lc, Download as cc, Bookmark as uc, BookOpen as dc, Contrast as fc, Search as Is, PinOff as hc } from "lucide-react";
import { Button as V, Textarea as xs, IconButton as Tt, Input as Ur } from "@retainpdf/ui";
import { e as Ns, m as mc, a as As, c as pc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as _s } from "react-dom";
const gc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, yc = "", bc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), jr = (e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, P0 = (...e) => {
  var n;
  return (((n = qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, R0 = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, it = () => qt("defaultReaderDataPort"), xo = () => qt("defaultReaderPageConfigPort"), No = {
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
}, vc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, wc = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Sc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, kc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Il(...e);
}, Tc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? xl(...e);
}, Ec = (...e) => qt("downloadProtectedResource")(...e), Mc = (...e) => qt("failDownloadToast")(...e), I0 = (e, t) => qt("resolveMarkdownAssetUrl")(e, t), Ao = "/api/v1", Cs = 2 * 1024 * 1024;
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
const Pc = 48 * 1024 * 1024;
function Rc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Ic = 2, Ke = /* @__PURE__ */ new Map();
function hr(e, t) {
  Ke.delete(e), Ke.set(e, t);
}
function Lo(e) {
  if (Ke.size < Ic) return;
  const t = Ke.keys().next().value;
  t && Ke.delete(t);
}
async function xc(e) {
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
  var u, d, f, g, y, p, h, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ke.has(r)) {
    const v = Ke.get(r);
    return hr(r, v), v;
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
    const S = await xc(s);
    throw S && (v.reason = S), v;
  }
  const i = Nc(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Lo(), Ke.set(r, v), v;
  }
  (h = (p = n.signal) == null ? void 0 : p.addEventListener) == null || h.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ke.has(r) ? hr(r, c) : (Lo(), Ke.set(r, c)), c;
}
function Nc(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Pc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Ac = { file: null, loading: !1, error: "" }, _c = { file: null, loading: !0, error: "" };
function Lc(e = "", t = null) {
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
  if (!n) return Ac;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ke.get(n);
  return a ? { file: a, loading: !1, error: "" } : _c;
}
async function zs(e, t) {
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
function $c() {
  const e = () => {
    var r;
    return _l(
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
function Cc() {
  const e = $c(), t = j(() => Sc(Ls), [e]), n = j(() => wc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Dc(e) {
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
  }), f = l.documentId === t ? l.jobId : "", g = u.documentId === t ? u.jobId : "", y = n || f, [p, h] = I({
    jobId: "",
    documentId: ""
  }), b = p.jobId === y ? p.documentId : "", w = t || b, v = !!t && !y, [S, k] = I(null), E = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, P = v || !!E, L = N((O) => {
    const M = `${O.documentId || ""}`.trim();
    if (!M || a.current && a.current !== M) return;
    if (!a.current && s.current)
      h({
        jobId: s.current,
        documentId: M
      });
    else if (!a.current)
      return;
    const T = `${O.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: M,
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
        h((M) => M.jobId === O.jobId && M.documentId === O.documentId ? M : { jobId: O.jobId, documentId: O.documentId });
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
    resolvedJobDocument: p,
    setResolvedJobDocument: h,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: P,
    refreshCommittedDocument: L,
    applyIdentityEvent: _
  };
}
function $o(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Oc(e) {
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
function Fc(e, t) {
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
        type: bc.progress,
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
function Bc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = I(null), [c, u] = I(null), [d, f] = I(""), [g, y] = I(0), p = d === n ? i : null, h = d === n ? c : null, b = $o(p), w = dn(b), v = N(() => {
    y((_) => _ + 1);
  }, []), S = N((_) => {
    l(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = N((_) => {
    l(null), u(null), f(_);
  }, []), E = A(""), P = A(""), L = N(async () => {
    const _ = o.current;
    if (!_ || E.current === _) return;
    const O = Ye().loadJobPayload;
    if (typeof O != "function") return;
    const M = a.current.value;
    E.current = _;
    try {
      const T = await O(_);
      if (s.current || a.current.value !== M || o.current !== _ || !T || typeof T != "object")
        return;
      const x = $o(T);
      l(T), f(r.current), !dn(x) && P.current === _ && (P.current = ""), x === "succeeded" && P.current !== _ && (P.current = _, y((C) => C + 1));
    } catch {
    } finally {
      E.current === _ && (E.current = "");
    }
  }, []);
  return $(() => {
    P.current = "";
  }, [n]), $(() => {
    if (!t || w || !p) return;
    const _ = window.setInterval(() => {
      document.visibilityState !== "hidden" && L();
    }, 1e3);
    return () => window.clearInterval(_);
  }, [w, L, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: h,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: g,
    refreshJobArtifacts: v,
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
function Hc(e, t) {
  e(t), pr(t);
}
function Uc(e) {
  const [t, n] = I(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), pr(a));
  }, [e]), o = N((a) => {
    Hc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), pr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Do(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function jc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Do(n.active_job_id),
    activeVersionId: Do(n.active_version_id)
  };
}
function Wc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Kc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Vc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const qc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Jc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = qc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Xc(e) {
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
async function Gc(e) {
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
function Yc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Zc({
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
  return a === n || !o ? !1 : (o.replace(Yc(o.href, t, a)), !0);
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
function Fs(e) {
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
function Qc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Fs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function eu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: ke(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Qc(a, o);
}
const tu = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), nu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function ru(e) {
  const t = `${e || ""}`.trim();
  return tu.has(t) ? t : "not_kept";
}
const zo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, ou = (e) => `RPR ${e}`;
async function yr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = zo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: ru(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(ke(w.index));
    v >= 0 && l.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: ou(`${w.family}`), weight: ke(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(ke(b))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), h = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: g,
    loadPage(b) {
      const w = l.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Fs(zo(await S.json())) : null).catch(() => null), y.set(b, v)), v;
    },
    loadMath(b) {
      let w = p.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), p.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: h };
}
function au(e, t = fetch) {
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
const Fo = /* @__PURE__ */ new Set();
async function su(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Fo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Fo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Hs(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await su(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function iu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const lu = 5e3, cu = 360;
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
function uu(e, t) {
  const [n, r] = I({ status: "idle" }), [o, a] = I(0), s = A(iu()).current, i = A(Us()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await eu(s);
        d = y ? au(y) : null;
      } else {
        const y = await yr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const p = nu.has(y.reason || "");
            r((h) => h.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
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
      if (u += 1, u > cu) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      yr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((g) => g + 1));
      }).catch(() => {
      });
    }, lu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const du = 3e3, fu = ["erase", "tables"];
function hu(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function mu(e) {
  return !!(e && e.fonts.length && fu.every((t) => e.features.has(t)));
}
async function pu(e, { signal: t, waitMs: n = du } = {}) {
  const r = Us();
  if (!e || !r || hu()) return null;
  const o = (async () => {
    const l = (await yr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !mu(l) || t != null && t.aborted ? null : await Hs(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Bs(l.fonts) } : null;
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
function gu(e) {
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
    sessionEpochRef: p,
    closingRef: h,
    activeLoadAbortRef: b
  } = e, [w, v] = I(""), [S, k] = I(""), [E, P] = I(null), [L, _] = I(null), [O, M] = I(null), [T, x] = I(!1), [C, z] = I(""), [W, q] = I([]), [se, he] = I(!1), [de, me] = I(() => ({
    source: null,
    translated: null
  })), [X, ce] = I(
    En
  ), [Me, re] = I({
    loading: !0,
    percent: 4,
    text: st.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const te = new AbortController(), Ie = p.current.value, fe = Xc({
      sessionEpochRef: p,
      closingRef: h,
      abort: te,
      sessionEpoch: Ie
    });
    b.current = te;
    const oe = Ye();
    if (h.current)
      return te.abort(), () => {
        b.current === te && (b.current = null);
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
        text: st.ready,
        stage: "ready",
        failed: !1
      }), mr({ percent: 100, text: st.ready, stage: "ready" });
    }
    function G() {
      return c != null && c.documentId ? Co(
        c.documentId,
        c.revision
      ) : gc() ? yc : oe.resolveResourceUrl(dr(r));
    }
    async function ie() {
      var ee;
      let ne = { activeJobId: "", activeVersionId: "" };
      try {
        const ye = await ((ee = oe.fetchDocument) == null ? void 0 : ee.call(oe, r));
        ye && (ne = jc(ye));
      } catch {
      }
      const be = Wc({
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
      v(le), k(""), z(""), f(l);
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
      const Pe = Oc(ee.jobPayload) || `${(ye == null ? void 0 : ye.document_id) || ""}`.trim();
      Pe && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Pe
      });
      const $e = Kc({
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
      const Ae = oe.resolveReaderSourcePdf(ee.manifestPayload), Qe = oe.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), ze = typeof Ae == "string" ? Ae : oe.resolveReaderArtifactUrl(Ae), Je = r || Pe, Fe = c != null && c.documentId ? Co(
        c.documentId,
        c.revision
      ) : ze || (Je ? oe.resolveResourceUrl(dr(Je)) : ""), Ce = c ? "" : Qe || "";
      v(Fe || ""), k(Ce), z(Fc(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: l
      });
      let We = null;
      const Be = () => (We = Ce ? pu(t, { signal: fe.signal }) : Promise.resolve(null), Gc({
        sourceFinal: Fe || "",
        translatedFinal: We.then((Y) => Y ? "" : Ce),
        fence: fe,
        setBoot: re
      })), He = !!(Fe || Ce), Ue = le && He ? Be() : null;
      Ue == null || Ue.catch(() => {
      });
      const at = (Y) => {
        fe.isInactive() || (q(c ? [] : ms(Y.regionsPayload)), me(c ? { source: null, translated: null } : $l(Y.readerMetadata)), ce(c ? En : Y.readerErrors ?? En), he(!0));
      };
      if (le ? (Ne = !0, le.then(at)) : at(ee), !He) {
        B(st.failed, st.failed);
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
      x(!1), P(null), _(null), M(null), q([]), he(!1), me({ source: null, translated: null }), ce(En), Bn(re, 8, st.metadata, "metadata");
      try {
        if (s) {
          await ie();
          return;
        }
        if (!t) {
          B(st.failed, st.failed);
          return;
        }
        await pe();
      } catch (ne) {
        if (fe.isClosedOrStale() || (ne == null ? void 0 : ne.name) === "AbortError") return;
        fe.markFailed();
        const be = Number(ne == null ? void 0 : ne.status), le = `${(ne == null ? void 0 : ne.reason) || ""}`, H = Jc({ status: be, reason: le, sessionJobId: t });
        if (H && (await Zc({
          apiPrefix: Ao,
          documentId: H,
          expiredJobId: t
        }) || fe.isClosedOrStale()))
          return;
        if (Vc({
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
        const ee = ne instanceof Error ? ne.message : st.failed;
        B(ee, ee);
      }
    }
    return ue(), () => {
      te.abort(), b.current === te && (b.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, g]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: E,
    translatedFile: L,
    translatedLayout: O,
    assetsReady: T,
    title: C,
    regions: W,
    regionsSettled: se,
    readerMetadata: de,
    readerErrors: X,
    boot: Me
  };
}
function yu() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Cc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = N(() => u.current(), []), f = Dc({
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
    sourceOnly: p,
    sourceViewOnly: h
  } = f, { mode: b, setMode: w, switchSessionMode: v } = Uc(h);
  u.current = () => {
    v("source");
  }, i.current = a, l.current = y, c.current = g;
  const S = Bc({
    sessionJobId: g,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: E,
    jobStatus: P,
    jobTerminal: L,
    jobRefreshRevision: _,
    refreshJobArtifacts: O,
    refreshJobStatus: M
  } = S, T = gu({
    sessionJobId: g,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: p,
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
  }, []), C = j(
    () => ({
      fetchProtected: Ye().fetchProtected,
      jobId: g,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: h
    }),
    [g, k, E, T.sourceUrl, T.translatedUrl, h]
  );
  return {
    jobId: g,
    jobStatus: P,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: L,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: p,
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
    download: C,
    refreshJobArtifacts: O,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: x
  };
}
const bu = 160, vu = 8, wu = 0;
function Su() {
  const e = A(null), [t, n] = I(null), [r, o] = I(wu), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < bu || o((u) => Math.abs(u - c) < vu ? u : c);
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
function ku(e) {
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
function Tu(e, t) {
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
  })), [g, y] = I(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : Yn, h = g.identity === c ? g.tick : 0, b = ku({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = b, v = N((M, T) => {
    u.current === c && f((x) => {
      const C = x.identity === c ? x.pages : Yn;
      return C[T] === M && x.identity === c ? x : {
        identity: c,
        pages: { ...C, [T]: M }
      };
    });
  }, [c]), S = A(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const M = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === M && y((T) => ({
        identity: M,
        tick: T.identity === M ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((M) => M.identity === c && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: c, pages: { source: 0, translated: 0 } }), y((M) => M.identity === c && M.tick === 0 ? M : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const E = j(
    () => Math.max(p.source, p.translated),
    [p]
  ), P = w === "translated" ? p.translated : p.source || p.translated, L = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, O = `${c}-${h}-${L}-${n}-${p.source}-${p.translated}-${_}`;
  return {
    ...b,
    numPagesByPane: p,
    hudNumPages: E,
    primaryNumPages: P,
    metricsTick: h,
    onNumPages: v,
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
const qs = 0.25, Wn = 1, Eu = 0.05, wn = 0.5, Mu = 16, Pu = 8, Js = Mu + Pu, Ru = 720;
function Bt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Xs(e) {
  return Number.isFinite(e) && e < Ru;
}
function zt(e, t = Number.POSITIVE_INFINITY) {
  return Xs(t) && (e === "source" || e === "translated") ? Wn : wn;
}
function ut(e) {
  return Number.isFinite(e) ? Math.min(Wn, Math.max(qs, e)) : wn;
}
function fn(e, t) {
  const n = ut(Number(e) + t * Eu);
  return Math.round(n * 100) / 100;
}
function Iu(e) {
  return Math.round(ut(e) * 100);
}
function Gs(e) {
  const n = (Number(e) || 0) - Js;
  return Math.max(160, Math.floor(n));
}
function xu(e, t = wn) {
  const n = ut(t);
  return Gs((Number(e) || 0) * n);
}
function Nu(e, t) {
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
const Au = 8;
function _u(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Au ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ys = 200, Lu = 960;
function $u(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Cu(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Lu ? "off" : e;
}
function Du(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Ou(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Bo(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Ou(Du(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const zu = [
  "markdown"
], Fu = zu;
function Zs(e) {
  return Fu.includes(e);
}
const Bu = "retainpdf:reader:view:v1:", Ho = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Hu = /* @__PURE__ */ new Set([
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
function Uu({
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
  return t ? `${Bu}${t}` : "";
}
function ju(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Wu(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ho.has(t) || !Ho.has(n) || t === n))
    return { left: t, right: n };
}
function Ku(e) {
  return e === null ? null : Zs(e) ? e : void 0;
}
function Vu(e) {
  return Hu.has(e) ? e : void 0;
}
function ti(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = ju(t.anchor), r = Number(t.zoom), o = Vu(t.mode), a = $u(t.spread), s = Wu(t.splitLayout), i = Ku(t.assistantPanel);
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
function qu(e, t, n = "") {
  var f;
  const [r, o] = I(() => {
    var g;
    return ((g = Ve(n)) == null ? void 0 : g.zoom) ?? zt(e, Bt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Ve(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const g = (p = Ve(n)) == null ? void 0 : p.zoom;
    l.current = g !== void 0;
    const y = g ?? zt(e, Bt());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const g = zt(e, Bt()), y = a.current;
    Math.abs(g - y) < 5e-4 || (i.current = 1, a.current = g, o(g));
  }, [e]);
  const c = N((g, y) => {
    const p = ut(g), h = a.current;
    Math.abs(p - h) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : p / (h || 1), a.current = p, l.current = !0, Sn(s.current, { zoom: p }), o(p));
  }, []), u = N((g) => {
    c(fn(a.current, g));
  }, [c]), d = N((g) => {
    c(zt(g));
  }, [c]);
  return Le(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, Nu(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function Ju(e, t) {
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
const Xu = 160, Gu = 3e-3, Uo = 50, Yu = 16, Zu = 800;
function Qu(e, t = 0) {
  const n = t === 1 ? Yu : t === 2 ? Zu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Uo, Math.min(Uo, r));
  return Math.exp(-o * Gu);
}
function ed(e, t, n = 0) {
  return ut(e * Qu(t, n));
}
function td(e) {
  return Math.round(ut(e) * 100) / 100;
}
function nd(e, t, n) {
  const r = ut(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return ut(t) / r;
  const a = (o + Js) / r;
  return Gs(a * ut(t)) / o;
}
function rd(e) {
  return Array.from(e.querySelectorAll(qr()));
}
function od(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function ad(e, t, n) {
  let r = null;
  for (const s of rd(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = od(i, t, n);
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
function sd(e, t) {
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
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (sd(n, e).scrollLeft += a);
}
function id(e, t, n, r) {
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
const ld = 600, cd = 1e3;
function ud(e, t) {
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
  const l = r.setTimeout(() => c(), cd);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function dd(e, t, n) {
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
      const d = td(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Gt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Gt(f.grid));
      }, ld), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var g, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (g = i.current) == null || g.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, Gt(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: ad(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = ed(d.target, u.deltaY, u.deltaMode);
      const f = nd(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = id(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Xu);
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
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Gt(l.grid), !(!e || !l.anchor) && (ni(e, l.anchor), (c = i.current) == null || c.call(i), i.current = ud(e, l.anchor)));
  }, [t, e]);
}
function fd(e) {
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
function hd(e, t, n = "smooth", r) {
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
function md(e, t, n) {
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
function pd(e, t, n = !0, r = "", o) {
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
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const h = ri(i), b = oi(p, h);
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
const gd = `canvas, .react-pdf__Page, .${Vs}, .${Hn}`, jo = /* @__PURE__ */ new WeakMap();
function yd(e) {
  const t = Number(e.getAttribute(Vn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = jo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(gd), jo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function bd(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function vd(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(qr()).forEach((r) => {
    const o = jn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = yd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function wd(e, t, n = "", r) {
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
      const v = e.current;
      if (!v) return;
      const S = vd(v);
      bd(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, g = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const y = window.setTimeout(g, 100), p = window.setTimeout(() => {
      u = !0, g();
    }, 300), h = window.setTimeout(g, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => g()), w.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(p), window.clearTimeout(h), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Sd = [0, 48, 140, 320, 560], kd = 700, Td = [80, 200, 400], Ed = 500, Md = 50, Pd = /* @__PURE__ */ new Set([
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
]), Rd = 180, Wo = [0, 48, 140, 320, 700, 1200];
function Id(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((T = Ve(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), g = A(null), y = A(null), p = A(a), h = A(""), b = A(n);
  b.current = n;
  const w = N(() => {
    var x;
    (x = d.current) == null || x.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = N(() => {
    !c.current && l.current == null || (w(), g.current != null && (clearTimeout(g.current), g.current = null), l.current = null, c.current = !1);
  }, [w]), S = N((x = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const C = () => {
      y.current = null, Sn(p.current, {
        anchor: Xe(i.current)
      });
    };
    x ? C() : y.current = setTimeout(C, Rd);
  }, []), k = N((x) => {
    i.current = Xe(x), l.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, c.current = !1;
    }, Md);
  }, []);
  $(() => {
    if (!o)
      return;
    let x = !1, C = null, z = null, W = null;
    const q = () => {
      if (x) return;
      const se = e.current;
      if (!se) {
        W = setTimeout(q, 50);
        return;
      }
      C = se, z = () => {
        if (c.current)
          return;
        const he = Ht(C, b.current);
        he && (i.current = he, S());
      }, C.addEventListener("scroll", z, { passive: !0 }), c.current || z();
    };
    return q(), () => {
      x = !0, W != null && clearTimeout(W), C && z && C.removeEventListener("scroll", z);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const x = e.current;
    if (!x) return;
    const C = (z) => {
      z.metaKey || z.ctrlKey || z.altKey || Pd.has(z.key) && v();
    };
    return x.addEventListener("wheel", v, { passive: !0 }), x.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", C), () => {
      x.removeEventListener("wheel", v), x.removeEventListener("touchmove", v), window.removeEventListener("keydown", C);
    };
  }, [o, e, v]), Le(() => {
    var C;
    if (p.current === a) return;
    S(!0), w(), g.current != null && (clearTimeout(g.current), g.current = null), p.current = a, h.current = "";
    const x = (C = Ve(a)) == null ? void 0 : C.anchor;
    i.current = x ? Xe(x) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var C;
    if (!o || !s || !a || h.current === a) return;
    h.current = a;
    const x = Xe(
      ((C = Ve(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = x, l.current = x, c.current = !0, w(), d.current = vr(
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
    const x = l.current ? Xe(l.current) : Xe(i.current);
    return c.current = !0, l.current = x, i.current = x, w(), d.current = vr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Sd,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, kd), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), g.current != null && (clearTimeout(g.current), g.current = null), S(!0);
  }, [w, S]);
  const E = N(() => {
    const x = Ht(
      e.current,
      b.current
    );
    return Xe(x || i.current);
  }, [e]), P = N(() => {
    c.current = !0;
    const x = Ht(
      e.current,
      b.current
    ), C = Xe(x ?? i.current);
    return i.current = C, l.current = C, S(), C;
  }, [e, S]), L = N((x, C, z) => {
    const W = z || b.current, q = ai(x, C || 1), se = { page: q, fraction: 0 };
    i.current = se, c.current = !0, l.current = se, S(), w(), hd(e.current, q, "smooth", W), d.current = md(
      () => e.current,
      q,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Td,
        onDone: () => k(se)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(se);
    }, Ed);
  }, [e, k, w, S]), _ = N(() => Xe(i.current), []), O = N(() => c.current, []), M = N(() => {
    if (!c.current || !l.current)
      return;
    const x = Xe(l.current);
    Mt(
      e.current,
      x,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: P,
    goToPage: L,
    getAnchor: _,
    isRestoring: O,
    repinIfRestoring: M
  };
}
function xd(e, t) {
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
const Nd = [0, 80, 200, 400, 800], Ad = 120, _d = 400;
function Ld(e, t, n) {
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
    const p = vc(), h = xd(p, f.current);
    if (h == null && (p != null && p.blockId) && !u) return;
    const b = si(p, h, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (h == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, p && ((k = g.current) == null || k.call(g, p, h));
    const w = [];
    let v = 0;
    for (const E of Nd)
      v = Math.max(v, E), w.push(
        setTimeout(() => {
          d.current(h);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = y.current) == null || E.call(y);
      }, v + Ad)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, l, c, t, u]);
}
function $d(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Cd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = _d,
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
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", p = Ll(y, o, u.current);
      if (f.current = o, p === null) return;
      const h = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = si(
        { blockId: h },
        o,
        { jobId: i, documentId: l }
      ), (d.current || $d)(p);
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
function Dd(e) {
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
  Ld(a, t, o), Cd(e, t, n);
}
const Yt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Od(e) {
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
function zd(e, t, n) {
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
function Fd(e) {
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
function Bd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Hd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Ud(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function jd(e) {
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
  return Fl(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = Xr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Wd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ii(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Bl(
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
function Kd({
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
    const p = {
      ...f ? s.current : Yt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = p, a(p);
    const h = (v) => {
      g.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !g.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: g.signal });
          y = !0, h((k) => ({
            ...k,
            layoutByPage: Od(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Xr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            h((P) => ({
              ...P,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Mn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            h((P) => ({
              ...P,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          h((P) => ({
            ...P,
            connection: "connecting",
            jobStatus: c,
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await wr(Vo[Math.min(v, Vo.length - 1)], g.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || g.signal.aborted) return;
      let v = 0;
      for (; !g.signal.aborted; ) {
        u || h((S) => ({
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
                k = await Wd(
                  l,
                  S,
                  s.current,
                  g.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || g.signal.aborted) throw E;
                h((P) => ({
                  ...P,
                  lastSeq: Math.max(P.lastSeq, S.seq),
                  error: Mn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              h((E) => {
                const P = zd(E, S, k);
                return u ? {
                  ...P,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...P,
                  jobStatus: c
                };
              }), v = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || g.signal.aborted) return;
          h((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Mn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (g.signal.aborted) return;
        if (u) {
          h((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await wr(qo[Math.min(v, qo.length - 1)], g.signal).catch(() => {
        }), v += 1;
      }
    })(), () => g.abort();
  }, [n, r, l, u]), o;
}
function Vd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function qd(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ye().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Vd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Jd = 4500;
function Xd(e) {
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
const Gd = /* @__PURE__ */ new Set(["book", "translate"]);
function li(e) {
  return !!(e.jobId && e.sourceUrl && Gd.has(e.workflow));
}
function Yd(e) {
  return !!(li(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Zd() {
  const e = yu(), t = li({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Yd({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !dn(o) && (r.current.running = !0);
  const a = Kd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Su(), u = qd(e.jobId, !e.sourceOnly), d = Uu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: y } = qu(e.mode, s, d);
  dd(i, g, y);
  const p = Tu(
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
  ), h = A(null), { spread: b, toggleSpread: w } = Ju(d, () => {
    var X;
    return (X = h.current) == null ? void 0 : X.call(h);
  }), v = Cu(b, p.compareMode, l), S = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: k,
    goToPage: E,
    repinIfRestoring: P
  } = Id(s, {
    primaryPane: p.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  h.current = k, $(() => {
    P();
  }, [l, P]);
  const L = wd(
    s,
    p.compareMode,
    p.rowSyncRevision,
    P
  ), _ = pd(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${S}-${g}-${p.metricsTick}`,
    p.primaryPane
  ), O = N((X, ce) => {
    var re, te;
    const Me = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((re = p.numPagesByPane) == null ? void 0 : re.source) || 0,
      Number((te = p.numPagesByPane) == null ? void 0 : te.translated) || 0
    );
    E(X, Me, ce);
  }, [E, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [M, T] = I(null), x = A(null), C = N((X) => {
    x.current && clearTimeout(x.current), T(X), X && (x.current = setTimeout(() => T(null), Jd));
  }, []);
  $(() => () => {
    x.current && clearTimeout(x.current);
  }, []);
  const z = N((X) => {
    const ce = Xn(e.regions, X);
    return ce ? Io(ce, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), W = N((X, ce) => {
    const Me = ce || p.primaryPane, re = typeof X == "object" && X ? `${X.block_id || ""}`.trim() : "", te = typeof X == "object" && X ? `${X.image_url || ""}`.trim() : "", Ie = typeof X == "object" && X ? X.page_idx != null ? Number(X.page_idx) + 1 : X.page != null ? Number(X.page) : null : typeof X == "number" ? X + 1 : null, fe = Cl(e.regions, te, Ie) || Xn(e.regions, re) || (typeof X == "object" ? Dl(e.regions, X) : null);
    let oe = fe ? Io(fe, Me).page : null;
    oe == null && (oe = Xd(X)), !(oe == null || oe < 1) && (C(fe), O(oe, Me));
  }, [C, O, p.primaryPane, e.regions]);
  Dd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: _,
    goToPage: O,
    resolveBlockPage: z,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (X) => {
      C(Xn(e.regions, X.blockId));
    }
  });
  const { setModeKeepingPage: q } = fd({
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
    spread: b,
    layoutSpread: v,
    toggleSpread: w,
    shell: he,
    panes: p,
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
  }), [e, he, p, de, L, O, M, W, q, se, g, y, b, v, w, d, a, n, u]);
  return j(() => ({
    ...me,
    currentPage: _
  }), [me, _]);
}
const Qd = [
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
], ef = [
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
function tf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Qd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function nf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const rf = ".reader-notes-panel";
function of(e) {
  return e instanceof Element ? !!e.closest(rf) : !1;
}
function af(e) {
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
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || nf(y.target) || of(y.target))
        return;
      const p = y.key, h = tf(p);
      if (h) {
        if (h.mode) {
          if (n && h.mode !== "source")
            return;
          y.preventDefault(), r(h.mode);
          return;
        }
        if (h.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (h.action === "doc-dark") {
          if (!c || y.repeat) return;
          y.preventDefault(), c();
          return;
        }
        if (!(h.requiresPages && i <= 0))
          switch (y.preventDefault(), h.action) {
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
const xe = { size: 16, strokeWidth: 1.75 }, Jo = { size: 12, strokeWidth: 1.75 }, sf = "retainpdf:soft-reader-close";
function lf() {
  return new URL("./index.html", window.location.href).href;
}
function cf() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: sf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function uf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function df() {
  if (!(typeof window > "u") && !cf()) {
    if (uf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(lf());
  }
}
function ff({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function hf({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ R(ff, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), df();
  }, children: [
    /* @__PURE__ */ m(gs, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const mf = 3e3, pf = 8;
async function gf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function yf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function bf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = mf;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = yf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = l ? `${l}.${u}` : `${u}`, y = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < pf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, g));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await gf(e, i);
  })), a;
}
function ci(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function vf(e, t) {
  let n = null;
  for (const r of ci(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const bt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), wf = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Sf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, kf = {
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
function Tf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", wf)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Xo(o ?? a ?? "", Sf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => kf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Ef(e) {
  return bt(e.translatedBlockText) || bt(e.translated.text) || bt(e.source.text);
}
const Mf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Pf(e) {
  const t = [];
  for (const n of e) {
    if (!Mf(n)) continue;
    const r = Tf(Ef(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Rf = 24, If = 60;
function Go(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Rf), o = Math.min(e.length, n + t.length + If), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function xf(e, t, n = 200) {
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
function Nf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Af = /^data-[a-z0-9-]+$/;
function Yo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function _f(e, t, n = "") {
  if (!t.length) return nn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += nn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Af.test(l)).map(([l, c]) => ` ${l}="${Yo(c)}"`).join("");
    o += `<mark class="${Yo(s.className)}"${i}>${nn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + nn(e.slice(a), n);
}
function Te(e) {
  return typeof e == "string" ? e : "";
}
function Lf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function $f(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Cf(e) {
  return {
    source: Te(e == null ? void 0 : e.source_text) || Te(e == null ? void 0 : e.unit_source_text),
    translated: Te(e == null ? void 0 : e.protected_translated_text) || Te(e == null ? void 0 : e.translated_text)
  };
}
const Df = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ui(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Of(e) {
  const t = ui(e).sort((r, o) => Te(r.ts).localeCompare(Te(o.ts)));
  return t.length ? [
    { text: Te(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Te(r.new_text),
      label: Df[Te(r.source)] || Te(r.source) || "修订",
      ts: Te(r.ts),
      reason: Te(r.reason)
    }))
  ].reverse() : [];
}
function zf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ff(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Te(r.finished_at) || Te(n.finished_at) || "";
}
function Bf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ui(e).sort((a, s) => Te(a.ts).localeCompare(Te(s.ts)));
  for (const a of o) {
    const s = new Date(Te(a.ts)).getTime(), i = Te(a.reader_item_id) || Te(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Te(a.new_text));
  }
  return n;
}
const Hf = {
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
function Uf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Hf[Te(n.kind)] || Te(n.kind) || "问题", o = Te(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const jf = /* @__PURE__ */ new Set(["text", "formula"]);
function Gr(e) {
  return jf.has(e);
}
function di(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Gr(je(n));
}
function Wf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Gr(je(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Kf = 300, Vf = 72;
function qf(e, t) {
  if (e.width >= Kf && e.height >= Vf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Jf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Xf(e, t, n) {
  return e.flatMap((r) => {
    if (!Jf.has(je(r.region))) return [];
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
async function Gf(e) {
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
const Yf = "reader-text-hover-copy", Zf = "reader-text-hover-edit", Qf = "reader-text-hover-zoom", eh = "reader-text-hover-id";
function th(e = typeof window > "u" ? "" : window.location.search) {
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
  return /* @__PURE__ */ m(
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
const nh = 26, rh = 220;
function oh(e, t = rh) {
  return e.height < nh * 2 || e.width < t;
}
function ah({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? zr : e === "failed" ? ot : Fr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function sh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = I("idle"), [u, d] = I("idle"), [f] = I(() => th()), g = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = g.current;
    return () => {
      k.forEach((E) => window.clearTimeout(E)), g.current = [];
    };
  }, [y]), !e) return null;
  const p = Ol(e.highlight.region, t), h = je(e.highlight.region), b = (k, E) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const L = await Gf(k);
    E(L ? "copied" : "failed"), g.current.push(window.setTimeout(() => E("idle"), 1200));
  }, w = h === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (oh(v) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": h,
      style: v,
      children: /* @__PURE__ */ R(
        "div",
        {
          className: fi,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Rn,
              {
                className: eh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Gr(h) ? /* @__PURE__ */ m(
              Rn,
              {
                className: Zf,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(zn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ m(
              Rn,
              {
                className: Yf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: b(p, c),
                children: /* @__PURE__ */ m(ah, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Rn,
              {
                className: Qf,
                state: "idle",
                label: "放大看这一块",
                title: h === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(Ul, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function ih(e, t) {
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
function lh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = ht(
      ih(e, a),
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
const ch = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', uh = 256, Zt = /* @__PURE__ */ new Map();
function dh(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function hi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ns(t, { bareLatex: !0 }), o = dh(n), a = mc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Zt.get(t);
  if (!s && (s = As(o, r), Zt.set(t, s), Zt.size > uh)) {
    const i = Zt.keys().next().value;
    i !== void 0 && Zt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Qn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function lt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function fh(e, t) {
  const n = e.typography, r = lt(t) || 1, o = lt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Qn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = lt(n == null ? void 0 : n.fit_min_font_size_pt), u = lt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), g = o ? o * r : l, y = lt(n == null ? void 0 : n.leading_em), p = [
    lt(n == null ? void 0 : n.padding_top_pt) || 0,
    lt(n == null ? void 0 : n.padding_right_pt) || 0,
    lt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    lt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((h) => h * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || ch,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Qn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Qn(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function hh(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: g, height: y } = e(d), p = g <= t + 0.5 && y <= n + 0.5;
    return s.set(d, p), p;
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
const mh = 512, Qt = /* @__PURE__ */ new Map();
let Sr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Sr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Sr += 1;
}));
function ph(e, t, n, r) {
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
    () => fh(e, t),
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
    const [f, g, y, p] = s.padding, h = Math.max(1, e.rect.width - p - g), b = Math.max(1, e.rect.height - f - y), w = ph(o, h, b, s);
    let v = Qt.get(w);
    if (v === void 0 && (v = hh(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      h,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Qt.set(w, v), Qt.size > mh)) {
      const S = Qt.keys().next().value;
      S !== void 0 && Qt.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
  return /* @__PURE__ */ m(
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
      children: /* @__PURE__ */ m(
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
function gh({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => lh(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ m(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ m(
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
const yh = yn(gh);
function bh({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ R("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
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
      /* @__PURE__ */ m("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const vh = yn(bh), mi = 24, gt = mi * 2 + 4, ct = 24, wh = 4, Sh = 6, Pt = (e) => e.left + e.width, wt = (e) => e.top + e.height;
function rn(e, t) {
  const n = Math.min(Pt(e), Pt(t)) - Math.max(e.left, t.left), r = Math.min(wt(e), wt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Qo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Pt(t) && r >= t.top && r <= wt(t);
}, kh = (e) => e.height > 40 && e.height > e.width * 2.5;
function Th(e, t, n) {
  if (!t.length || e.height < ct || e.width < n + 8) return null;
  const r = Math.max(...t.map(wt)), o = Pt(e) - 4 - n;
  for (const a of [r, wt(e) - 2]) {
    const s = Math.max(e.top, a - ct), i = { left: o, top: s, width: n, height: ct };
    if (!t.some((l) => rn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Eh(e, t) {
  const n = [], r = (a) => {
    const s = mi + wh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Pt(e), top: i, width: s, height: gt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: gt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ct - 3, width: gt, height: ct + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: wt(e), width: gt, height: ct + 3 } }), r(!0);
  const o = Th(e, t, gt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Pt(e) - 4 - gt, top: e.top + o, width: gt, height: ct } }), n;
}
function Mh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !kh(w)), i = s.filter((w) => Qo(w, t)), l = s.filter((w) => !Qo(w, t)), c = n.filter((w) => w !== t && rn(w, t) < t.width * t.height * 0.5), u = Eh(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? Sh : 0;
    return w.left >= -S && Pt(w) <= r + S && w.top >= 0 && wt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !l.some((v) => rn(w, v) > 0), g = u.filter((w) => w.placement !== "tail"), y = g.find((w) => f(w) && !c.some((v) => rn(w.box, v) > 0));
  if (y) return d(y);
  const p = g.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (p) return d(p);
  let h = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = l.reduce((S, k) => S + rn(w.box, k), 0);
    v < b && (h = w, b = v);
  }
  return h ? d(h) : { placement: "outside" };
}
function Ph(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ct - 3 : wt(r);
  return t >= r.left - 4 && t <= r.left + gt + 4 && n >= a && n <= a + ct + 3;
}
const er = (e) => e.left + e.width, tr = (e) => e.top + e.height;
function Rh(e, t, n = 3, r = 6) {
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
function Ih(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function xh(e, t, n, r) {
  const [o, a] = I(null);
  return Le(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Ih(s) : [], l = je(t.highlight.region) === "figure", c = i.length && !l ? Rh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Mh({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Nh({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = I(null), [i, l] = I(!1), [c, u] = I([]), [d, f] = I(""), [g, y] = I(""), [p, h] = I(!1), [b, w] = I(null), [v, S] = I([]), k = r.drafts, E = r.generation, P = N(async (M, T) => {
    if (e)
      try {
        u(Of(await e.fetchRevisions(M, T)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let M = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (M) return;
      const x = T == null ? void 0 : T.item;
      if (!x) throw new Error("找不到这一段的译文。");
      const C = `${(T == null ? void 0 : T.item_id) || n}`, { source: z, translated: W } = Cf(x);
      s({ readerItemId: n, itemId: C, source: z, current: W }), f(k.get(n) ?? W);
    }).catch((T) => {
      M || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || l(!1);
    }), P(t, n), () => {
      M = !0;
    };
  }, [e, t, n, P]);
  const L = N((M) => {
    f(M), n && k.set(n, M);
  }, [n, k]), _ = N(async (M, T) => {
    if (!e || !a || p) return !1;
    const x = M ?? d;
    if (!x.trim()) return !1;
    h(!0), w(null), S([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: x,
        source: "user",
        reason: (T ?? g).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), z = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(z) && (E.current = z), k.delete(a.readerItemId), s({ ...a, current: x }), f(x), y(""), (C == null ? void 0 : C.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, x), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), P(t, a.readerItemId), !0;
    } catch (C) {
      const z = C;
      return (z == null ? void 0 : z.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (z == null ? void 0 : z.message) || "保存失败，请稍后再试。" }), S(Uf(z == null ? void 0 : z.issues)), !1;
    } finally {
      h(!1);
    }
  }, [e, a, p, d, g, t, o, P, k, E]), O = N(() => {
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
    saving: p,
    status: b,
    issues: v,
    save: _,
    discardDraft: O
  };
}
const pi = "reader-inline-edit";
function Ah({ text: e }) {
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
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function _h({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = Nh({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = I(!1), [u, d] = I(!1), f = A(null), g = qf(e.rect, t), y = j(() => Wf(o), [o]), p = y.indexOf(s), { loaded: h } = i, b = i.saving || i.loading, w = n.blockedReason, v = !h || i.draft === h.current, { close: S, select: k } = n, E = N((M) => {
    const T = y[p + M];
    T && (k(T), a == null || a(T));
  }, [y, p, k, a]), P = N(() => {
    i.discardDraft(), S();
  }, [i, S]), L = N(async (M, T) => {
    await i.save(M, T) && S();
  }, [i, S]);
  $(() => {
    const M = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), E(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [E]), Le(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const T = g.mode === "inline" ? g.minHeight : 0;
    M.style.height = `${Math.max(T, M.scrollHeight + 2)}px`;
  }, [i.draft, h, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const _ = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
  return /* @__PURE__ */ R(we, { children: [
    g.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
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
          r && (h != null && h.source) ? /* @__PURE__ */ m(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((M) => !M),
              children: h.source
            }
          ) : null,
          w ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          h ? /* @__PURE__ */ m(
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
              onChange: (M) => i.setDraft(M.target.value),
              onKeyDown: (M) => {
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), v || L()) : M.key === "Escape" && (M.preventDefault(), P());
              }
            }
          ) : null,
          h ? /* @__PURE__ */ m(Ah, { text: i.draft }) : null,
          /* @__PURE__ */ R("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(Tt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => E(-1), children: /* @__PURE__ */ m(jl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(Tt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= y.length - 1, onClick: () => E(1), children: /* @__PURE__ */ m(Fn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Ur,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !h,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  M.key === "Enter" ? (M.preventDefault(), v || L()) : M.key === "Escape" && (M.preventDefault(), P());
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
                  /* @__PURE__ */ m(Wl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: P, children: "取消" }),
            /* @__PURE__ */ m(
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
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ m("li", { children: M }, M)) }) : null,
          u && h && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, T) => {
            const x = M.text === h.current, C = [zf(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ R("li", { "data-block-edit-history": M.label, "data-current": x ? "true" : void 0, children: [
              /* @__PURE__ */ R("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ R("span", { children: [
                  C,
                  x ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                x ? null : /* @__PURE__ */ m(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      L(M.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${T}`);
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
        const g = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = yi(n, g, r, y), h = s.current, b = h == null ? void 0 : h.getContext("2d");
        if (!h || !b) return;
        h.width = p.canvasWidth, h.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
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
        /* @__PURE__ */ m("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ m("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Lh = 1600, qn = { left: 0, top: 0, width: 1, height: 1 };
function bi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function $h(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Ch(e, t, n = qn, r = Lh) {
  const o = await e.getPage(t), a = yi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, bi(s);
}
async function Dh(e, t = qn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), bi(s);
}
function Oh(e, t) {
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
const en = /* @__PURE__ */ new Map(), zh = 512;
function ta(e) {
  let t = en.get(e);
  if (!t && (t = pc(e, !1).then(vi), en.set(e, t), en.size > zh)) {
    const n = en.keys().next().value;
    n !== void 0 && en.delete(n);
  }
  return t;
}
function Fh(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const na = "rgb(40, 110, 215)", Bh = 70, Hh = 1400, Uh = 520, jh = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Wh(e) {
  if (jh() || typeof e.animate != "function") return;
  const t = Fh(e), n = Math.min(220, 1200 / Math.max(1, t.length));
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
function Kh(e, t, n) {
  return !t || !n ? ta(e) : n(t).then((r) => vi(r) ?? ta(e));
}
function Vh({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const h = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && h.set(S.tex, S.svg);
    return [...h];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  $(() => {
    let h = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await Kh(b, w, s)])).then((b) => {
      h && f(new Map(b));
    }), () => {
      h = !1;
    };
  }, [u, s]);
  const g = Date.now() - o < 1500, y = A(null);
  $(() => {
    const h = y.current;
    if (!a || !h || typeof IntersectionObserver > "u") return;
    const b = [...h.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), v.unobserve(E);
        const P = E.querySelectorAll(".reader-layout-line").length, L = setTimeout(() => {
          w.delete(L), E.setAttribute("data-risen", "done");
        }, Math.min(P * Bh, Hh) + Uh + 100);
        w.add(L);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const p = (h) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Wh(h.currentTarget);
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
        e.erase.map((h, b) => /* @__PURE__ */ m("rect", { x: h.rect[0], y: h.rect[1], width: h.rect[2] - h.rect[0], height: h.rect[3] - h.rect[1], fill: Xt(h.fill) }, `erase:${b}`)),
        e.covers.map((h, b) => /* @__PURE__ */ m(
          "rect",
          {
            x: h.rect[0],
            y: h.rect[1],
            width: h.rect[2] - h.rect[0],
            height: h.rect[3] - h.rect[1],
            fill: Xt(h.fill)
          },
          `${h.block}:${b}`
        )),
        e.tables.flatMap((h) => [
          ...(h.cover ? [h.cover] : []).map((b) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${h.id}:cover`)),
          ...h.rules.map((b, w) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${h.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((h) => h.blocks)].map((h, b) => {
          const w = Xt(h.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": h.id,
              fill: w,
              fontSize: h.fontSize,
              fontWeight: h.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: h.lines.map((v, S) => /* @__PURE__ */ R("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? qh(v, l).map(([k, E], P) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - h.fontSize * 0.9,
                    width: E - k,
                    height: h.fontSize * 1.2,
                    rx: h.fontSize * 0.15
                  },
                  `find:${P}`
                )) : null,
                v.items.map((k, E) => {
                  const P = `${S}:${E}`;
                  if ("tex" in k) {
                    const L = d.get(k.tex), _ = h.fontSize;
                    return L ? /* @__PURE__ */ m(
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
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: L.inner }
                      },
                      P
                    ) : null;
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: k.x,
                      y: v.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    P
                  );
                }),
                c ? Jh(v, c).map(({ mark: k, x0: E, x1: P }, L) => /* @__PURE__ */ R(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: E, y: v.baseline - h.fontSize * 0.9, width: P - E, height: h.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: E, x2: P, y1: v.baseline + h.fontSize * 0.18, y2: v.baseline + h.fontSize * 0.18 })
                    ]
                  },
                  `mark:${L}`
                )) : null
              ] }, S))
            },
            `${h.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function qh(e, t) {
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
function Jh(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Zr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = wi(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Qr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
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
  const y = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), p = j(() => (S) => e.loadMath(S), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ R(we, { children: [
    i && w ? /* @__PURE__ */ m(kn, { pdf: i, page: w, region: qn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      Vh,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: p,
        fontByKey: y,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const Si = bn(null), ki = bn(null);
function Xh({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(Si.Provider, { value: e, children: /* @__PURE__ */ m(ki.Provider, { value: t, children: n }) });
}
function Ze() {
  return Et(Si);
}
function eo() {
  return Et(ki);
}
const Ti = 1.414;
function Gh({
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
  liveTranslationLayout: p,
  liveTranslationPage: h,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var be, le;
  const v = Ze(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, E = k == null ? void 0 : k.pendingEdits, P = v == null ? void 0 : v.editBlock, L = (v == null ? void 0 : v.findTerm) || "", _ = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", O = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, M = !!(O != null && O.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, x = j(
    () => T ? ({ str: H }) => _f(H, T(H), L) : L ? ({ str: H }) => nn(H, L) : void 0,
    [L, T]
  ), C = A(l ?? Ti), [z, W] = I(C.current);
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
    me.current !== H && (me.current = H, o && Zh(se.current, de.current));
  }, [o, n, t]), $(() => {
    o || nr(de.current);
  }, [o]), $(() => () => nr(de.current), []);
  const X = Math.max(120, Math.floor(t * z)), ce = Math.max(X, Math.ceil(s || 0)), Me = ht(d, t, X), re = j(
    () => Xf(f, t, X),
    [X, f, t]
  ), [te, Ie] = I(null), fe = typeof y == "function", oe = fe ? g ?? null : te, Ne = (H) => {
    fe ? H !== (g ?? null) && (y == null || y(H)) : Ie((ee) => ee === H ? ee : H);
  }, B = j(
    () => re.find((H) => H.itemId === oe) || null,
    [oe, re]
  ), J = r === "translated" && ((be = k == null ? void 0 : k.target) == null ? void 0 : be.itemId) || "", G = j(
    () => J && re.find((H) => H.itemId === J) || null,
    [J, re]
  ), ie = xh(se, o ? B : null, re, t), pe = (H) => {
    var Ae, Qe, ze, Je;
    if (H.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      Ne(null);
      return;
    }
    if (H.buttons !== 0) {
      Ne(null);
      return;
    }
    if ((Qe = (Ae = H.target) == null ? void 0 : Ae.closest) != null && Qe.call(Ae, `.${fi}`) || (Je = (ze = H.target) == null ? void 0 : ze.closest) != null && Je.call(ze, `.${pi}`)) return;
    const ee = H.currentTarget.getBoundingClientRect(), ye = H.clientX - ee.left, Pe = H.clientY - ee.top;
    if (Ph(ie, ye, Pe)) return;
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
        const ee = v == null ? void 0 : v.zoomBlock;
        !ee || v != null && v.pointerTaken || !B || je(B.highlight.region) === "figure" && (H.preventDefault(), ee(B.itemId));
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
        o ? /* @__PURE__ */ m(
          Pl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !M,
            customTextRenderer: x,
            renderAnnotationLayer: !1,
            className: Vs,
            loading: /* @__PURE__ */ m(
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
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: Hn,
            style: { width: t, height: X },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: de, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        Me ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: Me,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ m(
          yh,
          {
            layoutPage: p,
            pageState: h,
            width: t,
            height: X
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ m(vh, { targets: re, edits: E, width: t, excludeId: G == null ? void 0 : G.itemId }) : null,
        o && G && k ? /* @__PURE__ */ m(
          _h,
          {
            target: G,
            page: { width: t, height: X },
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: re.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && O && M ? /* @__PURE__ */ m(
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
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (le = v == null ? void 0 : v.pageLayers) == null ? void 0 : le.map((H) => /* @__PURE__ */ m(Kn, { children: H.render({ page: e, width: t, height: X, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ m(
          sh,
          {
            target: o && !(v != null && v.pointerTaken) && (B == null ? void 0 : B.itemId) !== (G == null ? void 0 : G.itemId) ? B : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: B && (S == null ? void 0 : S.get(B.itemId)) || 0,
            onEdit: P,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: ie == null ? void 0 : ie.rect,
            placement: ie == null ? void 0 : ie.placement,
            tailTop: ie == null ? void 0 : ie.tailTop
          }
        )
      ]
    }
  );
}
const Yh = yn(Gh);
function Zh(e, t) {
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
const rr = 5, Qh = "120% 0px", em = 120, tm = "25% 0px";
let ra = 1;
const oa = /* @__PURE__ */ new WeakMap();
function nm(e) {
  if (!e) return 0;
  const t = oa.get(e);
  if (t) return t;
  const n = ra;
  return ra += 1, oa.set(e, n), n;
}
function rm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const om = El(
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
    onLoadError: p,
    onNumPagesChange: h,
    activeRegion: b = null,
    regions: w = [],
    readerMetadata: v = null,
    hoveredRegionId: S = null,
    onHoverRegion: k,
    liveTranslation: E,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: L = "",
    paneAction: _
  }, O) {
    Os();
    const { file: M, loading: T, error: x } = Lc(n, r), C = `${n}\0${nm(M)}`, z = A(C);
    z.current = C;
    const W = j(() => {
      const U = Rc(M);
      return U ? "ranged" in U ? { range: Ds(U.ranged) } : U : null;
    }, [M, n]), [q, se] = I(0), [he, de] = I(""), [me, X] = I(null), [ce, Me] = I(480), re = A(null), te = A(0), Ie = j(() => rm(), []), fe = j(() => ({
      cMapUrl: Kt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Kt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Cs,
      disableAutoFetch: !0
    }), []);
    Or(O, () => me, [me]), $(() => {
      const U = (F) => {
        te.current = F, Me(F);
      }, Z = (F) => {
        const K = _u(F, te.current);
        if (K !== "ignore") {
          if (re.current && clearTimeout(re.current), K === "immediate") {
            U(F);
            return;
          }
          re.current = setTimeout(() => U(F), Ys);
        }
      }, Y = !!(l && l >= 80);
      Z(Y ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const D = !Y && i && typeof ResizeObserver < "u" ? new ResizeObserver((F) => {
        var K, Q;
        Z(((Q = (K = F[0]) == null ? void 0 : K.contentRect) == null ? void 0 : Q.width) ?? i.clientWidth);
      }) : null;
      return D && i && D.observe(i), () => {
        D == null || D.disconnect(), re.current && clearTimeout(re.current);
      };
    }, [l, i, a]);
    const oe = j(
      () => xu(ce, o),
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
        for (const F of D)
          try {
            F == null || F.unobserve(ae);
          } catch {
          }
      if (Z) {
        Y.set(U, Z);
        for (const F of D)
          try {
            F == null || F.observe(Z);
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
          for (const F of Y) {
            const K = F.target, Q = jn(K);
            Number.isFinite(Q) && (F.isIntersecting ? ae : D).push(Q);
          }
          if ((ae.length || D.length) && G((F) => {
            let K = null;
            for (const Q of ae)
              F.has(Q) || (K = K || new Set(F), K.add(Q));
            for (const Q of D)
              F.has(Q) && (K = K || new Set(F), K.delete(Q));
            return K || F;
          }), ae.length) {
            for (const F of ae) {
              const K = U.get(F);
              K && (clearTimeout(K), U.delete(F));
            }
            pe((F) => {
              let K = null;
              for (const Q of ae)
                F.has(Q) || (K = K || new Set(F), K.add(Q));
              return K || F;
            });
          }
          for (const F of D)
            U.has(F) || U.set(F, setTimeout(() => {
              U.delete(F), pe((K) => {
                if (!K.has(F)) return K;
                const Q = new Set(K);
                return Q.delete(F), Q;
              });
            }, em));
        },
        { root: i, rootMargin: Qh, threshold: 0 }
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
              const F = jn(D.target);
              !Number.isFinite(F) || D.isIntersecting === Y.has(F) || (ae = ae || new Set(Y), D.isIntersecting ? ae.add(F) : ae.delete(F));
            }
            return ae || Y;
          });
        },
        { root: i, rootMargin: tm, threshold: 0 }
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
      U.clear(), h == null || h(0, t);
    }, [C, h, t]);
    const ze = N(
      (U) => {
        if (z.current !== C) return;
        const Z = U.numPages;
        se(Z), de(""), h == null || h(Z, t), f == null || f({ numPages: Z, pane: t }), y && typeof U.getPage == "function" && y(U, t), g && typeof U.getOutline == "function" && bf(U).then((Y) => {
          z.current === C && g(Y, t);
        }, () => {
        });
      },
      [C, f, g, y, h, t]
    ), Je = N(
      (U) => {
        if (z.current !== C) return;
        const Z = (U == null ? void 0 : U.message) || "PDF 解析失败";
        de(Z), se(0), h == null || h(0, t), p == null || p(U, t);
      },
      [C, p, h, t]
    ), Fe = j(
      () => q > 0 ? Array.from({ length: q }, (U, Z) => Z + 1) : [],
      [q]
    );
    $(() => {
      typeof IntersectionObserver < "u" || pe(new Set(Fe));
    }, [Fe]);
    const Ce = j(
      () => dt(b, v, t),
      [b, v, t]
    ), We = j(() => {
      const U = /* @__PURE__ */ new Map();
      for (const Z of w) {
        const Y = dt(Z, v, t);
        if (!Y) continue;
        const ae = U.get(Y.box.page) || [];
        ae.push(Y), U.set(Y.box.page, ae);
      }
      return U;
    }, [t, v, w]), Be = j(() => {
      const U = /* @__PURE__ */ new Set();
      if (!S) return U;
      for (const [Z, Y] of We)
        Y.some((ae) => ae.itemId === S) && U.add(Z);
      return U;
    }, [S, We]), He = j(() => {
      if (q === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Fe);
      if (J.size === 0) {
        const ae = Math.min(q, rr * 2 + 1);
        return new Set(Array.from({ length: ae }, (D, F) => F + 1));
      }
      const Z = /* @__PURE__ */ new Set(), Y = c === "off" ? rr : rr * 2;
      for (const ae of J)
        for (let D = -Y; D <= Y; D++) {
          const F = ae + D;
          F >= 1 && F <= q && Z.add(F);
        }
      return Z;
    }, [q, Fe, i, a, J, c]), Ue = !n || !!x || !!he, at = n && (x || he) || s;
    return /* @__PURE__ */ R(
      "section",
      {
        ref: X,
        className: `reader-panel ${vn}${a ? "" : " is-hidden"}`,
        [Se]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          _ ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: _ }) : null,
          L ? /* @__PURE__ */ R("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: L })
          ] }) : null,
          Ue && !T ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: at }) : null,
          T ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          W && !x ? /* @__PURE__ */ m(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${oe}px` },
              children: /* @__PURE__ */ m(
                Rl,
                {
                  file: W,
                  loading: null,
                  error: null,
                  options: fe,
                  onLoadSuccess: ze,
                  onLoadError: Je,
                  className: "reader-react-pdf-document",
                  children: Fe.map((U) => {
                    if (He.has(U))
                      return /* @__PURE__ */ m(
                        Yh,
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
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(U - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(U - 1),
                          showLiveTranslation: P,
                          liveTranslationMissing: Hd(E, U - 1)
                        },
                        `${t}-${U}`
                      );
                    const Y = Ne.get(U) ?? Ti, ae = Math.max(120, Math.floor(oe * Y)), D = Math.max(ae, Math.ceil((u == null ? void 0 : u.get(U)) || 0));
                    return /* @__PURE__ */ m(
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
                        children: /* @__PURE__ */ m(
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
), aa = yn(om), am = 2e3, sm = 6, im = 500, sa = "reader-react-resizing";
function lm(e, t) {
  const n = A(null), r = A(null);
  Le(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = cm(e), k = Ht(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, g = f, y = 0, p = c;
    const h = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const E of S) {
        const P = Math.round(E.contentRect.height);
        h.has(E.target) && h.get(E.target) !== P && (k = !0), h.set(E.target, P);
      }
      k && Mt(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(sa);
      for (const k of ia) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Mt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === g ? y + 1 : 0, g = S;
      const k = performance.now() - p;
      y >= sm && (S !== f || k > im) || k > am ? w() : u = requestAnimationFrame(v);
    };
    for (const S of ia) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(sa), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, g = f, y = 0, u = requestAnimationFrame(v);
    }, Ys);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function cm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ee}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Se) || null;
  }
  return null;
}
const ia = ["wheel", "touchstart", "keydown", "pointerdown"];
function um(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function dm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(vn)) && ((n = e.hasAttribute) != null && n.call(e, Se)));
}
function fm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!dm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${vn}[${Se}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = um(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function hm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function mm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const la = 12;
function to(e) {
  return Array.from(e.querySelectorAll(`.${vn}[${Se}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function pm(e) {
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
function gm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function ym(e, t) {
  return e ? to(e).find((n) => n.getAttribute(Se) === t) ?? null : null;
}
function bm({ shellEl: e }) {
  const [t, n] = I([]), r = A(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = pm(e);
      n((i) => gm(i, s) ? i : s);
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
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(vm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function vm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - la * 2), r = hm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const g = ym(t, e.pane);
    g && (g.scrollLeft = f);
  }, s = (f) => {
    var g, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (g = f.currentTarget).setPointerCapture) == null || y.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || a(g.startScroll + mm(e, n, r.size, f.clientX - g.startX));
  }, l = (f) => {
    var g, y, p;
    ((g = o.current) == null ? void 0 : g.pointerId) === f.pointerId && (o.current = null, (p = (y = f.currentTarget).releasePointerCapture) == null || p.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const g = f.currentTarget.getBoundingClientRect(), y = f.clientX - g.left, p = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -p : p));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ m(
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
      children: /* @__PURE__ */ m(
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
function wm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Sm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ R("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: Ei(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(zr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m(Kl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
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
            /* @__PURE__ */ m(ys, { size: 13, "aria-hidden": !0 }),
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
            /* @__PURE__ */ m(Vl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ca({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = wm(t), a = [e === "compare" ? "对比" : "正在读", r, Ei(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ R("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function km({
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
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(ca, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(ca, { role: "reading", ...n }) }) : null
  ] });
}
const Tm = () => () => {
}, ua = () => null;
function Em({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Mm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Pm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Rm(e) {
  const t = Ze(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, g = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, y = i ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, h = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), b = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, v = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, k = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, P = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", L = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, _ = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, O = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), T = t == null ? void 0 : t.onPdfOutline, x = t == null ? void 0 : t.onPdfDocument, C = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), z = e.regions ?? (t == null ? void 0 : t.regions) ?? [], W = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [se, he] = I(null), de = Nt(
    q ? q.subscribe : Tm,
    q ? () => q.get().itemId : ua,
    q ? () => q.get().itemId : ua
  ), me = q ? de : se, X = N((te) => {
    q ? q.set(te, "pdf") : he(te);
  }, [q]), ce = Em({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), re = Number.isFinite(p) && p > 0 ? Mm(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ce.compareMode && y === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth
  ) : null;
  return lm(f, re), fm(f, ce.compareMode), /* @__PURE__ */ R(
    "div",
    {
      ref: d,
      className: Ks,
      "data-reader-region-count": z.length,
      "data-reader-structured-region-count": z.filter(ps).length,
      "data-reader-metadata-ready": W ? "true" : "false",
      children: [
        /* @__PURE__ */ R(
          "main",
          {
            className: `${Ws} reader-mode-${ce.mode}`,
            "data-reader-mode": ce.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              b ? /* @__PURE__ */ m(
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
                  rowHeights: ce.compareMode ? h : void 0,
                  onMetrics: O,
                  emptyLabel: v ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: M,
                  onOutline: S ? void 0 : T,
                  onDocument: S ? void 0 : x,
                  activeRegion: C,
                  regions: (S == null ? void 0 : S.regions) ?? z,
                  readerMetadata: W,
                  hoveredRegionId: me,
                  onHoverRegion: X,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Pm(o) : "",
                  paneAction: u && ce.showTranslated ? /* @__PURE__ */ R(we, { children: [
                    e.sourcePaneAction,
                    /* @__PURE__ */ m(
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
              w ? /* @__PURE__ */ m(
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
                  rowHeights: ce.compareMode ? h : void 0,
                  onMetrics: O,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: M,
                  onOutline: E ? void 0 : T,
                  onDocument: E ? void 0 : x,
                  activeRegion: C,
                  regions: z,
                  readerMetadata: W,
                  hoveredRegionId: me,
                  onHoverRegion: X,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                E ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ m(bm, { shellEl: f }),
        S ? /* @__PURE__ */ m(km, { shellEl: f, left: S.left, right: S.right }) : null
      ]
    }
  );
}
const Im = 72, In = 1500, xm = 2e3, Nm = 1200;
function Am(e, t) {
  return e - t < Im;
}
function _m(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Lm(e, t) {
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
      k.pointerType !== "touch" && (Am(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(In)));
    }, y = () => {
      a.current && (a.current = !1, l(In));
    }, p = (k) => {
      s.current = k.target instanceof Element && _m(k.target), s.current && (i(), r(!0));
    }, h = (k) => {
      var L;
      const E = k.relatedTarget;
      if (E instanceof Node && ((L = e.current) != null && L.contains(E))) return;
      const P = s.current;
      s.current = !1, P && !a.current && l(In);
    }, b = () => {
      a.current || (r(!0), l(In));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return l(xm), v == null || v.addEventListener("focusin", p), v == null || v.addEventListener("focusout", h), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", p), v == null || v.removeEventListener("focusout", h), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Nm)));
  }, [t, l]), n;
}
const $m = [
  { id: "source", label: "原文", Icon: bs },
  { id: "compare", label: "对照", Icon: vs },
  { id: "translated", label: "译文", Icon: ws }
];
function Cm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Dm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Om(e) {
  const t = Ze(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Cm(a.state) : "", c = A(null), u = Lm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ R("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ R("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: $m.map(({ id: d, label: f, Icon: g }) => {
          const y = n === d, p = Dm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ R(Kn, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: p ? `${f} 需要文档任务` : f,
                disabled: p,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(g, { ...xe, "aria-hidden": !0 })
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
                /* @__PURE__ */ m(ql, { ...xe, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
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
                /* @__PURE__ */ m(Jl, { ...xe, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ R(
          V,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(Xl, { ...xe, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Mi = [];
function zm() {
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
function Fm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Bm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Hm(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Um(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function jm(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Wm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Km(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Jn = bn(null), Pi = bn(null);
function Vm({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Jn.Provider, { value: r, children: n });
}
function St() {
  const e = Et(Jn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const qm = () => () => {
}, fa = () => Mi;
function Jm(e) {
  return Nt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Ri() {
  var t;
  const e = (t = Et(Jn)) == null ? void 0 : t.store;
  return Nt((e == null ? void 0 : e.subscribe) ?? qm, (e == null ? void 0 : e.getSnapshot) ?? fa, (e == null ? void 0 : e.getSnapshot) ?? fa);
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
class Xm extends Ml {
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
const Gm = yn(function({ extensions: t }) {
  return /* @__PURE__ */ m(we, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(Xm, { id: n, children: /* @__PURE__ */ m(Ym, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function Ym({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(Pi.Provider, { value: r, children: n });
}
function Zm({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ m(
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
const ha = 5e4, Qm = 2e4;
function or(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function x0(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function ep(e, t = null) {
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
function tp(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ii(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function N0(e, t) {
  var r;
  const n = Ii(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function A0(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function np(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? rp(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function rp(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function op(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = np(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: tp(o.selection, n),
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
function ap(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: or(e.question.text, ha), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: or(e.answer.text, ha),
      thought: e.answer.thought ? or(e.answer.thought, Qm) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function sp(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function ip(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function lp(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function cp(e) {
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
function up({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [a, s] = I(null), [i, l] = I(null), [c, u] = I(""), d = A(t);
  d.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (v) => {
        w && o(ar(v));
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
    return o((E) => ar([...E.filter((P) => P.id !== k.id), k])), k;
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
    o((k) => ar(k.map((E) => E.id === S.id ? S : E))), s({ id: S.id, editing: !1 });
  }, [e, i, g]), p = N(async (w) => {
    if (w === sn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((v) => v.filter((S) => S.id !== w)), s((v) => (v == null ? void 0 : v.id) === w ? null : v));
  }, [e]), h = N((w) => {
    l(w), s({ id: sn, editing: !0 });
  }, []), b = N(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: g, save: y, remove: p, startDraft: h, close: b };
}
function dp(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function fp(e, t, n) {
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
function hp({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(Br, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function mp({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ m(Br, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ R("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(V, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ R("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function pp({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ m("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: hn(n.body, 120), children: [
    /* @__PURE__ */ m("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ m("span", { className: "reader-notes-title", children: hn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ m("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let xn = null;
function gp() {
  return xn || (xn = import("marked").catch((e) => {
    throw xn = null, e;
  })), xn;
}
function yp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function bp(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, yp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const vp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function wp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(vp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Sp({ body: e, onCite: t }) {
  const n = A(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await gp(), { text: s, slots: i } = Ns(wp(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await As(l, i) : l;
        o && bp(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ m(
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
function kp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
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
          /* @__PURE__ */ m(Ss, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ R("form", { className: "reader-note-edit", onSubmit: (y) => {
          y.preventDefault(), i.trim() && g(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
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
            /* @__PURE__ */ m(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(V, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ R(we, { children: [
          /* @__PURE__ */ m(Sp, { body: e.body, onCite: a }),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Gl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(V, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ m(V, { variant: "danger", size: "sm", pending: c, onClick: () => void g(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ m(Hr, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(Yl, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Tp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = e.notes.filter((d) => d.anchor.page === t), l = e.draft && e.draft.page === t ? e.draft : null;
  if (!i.length && !l) return null;
  const c = (d) => {
    var f;
    return Math.round((((f = d.point) == null ? void 0 : f.y) ?? 0.04) * n);
  }, u = [
    ...i.map((d) => ({ note: d, anchor: d.anchor, id: d.id })),
    ...l ? [{ note: null, anchor: l, id: sn }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: u.map(({ note: d, anchor: f, id: g }) => {
    var p, h;
    const y = ((p = e.open) == null ? void 0 : p.id) === g;
    return /* @__PURE__ */ R("div", { className: "reader-note-pin-slot", style: { top: c(f) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        V,
        {
          className: "reader-note-pin",
          "data-draft": d ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": d ? `笔记：${hn(d.body)}` : "正在记的这一笔",
          title: d ? hn(d.body, 80) : "正在记的这一笔",
          onPointerDown: (b) => b.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: g, editing: !d }),
          children: /* @__PURE__ */ m(Ss, { size: 12, "aria-hidden": !0 })
        }
      ),
      y && (s || !a || a === f.pane) ? /* @__PURE__ */ m(kp, { note: d, anchor: f, editing: ((h = e.open) == null ? void 0 : h.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, g);
  }) });
}
function Ep([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function xi(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Ep(o, t));
}
function Mp(e, t, n = 0.06) {
  var y, p;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((h) => h[3] - h[1]).sort((h, b) => h - b), s = (p = e.sentenceBoxes) != null && p.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((h) => h[1])) - s * 2, l = Math.max(...r.map((h) => h[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((h) => h[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((h) => h[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const h = (n - (l - i)) / 2;
    i = Math.max(0, i - h), l = Math.min(1, l + h);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), g = Math.max(0, i - d);
  return { left: f, top: g, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - g };
}
function Pp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Rp = 4200, Ip = 314, xp = 1.1;
function Np(e) {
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
function Ap({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Mp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Ip, Math.round(a.width * r.width * xp));
  return /* @__PURE__ */ R("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ m(kn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    xi(t, r).map((i, l) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: Pp(i, a) }, l))
  ] });
}
function _p({ flash: e, page: t, width: n, height: r }) {
  const o = A(null), a = !!(e && e.page === t);
  return $(() => {
    var l;
    if (!a) return;
    const s = (l = o.current) == null ? void 0 : l.querySelector("span"), i = setTimeout(() => {
      var c;
      return (c = s == null ? void 0 : s.scrollIntoView) == null ? void 0 : c.call(s, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(i);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ m("div", { ref: o, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((s, i) => /* @__PURE__ */ m("span", { style: { left: s.left * n, top: s.top * r, width: s.width * n, height: s.height * r } }, i)) }, e.serial);
}
function Lp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a }) {
  const s = A(/* @__PURE__ */ new Map()), [i, l] = I(null), c = (e == null ? void 0 : e.citations) ?? null, u = A(/* @__PURE__ */ new Map()), d = A(() => null);
  d.current = (h) => {
    var w, v;
    const b = h.itemId ? n.find((S) => S.itemId === h.itemId) : null;
    return ((w = dt(b, r, "source")) == null ? void 0 : w.pageSize) ?? ((v = r == null ? void 0 : r.source) == null ? void 0 : v.pages.find((S) => S.page === h.page)) ?? null;
  };
  const f = N(async (h) => {
    const b = d.current(h);
    if (b || !h.page || !a) return b;
    const w = h.page;
    return u.current.has(w) || u.current.set(w, a.getPage(w).then((v) => v.getViewport({ scale: 1 }), () => null)), u.current.get(w);
  }, [a]);
  $(() => {
    if (!i) return;
    const h = setTimeout(() => l(null), Rp);
    return () => clearTimeout(h);
  }, [i]), $(() => {
    s.current.clear(), u.current.clear();
  }, [t, a]);
  const g = N((h) => {
    if (!h.found || !h.page) return;
    o(h.page, "source", "出处");
    const b = h.page;
    f(h).then((w) => l({ page: b, boxes: xi(h, w), serial: Date.now() }));
  }, [o, f]), y = N(async (h) => {
    let b = s.current.get(h);
    !b && c && t && ([b] = await c(t, [h]).catch(() => []), b && s.current.set(h, b)), b && g(b);
  }, [c, t, g]);
  return { citations: j(() => c && t ? {
    resolve: async (h) => {
      const b = await c(t, h);
      for (const w of b) s.current.set(w.ref, w);
      return b.map(Np);
    },
    open: (h) => {
      const b = s.current.get(h.ref);
      b && g(b);
    },
    preview: a ? (h) => {
      const b = s.current.get(h.ref);
      return b != null && b.page ? /* @__PURE__ */ m(Ap, { pdf: a, citation: b, sizeOf: f }) : null;
    } : void 0
  } : void 0, [c, t, g, a, f]), flash: i, openRef: c && t ? y : null };
}
const $p = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ma = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Cp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace($p, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Dp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Dp(e) {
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
const Op = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function pa(e) {
  return Op.test(e);
}
function zp(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Fp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (pa(l.text) || zp(l.text));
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
function Bp(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? ga(s) : null;
    i && Hp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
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
function Hp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const kr = ".textLayer, .reader-layout-page, .reader-html-page", Nn = ".reader-layout-page", ya = "svg.reader-layout-math";
function Tr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Up(e) {
  var t, n;
  return ((t = Tr(e.startContainer)) == null ? void 0 : t.closest(kr)) ?? ((n = Tr(e.endContainer)) == null ? void 0 : n.closest(kr)) ?? null;
}
const jp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Wp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Kp(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ya}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, g;
    if (c.matches(ya))
      u = `$${c.getAttribute("data-tex") || ""}$`, g = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", h = c.firstChild;
      let b = 0, w = p.length;
      h && h === e.startContainer && (b = e.startOffset), h && h === e.endContainer && (w = e.endOffset), u = p.slice(b, w), g = c.getAttribute("y");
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
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && jp.test(n) && Wp.test(u) && (n += " ");
    }
    n += u, r = g, o = y, a = f;
  }
  return n;
}
function Vp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Tr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Nn)) ?? (n != null && n.querySelector(Nn) ? n : null);
  if (r) {
    const o = r.matches(Nn) ? [r] : [...r.querySelectorAll(Nn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Kp(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ni(e) {
  return Cp(Vp(e));
}
const qp = 4e3;
function Jp(e, t, n) {
  if (e.length) {
    const o = vf(e, n), a = o ? ci(e).find((s) => s.id === o) : null;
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
  return r ? { text: Ni(e).slice(0, qp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ai(e, t, n, r, o) {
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
function Xp({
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
  const c = e.getAttribute(Se) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? Ai(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: Jp(s, a, (g == null ? void 0 : g.source.page) ?? l),
    point: d
  };
}
const Gp = 50, Er = 1, Yp = 200;
function Zp(e, t) {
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
const Qp = 8;
function Sa(e, t) {
  const n = va(e), r = va(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = wa(n.chars, r, !1), s = wa(n.chars, r, !0), i = Math.min(Qp, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function ka(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function eg(e, t, n, r, o, a = 0) {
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
      const p = i < f ? f - i : i > y ? i - y : 0, h = s < d ? d - s : s > g ? s - g : 0, b = p * 4 + h;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function tg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Er), a = Math.min(r, n[1] + Er);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function ng(e, t, n) {
  if (e.selection) {
    const s = Sa(e.sourceText, e.selection);
    if (s) return ka(t, s, "source");
    const i = t.every((l) => l.translated) ? Sa(e.translatedText, e.selection) : null;
    return i ? ka(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = eg(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const rg = 1200;
function og(e, t, n = rg) {
  return Promise.race([ag(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function ag(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Yp) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || ps(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Er || i > Gp || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, p) => `${e.itemId}#${p + 1}`), c = Zp(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = dt(a, o, e.pane), f = d ? ht(d, 1, 1) : null, g = ng(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return g ? tg(e, u, g) : e;
  } catch {
    return e;
  }
}
function sg(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ee}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ee)) || 0, i = (o.closest(`[${Se}]`) ?? o).getAttribute(Se) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function ig({ onDone: e, onCancel: t }) {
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
      return sg(l, c);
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
        const d = $h(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const lg = 50, _i = 2, sr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function cg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ta(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function ug({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = I(!1), [i, l] = I(sr), [c, u] = I(!1), [d, f] = I(""), [g, y] = I("idle"), [p, h] = I(null), [b, w] = I(0), [v, S] = I([]), k = N((B) => {
    h(B), S([]);
  }, []), E = N((B) => S((J) => [...J, B].slice(-_i)), []), [P, L] = I(() => /* @__PURE__ */ new Map()), _ = A(/* @__PURE__ */ new Set()), O = A(/* @__PURE__ */ new Map()), M = (B) => {
    if (!B) return null;
    const J = O.current.get(B);
    return J || (T.current.records.some((G) => G.message_id === B) ? B : null);
  }, T = A(i);
  T.current = i;
  const x = A(t);
  x.current = t;
  const C = A(0), z = N(async (B, J, G, ie = []) => {
    if (!r) return;
    const pe = await r.messages(B.conversation_id, { limit: lg, ...G ? { beforeSeq: G } : {} }), ue = [...pe.messages, ...ie];
    C.current += 1;
    const ne = {
      conversation: B,
      main: J ?? B,
      records: ue,
      compactions: pe.compactions || [],
      hasMore: pe.has_more,
      key: `${B.conversation_id}:${C.current}`,
      initial: op(ue, pe.compactions || [], x.current.documentId)
    };
    T.current = ne, l(ne);
  }, [r]), W = N(async () => {
    s(!0);
    const B = T.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived")) {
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
  }, [r, z]), q = N((B) => {
    k(B), W();
  }, [W]), se = A(t.documentId);
  $(() => {
    se.current !== t.documentId && (se.current = t.documentId, T.current = sr, l(sr), k(null), L(/* @__PURE__ */ new Map()), O.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const he = N(async () => {
    const B = T.current, J = B.records[0];
    if (!(!B.conversation || !J || !B.hasMore)) {
      u(!0);
      try {
        await z(B.conversation, B.main, J.seq, B.records);
      } finally {
        u(!1);
      }
    }
  }, [z]), de = N(async (B) => {
    const J = () => T.current.records.some((G) => G.message_id === B);
    for (let G = 0; G < 20 && !J() && T.current.hasMore; G += 1) await he();
    for (const [G, ie] of O.current) if (ie === B) return G;
    return J() ? B : null;
  }, [he]), me = N(async (B) => {
    const G = T.current.conversation;
    if (!r || !G) return;
    for (const le of B.memoryIds) _.current.add(le);
    let ie = B.memoryIds;
    if (!ie.length && o && B.startedAt) {
      const le = ip(
        await o.list({ source_conversation_id: G.conversation_id, created_after: sp(B.startedAt) }).catch(() => []),
        _.current
      );
      for (const ee of le) _.current.add(ee.id);
      ie = le.map((ee) => ee.id);
      const H = B.answerId;
      le.length && H && L((ee) => new Map(ee).set(H, le));
    }
    const pe = ap({ ...B, memoryIds: ie }, x.current.documentId, cg(), M(B.editedFrom));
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
    }), n == null || n(ue.messages), ue.compaction_due && G.kind === "main" && r.compact(G.conversation_id).then(() => w((le) => le + 1), () => {
    });
  }, [r, o, n]), X = N(async (B) => {
    const J = T.current.conversation, G = M(B);
    if (!r || !J || !G) return null;
    try {
      await r.supersede(J.conversation_id, G);
    } catch (ue) {
      if (!/ask_message_superseded/.test(Ta(ue))) throw ue;
    }
    const ie = T.current.records.find((ue) => ue.message_id === G), pe = T.current.records.findIndex((ue) => ue.message_id === G);
    return l((ue) => ({ ...ue, records: ue.records.map((ne, be) => be >= pe && pe >= 0 && !ne.superseded_at ? { ...ne, superseded_at: "now" } : ne) })), (ie == null ? void 0 : ie.selection) ?? null;
  }, [r]), ce = N((B) => {
    me(B).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [me]), Me = N(async (B) => {
    var ie;
    const J = T.current, G = J.main;
    if (!(!r || !G || ((ie = J.conversation) == null ? void 0 : ie.kind) !== "main")) {
      f("");
      try {
        const pe = lp(J.records, B), ue = await r.fork({
          parent_id: G.conversation_id,
          ...pe ? { forked_from_message_id: pe } : {},
          title: cp(B.text),
          ...x.current.documentId ? { document_id: x.current.documentId } : {}
        });
        await z(ue, G);
      } catch (pe) {
        f(`开不了副对话：${pe instanceof Error ? pe.message : String(pe)}`);
      }
    }
  }, [r, z]), re = N(async (B) => {
    const J = T.current.main;
    if (r)
      try {
        await z(await r.get(B), J);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, z]), te = N(async () => {
    const B = T.current.main;
    B && await z(B, B).catch(() => {
    });
  }, [z]), Ie = N(async () => {
    const B = T.current.conversation;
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
      await z(B, T.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [z, k]), Ne = N(async () => {
    const B = T.current.main;
    if (!r || !B) return;
    await r.archive(B.conversation_id);
    const J = await r.main(x.current.documentId || void 0);
    await z(J, J);
  }, [r, z]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    compacted: b,
    setPending: k,
    extras: v,
    addExtra: E,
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
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = ep({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function dg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = I([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var g, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (p) => {
      !d && p.length && a((h) => [...h, ...p]);
    };
    return (g = e.threads) == null || g.list(t).then(
      (p) => f(p.map((h) => ({ key: l(), anchor: h.anchor, threadId: h.threadId, title: h.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (p) => f(p.map((h) => Ea(h, l(), i.current)).filter((h) => !!h)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = N((d) => {
    const f = d.filter((g) => !g.document_id || g.document_id === t).map((g) => Ea(g, l(), i.current)).filter((g) => !!g);
    f.length && a((g) => [...g.filter((y) => !f.some((p) => p.messageId === y.messageId)), ...f]);
  }, [t]), u = N((d) => a((f) => f.filter((g) => g.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const fg = fs(() => import("./ReaderAskPanel-Bpy0maDf.js"));
function hg({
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
  currentPage: p,
  visibleMode: h,
  activePanel: b = null,
  panelHost: w = null
}) {
  const v = j(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((D, F, K) => {
    const Q = D ? o.find(($t) => $t.itemId === D) : null, Re = Q ? dt(Q, a, F) : null, et = Re && Re.box.page === K ? ht(Re, 1, 1) : null;
    return et ? { x: et.left, y: et.top } : null;
  }, [o, a]), k = dg({ port: e, documentId: t, resetKey: l, pointOf: S }), E = ug({ port: e, book: v, onAppended: k.addRecords }), P = up({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = Lp({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: g.source }), [_, O] = I(null), [M, T] = I(null), x = N(
    (D, F, K, Q) => Xp({
      pageElement: (D == null ? void 0 : D.closest(`[${Ee}]`)) ?? null,
      clientX: F,
      clientY: K,
      itemId: i(),
      selection: Q,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), C = N(() => {
    var F;
    const D = ba(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !D.text || !D.element || !D.rect ? null : x(D.element, D.rect.left + D.rect.width / 2, D.rect.top + D.rect.height / 2, D.text);
  }, [x]), [z, W] = I(null), [q, se] = I(null), he = A({ visible: E.visible, pending: E.pending, legacy: M });
  he.current = { visible: E.visible, pending: E.pending, legacy: M };
  const de = A(0), me = N((D) => {
    const F = ++de.current;
    og(D, { citations: e == null ? void 0 : e.citations, jobId: n, regions: o, metadata: a }).then((K) => {
      F === de.current && X(K);
    });
  }, [e, n, o, a, E.ask]), X = (D) => {
    const { visible: F, pending: K, legacy: Q } = he.current;
    if (F && !Q && K && !mg(K, D)) {
      W(D);
      return;
    }
    W(null), T(null), E.ask(D);
  };
  $(() => {
    (!E.pending || !E.visible) && W(null);
  }, [E.pending, E.visible]);
  const ce = j(() => z ? {
    label: pg(z),
    replace: () => {
      W(null), E.setPending(z);
    },
    ...E.extras.length < _i ? {
      add: () => {
        W(null), E.addExtra(z);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [z, E.extras.length, E.setPending, E.addExtra]);
  $(() => {
    if (!e) return;
    const D = (F) => {
      var Re;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const K = F.target;
      if ((Re = K == null ? void 0 : K.closest) != null && Re.call(K, "input, textarea, select, [contenteditable='true']")) return;
      const Q = C();
      Q && (F.preventDefault(), F.stopImmediatePropagation(), me(Q));
    };
    return window.addEventListener("keydown", D, !0), () => window.removeEventListener("keydown", D, !0);
  }, [e, C, me]);
  const Me = A(g);
  Me.current = g;
  const re = A(y);
  re.current = y;
  const te = N(async ({ page: D, pane: F, region: K, canvas: Q }) => {
    var $t;
    const Re = Me.current[F] ?? (F === "translated" ? await (($t = re.current) == null ? void 0 : $t.call(re)) ?? null : null);
    let et;
    if (Re)
      et = await Ch(Re, D, K);
    else {
      const Tn = Q ?? document.querySelector(`[${Se}="${F}"] [${Ee}="${D}"] canvas`);
      if (!Tn) throw new Error(`第 ${D} 页还没画出来，翻到那一页再试`);
      et = await Dh(Tn, K);
    }
    return new File([et], Oh(D, K), { type: "image/png" });
  }, []), [Ie, fe] = I(null), oe = A(E.pending);
  oe.current = E.pending;
  const Ne = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(Zl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const D = oe.current, F = (D == null ? void 0 : D.pane) || (h === "translated" ? "translated" : "source");
      return te({ page: (D == null ? void 0 : D.page) || p() || 1, pane: F, region: qn });
    }
  }], [te, p, h]), [B, J] = I(!1), [G, ie] = I(""), pe = N(async (D) => {
    J(!1), ie("");
    try {
      const F = await te(D), K = x(D.point.target, D.point.x, D.point.y, "");
      fe((Q) => ({ id: ((Q == null ? void 0 : Q.id) || 0) + 1, files: [F] })), K ? me({ ...K, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (F) {
      ie(F instanceof Error ? F.message : String(F));
    }
  }, [te, x, me]), ue = N(() => J(!1), []), ne = N(() => {
    ie(""), J((D) => !D);
  }, []), be = N(async (D) => {
    if (D.threadId && (e != null && e.threads) && t) {
      try {
        const F = await e.threads.get(t, D.threadId);
        T({ anchor: F.anchor || D.anchor, messages: F.messages || [], mark: D });
      } catch {
        T({ anchor: D.anchor, messages: [], mark: D });
      }
      return;
    }
    await le(D.messageId);
  }, [e, t]), le = async (D) => {
    T(null), await E.openMain();
    const F = D ? await E.locate(D) : null;
    F && se((K) => ({ id: F, serial: ((K == null ? void 0 : K.serial) || 0) + 1 }));
  }, H = A(le);
  H.current = le;
  const ee = N((D) => {
    var F;
    return void H.current((F = D.source) == null ? void 0 : F.messageId);
  }, []), ye = j(() => P.enabled ? hp({
    anchorOf: (D) => fp(D, S, h === "translated" ? "translated" : "source"),
    sourceOf: (D) => {
      var Q;
      const F = (Q = E.view.conversation) == null ? void 0 : Q.conversation_id, K = D ? E.storedIdOf(D) : null;
      return F && K ? { conversationId: F, messageId: K } : null;
    },
    save: (D, F, K) => {
      P.create(D, F, K).then(
        (Q) => O((Re) => ({ note: Q, error: "", serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 })),
        (Q) => O((Re) => ({ note: null, error: Q instanceof Error ? Q.message : String(Q), serial: ((Re == null ? void 0 : Re.serial) || 0) + 1 }))
      );
    }
  }) : null, [P.enabled, P.create, S, h, E.view.conversation, E.storedIdOf]), Pe = N((D) => {
    c(D.anchor.page, D.anchor.pane, "笔记"), P.setOpen({ id: D.id, editing: !1 }), O(null);
  }, [c, P.setOpen]), $e = N((D) => {
    var Q;
    if (!e) return [];
    const F = ba(((Q = globalThis.getSelection) == null ? void 0 : Q.call(globalThis)) ?? null), K = x(D.target, D.clientX, D.clientY, F.element ? F.text : "");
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
      onSelect: () => P.startDraft(dp(K, r))
    }] : []] : [];
  }, [e, x, me, P.enabled, P.startDraft, r]), Ae = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(t, M.mark.threadId).catch(() => {
      }), k.removeMark(M.mark.key), T(null);
    } : void 0
  } : null, Qe = j(() => d ? (D, F) => {
    d(D, F ?? void 0), requestAnimationFrame(() => f(D, "translated"));
  } : null, [d, f]), ze = N((D) => di(o, D), [o]), [Je, Fe] = I(0), Ce = N(({ mode: D, width: F }) => {
    Fe(D === "dock" ? Math.round(F) : 0);
  }, []), We = !E.persistent || !!E.view.conversation || !!E.error, [Be, He] = I(0);
  $(() => {
    if (!E.visible) return;
    He(p());
    let D = 0;
    const F = () => {
      window.clearTimeout(D), D = window.setTimeout(() => He(p()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(D);
    };
  }, [E.visible, p]);
  const Ue = e && (E.visible && We || M) ? /* @__PURE__ */ m(ds, { fallback: null, children: /* @__PURE__ */ m(
    fg,
    {
      port: e,
      jobId: n,
      book: v,
      ask: E,
      legacy: Ae,
      onShowSelection: ({ page: D, pane: F }) => c(D, F, "提问"),
      onJumpToPage: (D) => c(D, void 0, "提问"),
      pageCount: u,
      onLayout: Ce,
      dockTaken: b !== null,
      dockHost: w,
      onEditBlock: Qe,
      canEditBlock: ze,
      attachTools: Ne,
      attachRequest: Ie,
      reading: Be > 0 ? { page: Be, pane: h === "translated" ? "translated" : "source" } : null,
      contextOffer: ce,
      focusMessage: q,
      extraAnswerActions: ye ? [ye] : void 0,
      citations: L.citations
    }
  ) }) : null, at = N(() => O(null), []), U = B || G || _ ? /* @__PURE__ */ R(we, { children: [
    B ? /* @__PURE__ */ m(ig, { onDone: (D) => void pe(D), onCancel: ue }) : null,
    G ? /* @__PURE__ */ R("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ie(""), children: [
      "截图没成：",
      G
    ] }) : null,
    /* @__PURE__ */ m(mp, { saved: _, onShow: Pe, onDone: at })
  ] }) : null, Z = E.visible && We || !!M, Y = E.close, ae = N(() => {
    if (Z) {
      T(null), Y();
      return;
    }
    E.openMain();
  }, [Z, Y, E.openMain]);
  return { marks: k.marks, onMark: be, menuItems: $e, panel: Ue, overlay: U, cropping: B, toggleCrop: ne, open: E.openMain, toggle: ae, showing: Z, reserveRight: Z ? Je : 0, enabled: !!e, notes: P, showNote: Pe, backToConversation: ee, citationFlash: L.flash, openCitation: L.openRef };
}
function mg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function pg(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const gg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function yg() {
  const e = St(), t = j(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = hg({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: g, notes: y, showNote: p, backToConversation: h, citationFlash: b, openCitation: w } = n, v = y.enabled, S = j(() => u ? {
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
      Icon: Ql,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...v ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Br,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ m(pp, { notes: y, onPick: (E) => {
        k(), p(E);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || y.notes.length || y.draft || b ? ({ page: k, width: E, height: P, pane: L }) => /* @__PURE__ */ R(we, { children: [
      L === "source" ? /* @__PURE__ */ m(_p, { flash: b, page: k, width: E, height: P }) : null,
      r.length ? /* @__PURE__ */ m(Zm, { marks: r, page: k, height: P, onOpen: o }) : null,
      v ? /* @__PURE__ */ m(Tp, { notes: y, page: k, height: P, onBack: h, onCite: w, pane: L, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: gg,
    reserveRight: g,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, g, l, c, v, y, p, h, e.visibleMode, b, w]);
  return At(S), /* @__PURE__ */ R(we, { children: [
    s,
    i
  ] });
}
const bg = { id: "ask", title: "提问", Component: yg };
function Mr() {
  try {
    return Ye().translationVersions ?? null;
  } catch {
    return null;
  }
}
function vg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function wg(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Sg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function kg({ documentId: e, jobId: t }) {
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
  const s = wg(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Tg({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = I(null), [s, i] = I(""), [l, c] = I(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = N((y) => {
    const p = Mr(), h = n.find((w) => w.versionId === y);
    if (!p || !h || !e) return;
    const b = ++u.current;
    i(y), c(""), (async () => {
      const w = Ye(), v = await p.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: h.name, jobId: v, url: k, regions: vg(ms(S.regionsPayload)) };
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
    var h, b;
    const y = Mr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (h = globalThis.location) == null ? void 0 : h.href;
    p && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Sg(p, o.jobId))), a(null);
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
function Eg(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: ec,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(Sm, { compare: e, onDone: t })
  } : null;
}
function Mg(e) {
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
function Pg() {
  var i;
  const e = St(), t = Tg({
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
    const l = Eg(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Mg(t) };
  }, [t]);
  return At(s), null;
}
const Rg = { id: "compare", title: "对比版本", Component: Pg }, Ig = "retainpdf:reader:favorites:v1:", xg = 500, no = 2e3;
function ro() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Li(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Ig}${t}` : "";
}
function Ng(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, no), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ut(e, t = ro()) {
  const n = Li(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Ng(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Pr = /* @__PURE__ */ new Set();
function Ag(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Pr.add(n), () => {
    Pr.delete(n);
  };
}
function $i(e, t, n) {
  const r = Li(e), o = t.slice(0, xg);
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
function Ci(e, t, { storage: n = ro(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Lg } = {}) {
  const a = Ut(e, n), s = `${t.text || ""}`.trim().slice(0, no), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || oo(a, s, i) ? a : $i(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function _g(e, t, n = ro()) {
  return $i(e, Ut(e, n).filter((r) => r.id !== t), n);
}
function Lg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Di(e) {
  const [t, n] = I(() => Ut(e));
  $(() => (n(Ut(e)), Ag(e, () => n(Ut(e)))), [e]);
  const r = N(
    (a) => n(Ci(e, a)),
    [e]
  ), o = N((a) => n(_g(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Oi(e) {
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
        const y = Math.max(g.left, d.left), p = Math.min(g.right, d.right);
        p - y > 0.5 && o.push({ left: y, top: g.top, right: p, bottom: g.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Bp(o);
}
const An = (e) => Math.min(1, Math.max(0, e));
function $g(e, t) {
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
function Cg(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Oi(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ee}][${Se}]`)) {
    const a = zi(o);
    a && r.push(a);
  }
  return $g(n, r);
}
const Dg = ".textLayer", Ma = 8, Og = 34, zg = 56;
function Fg(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ln(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Up(n);
  if (!r) return null;
  const o = Ni(e);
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
const Fi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Bg(e) {
  const t = ln();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Fi ? "⌘C" : "Ctrl+C", onSelect: () => {
    ao(t.text);
  } }];
  if (e) {
    const r = oo(Ut(e), t.text, t.page);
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
function Hg(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Ug(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function jg(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Pa(e, t) {
  const n = Fg(e), r = n == null ? void 0 : n.closest(Dg), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Hg(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Fp(Ug(l), s - i);
  if (!c) return null;
  const u = jg(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Wg(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Pa(t.startContainer, "start"), r = Pa(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Kg({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = I(null), c = A(null), u = N(() => {
    var E;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const g = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null, y = Oi(g), p = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((P, L) => {
      const _ = f.children[L] ?? f.appendChild(document.createElement("div"));
      _.className = "reader-selection-band", _.style.left = `${P.left - p.left}px`, _.style.top = `${P.top - p.top}px`, _.style.width = `${P.right - P.left}px`, _.style.height = `${P.bottom - P.top}px`;
    }), !r.current) return;
    const h = ln(g);
    if (!h || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const b = y[0], w = y[y.length - 1], v = (Math.min(...y.map((P) => P.left)) + Math.max(...y.map((P) => P.right))) / 2 - p.left, S = b.top - p.top - Ma - Og, k = S >= zg ? S : w.bottom - p.top + Ma;
    l((P) => {
      var M;
      const L = P && P.text === h.text ? P.actions : s.current({
        target: h.layer,
        clientX: (b.left + b.right) / 2,
        clientY: (b.top + b.bottom) / 2,
        page: h.page
      }).filter((T) => T.inSelectionBar), _ = ((M = c.current) == null ? void 0 : M.offsetWidth) || 220, O = Math.min(Math.max(v, _ / 2 + 8), p.width - _ / 2 - 8);
      return P && P.text === h.text && Math.abs(P.left - O) < 0.5 && Math.abs(P.top - k) < 0.5 ? P : { left: O, top: k, text: h.text, page: h.page, pane: h.pane, actions: L };
    });
  }, []), d = N(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return $(() => {
    const f = n.current, g = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${js}`);
    if (!f || !g) return;
    const p = () => {
      y && delete y.dataset.selectPane;
    }, h = (S) => {
      var P, L, _;
      const k = S.target;
      if (k && ((P = c.current) != null && P.contains(k))) return;
      r.current = !1, l(null);
      const E = (_ = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Ee}][${Se}]`)) == null ? void 0 : _.getAttribute(Se);
      o.current = !!E && S.button === 0, y && E && S.button === 0 && (y.dataset.selectPane = E);
    }, b = (S) => {
      var P;
      p();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const E = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      ln(E) && (Wg(E), r.current = !0, d());
    }, w = (S) => {
      const k = ln();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, v = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return g.addEventListener("pointerdown", h, !0), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", p), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", v), g.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      p(), a.current && cancelAnimationFrame(a.current), g.removeEventListener("pointerdown", h, !0), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", p), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", v), g.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ m(
      Vg,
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
function Vg({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = Di(t), s = !!t && !!oo(o, e.text, e.page), [i, l] = I(!1);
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
            title: Fi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ao(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ m(zr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(Fr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: i ? "已复制" : "复制" })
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
              /* @__PURE__ */ m(Ts, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: s ? "已收藏" : "收藏" })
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
                /* @__PURE__ */ m(u, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { children: c.inSelectionBar })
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
function qg(e, t) {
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
function Jg(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Xg(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Gg = 4e3;
function Yg() {
  try {
    return Ye().highlights ?? null;
  } catch {
    return null;
  }
}
function Zg(e, t) {
  const n = ln();
  if (!n) return [];
  const r = Cg().filter((s) => s.pane === "source" || s.pane === "translated");
  if (!r.length) return [];
  const o = n.text.slice(0, Gg), a = r.every((s) => Xg(t.highlights, s.page, s.pane, o));
  return [{
    key: "highlight",
    label: a ? "已高亮" : "高亮这段",
    inSelectionBar: a ? void 0 : "高亮",
    icon: Es,
    onSelect: () => {
      var s, i;
      if (!a) {
        for (const l of r) {
          const c = l.pane, u = l.rects[0], d = Ai(e.regions, e.metadata, c, l.page, { x: u.x + Math.min(u.w, 0.01), y: u.y + u.h / 2 });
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
function Qg({ highlights: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ m("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((r) => r.rects.map((o, a) => /* @__PURE__ */ m(
    "div",
    {
      className: `reader-highlight is-${r.color}`,
      style: { left: o.x * t, top: o.y * n, width: o.w * t, height: o.h * n }
    },
    `${r.id}-${a}`
  ))) }) : null;
}
function ey({ picked: e, onRemove: t, onClose: n }) {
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
          /* @__PURE__ */ m(Fr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: r ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ R(V, { className: "reader-selection-action", title: "删除这条高亮", onClick: t, children: [
          /* @__PURE__ */ m(Hr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "删除高亮" })
        ] })
      ]
    }
  );
}
function ty() {
  const e = St(), t = j(Yg, []), n = qg(t, e.documentId), [r, o] = I(null), { shellEl: a, versionId: s } = e, i = !!(t && e.documentId);
  $(() => {
    if (!a || !i) return;
    const y = (b) => {
      var E, P, L, _;
      if (b.button !== 0 || !((P = (E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) != null && P.isCollapsed)) return;
      const w = (_ = (L = b.target) == null ? void 0 : L.closest) == null ? void 0 : _.call(L, `[${Ee}][${Se}]`), v = w ? zi(w) : null;
      if (!v) return;
      const S = Ra(n.highlights, v.page, v.pane, s), k = Jg(S, (b.clientX - v.left) / v.width, (b.clientY - v.top) / v.height);
      o(k ? { highlight: k, left: b.clientX, top: Math.max(8, b.clientY - 42) } : null);
    }, p = () => o(null), h = (b) => {
      b.key === "Escape" && p();
    };
    return a.addEventListener("click", y), a.addEventListener("scroll", p, { passive: !0 }), document.addEventListener("keydown", h), () => {
      a.removeEventListener("click", y), a.removeEventListener("scroll", p), document.removeEventListener("keydown", h);
    };
  }, [a, i, n.highlights, s]);
  const { highlights: l, add: c } = n, { regions: u, metadata: d } = e, f = N(() => Zg({ regions: u, metadata: d, versionId: s }, { highlights: l, add: c }), [u, d, s, l, c]), g = j(() => i ? {
    menuItems: f,
    pageLayer: ({ page: y, pane: p, width: h, height: b, active: w }) => w && p !== "compare" ? /* @__PURE__ */ m(Qg, { highlights: Ra(l, y, p, s), width: h, height: b }) : null
  } : {}, [i, f, l, s]);
  return At(g), /* @__PURE__ */ R(we, { children: [
    r ? /* @__PURE__ */ m(
      ey,
      {
        picked: r,
        onClose: () => o(null),
        onRemove: () => {
          o(null), n.remove(r.highlight.id);
        }
      }
    ) : null,
    n.error ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: n.error }) : null
  ] });
}
const ny = { id: "highlights", title: "高亮", Component: ty }, ry = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', _n = 1.5;
function oy(e, t) {
  const n = je(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function ay(e) {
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
function sy({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((g, y) => (g.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const g of d) {
      const y = oy(g, a);
      if (!y) continue;
      const p = dt(g, o, "source");
      if (!p || p.box.page !== e) continue;
      const h = ht(p, t, n);
      !h || h.width < 2 || h.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: g.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: g.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: ry } : void 0,
          rect: {
            left: h.left - _n,
            top: h.top - _n,
            width: h.width + _n * 2,
            height: h.height + _n * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ m("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ m(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ m(Yr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const iy = [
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
function ly() {
  var E;
  const e = St(), [t, n] = I(null), [r, o] = I(0), [a, s] = I(!1), i = j(() => ay(e.regions), [e.regions]), l = uu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", g = ((E = c == null ? void 0 : c.source.background) == null ? void 0 : E.url) || "", [y, p] = I(null);
  $(() => {
    if (p(null), !g) return;
    const P = new AbortController();
    return zs(g, P.signal).then((L) => {
      !P.signal.aborted && L && p(L);
    }).catch((L) => {
      P.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", L);
    }), () => P.abort();
  }, [g]);
  const h = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = j(() => {
    const P = (L) => {
      n(L), o(Date.now()), L && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: tc,
        pressed: !!t,
        popup: (L) => /* @__PURE__ */ R("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          iy.filter((_) => _.value !== "translated" || h).map((_) => /* @__PURE__ */ m(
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
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ R("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ia[d.reason] || Ia.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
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
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ R(we, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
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
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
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
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: L, width: _, height: O, pane: M, active: T }) => !T || M !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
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
      ) : /* @__PURE__ */ m(
        sy,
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
  }, [t, r, i, b, h, w, v, c, a, d, f, u, y, S]);
  return At(k), null;
}
const cy = { id: "html-page", title: "HTML 页", Component: ly }, Bi = [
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
function uy(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Rr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Rr + e);
    } catch {
    }
}
function dy(e, t, n, r, o, a) {
  const s = Na * Na;
  return e.filter((i) => Hi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Hi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function fy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function hy(e) {
  const [t, n] = I(null), [r, o] = I(Bi[0].key), [a, s] = I(() => Aa(e)), i = A(a), l = A([]);
  $(() => {
    const p = Aa(e);
    i.current = p, s(p), l.current = [];
  }, [e]);
  const c = N((p) => {
    i.current = p, s(p), uy(e, p);
  }, [e]), u = N((p) => {
    const h = i.current, b = p(h);
    b !== h && (l.current = [...l.current.slice(-49), h], c(b));
  }, [c]), d = N((p) => {
    p.points.length < 1 || u((h) => [...h, { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((p) => {
    p.length && u((h) => h.filter((b) => !p.includes(b.id)));
  }, [u]), g = N((p) => {
    u((h) => h.some((b) => b.page === p) ? h.filter((b) => b.page !== p) : h);
  }, [u]), y = N(() => {
    const p = l.current.pop();
    p && c(p);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: g }),
    [t, r, a, d, f, y, g]
  );
}
const my = [
  { tool: "pen", label: "画笔", Icon: zn },
  { tool: "highlighter", label: "荧光笔", Icon: Es },
  { tool: "eraser", label: "橡皮", Icon: nc }
];
function py(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function gy({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ R(we, { children: [
    my.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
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
        children: /* @__PURE__ */ m(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Bi.map((o) => /* @__PURE__ */ m(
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
        children: /* @__PURE__ */ m("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(rc, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(Hr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ m(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ m(ot, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function _a({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(gy, { ink: e, page: t, onPick: n }) });
}
function yy(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (py(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const by = "reader-ink-layer";
function vy(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function La({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: vy(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function wy({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = I(null), i = A(!1), l = o.strokes.filter((p) => Hi(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const h = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - h.left) / Math.max(1, h.width))),
      Math.min(1, Math.max(0, (p.clientY - h.top) / Math.max(1, h.height)))
    ];
  }, d = (p, h) => o.erase(dy(o.strokes, e, t, p, h, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [h, b] = u(p);
    o.tool === "eraser" ? d(h, b) : s([[h, b]]);
  }, g = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [h, b] = u(p);
    o.tool === "eraser" ? d(h, b) : s((w) => w ? fy(w, h, b) : [[h, b]]);
  }, y = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: xa[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      className: by,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: g,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((p) => /* @__PURE__ */ m(La, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(La, { stroke: { tool: o.tool, color: o.color, width: xa[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Sy = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function ky(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: zn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ R("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(zn, { ...xe }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(_a, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(_a, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(wy, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Sy
  };
}
function Ty() {
  const e = St(), t = hy(e.resetKey);
  yy(t);
  const n = j(() => ky(t), [t]);
  return At(n), null;
}
const Ey = { id: "ink", title: "画笔", Component: Ty };
function My(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Py = fs(() => import("./ReaderMarkdownPanel-By4Vuki_.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Ui = { id: "markdown", label: "Markdown", short: "MD", Icon: oc, needsJob: !0 };
function Ry() {
  const e = St(), t = e.activePanel === Ui.id;
  if (!My(t)) return null;
  const r = /* @__PURE__ */ m(ds, { fallback: null, children: /* @__PURE__ */ m(Py, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? _s(r, e.panelHost) : r;
}
const Iy = {
  id: "markdown",
  title: "Markdown",
  Component: Ry,
  panels: [Ui]
}, ji = "reader-xref", Ir = "data-xref", on = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, xy = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${on})`), Ny = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function xr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ay(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function _y(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Ly(e, t, n) {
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
function $y(e, t, n) {
  return (e.find((o) => je(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Cy(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = je(r), s = _y(r);
    if (a === "formula") {
      for (const y of s.matchAll(Ny)) {
        const p = xr(y[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = xy.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Ay(i[1]), u = xr(i[2]), d = Ly(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], g = new Map(e.map((y, p) => [y.itemId, p]));
    f.sort((y, p) => (g.get(y) ?? 0) - (g.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: $y(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Dy = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${on})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${on})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${on})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${on})\s*[）)]`, "g"), kind: () => "equation" }
];
function Oy(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Dy) {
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
function zy(e, t) {
  return Oy(e, t).map((n) => ({ start: n.start, end: n.end, className: ji, attrs: { [Ir]: n.key } }));
}
const Fy = { figure: "图", table: "表", equation: "式" };
function $a(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Fy[e.kind]} ${e.label}`;
}
const Ca = { figure: "图", table: "表", formula: "公式", text: "文字" }, pt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function By(e, t, n) {
  const r = dt(e, t, n), o = r ? ht(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = gi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Hy(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = dt(u, t, n), f = d ? ht(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = gi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Uy(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function jy(e, t) {
  const n = (o) => {
    const a = je(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Wy({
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
  const l = t.find((M) => M.itemId === e) ?? null, c = j(() => l ? jy(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = I(pt.indexOf(1)), g = pt[d], y = A(null), [p, h] = I(0);
  Le(() => {
    const M = y.current;
    if (!M) return;
    const T = () => h(M.clientWidth);
    T();
    const x = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return x == null || x.observe(M), () => x == null ? void 0 : x.disconnect();
  }, []);
  const b = N((M) => {
    const T = c[u + M];
    T && s(T.itemId);
  }, [c, u, s]);
  $(() => {
    const M = (T) => {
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
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, b]), $(() => {
    const M = y.current;
    if (!M) return;
    const T = (x) => {
      !x.ctrlKey && !x.metaKey || (x.preventDefault(), f((C) => Math.max(0, Math.min(pt.length - 1, C + (x.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", T, { passive: !1 }), () => M.removeEventListener("wheel", T);
  }, []);
  const w = A(null);
  if (!l) return null;
  const v = je(l), S = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && a ? r.source : r[M]) ?? null,
    where: By(l, n, M)
  })).filter((M) => !!(M.pdf && M.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, P = Math.min(880, E * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), L = S.length ? Uy(Math.max(120, (p - k * (S.length - 1) - 32) / S.length), P, S.map((M) => M.where.aspect)) : 0, _ = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ R("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ca[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ R("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ R("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ R("span", { className: "reader-zoom-title", children: [
          Ca[v] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ R("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(Tt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ m(gs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Tt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ m(Ms, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Tt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ m(Ps, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(pt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(Tt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === pt.length - 1, onClick: () => f((M) => Math.min(pt.length - 1, M + 1)), children: /* @__PURE__ */ m(Rs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Tt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(ot, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const T = y.current;
            !T || M.button !== 0 || (w.current = { x: M.clientX, y: M.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const T = y.current, x = w.current;
            !T || !x || (T.scrollLeft = x.left - (M.clientX - x.x), T.scrollTop = x.top - (M.clientY - x.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && p ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: M, pdf: T, where: x }) => /* @__PURE__ */ R("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ m("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && a ? /* @__PURE__ */ m(Wi, { layout: a, pdf: T, where: x, cssWidth: L * g }) : /* @__PURE__ */ m(
              kn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: x.page,
                region: x.fraction,
                cssWidth: L * g,
                label: `${M === "source" ? "原文" : "译文"}第 ${x.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Wi({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ R("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(kn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ m(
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
const Ky = 380, Vy = 320, Ct = 8;
function qy(e, t, n) {
  const r = Math.max(Ct, Math.min(e.left, n.width - t.width - Ct)), o = e.bottom + Ct, a = o + t.height <= n.height - Ct ? o : Math.max(Ct, e.top - Ct - t.height);
  return { left: r, top: a };
}
function Jy({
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
    const y = g === "translated" && !r.translated ? o : null, p = y ? r.source : r[g], h = p ? Hy(a, n, g) : null;
    if (p && h) {
      i = { pdf: p, where: h, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Ky, Vy / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = qy(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ R("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ R("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: $a(e.target) }),
      /* @__PURE__ */ R("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(Wi, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(kn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: $a(e.target) })
  ] });
}
const Xy = 250;
function Gy(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Yy(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Zy({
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
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${ji}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (v) => {
      var P;
      const S = g(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Ir) || "");
      if (!k) return;
      const E = ((P = S.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const L = S.getBoundingClientRect();
        a({ target: k, pane: E, anchor: { left: L.left, top: L.top, right: L.right, bottom: L.bottom } });
      }, Xy);
    }, h = (v) => {
      const S = g(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var L, _;
      const S = g(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((L = window.getSelection) == null ? void 0 : L.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Ir) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const E = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, P = d();
      P && i((O) => Gy(O, P)), u.current.follow(k, E);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", h), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", h), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = N((g) => {
    const y = d();
    if (!y) return !1;
    const p = Yy(l.current, y, g);
    if (!p) return !1;
    const { shellEl: h, primaryPane: b } = u.current;
    return Mt(h, p.to, "auto", b) ? (i(p.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
const Qy = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function eb() {
  const e = St(), t = j(() => Cy(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = Zy({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => zy(s, t) : void 0,
    shortcuts: Qy
  }), [t]);
  return At(a), /* @__PURE__ */ R(we, { children: [
    o.preview ? /* @__PURE__ */ m(Jy, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ R(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(ac, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const tb = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: eb }, Da = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Ki = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, nb = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function rb(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function lr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ge(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? rb(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function tt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Oa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function ob(e) {
  return e.role === "reviewer" ? `审校${lr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${lr(e.range)}` : `翻译${lr(e.range)}`;
}
function ab(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Ki[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return Ge({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: ob(c) }, r, o, (g) => tt(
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
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ge(a, r, o, (u) => tt(u, n, `${nb[t.route]}：${t.reason}`, l ? "kept" : "retry", {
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
function sb(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function ib(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const lb = Ki, cb = 1800;
function ub() {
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
      s && t.push(a), e = ab(e, a), o();
    },
    finish() {
      e = sb(e), o();
    },
    reset(a = !0) {
      e = Da, a || (t = []), o();
    },
    recorded: () => t
  };
}
function db(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), cb) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Vi(e, t) {
  return Nt(e.subscribe, () => e.get().pages[t]);
}
function fb(e) {
  return Nt(e.subscribe, e.get);
}
function hb({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => ub(), [r]), a = Nt(o.subscribe, () => o.get().started), [s, i] = I(!0), [l, c] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = A(null), [g, y] = I("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const p = g === r;
  $(() => {
    if (!e || !t || !p) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, p, o]), $(() => {
    if (!a || !t) return;
    const b = $s();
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
  const h = N((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = db(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: h };
}
const mb = 58;
function pb(e) {
  const [t, n] = I(null);
  return Le(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + mb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function gb({ trace: e, shellEl: t, total: n }) {
  const r = fb(e.store), o = pb(t), [a, s] = I(0);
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
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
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
                /* @__PURE__ */ m(sc, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const yb = 45, bb = 0.9;
function vb() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function wb(e, t = !0) {
  const n = [...e], r = !t || vb() || typeof requestAnimationFrame != "function", [o, a] = I(r ? n.length : 0), s = A(e), i = A(o);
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
      const y = l - i.current, p = Math.max(yb, y / bb);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(p * g))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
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
function Sb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function kb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = wb(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Tb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ R("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ R("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ R("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Eb({ store: e, pageIdx: t }) {
  const n = Vi(e, t);
  if (!n) return null;
  const { done: r, active: o } = ib(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${lb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ R("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Mb({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ R("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Sb(t) ? /* @__PURE__ */ m(kb, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${za.skipped} · ${t.note}` : za[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(Tb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Pb({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Vi(e, o), [s, i] = I(null), l = A(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ R("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(Mb, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(Eb, { store: e, pageIdx: o })
  ] });
}
function Rb() {
  const e = St(), t = j(() => {
    try {
      return Ye().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = hb({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: ic,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ m(Pb, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return At(c), o && a ? /* @__PURE__ */ m(gb, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const Ib = { id: "translation-trace", title: "翻译过程", Component: Rb }, so = [Ey, Iy, Rg, tb, ny, bg, Ib, cy];
function io(e = so) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function xb(e) {
  const t = Ze(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(we, { children: (e.tabs ?? io()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ m(l, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Nb(e) {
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
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: g, onClick: y }) => /* @__PURE__ */ R(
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
          /* @__PURE__ */ m(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: c }),
          g ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: g }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ m(ot, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Ab(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function _b(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Lb(e) {
  return e / 100 * window.innerHeight;
}
function $b(e) {
  return e / 100 * window.innerWidth;
}
function Cb(e) {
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
  const [o, a] = Cb(n);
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
      r = _b(t, o);
      break;
    }
    case "em": {
      r = Ab(t, o);
      break;
    }
    case "vh": {
      r = Lb(o);
      break;
    }
    case "vw": {
      r = $b(o);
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
    e === "horizontal" ? Db : Ob
  );
}
function Db(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Ob(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function qi(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Ji(e, t) {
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
function zb({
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
    const { x: i, y: l } = Ji(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ve(o, "No rect found"), o;
}
let Ln;
function Fb() {
  return Ln === void 0 && (typeof matchMedia == "function" ? Ln = !!matchMedia("(pointer:coarse)").matches : Ln = !1), Ln;
}
function Xi(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Ar(
    n,
    Array.from(t.children).filter(qi).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, g = [];
  {
    let y = -1;
    for (const p of a)
      p.hasAttribute("data-panel") && (y++, p.hasAttribute("data-disabled") || (d++, c === -1 && (c = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const p of a)
      if (p.hasAttribute("data-panel")) {
        y++;
        const h = r.find(
          (b) => b.element === p
        );
        if (h) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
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
                  const E = g[0], P = zb({
                    orientation: n,
                    rects: [b, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  v = [
                    E,
                    P === b ? k : S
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
              const E = Fb() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < E) {
                const L = E - k.width;
                k = new DOMRect(
                  k.x - L / 2,
                  k.y,
                  k.width + L,
                  k.height
                );
              }
              if (k.height < E) {
                const L = E - k.height;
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
                panels: [f, h],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = h, g = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const h = o.find(
          (b) => b.element === p
        );
        h ? g.push(h) : (f = void 0, g = []);
      } else
        l = !0;
  }
  return s;
}
var yt;
class Gi {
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
const lo = new Gi();
function Rt() {
  return jt;
}
function Bb(e) {
  return lo.addListener("change", e);
}
function Hb(e) {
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
const Ub = (e) => e, cr = () => {
}, Yi = 1, Zi = 2, Qi = 4, el = 8, Fa = 3, Ba = 12;
let $n;
function Ha() {
  return $n === void 0 && ($n = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && ($n = !0)), $n;
}
function jb({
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
          const a = (e & Yi) !== 0, s = (e & Zi) !== 0, i = (e & Qi) !== 0, l = (e & el) !== 0;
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
      const o = jb({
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
const tl = new Gi();
function Wb(e) {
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
  return tl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function ft(e, t, n) {
  const r = rt.get(e);
  rt = new Map(rt), rt.set(e, t), tl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function nl(e) {
  const t = Rt();
  let n = !1;
  switch (t.state) {
    case "active":
      Wt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (co(e), n = !0, t.hitRegions.forEach((r) => {
        const o = vt(r.group.id, !0);
        ft(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Wa(e) {
  e.defaultPrevented || nl(e.currentTarget);
}
function Kb(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Ji(n, a.rect);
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
function Vb(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function qb(e, t) {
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
const Jb = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Xb(e) {
  const t = getComputedStyle(rl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Gb(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Xb(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Jb.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ka(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ve(n, "Missing node"), Gb(n)) return n;
  }
  return null;
}
function Va(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function qa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = rl(e);
  return t;
}
function rl(e) {
  const { parentNode: t } = e;
  return Vb(t) ? t.host : t;
}
function Yb(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Zb({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!qi(n) || n.contains(e) || e.contains(n))
    return !0;
  if (qb(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Yb(r.getBoundingClientRect(), t))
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
    const a = Xi(o), s = Kb(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Zb({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Qb(e, t) {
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
        const p = e < 0 ? d : u, h = n[p];
        ve(
          h,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[p];
          if (ve(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), _e(S, b)) {
            const k = v - S;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, h = n[p];
        ve(
          h,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[p];
          if (ve(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), _e(S, v)) {
            const k = S - b;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, h = n[p];
      ve(
        h,
        `Panel constraints not found for index ${p}`
      );
      const b = i[p], { collapsible: w, collapsedSize: v, minSize: S } = h;
      if (w && nt(b, S) < 0)
        if (e > 0) {
          const k = S - v, E = k / 2, P = b + e;
          nt(P, S) < 0 && (e = nt(e, E) <= 0 ? 0 : k);
        } else {
          const k = S - v, E = 100 - k / 2, P = b - e;
          nt(P, S) < 0 && (e = nt(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let h = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[h];
      ve(
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const S = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, h += p, h < 0 || h >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const h = Math.abs(e) - Math.abs(f), b = i[p];
      ve(
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = b - h, v = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: b,
        size: w
      });
      if (!_e(b, v) && (f += b - v, c[p] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (Qb(l, c))
    return o;
  {
    const p = e < 0 ? d : u, h = i[p];
    ve(
      h != null,
      `Previous layout not found for panel index ${p}`
    );
    const b = h + f, w = Ft({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: h,
      size: b
    });
    if (c[p] = w, !_e(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        ve(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const E = k + v, P = Ft({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: E
        });
        if (_e(k, P) || (v -= P - k, c[S] = P), _e(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const g = Object.values(c).reduce(
    (p, h) => h + p,
    0
  );
  if (!_e(g, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((p, h, b) => (p[y[b]] = h, p), {});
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
    const u = Ft({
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
      const c = l + a, u = Ft({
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
function ol({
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
    const f = a(), g = c.findIndex((h) => h.id === t), y = g === 0, p = g === c.length - 1;
    if (p && l < f && (y || c.slice(0, g).every((h, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && _e(w.collapsedSize, u[w.panelId]);
    }))) {
      const h = c.slice(0, g).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: De(100 - h)
      };
    }
    return mn({
      delta: p ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [g - 1, g] : [g, g + 1],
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
      separatorToPanels: p
    } = n(), h = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = xt({
      layout: h,
      panelConstraints: d
    });
    It(y, b) || ft(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
      layout: b,
      separatorToPanels: p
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
        const o = r.panelConstraints.defaultSize, a = ol({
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
function al({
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
  ve(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ve(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = al({ groupId: n.id }).getLayout(), l = mn({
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
function sl({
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
    let p = 0;
    a ? f === "horizontal" ? p = (t.clientX - a.x) / d * 100 : p = (t.clientY - a.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const h = r.get(u), b = o.get(u);
    if (!h || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: E
    } = b;
    if (v && k && E) {
      const P = mn({
        delta: p,
        initialLayout: h,
        panelConstraints: v,
        pivotIndices: c.panels.map((L) => g.indexOf(L)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (It(P, k)) {
        if (p !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? Yi : Zi;
              break;
            }
            case "vertical": {
              i |= p < 0 ? Qi : el;
              break;
            }
          }
      } else
        ft(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: P,
          separatorToPanels: E
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Fa : l |= i & Fa, t.movementY === 0 ? l |= s & Ba : l |= i & Ba, Hb(l), co(e);
}
function Ya(e) {
  const t = _t(), n = Rt();
  switch (n.state) {
    case "active":
      sl({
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
      sl({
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
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || nl(e.currentTarget) && e.preventDefault();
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
function ev(e, t, n) {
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
function tv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function nv({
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
function rv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Dt = /* @__PURE__ */ new Map();
function ov(e) {
  let t = !0;
  ve(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const p of y) {
      const { borderBoxSize: h, target: b } = p;
      if (b === e.element) {
        if (t) {
          const w = Vt({ group: e });
          if (w === 0)
            return;
          const v = vt(e.id);
          if (!v)
            return;
          const S = Nr(e), k = v.defaultLayoutDeferred ? ts(S) : v.layout, E = nv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), P = xt({
            layout: E,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && It(v.layout, P) && tv(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          ft(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: P,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        ev(e, b, h);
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
  c && (rv(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? ts(i), d = xt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Dt.set(
    f,
    (Dt.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return Xi(e).forEach((y) => {
    y.separator && g.set(y.separator, y.panels);
  }), ft(e, {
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
    ), Wb(e), e.separators.forEach((y) => {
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
function av() {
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
const il = bn(null);
function sv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Ub
  });
  Or(t, () => n.current, []), Lt(() => {
    Object.assign(
      n.current,
      al({ groupId: e })
    );
  });
}
function ll({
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
  }), p = cn((M) => {
    It(y.current.onLayoutChange, M) || (y.current.onLayoutChange = M, l == null || l(M));
  }), h = cn(
    (M, T) => {
      It(y.current.onLayoutChanged, M) || (y.current.onLayoutChanged = M, c == null || c(M, { isUserInteraction: T }));
    }
  ), b = ho(i), w = A(null), [v, S] = av(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = mo(w, a);
  sv(b, s);
  const P = cn(
    (M, T) => {
      const x = Rt(), C = ja(M), z = vt(M);
      if (z) {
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
          flexGrow: z.layout[T] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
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
      id: b,
      orientation: u,
      registerPanel: (M) => {
        const T = k.current;
        return T.panels = Ar(u, [
          ...T.panels,
          M
        ]), S(), () => {
          T.panels = T.panels.filter(
            (x) => x !== M
          ), S();
        };
      },
      registerSeparator: (M) => {
        const T = k.current;
        return T.separators = Ar(u, [
          ...T.separators,
          M
        ]), S(), () => {
          T.separators = T.separators.filter(
            (x) => x !== M
          ), S();
        };
      },
      updatePanelProps: (M, { disabled: T }) => {
        const x = k.current.panels.find(
          (W) => W.id === M
        );
        x && (x.panelConstraints.disabled = T);
        const C = ja(b), z = vt(b);
        C && z && ft(C, {
          ...z,
          derivedPanelConstraints: Nr(C)
        });
      },
      updateSeparatorProps: (M, {
        disabled: T,
        disableDoubleClick: x
      }) => {
        const C = k.current.separators.find(
          (z) => z.id === M
        );
        C && (C.disabled = T, C.disableDoubleClick = x);
      }
    }),
    [P, b, S, u, L]
  ), O = A(null);
  return Lt(() => {
    const M = w.current;
    if (M === null)
      return;
    const T = k.current;
    let x;
    if (L.defaultLayout !== void 0 && Object.keys(L.defaultLayout).length === T.panels.length) {
      x = {};
      for (const de of T.panels) {
        const me = L.defaultLayout[de.id];
        me !== void 0 && (x[de.id] = me);
      }
    }
    const C = {
      disabled: !!o,
      element: M,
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
    O.current = C;
    const z = ov(C), { defaultLayoutDeferred: W, derivedPanelConstraints: q, layout: se } = vt(C.id, !0);
    !W && q.length > 0 && (p(se), h(se, !1));
    const he = uo(b, (de) => {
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
      p(ce), re && h(ce, de.isUserInteraction);
    });
    return () => {
      O.current = null, z(), he();
    };
  }, [
    o,
    b,
    h,
    p,
    u,
    v,
    L
  ]), $(() => {
    const M = O.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(il.Provider, { value: _, children: /* @__PURE__ */ m(
    "div",
    {
      ...g,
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
ll.displayName = "Group";
function go() {
  const e = Et(il);
  return ve(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function iv(e, t) {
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
      ol({ groupId: n, panelId: e })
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
  const p = !!l, h = ho(l), b = po({
    disabled: a
  }), w = A(null), v = mo(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: E,
    registerPanel: P,
    updatePanelProps: L
  } = go(), _ = d !== null, O = cn(
    (C, z, W) => {
      d == null || d(C, l, W);
    }
  );
  Lt(() => {
    const C = w.current;
    if (C !== null) {
      const z = {
        element: C,
        id: h,
        idIsStable: p,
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
      return P(z);
    }
  }, [
    i,
    n,
    r,
    o,
    _,
    h,
    p,
    c,
    u,
    O,
    P,
    b
  ]), $(() => {
    L(h, { disabled: a });
  }, [a, h, L]), iv(h, f);
  const M = () => {
    const C = S(k, h);
    if (C)
      return JSON.stringify(C);
  }, T = Nt(
    (C) => uo(k, C),
    M,
    M
  );
  let x;
  return T ? x = JSON.parse(T) : o !== void 0 ? x = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : x = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": h,
      id: h,
      ref: v,
      style: {
        ...lv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...x
      },
      children: /* @__PURE__ */ m(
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
            touchAction: E === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
_r.displayName = "Panel";
const lv = {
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
function cv({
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
function cl({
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
  }), [u, d] = I({}), [f, g] = I("inactive"), [y, p] = I(!1), h = A(null), b = mo(h, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: E
  } = go(), P = S === "horizontal" ? "vertical" : "horizontal";
  Lt(() => {
    const O = h.current;
    if (O !== null) {
      const M = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, T = k(M), x = Bb(
        (z) => {
          g(
            z.next.state !== "inactive" && z.next.hitRegions.some(
              (W) => W.separator === M
            ) ? z.next.state : "inactive"
          );
        }
      ), C = uo(
        v,
        (z) => {
          const { derivedPanelConstraints: W, layout: q, separatorToPanels: se } = z.next, he = se.get(M);
          if (he) {
            const de = he[0], me = he.indexOf(de);
            d(
              cv({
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
        x(), C(), T();
      };
    }
  }, [v, l, k, c]), $(() => {
    E(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, E]);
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
  return /* @__PURE__ */ m(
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
      onBlur: () => p(!1),
      onFocus: () => p(!0),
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
cl.displayName = "Separator";
const yo = 30, bo = 65, pn = 50, uv = 100 - bo, dv = 100 - yo;
function fv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(bo, Math.max(yo, t)) : pn;
}
function vo(e) {
  return 100 - e;
}
function Ot(e) {
  return `${e}%`;
}
const wo = "reader-document", gn = "reader-assistant", ul = "retainpdf.reader.ai-split-layout.v1", hv = {
  [wo]: vo(pn),
  [gn]: pn
};
function So(e) {
  const t = fv(e == null ? void 0 : e[gn]);
  return {
    [wo]: vo(t),
    [gn]: t
  };
}
function mv() {
  try {
    const e = JSON.parse(localStorage.getItem(ul) || "null");
    return So(e);
  } catch {
    return hv;
  }
}
function pv(e) {
  try {
    localStorage.setItem(ul, JSON.stringify(So(e)));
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
function gv() {
  const e = A(null), [t] = I(mv);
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
    ur(e.current, o), a.isUserInteraction && pv(o);
  }, []);
  return /* @__PURE__ */ R(
    ll,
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
        /* @__PURE__ */ m(
          _r,
          {
            id: wo,
            defaultSize: Ot(vo(pn)),
            minSize: Ot(uv),
            maxSize: Ot(dv)
          }
        ),
        /* @__PURE__ */ m(
          cl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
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
function yv({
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
    n ? /* @__PURE__ */ m(V, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ m(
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
function bv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ m(yv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ R(we, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ R("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ R("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(V, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function vv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function wv() {
  const [e, t] = I(!1), n = hs(), r = A(null), o = Ri(), a = j(() => [...ef, ...Km(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || vv(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ R("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ m(lc, { ...xe, "aria-hidden": !0 })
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
            /* @__PURE__ */ m("strong", { children: "快捷键" }),
            /* @__PURE__ */ m(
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ R("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ R("li", { children: [
              /* @__PURE__ */ m("kbd", { children: i.keys }),
              /* @__PURE__ */ m("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Sv = ["source", "sideBySide", "translated"], kv = { source: "", translated: "", sideBySide: "" };
function Tv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = On(e.sourceUrl), n = On(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Tc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Ev(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Tv(e) : kv,
    [e]
  ), o = j(
    () => Sv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = On(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? kc(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Ec(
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
        Mc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Mv = {
  source: bs,
  sideBySide: vs,
  translated: ws
}, Pv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Rv(e) {
  const t = Ze(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Ev(n), i = A(null);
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
      /* @__PURE__ */ m(cc, { ...xe, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = Nl[l], u = On(r[l]), d = a.has(l), f = !!u && !d, g = f ? "" : Al(l, r), y = Mv[l];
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
            /* @__PURE__ */ m(y, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ R("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ R("span", { className: "reader-download-action-label", children: [
                Pv[l],
                " PDF"
              ] }),
              g ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: g }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const Iv = "retainpdf:reader:bookmarks:v1:", xv = 200;
function ko() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function dl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Iv}${t}` : "";
}
function Nv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function un(e, t = ko()) {
  const n = dl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Nv(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Lr = /* @__PURE__ */ new Set();
function Av(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Lr.add(n), () => {
    Lr.delete(n);
  };
}
function $r(e, t, n) {
  const r = dl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, xv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Lr]) a(e);
  return o;
}
function _v(e, t, n = "", { storage: r = ko(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = un(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? $r(e, a.filter((i) => i.page !== s), r) : $r(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Lv(e, t, n = ko()) {
  return $r(e, un(e, n).filter((r) => r.page !== t), n);
}
function $v(e, t) {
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
function fl(e, t) {
  const [n, r] = I(() => un(e));
  $(() => (r(un(e)), Av(e, () => r(un(e)))), [e]);
  const o = N((s) => {
    r(_v(e, s, $v(t, s)));
  }, [e, t]), a = N((s) => r(Lv(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Cv({ filled: e }) {
  return /* @__PURE__ */ m(uc, { ...xe, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Dv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = fl(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ R("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ m(Cv, { filled: i })
      }
    ),
    /* @__PURE__ */ m(Ov, { scope: e })
  ] });
}
function Ov({ scope: e }) {
  var l;
  const [t, n] = I(!1), r = A(null), { favorites: o, remove: a } = Di(e), s = (l = Ze()) == null ? void 0 : l.goToPage;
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
    /* @__PURE__ */ m(
      V,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ m(Ts, { ...xe, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ R("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ R("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ m("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ m("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ R("li", { children: [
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
              /* @__PURE__ */ m("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ R("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ m(
          V,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ m("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function zv(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Fv(e) {
  const t = Ze(), n = eo(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? wn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Iu(a), d = a > qs + 1e-3, f = a < Wn - 1e-3, g = zt(r, Bt()), y = g >= Wn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, h] = I(!1), [b, w] = I(`${i}`);
  $(() => {
    p || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, p]);
  const v = () => {
    if (h(!1), !c || l <= 0)
      return;
    const S = Number(`${b}`.trim());
    c(ai(S, l));
  };
  return /* @__PURE__ */ R("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ R("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        Dv,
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
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "页码", children: p ? /* @__PURE__ */ R(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), v();
          },
          children: [
            /* @__PURE__ */ m(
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
                  S.key === "Escape" && (S.preventDefault(), h(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ R("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ m(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (w(`${i}`), h(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread ? /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ m(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available ? "true" : "false",
            "aria-label": "双页",
            title: zv(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ m(dc, { ...xe, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ m(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ m(fc, { ...xe, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(fn(a, -1)),
            children: /* @__PURE__ */ m(Ps, { ...xe, "aria-hidden": !0 })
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
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !f,
            onClick: () => s(fn(a, 1)),
            children: /* @__PURE__ */ m(Rs, { ...xe, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(wv, {}) })
    ] })
  ] });
}
function ns(e) {
  var t, n;
  return Zs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Bv(e) {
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
function Hv({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ R("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ R("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Uv(e = {}) {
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
    () => /* @__PURE__ */ m(Hv, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Cr, duration: 1 / 0 }
  );
}
function jv() {
  const e = N((t) => {
    t && (t.setState = Uv, t.hide = () => fr.dismiss(Cr));
  }, []);
  return /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ m(Hl, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const rs = { itemId: null, origin: null };
function Wv() {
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
function Kv(e) {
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
  const r = e === "side" ? Kv(n) : n, [o, a] = I(null), s = Ri(), i = (f) => {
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
      var p;
      (p = u.current) != null && p.contains(y.target) || l();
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
      g.map((p) => {
        const h = `${f.id}:${p.key}`, b = p.Icon;
        return /* @__PURE__ */ R("span", { className: "reader-bar-tool-group", "data-has-dropdown": p.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": p.label,
              title: p.title || p.label,
              "aria-pressed": !!p.pressed || o === `${h}:popup`,
              "aria-expanded": p.popup ? o === `${h}:popup` : void 0,
              "data-bar-tool": p.key,
              onClick: () => {
                var w;
                if (p.popup) {
                  a((v) => v === `${h}:popup` ? null : `${h}:popup`);
                  return;
                }
                (w = p.onClick) == null || w.call(p), l();
              },
              children: e === "compare" ? /* @__PURE__ */ m(Fn, { ...Jo, "aria-hidden": !0 }) : p.mark ?? /* @__PURE__ */ m(b, { ...xe, "aria-hidden": !0 })
            }
          ),
          p.dropdown ? /* @__PURE__ */ m(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${p.label}：选项`,
              title: `${p.label}的选项`,
              "aria-expanded": o === `${h}:dropdown`,
              "data-bar-tool-caret": p.key,
              onClick: () => a((w) => w === `${h}:dropdown` ? null : `${h}:dropdown`),
              children: /* @__PURE__ */ m(Fn, { ...Jo, "aria-hidden": !0 })
            }
          ) : null
        ] }, h);
      }),
      y.length ? /* @__PURE__ */ m(xb, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ R("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const as = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Vv = [];
function qv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ R("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ R(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(Is, { ...xe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Jv({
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
  const g = ((L = Ze()) == null ? void 0 : L.regions) ?? Vv, y = j(() => xf(g, s), [g, s]), [p, h] = I(-1);
  $(() => h(-1), [s]);
  const b = A(null), w = A(null), v = A(n);
  v.current = n, $(() => {
    if (l) return;
    const _ = (M) => {
      var x, C;
      const T = M.target;
      !T || (x = w.current) != null && x.contains(T) || (C = T.closest) != null && C.call(T, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, O = (M) => {
      M.key === "Escape" && v.current();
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
    var _, O, M;
    e === "search" && p >= 0 && ((M = (O = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : O.scrollIntoView) == null || M.call(O, { block: "nearest" }));
  }, [e, p]);
  const k = (_) => {
    const O = y[_];
    O && (h(_), r(O.itemId));
  }, E = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], P = E.includes(e) ? e : "search";
  return /* @__PURE__ */ R("aside", { ref: w, className: "reader-finder", "data-finder-tab": P, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${as[P]}`, children: [
    /* @__PURE__ */ R("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((_) => /* @__PURE__ */ R(V, { className: "reader-finder-tab", role: "tab", "aria-selected": P === _, onClick: () => t(_), children: [
        as[_],
        _ === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ m(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(ot, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? c : P === "visited" ? u : P === "issues" ? d : null,
    P !== "search" ? null : /* @__PURE__ */ R(we, { children: [
      /* @__PURE__ */ R("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Ur,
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
              _.key === "Enter" ? (_.preventDefault(), k(Nf(p, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), l ? _.currentTarget.blur() : n()), _.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${p >= 0 ? `第 ${p + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${p < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: S, className: "reader-finder-list", children: y.map((_, O) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": O === p ? "true" : void 0, onClick: () => k(O), children: [
        /* @__PURE__ */ R("span", { className: "reader-finder-entry-text", children: [
          _.snippet.slice(0, _.at),
          /* @__PURE__ */ m("mark", { children: _.snippet.slice(_.at, _.at + _.length) }),
          _.snippet.slice(_.at + _.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: _.page })
      ] }) }, _.itemId)) })
    ] })
  ] });
}
function hl(e, t = []) {
  for (const n of e)
    t.push(n), hl(n.children, t);
  return t;
}
const Xv = 24, tn = 28, ss = 15;
function ml(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Gv(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: hl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Yv(e, t) {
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
function Zv(e, t) {
  const n = ml(e) > Xv, r = Math.max(1, Math.ceil(e.length / tn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= tn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(tn / 2)), o.length - tn);
  return o.slice(s, s + tn);
}
function Qv(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const ew = [];
function is({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, M;
  const s = ((O = Ze()) == null ? void 0 : O.regions) ?? ew, i = ((M = eo()) == null ? void 0 : M.currentPage) ?? 1, l = j(() => Gv(e, Pf(s)), [e, s]), c = j(() => Yv(l, i), [l, i]), u = j(() => Zv(l, c), [l, c]), d = ml(l), [f, g] = I(""), y = j(() => Qv(l, f), [l, f]), [p, h] = I(() => /* @__PURE__ */ new Set()), b = A(null), w = A(!1), v = () => {
    c.chapterId && !p.has(c.chapterId) && h((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && v();
  }, [r, o]), Le(() => {
    var T, x, C;
    w.current && (w.current = !1, (C = (x = (T = b.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || C.call(x, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => h((x) => {
    const C = new Set(x);
    return C.has(T) ? C.delete(T) : C.add(T), C;
  }), k = (T, x) => {
    h((C) => C.has(x) ? C : new Set(C).add(x)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, E = !!f.trim(), P = (T, x) => /* @__PURE__ */ R(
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
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ R("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), L = r ? "取消固定" : "固定在左边", _ = /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ R("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(V, { className: "reader-toc-pin", "aria-label": L, title: L, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(hc, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(ys, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ss ? /* @__PURE__ */ R("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(Is, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Ur,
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
      f ? /* @__PURE__ */ m(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ m(ot, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((T) => {
      const x = E || p.has(T.id);
      return /* @__PURE__ */ R("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ R("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ m(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: x ? /* @__PURE__ */ m(Fn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(Ms, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          P(T, T.id)
        ] }),
        x ? T.children.map((C) => /* @__PURE__ */ m("div", { children: P(C, T.id) }, C.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: _ }) : /* @__PURE__ */ R(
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
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= ss ? "true" : void 0, children: _ })
      ]
    }
  );
}
function tw({ active: e }) {
  return /* @__PURE__ */ R("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(Dr, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(Rv, {})
  ] });
}
function nw(e) {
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
function rw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const ow = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, aw = ["failed", "content", "layout"];
function sw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function iw(e, t, n) {
  const r = nw(e), [o, a] = I(-1);
  $(() => a(-1), [r]);
  const s = N((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || sw(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, y = rw(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), g(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function lw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function cw(e) {
  var r;
  if (e.shiftKey || lw(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ks}`))) return null;
  const n = Number((r = t.closest(`[${Ee}]`)) == null ? void 0 : r.getAttribute(Ee)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function uw({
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
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ R(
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
          l.hint ? /* @__PURE__ */ m("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ m(Kn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function dw({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ R("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ m("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ m(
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
const pl = "retainpdf:reader:doc-theme:v1", ls = "data-reader-doc";
function gl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function fw(e = gl()) {
  try {
    return (e == null ? void 0 : e.getItem(pl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function hw(e, t = gl()) {
  try {
    t == null || t.setItem(pl, e);
  } catch {
  }
}
function cs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ls, "dark") : t.removeAttribute(ls));
}
function mw() {
  const [e, t] = I(() => fw());
  $(() => {
    cs(e);
  }, [e]), $(() => () => cs("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return hw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function pw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = fl(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ R("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ R(
      V,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ m(V, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function gw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ R("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    aw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ R("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ R("h4", { children: [
          ow[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ R("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ m("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function yw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function bw(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function vw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ R("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = yw(t, a.page);
      return /* @__PURE__ */ m("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ R(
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
                bw(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function ww({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, y = Ze(), p = eo(), h = (p == null ? void 0 : p.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ m(we, { children: a ? /* @__PURE__ */ m(
    Jv,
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
      bookmarkPane: t ? /* @__PURE__ */ m(
        pw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: h,
          numPages: (p == null ? void 0 : p.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        vw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: h,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ m(gw, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function Sw({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ m(we, { children: n ? /* @__PURE__ */ m(
    Wy,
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
function kw(e) {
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
const Tw = 720;
function Ew(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Tw;
}
function Mw(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Pw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = I(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = kw({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Fd({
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
    d.current !== e.viewStateKey && Ud({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Rw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Bd(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = I(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && jd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
function Iw() {
  const [e] = I(zm), t = Jm(e), n = jm(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function xw(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Nw(e, t, {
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
  const { session: p, panes: h } = e, b = A(e.currentPage);
  b.current = e.currentPage;
  const w = N(() => b.current, []), v = j(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: h.hudNumPages || 0,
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
    p.documentId,
    p.jobId,
    n,
    p.regions,
    p.readerMetadata,
    r,
    h.hudNumPages,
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
  ]), { contributionStore: S, contributions: k, reserveRight: E } = t, P = j(() => Fm(k), [k]), L = j(() => Wm(k), [k]), _ = j(() => Um(k), [k]), O = j(() => Bm(k), [k]), M = Hm(k);
  return { readerApi: v, contributionStore: S, contributions: k, pageLayers: P, compareVersion: L, textMarks: _, menuSections: O, pointerTakenId: M, reserveRight: E };
}
function Aw() {
  try {
    return Ye().translationEdit ?? null;
  } catch {
    return null;
  }
}
const _w = "这本书正在处理（翻译或排版），处理完才能改。", Lw = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function $w({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = Aw(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Lf(s), c = !t || dn(t), u = Ff(n), [d, f] = I(""), [g, y] = I(null), [p, h] = I(() => /* @__PURE__ */ new Map()), [b, w] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = I(() => /* @__PURE__ */ new Map()), [k, E] = I({ phase: "idle" }), P = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), P.drafts.clear(), P.generation.current = null, S(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let z = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      z || f(`${W || s}`.trim() || s);
    }).catch(() => {
      z || f(s);
    }), () => {
      z = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (h(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let z = !1;
    return a.fetchRevisions(d).then((W) => {
      z || h(Bf(W, u));
    }).catch(() => {
    }), () => {
      z = !0;
    };
  }, [a, d, u, c]);
  const L = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!c) {
        L || E({ phase: "running", seenActive: !0 });
        return;
      }
      L && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, L, c, t]);
  const _ = j(() => {
    const z = new Map(p);
    if (b.renderedAt === u)
      for (const [W, q] of b.edits) z.set(W, q);
    return z;
  }, [p, b, u]), O = N((z) => {
    const W = `${z || ""}`.trim();
    W && y({ itemId: W, page: $f(W) });
  }, []), M = N(() => y(null), []), T = N((z, W) => {
    w((q) => {
      const se = new Map(q.renderedAt === u ? q.edits : []);
      return se.set(z, W), { renderedAt: u, edits: se };
    }), S((q) => new Map(q).set(z, (q.get(z) || 0) + 1));
  }, [u]), x = N(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (z) {
        E({ phase: "failed", message: (z == null ? void 0 : z.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), C = l ? Lw : !c || k.phase === "running" || k.phase === "submitting" ? _w : "";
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
    savedCounts: v,
    markSaved: T,
    rerender: k,
    startRerender: x
  }), [i, C, a, d, g, O, M, P, _, v, T, k, x]);
}
function Cw(e, t) {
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
function Dw(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = $w({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = N((f, g) => {
    di(l, f) && (t === "source" && i("compare"), g != null && g.trim() && c.set(f, g), s(f));
  }, [l, s, t, i, c]);
  Cw(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, y] of a.savedCounts) f.set(g, (f.get(g) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const Ow = "reader-finder-input";
function zw(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Fw(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!zw(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(Ow) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const yl = "retainpdf.reader.sidebar.v1", Bw = ["search", "bookmarks", "visited", "issues"], Hw = 900;
function Uw() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(yl)) || "{}");
    return { tab: Bw.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function jw(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(yl, JSON.stringify(e));
  } catch {
  }
}
function Ww() {
  const e = `(min-width: ${Hw}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Kw(e, t) {
  const [n] = I(Uw), [r, o] = I(null), [a, s] = I(n.tab), l = Ww(), c = N((E) => {
    o(E), E && s(E);
  }, []);
  $(() => {
    jw({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((E) => E ? null : a), [a]), d = N((E) => {
    o((P) => P === E ? null : E), s(E);
  }, []), [f, g] = I(""), [y, p] = I("");
  $(() => {
    const E = f.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => p(E), E ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [f]);
  const [h, b] = I(0), w = N(() => {
    c("search"), b((E) => E + 1);
  }, [c]);
  Fw(w);
  const v = N(() => {
    l || o(null);
  }, [l]), S = N((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), v();
  }, [e.jumpToAnchor, v, t]), k = N((E) => {
    t == null || t("书签"), e.goToPage(E), v();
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
    findFocus: h,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const Vw = 1500, qw = 30, Jw = 450, us = { back: [], forward: [], visited: [] };
function bl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, qw);
}
function Xw(e, t, n) {
  const r = bl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Gw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function Yw(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Zw({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(us), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), l = A(null);
  $(() => {
    o(us), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = N(() => Ht(a.current.shellEl, a.current.pane), []), u = N((p) => Mt(a.current.shellEl, p, "auto", a.current.pane), []), d = N((p) => {
    if (i.current) return;
    const h = c();
    if (!h) return;
    const b = Date.now(), w = b - s.current < Vw;
    s.current = b, o((v) => Xw(v, { ...h, at: b, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const v = c();
      v && !i.current && o((S) => ({ ...S, visited: bl(S.visited, { ...v, at: Date.now(), source: p }) }));
    }, Jw);
  }, [c]), f = N((p, h) => (...b) => {
    d(p), h(...b);
  }, [d]), g = N((p) => {
    const h = c();
    if (!h) return !1;
    const b = Gw(a.current.history, { ...h, at: Date.now(), source: "跳走前" }, p);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [c, u]);
  $(() => {
    const p = (h) => {
      !h.altKey || h.metaKey || h.ctrlKey || h.shiftKey || h.defaultPrevented || h.key !== "ArrowLeft" && h.key !== "ArrowRight" || Yw(h.target) || g(h.key === "ArrowLeft" ? "back" : "forward") && h.preventDefault();
    };
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
  }, [g]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: c, restore: u, pause: y };
}
const Qw = 250, e0 = 6, t0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function n0(e) {
  const [t, n] = I(null), r = A(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: h, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(h) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(h), b();
        });
      };
      v(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (h) => {
      var w, v;
      if (h.button !== 0 || h.pointerType === "touch" || h.metaKey || h.ctrlKey || h.shiftKey || h.altKey) return;
      const b = (v = (w = h.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, t0);
      b && (b.classList.contains("reader-xref") && h.preventDefault(), a = { x: h.clientX, y: h.clientY, target: b }, c(), o = window.setTimeout(() => {
        var E, P;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (P = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || P.removeAllRanges(), a.target.click();
      }, Qw));
    }, f = (h) => {
      !a || s || Math.hypot(h.clientX - a.x, h.clientY - a.y) > e0 && (c(), a = null);
    }, g = () => {
      s ? u() : (c(), a = null);
    }, y = (h) => {
      i && (i = !1, h.preventDefault(), h.stopPropagation());
    }, p = (h) => {
      h.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", g, !0), window.addEventListener("pointercancel", g, !0), window.addEventListener("blur", g), window.addEventListener("click", y, !0), window.addEventListener("keydown", p, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", g, !0), window.removeEventListener("pointercancel", g, !0), window.removeEventListener("blur", g), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", p, !0);
    };
  }, []), { peekingFrom: t };
}
function r0({ page: e }) {
  return e ? /* @__PURE__ */ R("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function o0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Xs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function a0(e, t) {
  return t === null || e !== t;
}
function s0(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Ve(e.viewStateKey), s = o0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Bt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      a0(e.mode, o.current) && (o.current = null, Sn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const i0 = [];
function l0(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((h, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: h } }));
  }, []), s = j(() => {
    const h = n.source;
    if (h && h.url === t.sourceUrl && h.nodes.length) return h.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : i0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = I(0), u = N((h, b) => {
    i.current[b] = { url: o.current[b], pdf: h }, c((w) => w + 1);
  }, []), [d, f] = I(null), g = N((h) => f(h), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const p = j(() => {
    const h = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: h("source", t.sourceUrl), translated: h("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: y, zoomDocuments: p };
}
function c0() {
  const e = Zd(), { boot: t, panes: n, session: r } = e, o = Zw({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = n0(o), i = N((ge, Oe, mt = "跳转") => {
    a(mt), e.goToPage(ge, Oe);
  }, [a, e.goToPage]), l = N((ge, Oe, mt = "跳转") => {
    a(mt), e.jumpToAnchor({ block_id: ge }, Oe);
  }, [a, e.jumpToAnchor]), c = N((ge) => i(ge, void 0, "目录"), [i]), u = N((ge) => l(ge, void 0, "目录"), [l]), d = N((ge) => i(ge, void 0, "页码"), [i]), f = N((ge, Oe) => i(ge, Oe, "收藏"), [i]), g = Bv(e.viewStateKey), y = g.panel, p = g.setPanel, h = y !== null, b = Iw(), { reserveRight: w } = b, v = h || w > 0, S = Kw(e, a), { finder: k, findTerm: E } = S, P = !!k && S.pinned, [L, _] = I(!1), O = L && S.pinned, M = N(() => {
    p(null);
  }, []);
  xw(w, y, M);
  const { liveTranslationVisible: T, setLiveTranslationVisible: x, paneComposition: C, liveToggles: z, sourceViewOnly: W, visiblePdfMode: q } = Pw(
    e,
    h,
    Ew(e.shell.shellWidth, v || P || O)
  );
  s0(e, W);
  const se = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: he, toggleDocDark: de } = mw();
  af({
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
  const { latestLivePage: me, jumpToLatestLivePage: X, offerCompletion: ce, setCompletionDismissedKey: Me, sourcePaneAction: re } = Rw(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: x,
    liveToggles: z,
    sourceViewOnly: W,
    visiblePdfMode: q
  }), te = N((ge) => {
    const Oe = Mw(ge, e.liveTranslationAvailable);
    Oe !== null && x(Oe), e.setModeKeepingPage(ge);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Ie = N((ge) => {
    p(ge);
  }, []), [fe] = I(Wv), oe = N((ge) => e.jumpToAnchor({ block_id: ge }), [e.jumpToAnchor]), Ne = N((ge) => l(ge, void 0, "待改"), [l]), B = iw(e.sourceOnly ? "" : r.jobId, e.currentPage, Ne), [J, G] = I(null), ie = l, { bookmarks: pe, onPdfOutline: ue, onPdfDocument: ne, zoomItem: be, setZoomItem: le, zoomBlock: H, closeZoom: ee, zoomDocuments: ye } = l0(e), { blockEdit: Pe, editBlock: $e, revisedBlocks: Ae } = Dw(e, q, fe), [Qe, ze] = I(null), Je = N(() => ze(null), []), Fe = kg({ documentId: r.documentId, jobId: r.jobId }), [Ce, We] = I(!1), Be = Ce ? null : r.translatedLayout, He = e.sessionFiles.translatedUrl, Ue = A(null), at = N(() => {
    var ge;
    if (!He) return Promise.resolve(null);
    if (((ge = Ue.current) == null ? void 0 : ge.url) !== He) {
      const Oe = zs(He).catch((mt) => (console.warn("[reader] 译文 PDF 没读到：", mt), Ue.current = null, null));
      Ue.current = { url: He, promise: Oe };
    }
    return Ue.current.promise;
  }, [He]), U = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ce,
      setUsePdf: We,
      layout: Be,
      loadPdf: at
    }),
    [r.translatedLayout, Ce, Be, at]
  ), {
    readerApi: Z,
    contributionStore: Y,
    contributions: ae,
    pageLayers: D,
    compareVersion: F,
    textMarks: K,
    menuSections: Q,
    pointerTakenId: Re
  } = Nw(e, b, {
    translationVersions: Fe,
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
  }), et = !!Re, [$t, Tn] = I([]), vl = j(() => ({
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
    findTerm: k === "search" ? E : "",
    compareVersion: F,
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
    E,
    F,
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
  ]), wl = j(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), Sl = [
    js,
    `is-workspace-${se}`,
    h ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    O ? "is-toc-docked" : "",
    C.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(Vm, { api: Z, store: Y, children: /* @__PURE__ */ m(Xh, { value: vl, hud: wl, children: /* @__PURE__ */ R(
    "div",
    {
      className: Sl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": se,
      "data-pointer-taken": Re || void 0,
      onContextMenu: (ge) => {
        const Oe = cw(ge);
        if (!Oe) return;
        const mt = [
          ...Bg(e.viewStateKey),
          ...da(ae, { target: ge.target, clientX: ge.clientX, clientY: ge.clientY, page: Oe.page })
        ];
        !mt.length && !Q.length || (ge.preventDefault(), Tn(mt), ze(Oe));
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-workspace", children: [
          O ? /* @__PURE__ */ m(is, { bookmarks: pe, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: _ }) : null,
          /* @__PURE__ */ m(ww, { state: S, bookmarkScope: e.viewStateKey, issues: B, journal: o, outline: pe }),
          /* @__PURE__ */ R("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              Om,
              {
                mode: q,
                documentReady: !!r.jobId,
                sourceViewOnly: W,
                onModeChange: te,
                compareExtra: /* @__PURE__ */ m(Dr, { place: "compare" }),
                liveTranslation: z.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => x((ge) => !ge),
                  latestPage: T ? me : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: X
                } : null,
                completion: ce ? {
                  onOpenCompare: () => {
                    Me(e.viewStateKey), te("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(hf, { onBeforeClose: r.prepareClose })
              }
            ),
            O ? null : /* @__PURE__ */ m(is, { bookmarks: pe, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: _ }),
            /* @__PURE__ */ m(tw, { active: y }),
            /* @__PURE__ */ m(Kg, { scope: e.viewStateKey, menuItemsAt: (ge) => da(ae, ge) }),
            /* @__PURE__ */ m(Rm, { paneComposition: C, markdownSplit: h, assistantSplit: v, liveTranslation: e.liveTranslation, sourcePaneAction: re }),
            /* @__PURE__ */ m(bv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              Fv,
              {
                mode: q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(qv, { open: k, onToggle: S.toggleSidebar, issueCount: B.issues.length }),
                leftSlot: /* @__PURE__ */ m(dw, { edit: Pe }),
                toolsSlot: /* @__PURE__ */ m(Dr, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: q !== "compare", onToggle: e.toggleSpread }
              }
            )
          ] }),
          /* @__PURE__ */ R(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": h ? "panel" : w ? "extension" : void 0,
              style: !h && w ? { "--reader-dock-width": `${w}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(Nb, { active: y }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: G })
              ]
            }
          )
        ] }),
        h ? /* @__PURE__ */ m(gv, {}) : null,
        /* @__PURE__ */ m(
          Sw,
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
        /* @__PURE__ */ m(uw, { menu: Qe, onClose: Je, actions: $t, sections: Q }),
        /* @__PURE__ */ m(Gm, { extensions: so }),
        /* @__PURE__ */ m(jv, {}),
        /* @__PURE__ */ m(r0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function _0() {
  return /* @__PURE__ */ m(c0, {});
}
export {
  _0 as R,
  c0 as a,
  x0 as b,
  N0 as c,
  ep as d,
  Ii as e,
  No as f,
  I0 as g,
  P0 as h,
  gp as l,
  bp as m,
  R0 as r,
  A0 as s,
  Ze as u
};
//# sourceMappingURL=ReaderApp-BXriQ6q7.js.map

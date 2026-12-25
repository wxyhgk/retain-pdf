var Fl = Object.defineProperty;
var hs = (e) => {
  throw TypeError(e);
};
var zl = (e, t, n) => t in e ? Fl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ot = (e, t, n) => zl(e, typeof t != "symbol" ? t + "" : t, n), ms = (e, t, n) => t.has(e) || hs("Cannot " + n);
var rn = (e, t, n) => (ms(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ps = (e, t, n) => t.has(e) ? hs("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), gs = (e, t, n, r) => (ms(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as g, Fragment as Ee } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as q, useCallback as L, useRef as A, useLayoutEffect as _e, memo as Zt, createContext as Qt, useContext as xt, Fragment as ar, forwardRef as Bl, useImperativeHandle as po, useSyncExternalStore as $t, Component as Hl, Suspense as go, lazy as yo, useId as ci } from "react";
import { pdfjs as Tn, Page as Ul, Document as jl } from "react-pdf";
import { requireAdapter as en, getReaderAdapters as Je } from "./adapters.js";
import { resolveReaderDownloadName as Wl, resolveReaderDownloadUrls as Kl, READER_PROGRESS_COPY as ft, trimString as Zn, READER_DOWNLOAD_ACTIONS as ql, disabledReason as Vl } from "./runtime/state.js";
import { r as Xl, b as Jl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Dr, isFinishedJobStatus as En } from "@retainpdf/domain/job";
import { n as li, d as Yl, f as pr, k as ys, b as Gl, c as Zl, j as qe, p as lt, g as Ql, l as ct, i as ui } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as eu } from "@retainpdf/api/documents";
import { isReaderTransportError as tu, createReaderTransportError as nu } from "./contracts.js";
import { toast as Or, Toaster as ru } from "sonner";
import { ChevronLeft as bo, PenLine as Fr, ZoomIn as ou, Check as wo, X as bt, Copy as vo, ChevronUp as su, ChevronDown as Qn, History as au, LoaderCircle as iu, Pin as di, LogOut as cu, FileText as fi, Columns2 as ko, Languages as hi, Radio as lu, ArrowDownToLine as uu, CheckCircle2 as du, StickyNote as So, MessageSquareText as fu, Trash2 as ir, Pencil as hu, NotebookPen as To, FileImage as mu, MessageCircle as mi, Scan as pu, GitCompareArrows as gu, Highlighter as yu, MessageSquarePlus as pi, CodeXml as bu, Undo2 as gi, BookText as wu, ChevronRight as Eo, Minus as yi, Plus as bi, ArrowLeft as vu, Play as ku, Activity as Su, CircleHelp as Tu, Download as Eu, Bookmark as xu, BookOpen as Mu, Contrast as Pu, Search as wi, PinOff as Ru, Redo2 as Iu, LampDesk as Au } from "lucide-react";
import { Button as ne, Textarea as xo, IconButton as It, Input as Mo } from "@retainpdf/ui";
import { e as vi, m as Nu, a as ki, c as _u } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Po } from "react-dom";
const Lu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Cu = "", $u = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ro = (e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, qS = (...e) => {
  var n;
  return (((n = Je()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, VS = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ht = () => en("defaultReaderDataPort"), bs = () => en("defaultReaderPageConfigPort"), ws = {
  get apiPrefix() {
    return ht().apiPrefix;
  },
  fetchProtected: (...e) => ht().fetchProtected(...e),
  loadMarkdownPayload: (e) => ht().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => ht().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => ht().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => ht().loadJobPayload(e),
  loadReaderPayload: (e, t) => ht().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => ht().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return ht().liveTranslation;
  }
}, Si = {
  messageTargetOrigin: () => bs().messageTargetOrigin(),
  readerJobId: () => bs().readerJobId()
}, Ti = () => {
  var e;
  return ((e = Je()) == null ? void 0 : e.liveTranslation) ?? null;
}, Yt = () => {
  var t;
  const e = Je();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Je();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => en("fetchDocumentByJobId")(...n),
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
}, Du = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ou = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Fu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, zu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Wl(...e);
}, Bu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Kl(...e);
}, Hu = (...e) => en("downloadProtectedResource")(...e), Uu = (...e) => en("failDownloadToast")(...e), XS = (e, t) => en("resolveMarkdownAssetUrl")(e, t), vs = "/api/v1", Ei = 2 * 1024 * 1024, ju = [500, 2e3];
function xi(e, { onFailure: t, retryDelays: n = ju } = {}) {
  const r = new Tn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), s) return;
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
let ks = !1;
function Mi() {
  if (ks)
    return;
  const e = Yt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, ks = !0);
}
const Wu = 48 * 1024 * 1024;
function Ku(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const qu = 2, Xe = /* @__PURE__ */ new Map();
function zr(e, t) {
  Xe.delete(e), Xe.set(e, t);
}
function Ss(e) {
  if (Xe.size < qu) return;
  const t = Xe.keys().next().value;
  t && Xe.delete(t);
}
async function Vu(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Io(e, t = Yt().fetchProtected, n = {}) {
  var u, d, f, p, v, y, m, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Xe.has(r)) {
    const h = Xe.get(r);
    return zr(r, h), h;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (v = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || v.call(p, "abort", s);
  }
  if (!a.ok) {
    const h = new Error(`读取 PDF 失败 (${a.status})`);
    h.status = a.status;
    const k = await Vu(a);
    throw k && (h.reason = k), h;
  }
  const i = Xu(r, a, t);
  if (i) {
    o.abort();
    const h = { ranged: i };
    return Ss(), Xe.set(r, h), h;
  }
  (m = (y = n.signal) == null ? void 0 : y.addEventListener) == null || m.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return Xe.has(r) ? zr(r, l) : (Ss(), Xe.set(r, l)), l;
}
function Xu(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Wu ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Ju = { file: null, loading: !1, error: "" }, Yu = { file: null, loading: !0, error: "" };
function Gu(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = Xe.get(n);
    if (a) {
      zr(n, a);
      return;
    }
    const i = new AbortController();
    return Io(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Ju;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = Xe.get(n);
  return s ? { file: s, loading: !1, error: "" } : Yu;
}
async function Pi(e, t) {
  Mi();
  const n = await Io(Ro(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Yt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ei,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Tn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Tn.getDocument({ ...o, range: xi(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Zu() {
  const e = () => {
    var r;
    return Xl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...p) {
          const v = f.apply(this, p);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), v;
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
function Qu() {
  const e = Zu(), t = q(() => Fu(Si), [e]), n = q(() => Ou(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function ed(e) {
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
  }), f = c.documentId === t ? c.jobId : "", p = u.documentId === t ? u.jobId : "", v = n || f, [y, m] = N({
    jobId: "",
    documentId: ""
  }), b = y.jobId === v ? y.documentId : "", w = t || b, h = !!t && !v, [k, S] = N(null), M = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === w ? k : null, T = h || !!M, R = L((_) => {
    const x = `${_.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const E = `${_.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((_) => _ && _.sessionIdentity !== r ? null : _);
  }, [r]);
  const P = L((_) => {
    switch (_.type) {
      case "resolved-document-job":
        l({ documentId: _.documentId, jobId: _.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: _.documentId, jobId: _.jobId });
        break;
      case "resolved-job-document":
        m((x) => x.jobId === _.jobId && x.documentId === _.documentId ? x : { jobId: _.jobId, documentId: _.documentId });
        break;
      case "committed-source":
        S({
          documentId: _.documentId,
          revision: _.revision,
          sessionIdentity: _.sessionIdentity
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
    rejectedDocumentJobId: p,
    sessionJobId: v,
    resolvedJobDocument: y,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: h,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: M,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: P
  };
}
function Ts(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function td(e) {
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
function Es(e, t) {
  return Ro(Dr(e, t));
}
function nd(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function rd(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !nd(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Br({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: $u.progress,
        stage: n,
        percent: e,
        text: t
      },
      Si.messageTargetOrigin()
    );
  } catch {
  }
}
function er(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Br({ percent: t, text: n, stage: r });
}
function od(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [p, v] = N(0), y = d === n ? i : null, m = d === n ? l : null, b = Ts(y), w = En(b), h = L(() => {
    v((P) => P + 1);
  }, []), k = L((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = L((P) => {
    c(null), u(null), f(P);
  }, []), M = A(""), T = A(""), R = L(async () => {
    const P = o.current;
    if (!P || M.current === P) return;
    const _ = et().loadJobPayload;
    if (typeof _ != "function") return;
    const x = s.current.value;
    M.current = P;
    try {
      const E = await _(P);
      if (a.current || s.current.value !== x || o.current !== P || !E || typeof E != "object")
        return;
      const I = Ts(E);
      c(E), f(r.current), !En(I) && T.current === P && (T.current = ""), I === "succeeded" && T.current !== P && (T.current = P, v(($) => $ + 1));
    } catch {
    } finally {
      M.current === P && (M.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || w || !y) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [w, R, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: h,
    refreshJobStatus: R,
    publishPayload: k,
    clearPayload: S
  };
}
function Hr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function sd(e, t) {
  e(t), Hr(t);
}
function ad(e) {
  const [t, n] = N(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), Hr(s));
  }, [e]), o = L((s) => {
    sd(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Hr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function xs(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function id(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: xs(n.active_job_id),
    activeVersionId: xs(n.active_version_id)
  };
}
function cd(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function ld(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function ud(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const dd = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function fd(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = dd.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function hd(e) {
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
async function Ur(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  er(a, r, n, "download");
  const i = await Io(t, Yt().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (er(a, o, n, "download"), i);
}
async function md(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  er(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Ur({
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
    Ur({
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
function pd(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function gd({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = eu,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(pd(o.href, t, s)), !0);
}
function yd(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Re = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Ao = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Re(t[0]), Re(t[1]), Re(t[2])];
};
function on([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ri(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Re(t.index));
  if (n < 0 || !(Re(t.width) > 0) || !(Re(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Re) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Ao(c.fill) }] : [];
  }), o = Ms(t.blocks), s = gr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: gr([c.cover])[0] ?? null, rules: gr(c.rules), blocks: Ms(c.blocks) }] : [];
  });
  return { index: n, width: Re(t.width), height: Re(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function gr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Re) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Ao(n.fill) }] : [];
  });
}
function Ms(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Re(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Re(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Re(l.w),
          h: Re(l.h),
          d: Re(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Re(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Re(a.x), baseline: Re(a.baseline), width: Re(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Ao(n.color), lines: o }];
  });
}
function bd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Ri(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function wd(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Re(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return bd(s, o);
}
const vd = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), kd = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Sd(e) {
  const t = `${e || ""}`.trim();
  return vd.has(t) ? t : "not_kept";
}
const Ps = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Td = (e) => `RPR ${e}`;
async function jr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ps(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Sd(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const w = b, h = Math.floor(Re(w.index));
    h >= 0 && c.set(h + 1, `${w.url || `${r}/pages/${h}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Td(`${w.family}`), weight: Re(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Re(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: p,
    loadPage(b) {
      const w = c.get(b);
      if (!w) return Promise.resolve(null);
      let h = v.get(b);
      return h || (h = n(w).then(async (k) => k.ok ? Ri(Ps(await k.json())) : null).catch(() => null), v.set(b, h)), h;
    },
    loadMath(b) {
      let w = y.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (h) => h.ok ? h.text() : null).catch(() => null), y.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Ed(e, t = fetch) {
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
function Ii(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Rs = /* @__PURE__ */ new Set();
async function xd(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Rs.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Rs.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ai(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await xd(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Md() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Pd = 5e3, Rd = 360;
function Ni() {
  try {
    const e = ws.fetchProtected;
    return {
      apiPrefix: ws.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ro(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Id(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(Md()).current, i = A(Ni()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const v = await wd(a);
        d = v ? Ed(v) : null;
      } else {
        const v = await jr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const y = kd.has(v.reason || "");
            r((m) => m.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Ai(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ii(f.fonts) });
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
  return D(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Rd) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      jr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, Pd);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Ad = 3e3, Nd = ["erase", "tables"];
function _d(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Ld(e) {
  return !!(e && e.fonts.length && Nd.every((t) => e.features.has(t)));
}
async function Cd(e, { signal: t, waitMs: n = Ad } = {}) {
  const r = Ni();
  if (!e || !r || _d()) return null;
  const o = (async () => {
    const c = (await jr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Ld(c) || t != null && t.aborted ? null : await Ai(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Ii(c.fonts) } : null;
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
const Ln = {
  regions: null,
  metadata: null
};
function $d(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: v,
    sessionEpochRef: y,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [w, h] = N(""), [k, S] = N(""), [M, T] = N(null), [R, P] = N(null), [_, x] = N(null), [E, I] = N(!1), [$, O] = N(""), [W, ae] = N([]), [U, Q] = N(!1), [pe, me] = N(() => ({
    source: null,
    translated: null
  })), [H, B] = N(
    Ln
  ), [J, G] = N({
    loading: !0,
    percent: 4,
    text: ft.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const ee = new AbortController(), ge = y.current.value, ce = hd({
      sessionEpochRef: y,
      closingRef: m,
      abort: ee,
      sessionEpoch: ge
    });
    b.current = ee;
    const ie = et();
    if (m.current)
      return ee.abort(), () => {
        b.current === ee && (b.current = null);
      };
    let oe = !1;
    function z(re, ve) {
      ce.markFailed(), Q(!0), G({
        loading: !1,
        percent: 100,
        text: re,
        stage: "failed",
        failed: !0
      }), Br({ percent: 100, text: ve, stage: "failed" });
    }
    function Y() {
      I(!0), oe || Q(!0), G({
        loading: !1,
        percent: 100,
        text: ft.ready,
        stage: "ready",
        failed: !1
      }), Br({ percent: 100, text: ft.ready, stage: "ready" });
    }
    function Z() {
      return l != null && l.documentId ? Es(
        l.documentId,
        l.revision
      ) : Lu() ? Cu : ie.resolveResourceUrl(Dr(r));
    }
    async function V() {
      var he;
      let re = { activeJobId: "", activeVersionId: "" };
      try {
        const ke = await ((he = ie.fetchDocument) == null ? void 0 : he.call(ie, r));
        ke && (re = id(ke));
      } catch {
      }
      const ve = cd({
        link: re,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ve.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: c
        }), p("source")) : p("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const se = Z();
      if (ce.isInactive()) return;
      h(se), S(""), O(""), f(c);
      const K = await Ur({
        url: se,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: G
      });
      if (!ce.isInactive()) {
        if (!K) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(K), Y();
      }
    }
    async function de() {
      var Ke;
      const re = !l, ve = !!(re && ie.loadSessionSnapshot && ie.loadReaderOptionalArtifacts), se = ve ? ie.loadReaderOptionalArtifacts(t) : null, K = await ((Ke = ie.loadSessionSnapshot) == null ? void 0 : Ke.call(ie, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: re && !ve
      })), he = K ? {
        jobPayload: K.sourcePayload,
        manifestPayload: K.manifestPayload,
        readerMetadata: K.readerMetadata,
        regionsPayload: K.regions,
        readerErrors: K.readerErrors
      } : await ie.loadReaderPayload(t, {
        includeOptionalArtifacts: re
      });
      if (ce.isInactive()) return;
      let ke = null;
      if (n && !r)
        if (K && K.linkedDocument !== void 0)
          ke = K.linkedDocument;
        else {
          try {
            ke = await ie.fetchDocumentByJobId(vs, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const $e = td(he.jobPayload) || `${(ke == null ? void 0 : ke.document_id) || ""}`.trim();
      $e && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: $e
      });
      const Fe = ld({
        payloadDocumentId: $e,
        linkedActiveJobId: `${(ke == null ? void 0 : ke.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ke == null ? void 0 : ke.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Fe.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Fe.documentId,
          revision: Fe.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const Ne = ie.resolveReaderSourcePdf(he.manifestPayload), je = ie.resolveReaderTranslatedPdfUrl(he.jobPayload, he.manifestPayload), We = typeof Ne == "string" ? Ne : ie.resolveReaderArtifactUrl(Ne), Ve = r || $e, nt = l != null && l.documentId ? Es(
        l.documentId,
        l.revision
      ) : We || (Ve ? ie.resolveResourceUrl(Dr(Ve)) : ""), Ye = l ? "" : je || "";
      h(nt || ""), S(Ye), O(rd(he.jobPayload, t)), d({
        jobPayload: he.jobPayload || null,
        manifestPayload: he.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const Ge = () => (rt = Ye ? Cd(t, { signal: ce.signal }) : Promise.resolve(null), md({
        sourceFinal: nt || "",
        translatedFinal: rt.then((ye) => ye ? "" : Ye),
        fence: ce,
        setBoot: G
      })), dt = !!(nt || Ye), Le = se && dt ? Ge() : null;
      Le == null || Le.catch(() => {
      });
      const ze = (ye) => {
        ce.isInactive() || (ae(l ? [] : li(ye.regionsPayload)), me(l ? { source: null, translated: null } : Yl(ye.readerMetadata)), B(l ? Ln : ye.readerErrors ?? Ln), Q(!0));
      };
      if (se ? (oe = !0, se.then(ze)) : ze(he), !dt) {
        z(ft.failed, ft.failed);
        return;
      }
      const Be = await (Le ?? Ge());
      if (Be.status !== "inactive") {
        if (Be.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Be.sourceBytes), P(Be.translatedBytes), x(await rt ?? null), Y();
      }
    }
    async function fe() {
      I(!1), T(null), P(null), x(null), ae([]), Q(!1), me({ source: null, translated: null }), B(Ln), er(G, 8, ft.metadata, "metadata");
      try {
        if (a) {
          await V();
          return;
        }
        if (!t) {
          z(ft.failed, ft.failed);
          return;
        }
        await de();
      } catch (re) {
        if (ce.isClosedOrStale() || (re == null ? void 0 : re.name) === "AbortError") return;
        ce.markFailed();
        const ve = Number(re == null ? void 0 : re.status), se = `${(re == null ? void 0 : re.reason) || ""}`, K = fd({ status: ve, reason: se, sessionJobId: t });
        if (K && (await gd({
          apiPrefix: vs,
          documentId: K,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (ud({
          status: ve,
          reason: se,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const he = re instanceof Error ? re.message : ft.failed;
        z(he, he);
      }
    }
    return fe(), () => {
      ee.abort(), b.current === ee && (b.current = null);
    };
  }, [t, r, o, s, a, i, l, v, n, c, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: k,
    sourceFile: M,
    translatedFile: R,
    translatedLayout: _,
    assetsReady: E,
    title: $,
    regions: W,
    regionsSettled: U,
    readerMetadata: pe,
    readerErrors: H,
    boot: J
  };
}
function Dd() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Qu(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = L(() => u.current(), []), f = ed({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: v,
    sourceOnly: y,
    sourceViewOnly: m
  } = f, { mode: b, setMode: w, switchSessionMode: h } = ad(m);
  u.current = () => {
    h("source");
  }, i.current = s, c.current = v, l.current = p;
  const k = od({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: M,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: P,
    refreshJobArtifacts: _,
    refreshJobStatus: x
  } = k, E = $d({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: y,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: k.publishPayload,
    clearPayload: k.clearPayload,
    switchSessionMode: h,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = L(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), $ = q(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: p,
      jobPayload: S,
      manifestPayload: M,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: m
    }),
    [p, S, M, E.sourceUrl, E.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: v,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
    setMode: w,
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
    download: $,
    refreshJobArtifacts: _,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: I
  };
}
const Od = 160, Fd = 8, zd = 0;
function Bd() {
  const e = A(null), [t, n] = N(null), [r, o] = N(zd), s = L((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Od || o((u) => Math.abs(u - l) < Fd ? u : l);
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
function Hd(e) {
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
const yr = { source: 0, translated: 0 };
function Ud(e, t) {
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
    pages: yr
  })), [p, v] = N(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : yr, m = p.identity === l ? p.tick : 0, b = Hd({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = b, h = L((x, E) => {
    u.current === l && f((I) => {
      const $ = I.identity === l ? I.pages : yr;
      return $[E] === x && I.identity === l ? I : {
        identity: l,
        pages: { ...$, [E]: x }
      };
    });
  }, [l]), k = A(null), S = L(() => {
    k.current && clearTimeout(k.current);
    const x = l;
    k.current = setTimeout(() => {
      k.current = null, u.current === x && v((E) => ({
        identity: x,
        tick: E.identity === x ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [l]);
  const M = q(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = w === "translated" ? y.translated : y.source || y.translated, R = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, _ = `${l}-${m}-${R}-${n}-${y.source}-${y.translated}-${P}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: M,
    primaryNumPages: T,
    metricsTick: m,
    onNumPages: h,
    onMetrics: S,
    rowSyncRevision: _
  };
}
const Pe = "data-reader-page", xe = "data-reader-pane", cr = "data-natural-height", _i = "reader-react-root", Li = "reader-react-grid", Ci = "reader-react-scroll-shell", tn = "reader-react-pdf-pane", $i = "reader-react-pdf-page", tr = "reader-react-pdf-page-placeholder", No = "reader-react-pdf-page-slot";
function nr(e, t) {
  const n = e != null ? `[${Pe}="${e}"]` : `[${Pe}]`;
  return t ? `${n}[${xe}="${t}"]` : n;
}
function _o() {
  return `.${No}[${Pe}]`;
}
function rr(e) {
  return Number(e.getAttribute(Pe));
}
const Di = 0.25, or = 1, jd = 0.05, Nn = 0.5, Wd = 16, Kd = 8, Oi = Wd + Kd, qd = 720;
function Wt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Fi(e) {
  return Number.isFinite(e) && e < qd;
}
function Ut(e, t = Number.POSITIVE_INFINITY) {
  return Fi(t) && (e === "source" || e === "translated") ? or : Nn;
}
function gt(e) {
  return Number.isFinite(e) ? Math.min(or, Math.max(Di, e)) : Nn;
}
function xn(e, t) {
  const n = gt(Number(e) + t * jd);
  return Math.round(n * 100) / 100;
}
function Vd(e) {
  return Math.round(gt(e) * 100);
}
function zi(e) {
  const n = (Number(e) || 0) - Oi;
  return Math.max(160, Math.floor(n));
}
function Xd(e, t = Nn) {
  const n = gt(t);
  return zi((Number(e) || 0) * n);
}
function Jd(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${xe}]`)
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
const Yd = 8;
function Gd(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Yd ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Bi = 200, Zd = 960;
function Qd(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function ef(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Zd ? "off" : e;
}
function hn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function tf(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Is(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = tf(hn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const nf = [
  "markdown",
  "annotations"
], rf = nf;
function Hi(e) {
  return rf.includes(e);
}
const of = "retainpdf:reader:view:v1:", As = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), sf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Ui() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Wr(e) {
  return `${e || ""}`.trim();
}
function af({
  documentId: e,
  jobId: t
}) {
  const n = Wr(e);
  if (n) return `document:${n}`;
  const r = Wr(t);
  return r ? `job:${r}` : "";
}
function ji(e) {
  const t = Wr(e);
  return t ? `${of}${t}` : "";
}
function cf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function lf(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!As.has(t) || !As.has(n) || t === n))
    return { left: t, right: n };
}
function uf(e) {
  return e === null ? null : Hi(e) ? e : void 0;
}
function df(e) {
  return sf.has(e) ? e : void 0;
}
function Wi(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = cf(t.anchor), r = Number(t.zoom), o = df(t.mode), s = Qd(t.spread), a = lf(t.splitLayout), i = uf(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a !== void 0 ? { splitLayout: a } : {},
    ...i !== void 0 ? { assistantPanel: i } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ue(e, t = Ui()) {
  const n = ji(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Wi(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function nn(e, t, n = Ui()) {
  const r = ji(e);
  if (!r || !n) return null;
  const o = Ue(e, n), s = Wi({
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
function ff(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var p;
    return ((p = Ue(n)) == null ? void 0 : p.zoom) ?? Ut(e, Wt());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = Ue(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (a.current === n) return;
    a.current = n;
    const p = (y = Ue(n)) == null ? void 0 : y.zoom;
    c.current = p !== void 0;
    const v = p ?? Ut(e, Wt());
    i.current = 1, s.current = v, o(v);
  }, [e, n]), D(() => {
    if (c.current) return;
    const p = Ut(e, Wt()), v = s.current;
    Math.abs(p - v) < 5e-4 || (i.current = 1, s.current = p, o(p));
  }, [e]);
  const l = L((p, v) => {
    const y = gt(p), m = s.current;
    Math.abs(y - m) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : y / (m || 1), s.current = y, c.current = !0, nn(a.current, { zoom: y }), o(y));
  }, []), u = L((p) => {
    l(xn(s.current, p));
  }, [l]), d = L((p) => {
    l(Ut(p));
  }, [l]);
  return _e(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, Jd(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function hf(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = Ue(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ue(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, nn(s.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const mf = 160, pf = 3e-3, Ns = 50, gf = 16, yf = 800;
function bf(e, t = 0) {
  const n = t === 1 ? gf : t === 2 ? yf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ns, Math.min(Ns, r));
  return Math.exp(-o * pf);
}
function wf(e, t, n = 0) {
  return gt(e * bf(t, n));
}
function vf(e) {
  return Math.round(gt(e) * 100) / 100;
}
function kf(e, t, n) {
  const r = gt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return gt(t) / r;
  const s = (o + Oi) / r;
  return zi(s * gt(t)) / o;
}
function Sf(e) {
  return Array.from(e.querySelectorAll(_o()));
}
function Tf(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Ef(e, t, n) {
  let r = null;
  for (const a of Sf(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Tf(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Pe) || "",
    pane: o.getAttribute(xe) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function xf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Ki(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_o()}[${Pe}="${t.page}"][${xe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (xf(n, e).scrollLeft += s);
}
function Mf(e, t, n, r) {
  const o = e.querySelector(`.${Li}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function sn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Pf = 600, Rf = 1e3;
function If(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Ki(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Rf);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Af(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const s = A(null), a = A(null), i = A(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = vf(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, sn(f.grid));
      }, Pf), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var p, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, sn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Ef(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = wf(d.target, u.deltaY, u.deltaMode);
      const f = kf(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = Mf(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, mf);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), sn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), _e(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), sn(c.grid), !(!e || !c.anchor) && (Ki(e, c.anchor), (l = i.current) == null || l.call(i), i.current = If(e, c.anchor)));
  }, [t, e]);
}
function Nf(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Lo = 56;
function qi(e, t = Lo) {
  return e.getBoundingClientRect().top + t;
}
function Vi(e, t) {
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
  const o = rr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Kt(e, t, n = Lo) {
  if (!e)
    return null;
  const r = nr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = qi(e, n), i = Vi(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function At(e, t, n = "auto", r, o = Lo) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(nr(s, r))), i || (i = e.querySelector(nr(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function _f(e, t, n = "smooth", r) {
  return At(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Kr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    At(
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
function Lf(e, t, n) {
  return Kr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Xi(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Ze(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Cf(e, t, n = !0, r = "", o) {
  const [s, a] = N(1);
  return D(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = nr(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const m = qi(i), b = Vi(y, m);
      b && a(b.page);
    }, p = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, v = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(v, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return v(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const $f = `canvas, .react-pdf__Page, .${$i}, .${tr}`, _s = /* @__PURE__ */ new WeakMap();
function Df(e) {
  const t = Number(e.getAttribute(cr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = _s.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector($f), _s.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Of(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Ff(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_o()).forEach((r) => {
    const o = rr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Df(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function zf(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, _e(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const h = e.current;
      if (!h) return;
      const k = Ff(h);
      Of(a.current, k) || (a.current = k, s(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, p = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const v = window.setTimeout(p, 100), y = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(v), window.clearTimeout(y), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Bf = [0, 48, 140, 320, 560], Hf = 700, Uf = [80, 200, 400], jf = 500, Wf = 50, Kf = /* @__PURE__ */ new Set([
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
]), qf = 180, Ls = [0, 48, 140, 320, 700, 1200];
function Vf(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((E = Ue(s)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), v = A(null), y = A(s), m = A(""), b = A(n);
  b.current = n;
  const w = L(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), h = L(() => {
    !l.current && c.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), c.current = null, l.current = !1);
  }, [w]), k = L((I = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const $ = () => {
      v.current = null, nn(y.current, {
        anchor: Ze(i.current)
      });
    };
    I ? $() : v.current = setTimeout($, qf);
  }, []), S = L((I) => {
    i.current = Ze(I), c.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, l.current = !1;
    }, Wf);
  }, []);
  D(() => {
    if (!o)
      return;
    let I = !1, $ = null, O = null, W = null;
    const ae = () => {
      if (I) return;
      const U = e.current;
      if (!U) {
        W = setTimeout(ae, 50);
        return;
      }
      $ = U, O = () => {
        if (l.current)
          return;
        const Q = Kt($, b.current);
        Q && (i.current = Q, k());
      }, $.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return ae(), () => {
      I = !0, W != null && clearTimeout(W), $ && O && $.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const $ = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Kf.has(O.key) && h();
    };
    return I.addEventListener("wheel", h, { passive: !0 }), I.addEventListener("touchmove", h, { passive: !0 }), window.addEventListener("keydown", $), () => {
      I.removeEventListener("wheel", h), I.removeEventListener("touchmove", h), window.removeEventListener("keydown", $);
    };
  }, [o, e, h]), _e(() => {
    var $;
    if (y.current === s) return;
    k(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), y.current = s, m.current = "";
    const I = ($ = Ue(s)) == null ? void 0 : $.anchor;
    i.current = I ? Ze(I) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, k, w]), D(() => {
    var $;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const I = Ze(
      (($ = Ue(s)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, c.current = I, l.current = !0, w(), d.current = Kr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Ls,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, Math.max(...Ls) + 160), () => w();
  }, [o, a, s, e, S, w]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const I = c.current ? Ze(c.current) : Ze(i.current);
    return l.current = !0, c.current = I, i.current = I, w(), d.current = Kr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Bf,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, Hf), () => {
      w();
    };
  }, [r, o, n, e, S, w]), D(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), k(!0);
  }, [w, k]);
  const M = L(() => {
    const I = Kt(
      e.current,
      b.current
    );
    return Ze(I || i.current);
  }, [e]), T = L(() => {
    l.current = !0;
    const I = Kt(
      e.current,
      b.current
    ), $ = Ze(I ?? i.current);
    return i.current = $, c.current = $, k(), $;
  }, [e, k]), R = L((I, $, O) => {
    const W = O || b.current, ae = Xi(I, $ || 1), U = { page: ae, fraction: 0 };
    i.current = U, l.current = !0, c.current = U, k(), w(), _f(e.current, ae, "smooth", W), d.current = Lf(
      () => e.current,
      ae,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Uf,
        onDone: () => S(U)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(U);
    }, jf);
  }, [e, S, w, k]), P = L(() => Ze(i.current), []), _ = L(() => l.current, []), x = L(() => {
    if (!l.current || !c.current)
      return;
    const I = Ze(c.current);
    At(
      e.current,
      I,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: M,
    beginModeSwitch: T,
    goToPage: R,
    getAnchor: P,
    isRestoring: _,
    repinIfRestoring: x
  };
}
function Xf(e, t) {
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
function Ji(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Jf = [0, 80, 200, 400, 800], Yf = 120, Gf = 400;
function Zf(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const p = A(i);
  p.current = i;
  const v = A(n);
  v.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Du(), m = Xf(y, f.current);
    if (m == null && (y != null && y.blockId) && !u) return;
    const b = Ji(y, m, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (k = v.current) == null || k.call(v);
      return;
    }
    t.current = b, y && ((S = p.current) == null || S.call(p, y, m));
    const w = [];
    let h = 0;
    for (const M of Jf)
      h = Math.max(h, M), w.push(
        setTimeout(() => {
          d.current(m);
        }, M)
      );
    return w.push(
      setTimeout(() => {
        var M;
        (M = v.current) == null || M.call(v);
      }, h + Yf)
    ), () => {
      for (const M of w) clearTimeout(M);
    };
  }, [r, o, c, l, t, u]);
}
function Qf(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function eh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Gf,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(s);
  u.current = s;
  const d = A(l);
  d.current = l;
  const f = A(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const v = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = Jl(v, o, u.current);
      if (f.current = o, y === null) return;
      const m = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Ji(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Qf)(y);
    }, a);
    return () => clearTimeout(p);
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
function th(e) {
  const t = A(""), [n, r] = N(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Zf(s, t, o), eh(e, t, n);
}
const an = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function nh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Cs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Yi(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Cs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Cs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function rh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Yi(r, t, n);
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
function oh(e) {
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
function sh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function ah(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function ih(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function ch(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const $s = [250, 500, 1e3, 2e3, 4e3], br = [80, 160, 320, 640, 1e3, 1500], Ds = [250, 500, 1e3, 2e3, 4e3, 5e3];
function qr(e, t) {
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
function Co(e) {
  return tu(e) ? `${e.code || ""}`.trim() : "";
}
function Cn(e, t) {
  const n = Co(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function lh(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Yi(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = nu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Co(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = br[Math.min(a, br.length - 1)];
    if (await qr(i, r), a >= br.length + 2) throw s;
  }
}
function uh({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(an), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = En(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = an, s(an);
      return;
    }
    const d = r === void 0 ? Ti() : r, f = i.current === c;
    if (i.current = c, !d) {
      const h = {
        ...f ? a.current : an,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = h, s(h);
      return;
    }
    const p = new AbortController();
    let v = !1;
    const y = {
      ...f ? a.current : an,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const m = (h) => {
      p.signal.aborted || s((k) => {
        const S = h(k);
        return a.current = S, S;
      });
    }, b = async () => {
      let h = 0;
      for (; !p.signal.aborted; )
        try {
          const k = await d.fetchLayout(c, { signal: p.signal });
          v = !0, m((S) => ({
            ...S,
            layoutByPage: nh(k),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = Co(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Cn(k, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          m((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: l,
            error: Cn(k, "正在等待 OCR 版面数据")
          })), await qr($s[Math.min(h, $s.length - 1)], p.signal).catch(() => {
          }), h += 1;
        }
    };
    return (async () => {
      if (await b(), !v || p.signal.aborted) return;
      let h = 0;
      for (; !p.signal.aborted; ) {
        u || m((k) => ({
          ...k,
          connection: k.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: k.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: a.current.lastSeq,
            signal: p.signal,
            onEvent: async (k) => {
              if (k.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await lh(
                  c,
                  k,
                  a.current,
                  p.signal,
                  d
                );
              } catch (M) {
                if ((M == null ? void 0 : M.name) === "AbortError" || p.signal.aborted) throw M;
                m((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, k.seq),
                  error: Cn(M, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((M) => {
                const T = rh(M, k, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), h = 0;
            }
          });
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError" || p.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Cn(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await qr(Ds[Math.min(h, Ds.length - 1)], p.signal).catch(() => {
        }), h += 1;
      }
    })(), () => p.abort();
  }, [n, r, c, u]), o;
}
function dh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function fh(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(dh(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const hh = 4500;
function mh(e) {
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
const ph = /* @__PURE__ */ new Set(["book", "translate"]);
function Gi(e) {
  return !!(e.jobId && e.sourceUrl && ph.has(e.workflow));
}
function gh(e) {
  return !!(Gi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function yh() {
  const e = Dd(), t = Gi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = gh({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !En(o) && (r.current.running = !0);
  const s = uh({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Bd(), u = fh(e.jobId, !e.sourceOnly), d = af({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: v } = ff(e.mode, a, d);
  Af(i, p, v);
  const y = Ud(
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
    { userZoom: p, shellWidth: c, identityKey: f }
  ), m = A(null), { spread: b, toggleSpread: w } = hf(d, () => {
    var H;
    return (H = m.current) == null ? void 0 : H.call(m);
  }), h = ef(b, y.compareMode, c), k = h === "off" ? e.mode : `${e.mode}:${h}`, {
    beginModeSwitch: S,
    goToPage: M,
    repinIfRestoring: T
  } = Vf(a, {
    primaryPane: y.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  m.current = S, D(() => {
    T();
  }, [c, T]);
  const R = zf(
    a,
    y.compareMode,
    y.rowSyncRevision,
    T
  ), P = Cf(
    a,
    y.primaryNumPages,
    !e.boot.loading,
    `${k}-${p}-${y.metricsTick}`,
    y.primaryPane
  ), _ = L((H, B) => {
    var G, ee;
    const J = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((G = y.numPagesByPane) == null ? void 0 : G.source) || 0,
      Number((ee = y.numPagesByPane) == null ? void 0 : ee.translated) || 0
    );
    M(H, J, B);
  }, [M, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [x, E] = N(null), I = A(null), $ = L((H) => {
    I.current && clearTimeout(I.current), E(H), H && (I.current = setTimeout(() => E(null), hh));
  }, []);
  D(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const O = L((H) => {
    const B = pr(e.regions, H);
    return B ? ys(B, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), W = L((H, B) => {
    const J = B || y.primaryPane, G = typeof H == "object" && H ? `${H.block_id || ""}`.trim() : "", ee = typeof H == "object" && H ? `${H.image_url || ""}`.trim() : "", ge = typeof H == "object" && H ? H.page_idx != null ? Number(H.page_idx) + 1 : H.page != null ? Number(H.page) : null : typeof H == "number" ? H + 1 : null, ce = Gl(e.regions, ee, ge) || pr(e.regions, G) || (typeof H == "object" ? Zl(e.regions, H) : null);
    let ie = ce ? ys(ce, J).page : null;
    ie == null && (ie = mh(H)), !(ie == null || ie < 1) && ($(ce), _(ie, J));
  }, [$, _, y.primaryPane, e.regions]);
  th({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: P,
    goToPage: _,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (H) => {
      $(pr(e.regions, H.blockId));
    }
  });
  const { setModeKeepingPage: ae } = Nf({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    $(null);
  }, [f, $]);
  const U = !e.boot.loading && !e.boot.failed, Q = q(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), pe = q(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), me = q(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: v,
    spread: b,
    layoutSpread: h,
    toggleSpread: w,
    shell: Q,
    panes: y,
    sessionFiles: pe,
    rowHeights: R,
    goToPage: _,
    activeRegion: x,
    jumpToAnchor: W,
    setModeKeepingPage: ae,
    download: e.download,
    showHud: U,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Q, y, pe, R, _, x, W, ae, U, p, v, b, h, w, d, s, n, u]);
  return q(() => ({
    ...me,
    currentPage: P
  }), [me, P]);
}
const bh = [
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
], wh = [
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
function vh(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of bh)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function kh(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Sh = ".reader-notes-panel";
function Zi(e) {
  return e instanceof Element ? !!e.closest(Sh) : !1;
}
function Th(e) {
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
    enabled: p = !0
  } = e;
  D(() => {
    if (!p)
      return;
    const v = (y) => {
      var w, h;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || kh(y.target) || Zi(y.target))
        return;
      const m = y.key, b = vh(m);
      if (b) {
        if (b.mode) {
          if (n && b.mode !== "source")
            return;
          y.preventDefault(), r(b.mode);
          return;
        }
        if (b.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (b.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(b.requiresPages && i <= 0)) {
          if (y.preventDefault(), f && b.action.startsWith("zoom-")) {
            b.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (h = f.current) == null || h.zoomBy(b.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (b.action) {
            case "zoom-in":
              s(xn(o, 1));
              return;
            case "zoom-out":
              s(xn(o, -1));
              return;
            case "zoom-reset":
              s(Ut(t, Wt()));
              return;
            case "next-page":
              c(Is(a, 1, u, i));
              return;
            case "prev-page":
              c(Is(a, -1, u, i));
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
    p,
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
const Me = { size: 16, strokeWidth: 1.75 }, Os = { size: 12, strokeWidth: 1.75 }, Eh = "retainpdf:soft-reader-close";
function xh() {
  return new URL("./index.html", window.location.href).href;
}
function Mh() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Eh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Ph(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Rh() {
  if (!(typeof window > "u") && !Mh()) {
    if (Ph(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(xh());
  }
}
function Ih({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Ah({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(Ih, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Rh();
  }, children: [
    /* @__PURE__ */ g(bo, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Nh = 3e3, _h = 8;
async function Lh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Ch(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function $h(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Nh;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Ch(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = c ? `${c}.${u}` : `${u}`, v = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < _h && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, p));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Lh(e, i);
  })), s;
}
function Qi(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Dh(e, t) {
  let n = null;
  for (const r of Qi(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Tt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Oh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Fh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, zh = {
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
}, Fs = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Bh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Fs(o ?? s ?? "", Oh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Fs(o ?? s ?? "", Fh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => zh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Hh(e) {
  return Tt(e.translatedBlockText) || Tt(e.translated.text) || Tt(e.source.text);
}
const Uh = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function jh(e) {
  const t = [];
  for (const n of e) {
    if (!Uh(n)) continue;
    const r = Bh(Hh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    s && s.text === r && s.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Wh = 24, Kh = 60;
function zs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Wh), o = Math.min(e.length, n + t.length + Kh), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function qh(e, t, n = 200) {
  const r = Tt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Tt(s.translatedBlockText) || Tt(s.translated.text), c = i ? zs(i, r) : null, l = c ?? zs(Tt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function $n(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function mn(e, t) {
  const n = Tt(t).toLowerCase();
  if (!n || !e) return $n(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${$n(e.slice(s, a))}<mark class="reader-find-mark">${$n(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + $n(e.slice(s));
}
function Vh(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Xh = /^data-[a-z0-9-]+$/;
function Bs(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Jh(e, t, n = "") {
  if (!t.length) return mn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += mn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Xh.test(c)).map(([c, l]) => ` ${c}="${Bs(l)}"`).join("");
    o += `<mark class="${Bs(a.className)}"${i}>${mn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + mn(e.slice(s), n);
}
function Ie(e) {
  return typeof e == "string" ? e : "";
}
function Yh(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Gh(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Zh(e) {
  return {
    source: Ie(e == null ? void 0 : e.source_text) || Ie(e == null ? void 0 : e.unit_source_text),
    translated: Ie(e == null ? void 0 : e.protected_translated_text) || Ie(e == null ? void 0 : e.translated_text)
  };
}
const Qh = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ec(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function em(e) {
  const t = ec(e).sort((r, o) => Ie(r.ts).localeCompare(Ie(o.ts)));
  return t.length ? [
    { text: Ie(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ie(r.new_text),
      label: Qh[Ie(r.source)] || Ie(r.source) || "修订",
      ts: Ie(r.ts),
      reason: Ie(r.reason)
    }))
  ].reverse() : [];
}
function tm(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function nm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ie(r.finished_at) || Ie(n.finished_at) || "";
}
function rm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ec(e).sort((s, a) => Ie(s.ts).localeCompare(Ie(a.ts)));
  for (const s of o) {
    const a = new Date(Ie(s.ts)).getTime(), i = Ie(s.reader_item_id) || Ie(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Ie(s.new_text));
  }
  return n;
}
const om = {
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
function sm(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = om[Ie(n.kind)] || Ie(n.kind) || "问题", o = Ie(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const am = /* @__PURE__ */ new Set(["text", "formula"]);
function $o(e) {
  return am.has(e);
}
function tc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || $o(qe(n));
}
function im(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !$o(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const cm = 300, lm = 72;
function um(e, t) {
  if (e.width >= cm && e.height >= lm)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const dm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function fm(e, t, n) {
  return e.flatMap((r) => {
    if (!dm.has(qe(r.region))) return [];
    const o = lt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Hs(e, t, n) {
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
async function hm(e) {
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
const mm = "reader-text-hover-copy", pm = "reader-text-hover-edit", gm = "reader-text-hover-zoom", ym = "reader-text-hover-id";
function bm(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const nc = "reader-text-hover-tools";
function Dn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ g(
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
const wm = 26, vm = 220;
function km(e, t = vm) {
  return e.height < wm * 2 || e.width < t;
}
function Sm({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? wo : e === "failed" ? bt : vo, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Tm({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => bm()), p = A([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = p.current;
    return () => {
      S.forEach((M) => window.clearTimeout(M)), p.current = [];
    };
  }, [v]), !e) return null;
  const y = Ql(e.highlight.region, t), m = qe(e.highlight.region), b = (S, M) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await hm(S);
    M(R ? "copied" : "failed"), p.current.push(window.setTimeout(() => M("idle"), 1200));
  }, w = m === "formula" ? "复制 LaTeX" : "复制", h = s || e.rect, k = a || (km(h) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: h,
      children: /* @__PURE__ */ C(
        "div",
        {
          className: nc,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              Dn,
              {
                className: ym,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && $o(m) ? /* @__PURE__ */ g(
              Dn,
              {
                className: pm,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ g(Fr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ g(
              Dn,
              {
                className: mm,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: b(y, l),
                children: /* @__PURE__ */ g(Sm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              Dn,
              {
                className: gm,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(ou, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Em(e, t) {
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
function xm(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = lt(
      Em(e, s),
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
const Mm = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Pm = 256, cn = /* @__PURE__ */ new Map();
function Rm(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function rc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = vi(t, { bareLatex: !0 }), o = Rm(n), s = Nu(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = cn.get(t);
  if (!a && (a = ki(o, r), cn.set(t, a), cn.size > Pm)) {
    const i = cn.keys().next().value;
    i !== void 0 && cn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function wr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function mt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Im(e, t) {
  const n = e.typography, r = mt(t) || 1, o = mt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = wr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = mt(n == null ? void 0 : n.fit_min_font_size_pt), u = mt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), p = o ? o * r : c, v = mt(n == null ? void 0 : n.leading_em), y = [
    mt(n == null ? void 0 : n.padding_top_pt) || 0,
    mt(n == null ? void 0 : n.padding_right_pt) || 0,
    mt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    mt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Mm,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (wr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : wr(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function Am(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: v } = e(d), y = p <= t + 0.5 && v <= n + 0.5;
    return a.set(d, y), y;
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
const Nm = 512, ln = /* @__PURE__ */ new Map();
let Vr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Vr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Vr += 1;
}));
function _m(e, t, n, r) {
  return [
    Vr,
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
function Do({ item: e, pageScale: t }) {
  const n = A(null), r = q(
    () => rc(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = q(
    () => Im(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), _e(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, v, y] = a.padding, m = Math.max(1, e.rect.width - y - p), b = Math.max(1, e.rect.height - f - v), w = _m(o, m, b, a);
    let h = ln.get(w);
    if (h === void 0 && (h = Am(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), ln.set(w, h), ln.size > Nm)) {
      const k = ln.keys().next().value;
      k !== void 0 && ln.delete(k);
    }
    d.style.fontSize = `${h.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, c, l, u] = a.padding;
  return /* @__PURE__ */ g(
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
      children: /* @__PURE__ */ g(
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
function Lm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => xm(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ g(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((s) => /* @__PURE__ */ g(
        Do,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Cm = Zt(Lm);
function $m({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ g(
        Do,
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
      /* @__PURE__ */ g("span", { className: "reader-edited-badge", style: { left: s.rect.left, top: s.rect.top }, children: "待排版" })
    ] }, s.itemId);
  }) }) : null;
}
const Dm = Zt($m), oc = 24, kt = oc * 2 + 4, pt = 24, Om = 4, Fm = 6, Nt = (e) => e.left + e.width, Mt = (e) => e.top + e.height;
function pn(e, t) {
  const n = Math.min(Nt(e), Nt(t)) - Math.max(e.left, t.left), r = Math.min(Mt(e), Mt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Us = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Nt(t) && r >= t.top && r <= Mt(t);
}, zm = (e) => e.height > 40 && e.height > e.width * 2.5;
function Bm(e, t, n) {
  if (!t.length || e.height < pt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Mt)), o = Nt(e) - 4 - n;
  for (const s of [r, Mt(e) - 2]) {
    const a = Math.max(e.top, s - pt), i = { left: o, top: a, width: n, height: pt };
    if (!t.some((c) => pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function Hm(e, t) {
  const n = [], r = (s) => {
    const a = oc + Om, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Nt(e), top: i, width: a, height: kt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: kt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - pt - 3, width: kt, height: pt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Mt(e), width: kt, height: pt + 3 } }), r(!0);
  const o = Bm(e, t, kt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Nt(e) - 4 - kt, top: e.top + o, width: kt, height: pt } }), n;
}
function Um(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((w) => w.width > 0 && w.height > 0 && !zm(w)), i = a.filter((w) => Us(w, t)), c = a.filter((w) => !Us(w, t)), l = n.filter((w) => w !== t && pn(w, t) < t.width * t.height * 0.5), u = Hm(t, i).filter(({ box: w, overhang: h }) => {
    const k = h ? Fm : 0;
    return w.left >= -k && Nt(w) <= r + k && w.top >= 0 && Mt(w) <= o;
  }), d = ({ placement: w, tailTop: h }) => h === void 0 ? { placement: w } : { placement: w, tailTop: h }, f = ({ box: w }) => !c.some((h) => pn(w, h) > 0), p = u.filter((w) => w.placement !== "tail"), v = p.find((w) => f(w) && !l.some((h) => pn(w.box, h) > 0));
  if (v) return d(v);
  const y = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (y) return d(y);
  let m = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const h = c.reduce((k, S) => k + pn(w.box, S), 0);
    h < b && (m = w, b = h);
  }
  return m ? d(m) : { placement: "outside" };
}
function jm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - pt - 3 : Mt(r);
  return t >= r.left - 4 && t <= r.left + kt + 4 && n >= s && n <= s + pt + 3;
}
const vr = (e) => e.left + e.width, kr = (e) => e.top + e.height;
function Wm(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > vr(e) || d < e.top || d > kr(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, vr(l)), i = Math.max(i, kr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(vr(e) + r, a + n) - c.left, c.height = Math.min(kr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Km(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function qm(e, t, n, r) {
  const [o, s] = N(null);
  return _e(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Km(a) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Wm(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Um({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function sc(e) {
  return e.isComposing || e.keyCode === 229;
}
function Vm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [p, v] = N(""), [y, m] = N(!1), [b, w] = N(null), [h, k] = N([]), S = r.drafts, M = r.generation, T = L(async (x, E) => {
    if (e)
      try {
        u(em(await e.fetchRevisions(x, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), w(null), k([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (x) return;
      const I = E == null ? void 0 : E.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const $ = `${(E == null ? void 0 : E.item_id) || n}`, { source: O, translated: W } = Zh(I);
      a({ readerItemId: n, itemId: $, source: O, current: W }), f(S.get(n) ?? W);
    }).catch((E) => {
      x || w({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const R = L((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), P = L(async (x, E) => {
    if (!e || !s || y) return !1;
    const I = x ?? d;
    if (!I.trim()) return !1;
    m(!0), w(null), k([]);
    try {
      const $ = await e.revise(t, s.itemId, {
        translated_text: I,
        source: "user",
        reason: (E ?? p).trim() || "在阅读页手动修改",
        ...M.current != null ? { expected_generation: M.current } : {}
      }), O = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(O) && (M.current = O), S.delete(s.readerItemId), a({ ...s, current: I }), f(I), v(""), ($ == null ? void 0 : $.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch ($) {
      const O = $;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (M.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), k(sm(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, y, d, p, t, o, T, S, M]), _ = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: p,
    setReason: v,
    saving: y,
    status: b,
    issues: h,
    save: P,
    discardDraft: _
  };
}
const ac = "reader-inline-edit";
function Xm({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = rc(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ C("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ g("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ g("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Jm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var _;
  const a = e.itemId, i = Vm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), p = um(e.rect, t), v = q(() => im(o), [o]), y = v.indexOf(a), { loaded: m } = i, b = i.saving || i.loading, w = n.blockedReason, h = !m || i.draft === m.current, { close: k, select: S } = n, M = L((x) => {
    const E = v[y + x];
    E && (S(E), s == null || s(E));
  }, [v, y, S, s]), T = L(() => {
    i.discardDraft(), k();
  }, [i, k]), R = L(async (x, E) => {
    await i.save(x, E) && k();
  }, [i, k]);
  D(() => {
    const x = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), M(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [M]), _e(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const E = p.mode === "inline" ? p.minHeight : 0;
    x.style.height = `${Math.max(E, x.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const P = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ C(Ee, { children: [
    p.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${ac} is-${p.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((_ = n.target) == null ? void 0 : _.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ g(
            ne,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ g(
            xo,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), h || R()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ g(Xm, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => M(-1), children: /* @__PURE__ */ g(su, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= v.length - 1, onClick: () => M(1), children: /* @__PURE__ */ g(Qn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              Mo,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !m,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  sc(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), h || R()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              ne,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ g(au, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(ne, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || h || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ g("li", { children: x }, x)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, E) => {
            const I = x.text === m.current, $ = [tm(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": x.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  $,
                  I ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ g(
                  ne,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      R(x.text, `回到「${$.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const js = 6e3;
function ic(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function cc(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > js && (a *= js / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function _n({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = A(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = cc(n, p, r, v), m = a.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = y.canvasWidth, m.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const w = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), h = f.render({ canvasContext: b, viewport: w });
        d = h, await h.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((p) => ({ status: "error", cssHeight: p.cssHeight }));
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
        /* @__PURE__ */ g("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ g("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Ym = 1600, lr = { left: 0, top: 0, width: 1, height: 1 };
function lc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Gm(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Zm(e, t, n = lr, r = Ym) {
  const o = await e.getPage(t), s = cc(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, lc(a);
}
async function Qm(e, t = lr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), lc(a);
}
function ep(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function uc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const un = /* @__PURE__ */ new Map(), tp = 512;
function Ws(e) {
  let t = un.get(e);
  if (!t && (t = _u(e, !1).then(uc), un.set(e, t), un.size > tp)) {
    const n = un.keys().next().value;
    n !== void 0 && un.delete(n);
  }
  return t;
}
function np(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ks = "rgb(40, 110, 215)", rp = 70, op = 1400, sp = 520, ap = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function ip(e) {
  if (ap() || typeof e.animate != "function") return;
  const t = np(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ks }, { color: Ks, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function cp(e, t, n) {
  return !t || !n ? Ws(e) : n(t).then((r) => uc(r) ?? Ws(e));
}
function lp({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const h of w.lines) for (const k of h.items) "tex" in k && m.set(k.tex, k.svg);
    return [...m];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await cp(b, w, a)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const p = Date.now() - o < 1500, v = A(null);
  D(() => {
    const m = v.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const k of b) k.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), h = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const M = S.target;
        M.setAttribute("data-risen", "run"), h.unobserve(M);
        const T = M.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), M.setAttribute("data-risen", "done");
        }, Math.min(T * rp, op) + sp + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const k of b) h.observe(k);
    return () => {
      h.disconnect();
      for (const k of w) clearTimeout(k);
    };
  }, [s, e]);
  const y = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || ip(m.currentTarget);
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      ref: v,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((m, b) => /* @__PURE__ */ g("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: on(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ g(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: on(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: on(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, w) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: on(b.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const w = on(m.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: m.lines.map((h, k) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                c ? up(h, c).map(([S, M], T) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: h.baseline - m.fontSize * 0.9,
                    width: M - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                h.items.map((S, M) => {
                  const T = `${k}:${M}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const P = yd(S, h.baseline, m.fontSize);
                    return /* @__PURE__ */ g(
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
                        "data-baseline": h.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ g(
                    "text",
                    {
                      x: S.x,
                      y: h.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? dp(h, l).map(({ mark: S, x0: M, x1: T }, R) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: M, y: h.baseline - m.fontSize * 0.9, width: T - M, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: M, x2: T, y1: h.baseline + m.fontSize * 0.18, y2: h.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, k))
            },
            `${m.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function up(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Oo(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(dc(e, a, a + n.length));
  return s;
}
function Oo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function dc(e, t, n) {
  const { starts: r } = Oo(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function dp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Oo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, s] = dc(e, r.start, r.end);
    return { mark: r, x0: o, x1: s };
  });
}
function Fo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var h;
  const [d, f] = N(null), p = e.pages.has(t);
  D(() => {
    if (!p) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, p]);
  const v = q(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), y = q(() => (k) => e.loadMath(k), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((h = e.background) == null ? void 0 : h.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ee, { children: [
    i && w ? /* @__PURE__ */ g(_n, { pdf: i, page: w, region: lr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      lp,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: v,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const fc = Qt(null), hc = Qt(null);
function fp({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g(fc.Provider, { value: e, children: /* @__PURE__ */ g(hc.Provider, { value: t, children: n }) });
}
function ut() {
  return xt(fc);
}
function ur() {
  return xt(hc);
}
const mc = 1.414;
function hp({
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
  hoveredRegionId: p,
  onHoverRegion: v,
  liveTranslationLayout: y,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, se;
  const h = ut(), k = h == null ? void 0 : h.revisedBlocks, S = h == null ? void 0 : h.blockEdit, M = S == null ? void 0 : S.pendingEdits, T = h == null ? void 0 : h.editBlock, R = (h == null ? void 0 : h.findTerm) || "", P = r === "translated" ? "translated" : h != null && h.compareVersion ? "compare" : "source", _ = r === "translated" ? (h == null ? void 0 : h.translatedLayout) ?? null : null, x = !!(_ != null && _.source.pages.has(e)), E = h == null ? void 0 : h.textMarks, I = q(
    () => E ? ({ str: K }) => Jh(K, E(K), R) : R ? ({ str: K }) => mn(K, R) : void 0,
    [R, E]
  ), $ = A(c ?? mc), [O, W] = N($.current);
  D(() => {
    c != null && Math.abs(c - $.current) >= 1e-3 && ($.current = c, W(c));
  }, [c]);
  const ae = A(u);
  ae.current = u;
  const U = A(null), Q = A((K) => {
    var he;
    U.current = K, (he = ae.current) == null || he.call(ae, K);
  }).current, pe = A(null), me = A(`${t}@${n}`);
  _e(() => {
    const K = `${t}@${n}`;
    me.current !== K && (me.current = K, o && pp(U.current, pe.current));
  }, [o, n, t]), D(() => {
    o || Sr(pe.current);
  }, [o]), D(() => () => Sr(pe.current), []);
  const H = Math.max(120, Math.floor(t * O)), B = Math.max(H, Math.ceil(a || 0)), J = lt(d, t, H), G = q(
    () => fm(f, t, H),
    [H, f, t]
  ), [ee, ge] = N(null), ce = typeof v == "function", ie = ce ? p ?? null : ee, oe = (K) => {
    ce ? K !== (p ?? null) && (v == null || v(K)) : ge((he) => he === K ? he : K);
  }, z = q(
    () => G.find((K) => K.itemId === ie) || null,
    [ie, G]
  ), Y = r === "translated" && ((ve = S == null ? void 0 : S.target) == null ? void 0 : ve.itemId) || "", Z = q(
    () => Y && G.find((K) => K.itemId === Y) || null,
    [Y, G]
  ), V = qm(U, o ? z : null, G, t), de = (K) => {
    var Ne, je, We, Ve;
    if (K.pointerType === "touch") return;
    if (h != null && h.pointerTaken) {
      oe(null);
      return;
    }
    if (K.buttons !== 0) {
      oe(null);
      return;
    }
    if ((je = (Ne = K.target) == null ? void 0 : Ne.closest) != null && je.call(Ne, `.${nc}`) || (Ve = (We = K.target) == null ? void 0 : We.closest) != null && Ve.call(We, `.${ac}`)) return;
    const he = K.currentTarget.getBoundingClientRect(), ke = K.clientX - he.left, $e = K.clientY - he.top;
    if (jm(V, ke, $e)) return;
    const Fe = Hs(G, ke, $e);
    oe((Fe == null ? void 0 : Fe.itemId) || null);
  }, fe = (K) => {
    if (K.pointerType === "mouse") return;
    const he = K.currentTarget.getBoundingClientRect(), ke = Hs(
      G,
      K.clientX - he.left,
      K.clientY - he.top
    );
    oe((ke == null ? void 0 : ke.itemId) || null);
  }, re = (K) => {
    !Number.isFinite(K) || K <= 0 || Math.abs($.current - K) < 1e-3 || ($.current = K, W(K), l == null || l(e, K));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: Q,
      [Pe]: e,
      [xe]: r,
      [cr]: H,
      className: No,
      onPointerMoveCapture: de,
      onPointerDown: fe,
      onDoubleClick: (K) => {
        const he = h == null ? void 0 : h.zoomBlock;
        !he || h != null && h.pointerTaken || !z || qe(z.highlight.region) === "figure" && (K.preventDefault(), he(z.itemId));
      },
      onPointerLeave: (K) => {
        K.pointerType === "mouse" && oe(null);
      },
      style: {
        width: t,
        height: B,
        minHeight: B
      },
      children: [
        o ? /* @__PURE__ */ g(
          Ul,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: $i,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: tr,
                style: { width: t, height: H }
              }
            ),
            onLoadSuccess: (K) => {
              try {
                const he = K.getViewport({ scale: 1 });
                if (he.width > 0) {
                  const ke = he.height / he.width;
                  re(ke);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Sr(pe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: tr,
            style: { width: t, height: H },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: pe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        J ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: J,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ g(
          Cm,
          {
            layoutPage: y,
            pageState: m,
            width: t,
            height: H
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (M != null && M.size) ? /* @__PURE__ */ g(Dm, { targets: G, edits: M, width: t, excludeId: Z == null ? void 0 : Z.itemId }) : null,
        o && Z && S ? /* @__PURE__ */ g(
          Jm,
          {
            target: Z,
            page: { width: t, height: H },
            edit: S,
            showSource: !!(h != null && h.editShowsSource),
            regions: h == null ? void 0 : h.regions,
            jumpToBlock: h == null ? void 0 : h.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ g("div", { className: "reader-revised-markers", "aria-hidden": "true", children: G.filter((K) => k.has(K.itemId)).map((K) => /* @__PURE__ */ g(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": K.itemId,
            style: { left: K.rect.left, top: K.rect.top, height: K.rect.height }
          },
          K.itemId
        )) }) : null,
        o && _ && x ? /* @__PURE__ */ g(
          Fo,
          {
            source: _.source,
            page: e,
            width: t,
            height: H,
            fontFamily: _.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (se = h == null ? void 0 : h.pageLayers) == null ? void 0 : se.map((K) => /* @__PURE__ */ g(ar, { children: K.render({ page: e, width: t, height: H, pane: P, active: o }) }, K.id)),
        /* @__PURE__ */ g(
          Tm,
          {
            target: o && !(h != null && h.pointerTaken) && (z == null ? void 0 : z.itemId) !== (Z == null ? void 0 : Z.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (k == null ? void 0 : k.get(z.itemId)) || 0,
            onEdit: T,
            onZoom: h == null ? void 0 : h.zoomBlock,
            frameRect: V == null ? void 0 : V.rect,
            placement: V == null ? void 0 : V.placement,
            tailTop: V == null ? void 0 : V.tailTop
          }
        )
      ]
    }
  );
}
const mp = Zt(hp);
function pp(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Sr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Tr = 5, gp = "120% 0px", yp = 120, bp = "25% 0px";
let qs = 1;
const Vs = /* @__PURE__ */ new WeakMap();
function wp(e) {
  if (!e) return 0;
  const t = Vs.get(e);
  if (t) return t;
  const n = qs;
  return qs += 1, Vs.set(e, n), n;
}
function vp() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const kp = Bl(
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
    onOutline: p,
    onDocument: v,
    onMissingPart: y,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: h = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: M,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: _
  }, x) {
    Mi();
    const { file: E, loading: I, error: $ } = Gu(n, r), O = `${n}\0${wp(E)}`, W = A(O);
    W.current = O;
    const [ae, U] = N(null), Q = q(() => {
      const F = Ku(E);
      if (!F) return null;
      if ("ranged" in F) {
        const X = xi(F.ranged, {
          onFailure: () => U({ identity: O, retry: X.retry })
        });
        return { range: X };
      }
      return F;
    }, [E, n]), pe = (ae == null ? void 0 : ae.identity) === O ? ae : null, [me, H] = N(0), B = me > 0;
    D(() => {
      if (!(!pe || !y))
        return y(t, { opened: B, retry: () => {
          U(null), pe.retry();
        } }), () => y(t, null);
    }, [pe, y, B, t]);
    const [J, G] = N(""), [ee, ge] = N(null), [ce, ie] = N(480), oe = A(null), z = A(0), Y = q(() => vp(), []), Z = q(() => ({
      cMapUrl: Yt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Yt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ei,
      disableAutoFetch: !0
    }), []);
    po(x, () => ee, [ee]), D(() => {
      const F = (le) => {
        z.current = le, ie(le);
      }, X = (le) => {
        const Se = Gd(le, z.current);
        if (Se !== "ignore") {
          if (oe.current && clearTimeout(oe.current), Se === "immediate") {
            F(le);
            return;
          }
          oe.current = setTimeout(() => F(le), Bi);
        }
      }, te = !!(c && c >= 80);
      X(te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const we = !te && i && typeof ResizeObserver < "u" ? new ResizeObserver((le) => {
        var Se, Ae;
        X(((Ae = (Se = le[0]) == null ? void 0 : Se.contentRect) == null ? void 0 : Ae.width) ?? i.clientWidth);
      }) : null;
      return we && i && we.observe(i), () => {
        we == null || we.disconnect(), oe.current && clearTimeout(oe.current);
      };
    }, [c, i, s]);
    const V = q(
      () => Xd(ce, o),
      [ce, o]
    ), [de, fe] = N(() => /* @__PURE__ */ new Map()), [re, ve] = N(() => /* @__PURE__ */ new Set()), [se, K] = N(() => /* @__PURE__ */ new Set()), he = A(/* @__PURE__ */ new Map()), ke = A(null), $e = A(null), [Fe, Ne] = N(() => /* @__PURE__ */ new Set()), je = A(/* @__PURE__ */ new Map()), We = L((F, X) => {
      fe((te) => {
        if (te.get(F) === X) return te;
        const ue = new Map(te);
        return ue.set(F, X), ue;
      });
    }, []), Ve = L((F, X) => {
      const te = he.current, ue = te.get(F), we = [ke.current, $e.current];
      if (ue)
        for (const le of we)
          try {
            le == null || le.unobserve(ue);
          } catch {
          }
      if (X) {
        te.set(F, X);
        for (const le of we)
          try {
            le == null || le.observe(X);
          } catch {
          }
      } else
        te.delete(F);
    }, []), nt = A(/* @__PURE__ */ new Map()), Ye = L((F) => {
      const X = nt.current;
      let te = X.get(F);
      return te || (te = (ue) => Ve(F, ue), X.set(F, te)), te;
    }, [Ve]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = je.current, X = new IntersectionObserver(
        (te) => {
          const ue = [], we = [];
          for (const le of te) {
            const Se = le.target, Ae = rr(Se);
            Number.isFinite(Ae) && (le.isIntersecting ? ue : we).push(Ae);
          }
          if ((ue.length || we.length) && ve((le) => {
            let Se = null;
            for (const Ae of ue)
              le.has(Ae) || (Se = Se || new Set(le), Se.add(Ae));
            for (const Ae of we)
              le.has(Ae) && (Se = Se || new Set(le), Se.delete(Ae));
            return Se || le;
          }), ue.length) {
            for (const le of ue) {
              const Se = F.get(le);
              Se && (clearTimeout(Se), F.delete(le));
            }
            K((le) => {
              let Se = null;
              for (const Ae of ue)
                le.has(Ae) || (Se = Se || new Set(le), Se.add(Ae));
              return Se || le;
            });
          }
          for (const le of we)
            F.has(le) || F.set(le, setTimeout(() => {
              F.delete(le), K((Se) => {
                if (!Se.has(le)) return Se;
                const Ae = new Set(Se);
                return Ae.delete(le), Ae;
              });
            }, yp));
        },
        { root: i, rootMargin: gp, threshold: 0 }
      );
      ke.current = X;
      for (const te of he.current.values())
        try {
          X.observe(te);
        } catch {
        }
      return () => {
        X.disconnect(), ke.current === X && (ke.current = null);
        for (const te of F.values()) clearTimeout(te);
        F.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = new IntersectionObserver(
        (X) => {
          Ne((te) => {
            let ue = null;
            for (const we of X) {
              const le = rr(we.target);
              !Number.isFinite(le) || we.isIntersecting === te.has(le) || (ue = ue || new Set(te), we.isIntersecting ? ue.add(le) : ue.delete(le));
            }
            return ue || te;
          });
        },
        { root: i, rootMargin: bp, threshold: 0 }
      );
      $e.current = F;
      for (const X of he.current.values())
        try {
          F.observe(X);
        } catch {
        }
      return () => {
        F.disconnect(), $e.current === F && ($e.current = null);
      };
    }, [i]);
    const rt = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      H(0), G(""), ve(/* @__PURE__ */ new Set()), K(/* @__PURE__ */ new Set()), fe(/* @__PURE__ */ new Map()), he.current.clear();
      const F = je.current;
      for (const X of F.values()) clearTimeout(X);
      F.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const Ge = L(
      (F) => {
        if (W.current !== O) return;
        const X = F.numPages;
        H(X), G(""), b == null || b(X, t), f == null || f({ numPages: X, pane: t }), v && typeof F.getPage == "function" && v(F, t), p && typeof F.getOutline == "function" && $h(F).then((te) => {
          W.current === O && p(te, t);
        }, () => {
        });
      },
      [O, f, p, v, b, t]
    ), dt = L(
      (F) => {
        if (W.current !== O) return;
        const X = (F == null ? void 0 : F.message) || "PDF 解析失败";
        G(X), H(0), b == null || b(0, t), m == null || m(F, t);
      },
      [O, m, b, t]
    ), Le = q(
      () => me > 0 ? Array.from({ length: me }, (F, X) => X + 1) : [],
      [me]
    );
    D(() => {
      typeof IntersectionObserver < "u" || K(new Set(Le));
    }, [Le]);
    const ze = q(
      () => ct(w, k, t),
      [w, k, t]
    ), Be = q(() => {
      const F = /* @__PURE__ */ new Map();
      for (const X of h) {
        const te = ct(X, k, t);
        if (!te) continue;
        const ue = F.get(te.box.page) || [];
        ue.push(te), F.set(te.box.page, ue);
      }
      return F;
    }, [t, k, h]), Ke = q(() => {
      const F = /* @__PURE__ */ new Set();
      if (!S) return F;
      for (const [X, te] of Be)
        te.some((ue) => ue.itemId === S) && F.add(X);
      return F;
    }, [S, Be]), ye = q(() => {
      if (me === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Le);
      if (re.size === 0) {
        const ue = Math.min(me, Tr * 2 + 1);
        return new Set(Array.from({ length: ue }, (we, le) => le + 1));
      }
      const X = /* @__PURE__ */ new Set(), te = l === "off" ? Tr : Tr * 2;
      for (const ue of re)
        for (let we = -te; we <= te; we++) {
          const le = ue + we;
          le >= 1 && le <= me && X.add(le);
        }
      return X;
    }, [me, Le, i, s, re, l]), Ft = !n || !!$ || !!J, j = n && ($ || J) || a;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: ge,
        className: `reader-panel ${tn}${s ? "" : " is-hidden"}`,
        [xe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          _ ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: _ }) : null,
          P ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: P })
          ] }) : null,
          Ft && !I ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: j }) : null,
          I ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Q && !$ ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${V}px` },
              children: /* @__PURE__ */ g(
                jl,
                {
                  file: Q,
                  loading: null,
                  error: null,
                  options: Z,
                  onLoadSuccess: Ge,
                  onLoadError: dt,
                  className: "reader-react-pdf-document",
                  children: Le.map((F) => {
                    if (ye.has(F))
                      return /* @__PURE__ */ g(
                        mp,
                        {
                          pane: t,
                          pageNumber: F,
                          width: V,
                          devicePixelRatio: Y,
                          active: se.has(F),
                          textLayer: !rt || Fe.has(F),
                          syncedMinHeight: (u == null ? void 0 : u.get(F)) || 0,
                          onMetrics: d,
                          cachedAspect: de.get(F),
                          onAspectChange: We,
                          sentinelRef: Ye(F),
                          regionHighlight: (ze == null ? void 0 : ze.box.page) === F ? ze : null,
                          regionTargets: Be.get(F),
                          hoveredRegionId: S && Ke.has(F) ? S : null,
                          onHoverRegion: M,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(F - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(F - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: ah(T, F - 1)
                        },
                        `${t}-${F}`
                      );
                    const te = de.get(F) ?? mc, ue = Math.max(120, Math.floor(V * te)), we = Math.max(ue, Math.ceil((u == null ? void 0 : u.get(F)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Ye(F),
                        [Pe]: F,
                        [xe]: t,
                        [cr]: ue,
                        className: `${No} is-placeholder`,
                        style: {
                          width: V,
                          height: we,
                          minHeight: we
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: tr,
                            style: { width: V, height: ue },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${F}`
                    );
                  })
                },
                O
              )
            }
          ) : null
        ]
      }
    );
  }
), Xs = Zt(kp), Sp = 2e3, Tp = 6, Ep = 500, Js = "reader-react-resizing";
function xp(e, t) {
  const n = A(null), r = A(null);
  _e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const k = Mp(e), S = Kt(e, k);
      if (!S) return;
      a = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, p = f, v = 0, y = l;
    const m = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const M of k) {
        const T = Math.round(M.contentRect.height);
        m.has(M.target) && m.get(M.target) !== T && (S = !0), m.set(M.target, T);
      }
      S && At(e, c, "auto", i);
    }), w = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(Js);
      for (const S of Ys) e.removeEventListener(S, w);
      ((k = r.current) == null ? void 0 : k.stop) === w && (r.current = null);
    }, h = () => {
      At(e, c, "auto", i);
      const k = e.scrollHeight;
      v = k === p ? v + 1 : 0, p = k;
      const S = performance.now() - y;
      v >= Tp && (k !== f || S > Ep) || S > Sp ? w() : u = requestAnimationFrame(h);
    };
    for (const k of Ys) e.addEventListener(k, w, { passive: !0 });
    for (const k of Array.from(e.children)) b == null || b.observe(k);
    e.classList.add(Js), r.current = { ...a, stop: w }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, p = f, v = 0, u = requestAnimationFrame(h);
    }, Bi);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Mp(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Pe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(xe) || null;
  }
  return null;
}
const Ys = ["wheel", "touchstart", "keydown", "pointerdown"], Pp = 3;
function pc(e, t) {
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
      if (Math.hypot(l, u) < Pp) return;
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
function Rp(e) {
  D(() => {
    if (e)
      return pc(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${tn}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Ip(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Ap(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(tn)) && ((n = e.hasAttribute) != null && n.call(e, xe)));
}
function Np(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Ap(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${tn}[${xe}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Ip(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function _p(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function Lp(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Gs = 12;
function zo(e) {
  return Array.from(e.querySelectorAll(`.${tn}[${xe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Cp(e) {
  const t = e.getBoundingClientRect();
  return zo(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(xe) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function $p(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Dp(e, t) {
  return e ? zo(e).find((n) => n.getAttribute(xe) === t) ?? null : null;
}
function Op({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = Cp(e);
      n((i) => $p(i, a) ? i : a);
    }));
  }, [e]);
  D(() => {
    if (!e) return;
    o();
    const a = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of zo(e))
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
  return s.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ g(Fp, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Fp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Gs * 2), r = _p(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const p = Dp(t, e.pane);
    p && (p.scrollLeft = f);
  }, a = (f) => {
    var p, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (p = f.currentTarget).setPointerCapture) == null || v.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || s(p.startScroll + Lp(e, n, r.size, f.clientX - p.startX));
  }, c = (f) => {
    var p, v, y;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (y = (v = f.currentTarget).releasePointerCapture) == null || y.call(v, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), v = f.clientX - p.left, y = e.width * 0.8;
    s(e.scrollLeft + (v < r.offset ? -y : y));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ g(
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
      style: { left: e.left + Gs, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ g(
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
function gc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function zp(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Bp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(
        ne,
        {
          className: "reader-version-compare-item",
          "data-version-id": n.versionId,
          "aria-current": o ? "true" : void 0,
          disabled: r,
          onClick: () => {
            e.choose(n.versionId), t();
          },
          children: [
            /* @__PURE__ */ g("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: gc(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(wo, { size: 14, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ g(iu, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        ne,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(di, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ C(
        ne,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(cu, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Zs({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = zp(t), s = [e === "compare" ? "对比" : "正在读", r, gc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: s })
  ] });
}
function Hp({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return _e(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${xe}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${xe}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(Zs, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(Zs, { role: "reading", ...n }) }) : null
  ] });
}
const Up = () => () => {
}, Qs = () => null;
function jp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Wp(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Kp(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function qp(e) {
  const t = ut(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, h = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, M = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, _ = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, $ = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ae = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), U = (t == null ? void 0 : t.regionHover) ?? null, [Q, pe] = N(null), me = $t(
    U ? U.subscribe : Up,
    U ? () => U.get().itemId : Qs,
    U ? () => U.get().itemId : Qs
  ), H = U ? me : Q, B = L((z) => {
    U ? U.set(z, "pdf") : pe(z);
  }, [U]), J = jp({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ee = Number.isFinite(m) && m > 0 ? Wp(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !J.compareMode && y === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  xp(p, ee), Np(p, J.compareMode), Rp(p);
  const [ge, ce] = N({}), ie = L((z, Y) => {
    ce((Z) => ({ ...Z, [z]: Y }));
  }, []), oe = [J.showSource && ge.source, J.showTranslated && ge.translated].filter((z) => !!z);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: f,
        className: Ci,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(ui).length,
        "data-reader-metadata-ready": ae ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${Li} reader-mode-${J.mode}`,
              "data-reader-mode": J.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ g(
                  Xs,
                  {
                    pane: "source",
                    url: M,
                    preloadedFile: P,
                    userZoom: v,
                    visible: J.showSource,
                    scrollRoot: p,
                    pageWidthOverride: ee,
                    spread: y,
                    rowHeights: J.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : I,
                    onDocument: S ? void 0 : $,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: (S == null ? void 0 : S.regions) ?? W,
                    readerMetadata: ae,
                    hoveredRegionId: H,
                    onHoverRegion: B,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Kp(s) : "",
                    paneAction: d && J.showTranslated ? /* @__PURE__ */ C(Ee, { children: [
                      e.sourcePaneAction,
                      /* @__PURE__ */ g(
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
                h ? /* @__PURE__ */ g(
                  Xs,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: _,
                    userZoom: v,
                    visible: J.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: ee,
                    spread: y,
                    rowHeights: J.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : I,
                    onDocument: T ? void 0 : $,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: W,
                    readerMetadata: ae,
                    hoveredRegionId: H,
                    onHoverRegion: B,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g(Op, { shellEl: p }),
          S ? /* @__PURE__ */ g(Hp, { shellEl: p, left: S.left, right: S.right }) : null
        ]
      }
    ),
    oe.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: oe.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(ne, { variant: "ghost", size: "sm", onClick: () => oe.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Vp = 72, On = 1500, Xp = 2e3, Jp = 1200;
function Yp(e, t) {
  return e - t < Vp;
}
function Gp(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Zp(e, t) {
  const [n, r] = N(!0), o = A(null), s = A(!1), a = A(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var k;
    const u = (k = e.current) == null ? void 0 : k.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (S) => {
      S.pointerType !== "touch" && (Yp(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(On)));
    }, v = () => {
      s.current && (s.current = !1, c(On));
    }, y = (S) => {
      a.current = S.target instanceof Element && Gp(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var R;
      const M = S.relatedTarget;
      if (M instanceof Node && ((R = e.current) != null && R.contains(M))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(On);
    }, b = () => {
      s.current || (r(!0), c(On));
    }, w = () => {
      a.current = !1;
    }, h = e.current;
    return c(Xp), h == null || h.addEventListener("focusin", y), h == null || h.addEventListener("focusout", m), h == null || h.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), h == null || h.removeEventListener("focusin", y), h == null || h.removeEventListener("focusout", m), h == null || h.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Jp)));
  }, [t, c]), n;
}
const Qp = [
  { id: "source", label: "原文", Icon: fi },
  { id: "compare", label: "对照", Icon: ko },
  { id: "translated", label: "译文", Icon: hi }
];
function eg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function tg(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function ng(e) {
  const t = ut(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: s = null,
    completion: a = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = s ? eg(s.state) : "", l = A(null), u = Zp(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Qp.map(({ id: d, label: f, Icon: p }) => {
          const v = n === d, y = tg({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!s
          });
          return /* @__PURE__ */ C(ar, { children: [
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${v ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": v,
                "aria-label": f,
                title: y ? `${f} 需要文档任务` : f,
                disabled: y,
                onClick: () => o(d),
                children: /* @__PURE__ */ g(p, { ...Me, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        s ? /* @__PURE__ */ C("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ C(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${s.state.connection}${s.visible ? " is-active" : ""}`,
              "aria-pressed": s.visible,
              "aria-label": s.visible ? "隐藏实时译文" : "显示实时译文",
              title: s.state.error || `${c}，${s.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: s.onToggle,
              children: [
                /* @__PURE__ */ g(lu, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          s.latestPage && s.onJumpToLatest && s.latestPage !== s.currentPage ? /* @__PURE__ */ C(
            ne,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${s.latestPage} 页`,
              title: `跳到最新译好的第 ${s.latestPage} 页`,
              onClick: s.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(uu, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : a ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
          ne,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: a.onOpenCompare,
            children: [
              /* @__PURE__ */ g(du, { ...Me, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const yc = [];
function rg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = yc;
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
function ea(e, t) {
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
function og(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function sg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function ag(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function ig(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function cg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function lg(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function ug(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const dr = Qt(null), bc = Qt(null);
function dg({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(dr.Provider, { value: r, children: n });
}
function tt() {
  const e = xt(dr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const fg = () => () => {
}, ta = () => yc;
function hg(e) {
  return $t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Bo() {
  var t;
  const e = (t = xt(dr)) == null ? void 0 : t.store;
  return $t((e == null ? void 0 : e.subscribe) ?? fg, (e == null ? void 0 : e.getSnapshot) ?? ta, (e == null ? void 0 : e.getSnapshot) ?? ta);
}
function Pt(e) {
  var s;
  const t = (s = xt(dr)) == null ? void 0 : s.store, n = xt(bc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class mg extends Hl {
  constructor() {
    super(...arguments);
    ot(this, "state", { failed: !1 });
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
const pg = Zt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(mg, { id: n, children: /* @__PURE__ */ g(gg, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function gg({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(bc.Provider, { value: r, children: n });
}
function yg({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((s) => s.anchor.page === t);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((s) => {
    var i;
    const a = s.title || s.anchor.selection || s.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ g(
      ne,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = s.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${a.slice(0, 40)}`,
        title: `在这里问过：${a.slice(0, 80)}`,
        onPointerDown: (c) => c.stopPropagation(),
        onClick: () => r(s),
        children: "?"
      },
      s.key
    );
  }) }) : null;
}
const qt = "draft";
function Fn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Xr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function bg({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [p, v] = N(0), y = L(() => v((_) => _ + 1), []), m = A(t);
  m.current = t;
  const b = A(r);
  b.current = r, D(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let _ = !0;
    return e.list(t).then(
      (x) => {
        _ && (o(Fn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!_) return;
        const E = x instanceof Error ? x.message : String(x);
        u(E), f({ status: "failed", message: E });
      }
    ), () => {
      _ = !1;
    };
  }, [e, t, n, p]);
  const w = (_) => {
    throw u(_ instanceof Error ? _.message : String(_)), _;
  }, h = L(async (_, x, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const I = await e.create({ documentId: t, anchor: _, body: x, ...E ? { source: E } : {} }).catch(w);
    return m.current === t && o(($) => Fn([...$.filter((O) => O.id !== I.id), I])), I;
  }, [e, t]), k = L(async (_, x) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, _, { body: x }).catch(w);
    return m.current === t && o((I) => Fn(I.map(($) => $.id === E.id ? E : $))), E;
  }, [e, t]), S = L(async (_, x) => {
    if (e) {
      if (_ === qt) {
        if (!i) return;
        const E = await h(i, x);
        c(null), a({ id: E.id, editing: !1 });
        return;
      }
      await k(_, x), a({ id: _, editing: !1 });
    }
  }, [e, i, h, k]), M = L(async (_) => {
    if (_ === qt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, _).catch(w), o((x) => x.filter((E) => E.id !== _)), a((x) => (x == null ? void 0 : x.id) === _ ? null : x));
  }, [e, t]), T = L(async (_, x) => {
    const E = b.current.find(($) => $.id === _);
    if (!e || !E) return;
    const I = ($) => o((O) => Fn(O.map((W) => W.id === _ ? { ...W, anchor: $ } : W)));
    u(""), I(x);
    try {
      await e.update(t, _, { anchor: x });
    } catch ($) {
      if (m.current !== t) return;
      I(E.anchor), u(`便签没挪成：${$ instanceof Error ? $.message : String($)}`);
    }
  }, [e, t]), R = L((_) => {
    c(_), a({ id: qt, editing: !0 });
  }, []), P = L(() => {
    a(null), c(null);
  }, []);
  return q(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: y,
      create: h,
      save: S,
      updateBody: k,
      move: T,
      remove: M,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: M,
      startDraft: R,
      close: P
    }),
    [e, r, s, i, l, d, y, h, S, k, T, M, R, P]
  );
}
const wg = "retainpdf:reader:favorites:v1:", vg = 500, Ho = 2e3;
function Uo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function wc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${wg}${t}` : "";
}
function kg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ho), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function bn(e, t = Uo()) {
  const n = wc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = kg(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Jr = /* @__PURE__ */ new Set();
function Sg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Jr.add(n), () => {
    Jr.delete(n);
  };
}
function vc(e, t, n) {
  const r = wc(e), o = t.slice(0, vg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Jr]) s(e);
  return o;
}
function Tg(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ho);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Eg(e, t, { storage: n = Uo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Mg } = {}) {
  const s = bn(e, n), a = `${t.text || ""}`.trim().slice(0, Ho), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Tg(s, a, i) ? s : vc(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function xg(e, t, n = Uo()) {
  return vc(e, bn(e, n).filter((r) => r.id !== t), n);
}
function Mg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Pg(e) {
  const [t, n] = N(() => bn(e));
  D(() => (n(bn(e)), Sg(e, () => n(bn(e)))), [e]);
  const r = L(
    (s) => n(Eg(e, s)),
    [e]
  ), o = L((s) => n(xg(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const zn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Rg(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = L(() => l((v) => v + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (y) => {
        v || (r(y), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (y) => {
        if (v) return;
        const m = (y == null ? void 0 : y.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: zn(y) }), m || s(`高亮没读出来：${zn(y)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const v = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = L(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const y = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, y]);
    try {
      const m = await e.create(t, v);
      return r((b) => b.map((w) => w.id === y.id ? m : w)), m;
    } catch (m) {
      return r((b) => b.filter((w) => w.id !== y.id)), s(zn(m)), null;
    }
  }, [e, t]), p = L(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let y;
    r((m) => (y = m.find((b) => b.id === v), m.filter((b) => b.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (y && r((b) => [...b, y]), s(zn(m)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: p, error: o, load: a, reload: u }), [n, f, p, o, a, u]);
}
const wn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function kc(e, t) {
  const n = wn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === wn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Sc(e) {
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
function Ig({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && kc(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: wn(i.text),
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
      quote: wn(i.anchor.selectedText),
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
      quote: wn(i.text),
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
function JS(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Ag(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ng(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function YS(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Ag(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Ng(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const GS = "page", _g = "retainpdf:reader:annotation-draft:v1:", na = /* @__PURE__ */ new Map();
function Lg(e) {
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
function Cg(e) {
  const t = na.get(e);
  if (t) return t;
  const n = `${_g}${e}:`, r = e ? Lg(n) : /* @__PURE__ */ new Map(), o = {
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
  return na.set(e, o), o;
}
const Er = (e, t) => e.trim() === t.trim();
function $g({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = Cg(e), p = A({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const v = A(/* @__PURE__ */ new Map()), y = A(/* @__PURE__ */ new Map()), m = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), w = L((M) => {
    const { key: T } = M, R = () => y.current.has(T) ? y.current.get(T) : (p.current.annotations.find((E) => E.key === T) ?? M).note, P = async () => {
      const E = f.get(T);
      if (!E || b.current.has(T)) return;
      const I = R(), $ = (I == null ? void 0 : I.body) ?? "";
      let O = E.text.trim(), W = !1;
      if (!(Er(O, E.base) && !m.current.has(T)) && !Er(O, $)) {
        if ($.trim() && !Er($, E.base) && $.trim() !== m.current.get(T) && (O = O ? `${$.trim()}

${O}` : $.trim(), W = !0), I)
          O ? y.current.set(T, await a(I.id, O)) : M.highlight && (await i(I), y.current.set(T, null));
        else if (O && M.highlight) {
          const { status: Q } = p.current.notesLoad;
          if (p.current.documentId === e && Q !== "ready") throw new Error(Q === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await s(Sc(M.highlight), O));
        }
        m.current.set(T, O);
      }
      const U = f.get(T);
      U && U.text !== E.text ? f.set(T, { text: W ? `${O}

${U.text}` : U.text, base: O }) : f.set(T, null), W && d((Q) => ({ ...Q, [T]: (Q[T] ?? 0) + 1 }));
    }, _ = (v.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: I, ...$ } = E;
        return $;
      }),
      (E) => {
        throw l((I) => ({ ...I, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    v.current.set(T, _);
    const x = () => {
      v.current.get(T) === _ && (v.current.delete(T), y.current.delete(T));
    };
    return _.then(x, x), _;
  }, [e, f, s, a, i]), h = L(async (M) => {
    b.current.add(M.key);
    const T = v.current.get(M.key);
    if (!T) return M.note;
    let R = M.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(M.key) && (R = y.current.get(M.key));
    }), R;
  }, []), k = L((M, T) => {
    if (!T) {
      b.current.delete(M);
      return;
    }
    f.set(M, null), l(({ [M]: R, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const M of f.keys()) {
        const T = p.current.annotations.find((R) => R.key === M);
        T && w(T).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: w, close: h, closed: k }), [f, c, u, w, h, k]);
}
const Dg = 6e3;
function Og(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Dg);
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
const jo = "annotations", Tc = Qt(null);
function Wo() {
  const e = xt(Tc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Fg() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function zg({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = q(Fg, []), s = Rg(o.highlights, t), a = bg({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Pg(n), u = q(
    () => Ig({ highlights: s.highlights, notes: a.notes, favorites: i }),
    [s.highlights, a.notes, i]
  ), d = A(0), f = A({}), [p, v] = N(null), [y, m] = N(null), { removed: b, offerUndo: w, undo: h } = Og(n), [k, S] = N("");
  D(() => {
    v(null), m(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const J = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(J);
  }, [k]);
  const M = L((J, G) => {
    d.current += 1, v({ key: J, from: G, serial: d.current });
  }, []), T = L((J) => {
    const G = `highlight:${J.id}`;
    m(G), M(G, "page"), r(jo);
  }, [r, M]), R = !!(o.notes && t), { create: P, updateBody: _, remove: x } = a, E = L(async (J) => {
    await x(J.id);
    const G = s.highlights.some((ee) => kc(J, ee)) ? "批注" : "笔记";
    w(G, async () => {
      await P(J.anchor, J.body, J.source);
    });
  }, [s.highlights, x, P, w]), I = $g({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: a.load,
    highlightsReady: s.load.status === "ready",
    create: P,
    updateBody: _,
    removeNote: E
  }), { add: $, remove: O } = s, { drafts: W, close: ae, closed: U } = I, Q = L(async (J) => {
    var ie;
    const { key: G, highlight: ee, favorite: ge } = J;
    if (ge) {
      l(ge.id), w("收藏", async () => c(ge));
      return;
    }
    let ce = !1;
    try {
      const oe = await ae(J);
      if (!ee) {
        oe && await E(oe), ce = !0;
        return;
      }
      const z = ((ie = W.get(G)) == null ? void 0 : ie.text.trim()) || (oe == null ? void 0 : oe.body) || "";
      oe && await x(oe.id);
      const Y = (oe == null ? void 0 : oe.anchor) ?? Sc(ee);
      ce = await O(ee.id);
      let Z = !ce;
      if (!ce && !oe) return;
      w(ce ? "高亮" : "批注", async () => {
        const { id: V, createdAt: de, ...fe } = ee;
        if (!Z && !await $(fe)) throw new Error("高亮没存成");
        Z = !0, z && await P(Y, z, oe == null ? void 0 : oe.source);
      });
    } catch (oe) {
      throw S(`没删成：${oe instanceof Error ? oe.message : String(oe)}`), oe;
    } finally {
      U(G, ce);
    }
  }, [l, c, E, O, x, $, P, w, W, ae, U]), pe = L(async (J) => {
    const G = u.find(({ note: ee }) => (ee == null ? void 0 : ee.id) === J);
    G != null && G.note ? G.highlight ? await E(G.note) : await Q(G) : await x(J);
  }, [u, x, E, Q]), me = q(() => ({ ...a, remove: pe }), [a, pe]), H = !!(o.highlights && t), B = q(
    () => ({ canHighlight: H, canWrite: R, highlights: s, notes: me, annotations: u, focus: p, point: M, editing: y, setEditing: m, annotate: T, saver: I, remove: Q, removed: b, undo: h, problem: k, bridge: f }),
    [H, R, s, me, u, p, M, y, T, I, Q, b, h, k]
  );
  return /* @__PURE__ */ g(Tc.Provider, { value: B, children: e });
}
const Bg = Zt(function({ extensions: t }) {
  return /* @__PURE__ */ g(zg, { children: /* @__PURE__ */ g(pg, { extensions: t }) });
});
let Bn = null;
function Hg() {
  return Bn || (Bn = import("marked").catch((e) => {
    throw Bn = null, e;
  })), Bn;
}
function Ug(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function jg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Ug(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Wg = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Kg(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Wg, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function qg({ body: e, onCite: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: s } = await Hg(), { text: a, slots: i } = vi(Kg(e), { bareLatex: !0 }), c = String(s.parse(a, { async: !1 })), l = i.length ? await ki(c, i) : c;
        o && jg(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ g(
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
function Ec({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? qt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Xr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(So, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            xo,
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
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ g(ne, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(ne, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ C(Ee, { children: [
          /* @__PURE__ */ g(qg, { body: e.body, onCite: s }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ C(ne, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(fu, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(ne, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(ir, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(hu, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Vg({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: s, single: a = !0 }) {
  const i = (f) => f.page === t && (a || !s || s === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var p;
    return Math.round((((p = f.point) == null ? void 0 : p.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: qt }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: p, id: v }) => {
    var m, b;
    const y = ((m = e.open) == null ? void 0 : m.id) === v;
    return /* @__PURE__ */ C("div", { className: "reader-note-pin-slot", style: { top: u(p) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        ne,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": f ? `笔记：${Xr(f.body)}` : "正在记的这一笔",
          title: f ? Xr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: v, editing: !f }),
          children: /* @__PURE__ */ g(So, { size: 12, "aria-hidden": !0 })
        }
      ),
      y ? /* @__PURE__ */ g(Ec, { note: f, anchor: p, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, v);
  }) });
}
function xc([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Xg(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Mc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => xc(o, t));
}
function Jg(e, t, n = 0.06) {
  var v, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - p };
}
function Yg(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Gg = 4200, Zg = 314, Qg = 1.1;
function ey(e) {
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
function ty({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Jg(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Zg, Math.round(s.width * r.width * Qg));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ g(_n, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Mc(t, r).map((i, c) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: Yg(i, s) }, c))
  ] });
}
function ny({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!a) return;
    const i = (l = s.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ g("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ g("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function ry({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var k, S;
    const h = w.itemId ? n.find((M) => M.itemId === w.itemId) : null;
    return ((k = ct(h, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((M) => M.page === w.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (w, h) => {
    const k = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, S = ct(k, r, "translated"), M = S && S.box.page === h ? lt(S, 1, 1) : null;
    return M ? [M] : null;
  };
  const v = L(async (w) => {
    const h = f.current(w);
    if (h || !w.page || !s) return h;
    const k = w.page;
    return d.current.has(k) || d.current.set(k, s.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [s]);
  D(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), Gg);
    return () => clearTimeout(w);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = L((w) => {
    const h = Xg(w, a);
    if (!h) return;
    const { pane: k, page: S } = h;
    o(S, k, "出处");
    const M = Date.now();
    if (k === "translated") {
      const T = p.current(w, S);
      T ? l({ pane: k, page: S, boxes: T, serial: M }) : v(w).then((R) => l({ pane: k, page: S, boxes: R && w.blockBox ? [xc(w.blockBox, R)] : [], serial: M }));
      return;
    }
    v(w).then((T) => l({ pane: k, page: S, boxes: Mc(w, T), serial: M }));
  }, [o, v, a]), m = L(async (w) => {
    let h = i.current.get(w);
    !h && u && t && ([h] = await u(t, [w]).catch(() => []), h && i.current.set(w, h)), h && y(h);
  }, [u, t, y]);
  return { citations: q(() => u && t ? {
    resolve: async (w) => {
      const h = await u(t, w);
      for (const k of h) i.current.set(k.ref, k);
      return h.map(ey);
    },
    open: (w) => {
      const h = i.current.get(w.ref);
      h && y(h);
    },
    preview: s ? (w) => {
      const h = i.current.get(w.ref);
      return h != null && h.page ? /* @__PURE__ */ g(ty, { pdf: s, citation: h, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, y, s, v]), flash: c, openRef: u && t ? m : null };
}
const oy = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ra = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function sy(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(oy, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => ay(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function ay(e) {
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
    t += ra.test(o) || ra.test(s) ? r : ` ${r}`;
  }
  return t;
}
const iy = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function oa(e) {
  return iy.test(e);
}
function cy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function ly(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (oa(c.text) || cy(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) oa(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function uy(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? sa(a) : null;
    i && dy(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = sa(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function sa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function dy(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Yr = ".textLayer, .reader-layout-page, .reader-html-page", Hn = ".reader-layout-page", aa = "svg.reader-layout-math";
function Gr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function fy(e) {
  var t, n;
  return ((t = Gr(e.startContainer)) == null ? void 0 : t.closest(Yr)) ?? ((n = Gr(e.endContainer)) == null ? void 0 : n.closest(Yr)) ?? null;
}
const hy = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, my = /^[\p{Script=Latin}\p{N}(\[$]/u;
function py(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${aa}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, p;
    if (l.matches(aa))
      u = `$${l.getAttribute("data-tex") || ""}$`, p = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", m = l.firstChild;
      let b = 0, w = y.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = y.slice(b, w), p = l.getAttribute("y");
      let h = 0;
      try {
        h = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        h = 0;
      }
      f = d + h, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && hy.test(n) && my.test(u) && (n += " ");
    }
    n += u, r = p, o = v, s = f;
  }
  return n;
}
function gy(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Gr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Hn)) ?? (n != null && n.querySelector(Hn) ? n : null);
  if (r) {
    const o = r.matches(Hn) ? [r] : [...r.querySelectorAll(Hn)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => py(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Pc(e) {
  return sy(gy(e));
}
const yy = 4e3;
function by(e, t, n) {
  if (e.length) {
    const o = Dh(e, n), s = o ? Qi(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ia(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Pe}]`)) ?? null;
  return r ? { text: Pc(e).slice(0, yy), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Rc(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = ct(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = lt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function wy({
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
  const c = Number(e.getAttribute(Pe)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(xe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((v) => v.itemId === r) ?? null : null) ?? (d ? Rc(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: by(a, s, (p == null ? void 0 : p.source.page) ?? c),
    point: d
  };
}
const vy = 50, Zr = 1, ky = 200;
function Sy(e, t) {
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
function ca(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function la(e, t, n) {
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
const Ty = 8;
function ua(e, t) {
  const n = ca(e), r = ca(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = la(n.chars, r, !1), a = la(n.chars, r, !0), i = Math.min(Ty, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function da(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Ey(e, t, n, r, o, s = 0) {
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
    for (const [d, f, p, v] of u.boxes) {
      const y = i < f ? f - i : i > v ? i - v : 0, m = a < d ? d - a : a > p ? a - p : 0, b = y * 4 + m;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function xy(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Zr), s = Math.min(r, n[1] + Zr);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function My(e, t, n) {
  if (e.selection) {
    const a = ua(e.sourceText, e.selection);
    if (a) return da(t, a, "source");
    const i = t.every((c) => c.translated) ? ua(e.translatedText, e.selection) : null;
    return i ? da(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Ey(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Py = 1200;
function Ry(e, t, n = Py) {
  return Promise.race([Iy(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Iy(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < ky) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || ui(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Zr || i > vy || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, y) => `${e.itemId}#${y + 1}`), l = Sy(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = ct(s, o, e.pane), f = d ? lt(d, 1, 1) : null, p = My(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? xy(e, u, p) : e;
  } catch {
    return e;
  }
}
function Ay(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Pe}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Pe)) || 0, i = (o.closest(`[${xe}]`) ?? o).getAttribute(xe) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Ny({ onDone: e, onCancel: t }) {
  const [n, r] = N(null), o = A(null), s = A(null);
  D(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const a = (c, l) => {
    const u = s.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Ay(c, l);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ C(
    "div",
    {
      ref: s,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (c) => {
        c.preventDefault(), t();
      },
      onPointerDown: (c) => {
        var u, d;
        if (c.button !== 0) return;
        const l = a(c.clientX, c.clientY);
        l && (o.current = l, (d = (u = c.currentTarget).setPointerCapture) == null || d.call(u, c.pointerId), r({ from: { x: c.clientX, y: c.clientY }, to: { x: c.clientX, y: c.clientY } }));
      },
      onPointerMove: (c) => {
        n && r({ from: n.from, to: { x: c.clientX, y: c.clientY } });
      },
      onPointerUp: (c) => {
        const l = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !l || !u) return;
        const d = Gm(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const fa = 5e4, _y = 2e4;
function xr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function ZS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Ly(e, t = null) {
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
function Cy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ic(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function QS(e, t) {
  var r;
  const n = Ic(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function eT(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function $y(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Dy(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Dy(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Oy(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = $y(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Cy(o.selection, n),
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
function Fy(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: xr(e.question.text, fa), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: xr(e.answer.text, fa),
      thought: e.answer.thought ? xr(e.answer.thought, _y) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function zy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function By(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Hy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Uy(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const jy = 50, Ac = 2, Mr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Wy() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ha(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Ky({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(Mr), [l, u] = N(!1), [d, f] = N(""), [p, v] = N("idle"), [y, m] = N(null), [b, w] = N(0), [h, k] = N([]), S = L((z) => {
    m(z), k([]);
  }, []), M = L((z) => k((Y) => [...Y, z].slice(-Ac)), []), [T, R] = N(() => /* @__PURE__ */ new Map()), P = A(/* @__PURE__ */ new Set()), _ = A(/* @__PURE__ */ new Map()), x = (z) => {
    if (!z) return null;
    const Y = _.current.get(z);
    return Y || (E.current.records.some((Z) => Z.message_id === z) ? z : null);
  }, E = A(i);
  E.current = i;
  const I = A(t);
  I.current = t;
  const $ = A(0), O = L(async (z, Y, Z, V = []) => {
    if (!r) return;
    const de = await r.messages(z.conversation_id, { limit: jy, ...Z ? { beforeSeq: Z } : {} }), fe = [...de.messages, ...V];
    $.current += 1;
    const re = {
      conversation: z,
      main: Y ?? z,
      records: fe,
      compactions: de.compactions || [],
      hasMore: de.has_more,
      key: `${z.conversation_id}:${$.current}`,
      initial: Oy(fe, de.compactions || [], I.current.documentId)
    };
    E.current = re, c(re);
  }, [r]), W = L(async () => {
    a(!0);
    const z = E.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const Y = await r.main(I.current.documentId || void 0);
        await O(Y, Y);
      } catch (Y) {
        f(Y instanceof Error ? Y.message : String(Y));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), ae = L((z) => {
    S(z), W();
  }, [W]), U = A(t.documentId);
  D(() => {
    U.current !== t.documentId && (U.current = t.documentId, E.current = Mr, c(Mr), S(null), R(/* @__PURE__ */ new Map()), _.current.clear(), s && W());
  }, [t.documentId, s, W]);
  const Q = L(async () => {
    const z = E.current, Y = z.records[0];
    if (!(!z.conversation || !Y || !z.hasMore)) {
      u(!0);
      try {
        await O(z.conversation, z.main, Y.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), pe = L(async (z) => {
    const Y = () => E.current.records.some((Z) => Z.message_id === z);
    for (let Z = 0; Z < 20 && !Y() && E.current.hasMore; Z += 1) await Q();
    for (const [Z, V] of _.current) if (V === z) return Z;
    return Y() ? z : null;
  }, [Q]), me = L(async (z) => {
    const Z = E.current.conversation;
    if (!r || !Z) return;
    for (const se of z.memoryIds) P.current.add(se);
    let V = z.memoryIds;
    if (!V.length && o && z.startedAt) {
      const se = By(
        await o.list({ source_conversation_id: Z.conversation_id, created_after: zy(z.startedAt) }).catch(() => []),
        P.current
      );
      for (const he of se) P.current.add(he.id);
      V = se.map((he) => he.id);
      const K = z.answerId;
      se.length && K && R((he) => new Map(he).set(K, se));
    }
    const de = Fy({ ...z, memoryIds: V }, I.current.documentId, Wy(), x(z.editedFrom));
    let fe;
    try {
      fe = await r.append(Z.conversation_id, de);
    } catch (se) {
      if (Z.kind !== "side" || !/ask_conversation_not_open/.test(ha(se))) throw se;
      await r.reopen(Z.conversation_id), fe = await r.append(Z.conversation_id, de);
    }
    const [re, ve] = fe.messages;
    z.questionId && re && _.current.set(z.questionId, re.message_id), z.answerId && ve && _.current.set(z.answerId, ve.message_id), c((se) => {
      var K;
      return ((K = se.conversation) == null ? void 0 : K.conversation_id) === Z.conversation_id ? { ...se, conversation: fe.conversation, records: [...se.records, ...fe.messages] } : se;
    }), n == null || n(fe.messages), fe.compaction_due && Z.kind === "main" && r.compact(Z.conversation_id).then(() => w((se) => se + 1), () => {
    });
  }, [r, o, n]), H = L(async (z) => {
    const Y = E.current.conversation, Z = x(z);
    if (!r || !Y || !Z) return null;
    try {
      await r.supersede(Y.conversation_id, Z);
    } catch (fe) {
      if (!/ask_message_superseded/.test(ha(fe))) throw fe;
    }
    const V = E.current.records.find((fe) => fe.message_id === Z), de = E.current.records.findIndex((fe) => fe.message_id === Z);
    return c((fe) => ({ ...fe, records: fe.records.map((re, ve) => ve >= de && de >= 0 && !re.superseded_at ? { ...re, superseded_at: "now" } : re) })), (V == null ? void 0 : V.selection) ?? null;
  }, [r]), B = L((z) => {
    me(z).catch((Y) => f(`这一轮没存上：${Y instanceof Error ? Y.message : String(Y)}`));
  }, [me]), J = L(async (z) => {
    var V;
    const Y = E.current, Z = Y.main;
    if (!(!r || !Z || ((V = Y.conversation) == null ? void 0 : V.kind) !== "main")) {
      f("");
      try {
        const de = Hy(Y.records, z), fe = await r.fork({
          parent_id: Z.conversation_id,
          ...de ? { forked_from_message_id: de } : {},
          title: Uy(z.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await O(fe, Z);
      } catch (de) {
        f(`开不了副对话：${de instanceof Error ? de.message : String(de)}`);
      }
    }
  }, [r, O]), G = L(async (z) => {
    const Y = E.current.main;
    if (r)
      try {
        await O(await r.get(z), Y);
      } catch (Z) {
        f(`打不开副对话：${Z instanceof Error ? Z.message : String(Z)}`);
      }
  }, [r, O]), ee = L(async () => {
    const z = E.current.main;
    z && await O(z, z).catch(() => {
    });
  }, [O]), ge = L(async () => {
    const z = E.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      v("busy");
      try {
        await r.close(z.conversation_id), v("idle"), await ee();
      } catch {
        v("failed");
      }
    }
  }, [r, ee]), ce = L(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), ie = L(async (z) => {
    f(""), S(null);
    try {
      await O(z, E.current.main);
    } catch (Y) {
      f(`打不开这个对话：${Y instanceof Error ? Y.message : String(Y)}`);
    }
  }, [O, S]), oe = L(async () => {
    const z = E.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const Y = await r.main(I.current.documentId || void 0);
    await O(Y, Y);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: b,
    setPending: S,
    extras: h,
    addExtra: M,
    closingSide: p,
    notices: T,
    persistent: !!r,
    openMain: W,
    ask: ae,
    close: L(() => a(!1), []),
    loadEarlier: Q,
    locate: pe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: B,
    rewrite: H,
    fork: J,
    openSide: G,
    backToMain: ee,
    closeSide: ge,
    archiveMain: oe,
    listArchived: ce,
    viewArchived: ie,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ma(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Ly({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function qy({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var p, v;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((m) => [...m, ...y]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (y) => f(y.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (y) => f(y.map((m) => ma(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => ma(p, c(), i.current)).filter((p) => !!p);
    f.length && s((p) => [...p.filter((v) => !f.some((y) => y.messageId === v.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Vy(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Xy(e, t, n) {
  var o;
  const r = Ic(e);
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
function Jy({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(To, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Yy({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(To, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(ne, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Gy = yo(() => import("./ReaderAskPanel-BZKcWzF7.js"));
function Zy({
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
  jumpToBlock: p,
  pdfDocuments: v,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: b,
  activePanel: w = null,
  panelHost: h = null
}) {
  const k = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((j, F, X) => {
    const te = j ? s.find((le) => le.itemId === j) : null, ue = te ? ct(te, a, F) : null, we = ue && ue.box.page === X ? lt(ue, 1, 1) : null;
    return we ? { x: we.left, y: we.top } : null;
  }, [s, a]), M = qy({ port: e, documentId: n, resetKey: l, pointOf: S }), T = Ky({ port: e, book: k, onAppended: M.addRecords }), R = ry({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: v.source, visibleMode: b }), [P, _] = N(null), [x, E] = N(null), I = L(
    (j, F, X, te) => wy({
      pageElement: (j == null ? void 0 : j.closest(`[${Pe}]`)) ?? null,
      clientX: F,
      clientY: X,
      itemId: c(),
      selection: te,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), $ = L(() => {
    var F;
    const j = ia(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : I(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [I]), [O, W] = N(null), [ae, U] = N(null), Q = A({ visible: T.visible, pending: T.pending, legacy: x });
  Q.current = { visible: T.visible, pending: T.pending, legacy: x };
  const pe = A(0), me = L((j) => {
    const F = ++pe.current;
    Ry(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((X) => {
      F === pe.current && H(X);
    });
  }, [e, r, s, a, T.ask]), H = (j) => {
    const { visible: F, pending: X, legacy: te } = Q.current;
    if (F && !te && X && !Qy(X, j)) {
      W(j);
      return;
    }
    W(null), E(null), T.ask(j);
  };
  D(() => {
    (!T.pending || !T.visible) && W(null);
  }, [T.pending, T.visible]);
  const B = q(() => O ? {
    label: eb(O),
    replace: () => {
      W(null), T.setPending(O);
    },
    ...T.extras.length < Ac ? {
      add: () => {
        W(null), T.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const j = (F) => {
      var ue;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const X = F.target;
      if ((ue = X == null ? void 0 : X.closest) != null && ue.call(X, "input, textarea, select, [contenteditable='true']")) return;
      const te = $();
      te && (F.preventDefault(), F.stopImmediatePropagation(), me(te));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, $, me]);
  const J = A(v);
  J.current = v;
  const G = A(y);
  G.current = y;
  const ee = L(async ({ page: j, pane: F, region: X, canvas: te }) => {
    var le;
    const ue = J.current[F] ?? (F === "translated" ? await ((le = G.current) == null ? void 0 : le.call(G)) ?? null : null);
    let we;
    if (ue)
      we = await Zm(ue, j, X);
    else {
      const Se = te ?? document.querySelector(`[${xe}="${F}"] [${Pe}="${j}"] canvas`);
      if (!Se) throw new Error(`第 ${j} 页还没画出来，翻到那一页再试`);
      we = await Qm(Se, X);
    }
    return new File([we], ep(j, X), { type: "image/png" });
  }, []), [ge, ce] = N(null), ie = A(T.pending);
  ie.current = T.pending;
  const oe = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(mu, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const j = ie.current, F = (j == null ? void 0 : j.pane) || (b === "translated" ? "translated" : "source");
      return ee({ page: (j == null ? void 0 : j.page) || m() || 1, pane: F, region: lr });
    }
  }], [ee, m, b]), [z, Y] = N(!1), [Z, V] = N(""), de = L(async (j) => {
    Y(!1), V("");
    try {
      const F = await ee(j), X = I(j.point.target, j.point.x, j.point.y, "");
      ce((te) => ({ id: ((te == null ? void 0 : te.id) || 0) + 1, files: [F] })), X ? me({ ...X, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (F) {
      V(F instanceof Error ? F.message : String(F));
    }
  }, [ee, I, me]), fe = L(() => Y(!1), []), re = L(() => {
    V(""), Y((j) => !j);
  }, []), ve = L(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const F = await e.threads.get(n, j.threadId);
        E({ anchor: F.anchor || j.anchor, messages: F.messages || [], mark: j });
      } catch {
        E({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await se(j.messageId);
  }, [e, n]), se = async (j) => {
    E(null), await T.openMain();
    const F = j ? await T.locate(j) : null;
    F && U((X) => ({ id: F, serial: ((X == null ? void 0 : X.serial) || 0) + 1 }));
  }, K = A(se);
  K.current = se;
  const he = L((j) => {
    var F;
    return void K.current((F = j.source) == null ? void 0 : F.messageId);
  }, []), ke = q(() => t.enabled ? Jy({
    anchorOf: (j) => Xy(j, S, b === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var te;
      const F = (te = T.view.conversation) == null ? void 0 : te.conversation_id, X = j ? T.storedIdOf(j) : null;
      return F && X ? { conversationId: F, messageId: X } : null;
    },
    save: (j, F, X) => {
      t.create(j, F, X).then(
        (te) => _((ue) => ({ note: te, error: "", serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 })),
        (te) => _((ue) => ({ note: null, error: te instanceof Error ? te.message : String(te), serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, b, T.view.conversation, T.storedIdOf]), $e = L((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), _(null);
  }, [u, t.setOpen]), Fe = L((j) => {
    var te;
    if (!e) return [];
    const F = ia(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null), X = I(j.target, j.clientX, j.clientY, F.element ? F.text : "");
    return X ? [{
      key: "ask",
      label: X.selection ? "问这段" : "在这里提问",
      hint: X.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: X.selection ? "提问" : void 0,
      onSelect: () => me(X)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        V(""), Y(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !X.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Vy(X, o))
    }] : []] : [];
  }, [e, I, me, t.enabled, t.startDraft, o]), Ne = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), M.removeMark(x.mark.key), E(null);
    } : void 0
  } : null, je = q(() => f ? (j, F) => {
    f(j, F ?? void 0), requestAnimationFrame(() => p(j, "translated"));
  } : null, [f, p]), We = L((j) => tc(s, j), [s]), [Ve, nt] = N(0), Ye = L(({ mode: j, width: F }) => {
    nt(j === "dock" ? Math.round(F) : 0);
  }, []), rt = !T.persistent || !!T.view.conversation || !!T.error, [Ge, dt] = N(0);
  D(() => {
    if (!T.visible) return;
    dt(m());
    let j = 0;
    const F = () => {
      window.clearTimeout(j), j = window.setTimeout(() => dt(m()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(j);
    };
  }, [T.visible, m]);
  const Le = e && (T.visible && rt || x) ? /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(
    Gy,
    {
      port: e,
      jobId: r,
      book: k,
      ask: T,
      legacy: Ne,
      onShowSelection: ({ page: j, pane: F }) => u(j, F, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: Ye,
      dockTaken: w !== null,
      dockHost: h,
      onEditBlock: je,
      canEditBlock: We,
      attachTools: oe,
      attachRequest: ge,
      reading: Ge > 0 ? { page: Ge, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: B,
      focusMessage: ae,
      extraAnswerActions: ke ? [ke] : void 0,
      citations: R.citations
    }
  ) }) : null, ze = L(() => _(null), []), Be = z || Z || P ? /* @__PURE__ */ C(Ee, { children: [
    z ? /* @__PURE__ */ g(Ny, { onDone: (j) => void de(j), onCancel: fe }) : null,
    Z ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => V(""), children: [
      "截图没成：",
      Z
    ] }) : null,
    /* @__PURE__ */ g(Yy, { saved: P, onShow: $e, onDone: ze })
  ] }) : null, Ke = T.visible && rt || !!x, ye = T.close, Ft = L(() => {
    if (Ke) {
      E(null), ye();
      return;
    }
    T.openMain();
  }, [Ke, ye, T.openMain]);
  return { marks: M.marks, onMark: ve, menuItems: Fe, panel: Le, overlay: Be, cropping: z, toggleCrop: re, open: T.openMain, toggle: Ft, showing: Ke, reserveRight: Ke ? Ve : 0, enabled: !!e, backToConversation: he, citationFlash: R.flash, openCitation: R.openRef };
}
function Qy(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function eb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const tb = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function nb() {
  const e = tt(), t = q(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Wo(), o = Zy({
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
  }), { marks: s, onMark: a, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: p, showing: v, reserveRight: y, backToConversation: m, citationFlash: b, openCitation: w } = o, h = n.enabled;
  D(() => (r.current = f ? { backToConversation: m, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, m, w]);
  const k = q(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: mi,
      pressed: v,
      onClick: p
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: pu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: s.length || n.notes.length || n.draft || b ? ({ page: S, width: M, height: T, pane: R }) => /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ g(ny, { flash: b, page: S, pane: R, width: M, height: T }),
      s.length ? /* @__PURE__ */ g(yg, { marks: s, page: S, height: T, onOpen: a }) : null,
      h ? /* @__PURE__ */ g(Vg, { notes: n, page: S, height: T, onBack: m, onCite: w, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: tb,
    reserveRight: y,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, s, a, p, v, y, u, d, h, n, m, e.visibleMode, b, w]);
  return Pt(k), /* @__PURE__ */ C(Ee, { children: [
    c,
    l
  ] });
}
const rb = { id: "ask", title: "提问", Component: nb };
function ob({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ g("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ g(ne, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Nc(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const sb = yo(() => import("./AnnotationsPanel-DIVVi8ad.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), _c = { id: jo, label: "批注", short: "批注", Icon: To, needsJob: !1, width: 340 };
function ab() {
  const e = tt(), t = e.activePanel === _c.id;
  if (!Nc(t)) return null;
  const r = /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(sb, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Po(r, e.panelHost) : r;
}
function ib() {
  const { activePanel: e, versionId: t } = tt(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Wo(), l = q(() => s ? {
    book: {
      notes: {
        state: a,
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
  } : {}, [s, a, t, i, c]);
  return Pt(l), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(ab, {}),
    /* @__PURE__ */ g(ob, { removed: n, onUndo: r }),
    o && e !== jo ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const cb = {
  id: "annotations",
  title: "批注",
  Component: ib,
  panels: [_c]
};
function Qr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function lb(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function ub(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function db(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function fb({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null);
  D(() => {
    r([]);
    const i = Qr();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), s(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const a = ub(n, t, o);
  return q(() => ({ versions: n, readingVersionId: a }), [n, a]);
}
function hb({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = L((v) => {
    const y = Qr(), m = n.find((w) => w.versionId === v);
    if (!y || !m || !e) return;
    const b = ++u.current;
    i(v), l(""), (async () => {
      const w = et(), h = await y.resolveJob(e, v);
      if (!h) throw new Error("这一份还没有能读的译文。");
      const k = await w.loadReaderPayload(h, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: m.name, jobId: h, url: S, regions: lb(li(k.regionsPayload)) };
    })().then((w) => {
      b === u.current && s(w);
    }).catch((w) => {
      b === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), p = L(async () => {
    var m, b;
    const v = Qr();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (m = globalThis.location) == null ? void 0 : m.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", db(y, o.jobId))), s(null);
  }, [o, e]);
  return q(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: c,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, a, c, d, f, p]);
}
function mb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: gu,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g(Bp, { compare: e, onDone: t })
  } : null;
}
function pb(e) {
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
function gb() {
  var i;
  const e = tt(), t = hb({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  D(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const s = t.clear;
  D(() => {
    n !== "compare" && s();
  }, [n, s]);
  const a = q(() => {
    const c = mb(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: pb(t) };
  }, [t]);
  return Pt(a), null;
}
const yb = { id: "compare", title: "对比版本", Component: gb }, eo = "data-page-surface", to = /* @__PURE__ */ new WeakMap();
function bb(e, t) {
  return to.set(e, t), e.setAttribute(eo, ""), () => {
    to.delete(e), e.removeAttribute(eo);
  };
}
function Mn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${eo}]`);
  return t ? to.get(t) ?? null : null;
}
function Ko(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Mn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Lc(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], s = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Yr);
    if (!l) continue;
    const u = l.closest(`.${tn}`) ?? l;
    let d = s.get(u);
    d || (d = u.getBoundingClientRect(), s.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const v = Math.max(p.left, d.left), y = Math.min(p.right, d.right);
        y - v > 0.5 && o.push({ left: v, top: p.top, right: y, bottom: p.bottom });
      }
  }
  const a = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return uy(o);
}
const Un = (e) => Math.min(1, Math.max(0, e));
function wb(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = Un((r.left - a.left) / a.width), c = Un((r.top - a.top) / a.height), l = { x: i, y: c, w: Un((r.right - a.left) / a.width) - i, h: Un((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function qo(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(cr)) || 0;
  return {
    page: Number(e.getAttribute(Pe)) || 0,
    pane: e.getAttribute(xe) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Cc(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Lc(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Pe}][${xe}]`)) {
    const s = qo(o);
    s && r.push(s);
  }
  return wb(n, r);
}
const vb = ".textLayer", pa = 8, kb = 34, Sb = 56;
function $c(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = fy(n);
  if (!r) return null;
  const o = Pc(e);
  if (!o) return null;
  const s = r.closest(`[${Pe}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Pe)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(xe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Vo(e) {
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
const Dc = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Tb() {
  const e = vn();
  return e ? [{ key: "copy", label: "复制", hint: Dc ? "⌘C" : "Ctrl+C", onSelect: () => {
    Vo(e.text);
  } }] : [];
}
function Eb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function xb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Mb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ga(e, t) {
  const n = $c(e), r = n == null ? void 0 : n.closest(vb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Eb(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = ly(xb(c), a - i);
  if (!l) return null;
  const u = Mb(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Pb(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ga(t.startContainer, "start"), r = ga(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Rb({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = L(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, p = Lc(f), v = p.length && f ? Mn($c(f.getRangeAt(0).startContainer)) : null, y = v ? p.flatMap((P) => v.project(P) ?? []) : p, m = v ? [] : y, b = d.getBoundingClientRect();
    for (; d.children.length > m.length; ) d.lastElementChild.remove();
    if (m.forEach((P, _) => {
      const x = d.children[_] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${P.left - b.left}px`, x.style.top = `${P.top - b.top}px`, x.style.width = `${P.right - P.left}px`, x.style.height = `${P.bottom - P.top}px`;
    }), !n.current) return;
    const w = vn(f);
    if (!w || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const h = y[0], k = y[y.length - 1], S = (Math.min(...y.map((P) => P.left)) + Math.max(...y.map((P) => P.right))) / 2 - b.left, M = h.top - b.top - pa - kb, T = M >= Sb ? M : k.bottom - b.top + pa;
    i((P) => {
      var I;
      const _ = P && P.text === w.text ? P.actions : s.current({
        target: w.layer,
        clientX: (p[0].left + p[0].right) / 2,
        clientY: (p[0].top + p[0].bottom) / 2,
        page: w.page
      }).filter(($) => $.inSelectionBar), x = ((I = c.current) == null ? void 0 : I.offsetWidth) || 220, E = Math.min(Math.max(S, x / 2 + 8), b.width - x / 2 - 8);
      return P && P.text === w.text && Math.abs(P.left - E) < 0.5 && Math.abs(P.top - T) < 0.5 ? P : { left: E, top: T, text: w.text, page: w.page, pane: w.pane, actions: _ };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, p = d == null ? void 0 : d.closest(`.${_i}`);
    if (!d || !f) return;
    const v = () => {
      p && delete p.dataset.selectPane;
    }, y = (h) => {
      var M, T, R;
      const k = h.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      n.current = !1, i(null);
      const S = (R = (T = k == null ? void 0 : k.closest) == null ? void 0 : T.call(k, `[${Pe}][${xe}]`)) == null ? void 0 : R.getAttribute(xe);
      r.current = !!(S || Mn(k)) && h.button === 0, p && S && h.button === 0 && (p.dataset.selectPane = S);
    }, m = (h) => {
      var M;
      v();
      const k = r.current;
      if (r.current = !1, h.button !== 0 || !k) return;
      const S = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      vn(S) && (Pb(S), n.current = !0, u());
    }, b = (h) => {
      const k = vn();
      !k || !h.clipboardData || (h.clipboardData.setData("text/plain", k.text), h.preventDefault());
    }, w = (h) => {
      h.key === "Escape" && n.current && (h.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      v(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ g(
      Ib,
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
function Ib({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return D(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ C(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        /* @__PURE__ */ C(
          ne,
          {
            className: "reader-selection-action",
            title: Dc ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Vo(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ g(wo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(vo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? mi;
          return /* @__PURE__ */ C(
            ne,
            {
              className: "reader-selection-action",
              title: s.hint ? `${s.label}（${s.hint}）` : s.label,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ g(a, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { children: s.inSelectionBar })
              ]
            },
            s.key
          );
        })
      ]
    }
  );
}
function jn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function ya(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Ab(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Nb = 4e3, _b = 104;
function Oc(e, t) {
  const n = vn();
  if (!n) return null;
  const r = Cc().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Nb), s = r.map((i) => Ab(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const p = u.rects[0], v = Rc(e.regions, e.metadata, f, u.page, { x: p.x + Math.min(p.w, 0.01), y: p.y + p.h / 2 });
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
  }, sames: s, done: s.every(Boolean) };
}
function Lb(e, t, n = null) {
  const r = Oc(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: yu,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: pi,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function Cb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, v;
      o.current = u, a.current = u, (v = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || v.call(p, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ g("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ g(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function $b({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = N(!1);
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(pi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Vo(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(vo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(ir, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Db() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = Wo(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: p, versionId: v } = e;
  D(() => {
    if (!p || !r) return;
    const T = p.closest(".reader-stage") ?? p, R = (x) => {
      var ae, U, Q, pe;
      if (x.button !== 0 || ((U = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null ? void 0 : U.isCollapsed) === !1) return;
      const E = Ko(x), I = (pe = (Q = E.target) == null ? void 0 : Q.closest) == null ? void 0 : pe.call(Q, `[${Pe}][${xe}]`), $ = I ? qo(I) : null;
      if (!$) {
        Mn(E.target) && u(null);
        return;
      }
      const O = jn(t.highlights, $.page, $.pane, v), W = ya(O, (E.clientX - $.left) / $.width, (E.clientY - $.top) / $.height);
      u(W ? { highlight: W, left: Math.max(_b, x.clientX), top: Math.max(8, x.clientY - 42) } : null), W && a(`highlight:${W.id}`, "page");
    }, P = () => u(null), _ = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), P());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", _), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", _);
    };
  }, [p, r, t.highlights, v, a]);
  const { highlights: y, add: m, remove: b } = t, { regions: w, metadata: h } = e, k = L(() => Lb({ regions: w, metadata: h, versionId: v }, { highlights: y, add: m }, o ? i : null), [w, h, v, y, m, o, i]), S = q(() => ({
    mark: async () => {
      const T = Oc({ regions: w, metadata: h, versionId: v }, { highlights: y, add: m });
      return T ? (await Promise.all(T.mark())).filter((P, _) => !!P && !T.sames[_]) : [];
    },
    at: (T, R, P, _) => ya(jn(y, T, R, v), P, _),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: P }) => (R == null ? void 0 : R.id) === T && P),
    remove: ({ id: T }) => b(T),
    restore: ({ id: T, createdAt: R, ...P }) => m(P)
  }), [w, h, v, y, m, b, n]), M = q(() => r ? {
    menuItems: k,
    pageLayer: ({ page: T, pane: R, width: P, height: _, active: x }) => x && R !== "compare" ? /* @__PURE__ */ g(Cb, { highlights: jn(y, T, R, v), width: P, height: _, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, R) => jn(y, T, R, v).map(({ id: P, rects: _ }) => ({
        kind: "highlight",
        id: P,
        rects: _,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${P}` ? s.serial : void 0
      }))
    }
  } : {}, [r, k, y, v, s, S]);
  return Pt(M), /* @__PURE__ */ C(Ee, { children: [
    l ? /* @__PURE__ */ g(
      $b,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === l.highlight.id);
          T && c(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Ob = { id: "highlights", title: "高亮", Component: Db }, Fb = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Wn = 1.5;
function zb(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Bb(e) {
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
function Hb({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((p, v) => (p.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const p of d) {
      const v = zb(p, s);
      if (!v) continue;
      const y = ct(p, o, "source");
      if (!y || y.box.page !== e) continue;
      const m = lt(y, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: p.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && v.kind !== "display_formula" ? { font_family: Fb } : void 0,
          rect: {
            left: m.left - Wn,
            top: m.top - Wn,
            width: m.width + Wn * 2,
            height: m.height + Wn * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ g("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ g(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ g(Do, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Ub = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ba = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function jb() {
  var M;
  const e = tt(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = q(() => Bb(e.regions), [e.regions]), c = Id(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", p = ((M = l == null ? void 0 : l.source.background) == null ? void 0 : M.url) || "", [v, y] = N(null);
  D(() => {
    if (y(null), !p) return;
    const T = new AbortController();
    return Pi(p, T.signal).then((R) => {
      !T.signal.aborted && R && y(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: h, translatedPane: k } = e, S = q(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && w === "translated" && h("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: bu,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Ub.filter((P) => P.value !== "translated" || m).map((P) => /* @__PURE__ */ g(
            ne,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                T(P.value), R();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ba[d.reason] || ba.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
              ne,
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
          t === "translated" && f ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": k.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  k.setUsePdf(!k.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || T("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: P, height: _, pane: x, active: E }) => !E || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ g(
        Fo,
        {
          source: l.source,
          page: R,
          width: P,
          height: _,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ g(
        Hb,
        {
          page: R,
          width: P,
          height: _,
          regions: i.get(R) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, w, h, l, s, d, f, u, v, k]);
  return Pt(S), null;
}
const Wb = { id: "html-page", title: "HTML 页", Component: jb };
function Fc(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function no(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Fc(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const fr = ["danger", "accent", "ok"], zc = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function hr(e) {
  return e != null && e.tool ? e.tool === "pen" ? fr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Bc(e, t) {
  !t || t === hr(e) ? e.setTool(null) : fr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Hc = (e, t) => fr.includes(e) ? no(`var(--${e})`, t) : [0, 0, 0];
function Kb({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Hc(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ g("canvas", { ref: n, "aria-hidden": !0 });
}
function Uc({ ink: e, titles: t, onPick: n }) {
  const r = hr(e);
  return /* @__PURE__ */ g(Ee, { children: zc.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ g(
    ne,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Bc(e, o), n == null || n();
      },
      children: /* @__PURE__ */ g(Kb, { tool: o, picture: s })
    },
    o
  )) });
}
function qb(e) {
  const t = hr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = zc.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Hc(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Vb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Xb({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(Uc, { ink: e, onPick: r }),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(ne, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(gi, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      ne,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(ir, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      ne,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ g(bt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function wa({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(Xb, { ink: e, page: t, onPick: n }) });
}
function Jb(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Vb(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Yb = "danger", ro = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function jc(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const va = 0.015, oo = "retainpdf.reader.ink.v1:";
function ka(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(oo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Gb(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(oo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(oo + e);
    } catch {
    }
}
function Wc(e, t, n, r, o, s) {
  const a = va * va;
  return e.filter((i) => Xo(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Xo(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Kc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Zb(e) {
  const [t, n] = N(null), [r, o] = N(Yb), [s, a] = N(() => ka(e)), i = A(s), c = A([]);
  D(() => {
    const m = ka(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = L((m) => {
    i.current = m, a(m), Gb(e, m);
  }, [e]), u = L((m) => {
    const b = i.current, w = m(b);
    w !== b && (c.current = [...c.current.slice(-49), b], l(w));
  }, [l]), d = L((m) => {
    if (m.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...m, id: b }]), b;
  }, [u]), f = L((m) => {
    u((b) => [...b, ...m.filter((w) => !b.some(({ id: h }) => h === w.id))]);
  }, [u]), p = L((m) => {
    m.length && u((b) => b.filter((w) => !m.includes(w.id)));
  }, [u]), v = L((m) => {
    u((b) => b.some((w) => w.page === m) ? b.filter((w) => w.page !== m) : b);
  }, [u]), y = L(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: y, clearPage: v }),
    [t, r, s, d, f, p, y, v]
  );
}
const Qb = "reader-ink-layer";
function ew(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Sa({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: ew(e.points, t, n),
      style: { stroke: jc(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function tw({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((b) => Xo(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (b) => {
    const w = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (b.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, p = (b, w) => o.erase(Wc(o.strokes, e, t, b, w, r / Math.max(1, n))), v = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), c.current = !0;
    const [w, h] = f(b);
    o.tool === "eraser" ? p(w, h) : i([[w, h]]);
  }, y = (b) => {
    if (!c.current || !o.tool) return;
    b.stopPropagation();
    const [w, h] = f(b);
    o.tool === "eraser" ? p(w, h) : i((k) => k ? Kc(k, w, h) : [[w, h]]);
  }, m = (b) => {
    c.current && (c.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ro[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: Qb,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: v,
      onPointerMove: y,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((b) => /* @__PURE__ */ g(Sa, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(Sa, { stroke: { tool: o.tool, color: d, width: ro[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const nw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function rw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Fr,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ g(Fr, { ...Me }),
        /* @__PURE__ */ g("span", { className: "reader-ink-dot", style: { background: jc(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ g(wa, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ g(wa, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ g(tw, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Xo(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: nw
  };
}
function ow() {
  const e = tt(), t = Zb(e.resetKey);
  Jb(t);
  const n = qb(t), r = q(() => rw(t, n), [t, n]);
  return Pt(r), null;
}
const sw = { id: "ink", title: "画笔", Component: ow }, aw = yo(() => import("./ReaderMarkdownPanel-DOKNRsSC.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), qc = { id: "markdown", label: "Markdown", short: "MD", Icon: wu, needsJob: !0 };
function iw() {
  const e = tt(), t = e.activePanel === qc.id;
  if (!Nc(t)) return null;
  const r = /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(aw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Po(r, e.panelHost) : r;
}
const cw = {
  id: "markdown",
  title: "Markdown",
  Component: iw,
  panels: [qc]
}, Vc = "reader-xref", so = "data-xref", gn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, lw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${gn})`), uw = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function ao(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function dw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function fw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function hw(e, t, n) {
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
function mw(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function pw(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = fw(r);
    if (s === "formula") {
      for (const v of a.matchAll(uw)) {
        const y = ao(v[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = lw.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = dw(i[1]), u = ao(i[2]), d = hw(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], p = new Map(e.map((v, y) => [v.itemId, y]));
    f.sort((v, y) => (p.get(v) ?? 0) - (p.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: mw(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const gw = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${gn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${gn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${gn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${gn})\s*[）)]`, "g"), kind: () => "equation" }
];
function yw(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of gw) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = ao(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function bw(e, t) {
  return yw(e, t).map((n) => ({ start: n.start, end: n.end, className: Vc, attrs: { [so]: n.key } }));
}
const ww = { figure: "图", table: "表", equation: "式" };
function Ta(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${ww[e.kind]} ${e.label}`;
}
const Ea = { figure: "图", table: "表", formula: "公式", text: "文字" }, vt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function vw(e, t, n) {
  const r = ct(e, t, n), o = r ? lt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = ic({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function kw(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = ct(u, t, n), f = d ? lt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = ic({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Sw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Tw(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Ew({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var _;
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? Tw(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(vt.indexOf(1)), p = vt[d], v = A(null), [y, m] = N(0);
  _e(() => {
    const x = v.current;
    if (!x) return;
    const E = () => m(x.clientWidth);
    E();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return I == null || I.observe(x), () => I == null ? void 0 : I.disconnect();
  }, []);
  const b = L((x) => {
    const E = l[u + x];
    E && a(E.itemId);
  }, [l, u, a]);
  D(() => {
    const x = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), b(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), b(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((I) => Math.min(vt.length - 1, I + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (E.key === "0")
        E.preventDefault(), f(vt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, b]), D(() => {
    const x = v.current;
    if (!x) return;
    const E = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f(($) => Math.max(0, Math.min(vt.length - 1, $ + (I.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", E, { passive: !1 }), () => x.removeEventListener("wheel", E);
  }, []);
  const w = A(null);
  if (!c) return null;
  const h = qe(c), k = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: vw(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, M = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, M * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), R = k.length ? Sw(Math.max(120, (y - S * (k.length - 1) - 32) / k.length), T, k.map((x) => x.where.aspect)) : 0, P = ((_ = k[0]) == null ? void 0 : _.where.page) ?? c.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ea[h] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          Ea[h] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ g(bo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ g(Eo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ g(yi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(ne, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(vt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === vt.length - 1, onClick: () => f((x) => Math.min(vt.length - 1, x + 1)), children: /* @__PURE__ */ g(bi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(bt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const E = v.current;
            !E || x.button !== 0 || (w.current = { x: x.clientX, y: x.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const E = v.current, I = w.current;
            !E || !I || (E.scrollLeft = I.left - (x.clientX - I.x), E.scrollTop = I.top - (x.clientY - I.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: k.length && y ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: x, pdf: E, where: I }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ g("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ g(Xc, { layout: s, pdf: E, where: I, cssWidth: R * p }) : /* @__PURE__ */ g(
              _n,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: I.page,
                region: I.fraction,
                cssWidth: R * p,
                label: `${x === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Xc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(_n, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ g(
          Fo,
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
const xw = 380, Mw = 320, zt = 8;
function Pw(e, t, n) {
  const r = Math.max(zt, Math.min(e.left, n.width - t.width - zt)), o = e.bottom + zt, s = o + t.height <= n.height - zt ? o : Math.max(zt, e.top - zt - t.height);
  return { left: r, top: s };
}
function Rw({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((p) => t.find((v) => v.itemId === p)).filter((p) => !!p);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of a) {
    const v = p === "translated" && !r.translated ? o : null, y = v ? r.source : r[p], m = y ? kw(s, n, p) : null;
    if (y && m) {
      i = { pdf: y, where: m, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(xw, Mw / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Pw(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: Ta(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(Xc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ g(_n, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Ta(e.target) })
  ] });
}
const Iw = 250;
function Aw(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Nw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function _w({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), [a, i] = N({ back: [], forward: [] }), c = A(a);
  c.current = a;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: p, primaryPane: v } = u.current;
    return Kt(p, v);
  }, []);
  D(() => {
    if (!e) return;
    const p = (h) => {
      var k, S;
      return (S = (k = h.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${Vc}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (h) => {
      var T;
      const k = p(h);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(so) || "");
      if (!S) return;
      const M = ((T = k.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const R = k.getBoundingClientRect();
        s({ target: S, pane: M, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, Iw);
    }, m = (h) => {
      const k = p(h);
      !k || k.contains(h.relatedTarget) || (v(), s(null));
    }, b = (h) => {
      var R, P;
      const k = p(h);
      if (!k || h.button !== 0 || h.metaKey || h.ctrlKey || h.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(so) || "");
      if (!S) return;
      h.preventDefault(), h.stopPropagation(), v(), s(null);
      const M = ((P = k.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((_) => Aw(_, T)), u.current.follow(S, M);
    }, w = () => {
      v(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = L((p) => {
    const v = d();
    if (!v) return !1;
    const y = Nw(c.current, v, p);
    if (!y) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return At(m, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const Lw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Cw() {
  const e = tt(), t = q(() => pw(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = _w({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => bw(a, t) : void 0,
    shortcuts: Lw
  }), [t]);
  return Pt(s), /* @__PURE__ */ C(Ee, { children: [
    o.preview ? /* @__PURE__ */ g(Rw, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ C(ne, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(vu, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const $w = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Cw }, xa = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Jc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Dw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Ow(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Pr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? Ow(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function st(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ma(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Fw(e) {
  return e.role === "reviewer" ? `审校${Pr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Pr(e.range)}` : `翻译${Pr(e.range)}`;
}
function zw(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Jc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Qe(l, r, u.map((d) => d.id), (d) => st(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = Qe(c, r, [l], (d) => st(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Qe({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: Fw(l) }, r, o, (p) => st(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Qe(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Qe(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => st(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(s, r, t.ok_ids, (f) => st(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => st(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Qe(s, r, o, (u) => st(u, n, `${Dw[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ma(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ma(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function Bw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Hw(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Uw = Jc, jw = 1800;
function Ww() {
  let e = xa, t = [];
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
      a && t.push(s), e = zw(e, s), o();
    },
    finish() {
      e = Bw(e), o();
    },
    reset(s = !0) {
      e = xa, s || (t = []), o();
    },
    recorded: () => t
  };
}
function Kw(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), jw) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Yc(e, t) {
  return $t(e.subscribe, () => e.get().pages[t]);
}
function qw(e) {
  return $t(e.subscribe, e.get);
}
function Vw({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => Ww(), [r]), s = $t(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [p, v] = N("");
  D(() => {
    n && v(r);
  }, [n, r]);
  const y = p === r;
  D(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), D(() => {
    if (!s || !t) return;
    const b = Ti();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (h) => l(new Map(h.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), D(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = L((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Kw(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const Xw = 58;
function Jw(e) {
  const [t, n] = N(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + Xw, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Yw({ trace: e, shellEl: t, total: n }) {
  const r = qw(e.store), o = Jw(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const v of Object.values(p.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Po(
    /* @__PURE__ */ C(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ C("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ g("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ g("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ g("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ g("span", { style: { width: `${c}%` } }) }),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ C(Ee, { children: [
              /* @__PURE__ */ C(ne, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(ku, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(ne, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(ne, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Gw = 45, Zw = 0.9;
function Qw() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function ev(e, t = !0) {
  const n = [...e], r = !t || Qw() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
  return D(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const v = c - i.current, y = Math.max(Gw, v / Zw);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * p))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Pa = {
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
function tv(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function nv({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = ev(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ g("del", { children: n.before }),
      /* @__PURE__ */ g("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ g("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ g("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function rv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(ne, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, s)) })
  ] });
}
function ov({ store: e, pageIdx: t }) {
  const n = Yc(e, t);
  if (!n) return null;
  const { done: r, active: o } = Hw(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${Uw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function sv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && tv(t) ? /* @__PURE__ */ g(nv, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ g(ne, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Pa.skipped} · ${t.note}` : Pa[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(rv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function av({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Yc(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(sv, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(ov, { store: e, pageIdx: o })
  ] });
}
function iv() {
  const e = tt(), t = q(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Vw({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Su,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ g(av, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return Pt(l), o && s ? /* @__PURE__ */ g(Yw, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const cv = { id: "translation-trace", title: "翻译过程", Component: iv }, mr = [sw, cw, cb, yb, $w, Ob, rb, cv, Wb];
function Jo(e = mr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function lv(e, t = mr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function uv(e) {
  const t = ut(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(Ee, { children: (e.tabs ?? Jo()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ g(c, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function dv(e) {
  const t = ut(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Jo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: p, onClick: v }) => /* @__PURE__ */ C(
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
          /* @__PURE__ */ g(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { className: "reader-assistant-dock-tab-label", children: l }),
          p ? /* @__PURE__ */ g("span", { className: "reader-assistant-dock-badge", children: p }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: a,
        children: /* @__PURE__ */ g(bt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function fv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function hv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function mv(e) {
  return e / 100 * window.innerHeight;
}
function pv(e) {
  return e / 100 * window.innerWidth;
}
function gv(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function yn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = gv(n);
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
      r = hv(t, o);
      break;
    }
    case "em": {
      r = fv(t, o);
      break;
    }
    case "vh": {
      r = mv(o);
      break;
    }
    case "vw": {
      r = pv(o);
      break;
    }
  }
  return r;
}
function He(e) {
  return parseFloat(e.toFixed(3));
}
function Gt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function io(e) {
  const { panels: t } = e, n = Gt({ group: e });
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
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = He(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = He(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = He(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = He(u / n * 100);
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
function Te(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function co(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? yv : bv
  );
}
function yv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function bv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Gc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Zc(e, t) {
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
function wv({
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
    const { x: i, y: c } = Zc(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Te(o, "No rect found"), o;
}
let Kn;
function vv() {
  return Kn === void 0 && (typeof matchMedia == "function" ? Kn = !!matchMedia("(pointer:coarse)").matches : Kn = !1), Kn;
}
function Qc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = co(
    n,
    Array.from(t.children).filter(Gc).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, p = [];
  {
    let v = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (v++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        v++;
        const m = r.find(
          (b) => b.element === y
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = y.getBoundingClientRect();
            let h;
            if (c) {
              const k = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (p.length) {
                case 0: {
                  h = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const M = p[0], T = wv({
                    orientation: n,
                    rects: [b, w],
                    targetRect: M.element.getBoundingClientRect()
                  });
                  h = [
                    M,
                    T === b ? S : k
                  ];
                  break;
                }
                default: {
                  h = p;
                  break;
                }
              }
            } else
              p.length ? h = p : h = [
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
            for (const k of h) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const M = vv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < M) {
                const R = M - S.width;
                S = new DOMRect(
                  S.x - R / 2,
                  S.y,
                  S.width + R,
                  S.height
                );
              }
              if (S.height < M) {
                const R = M - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - R / 2,
                  S.width,
                  S.height + R
                );
              }
              const T = v <= l || v > u;
              !i && !T && a.push({
                group: e,
                groupSize: Gt({ group: e }),
                panels: [f, m],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = m, p = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === y
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        c = !0;
  }
  return a;
}
var St;
class el {
  constructor() {
    ps(this, St, {});
  }
  addListener(t, n) {
    const r = rn(this, St)[t];
    return r === void 0 ? rn(this, St)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = rn(this, St)[t];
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
    gs(this, St, {});
  }
  removeListener(t, n) {
    const r = rn(this, St)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
St = new WeakMap();
let Vt = {
  cursorFlags: 0,
  state: "inactive"
};
const Yo = new el();
function _t() {
  return Vt;
}
function kv(e) {
  return Yo.addListener("change", e);
}
function Sv(e) {
  const t = Vt, n = { ...Vt };
  n.cursorFlags = e, Vt = n, Yo.emit("change", {
    prev: t,
    next: n
  });
}
function Xt(e) {
  const t = Vt;
  Vt = e, Yo.emit("change", {
    prev: t,
    next: e
  });
}
const Tv = (e) => e, Rr = () => {
}, tl = 1, nl = 2, rl = 4, ol = 8, Ra = 3, Ia = 12;
let qn;
function Aa() {
  return qn === void 0 && (qn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (qn = !0)), qn;
}
function Ev({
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
        if (e && Aa()) {
          const s = (e & tl) !== 0, a = (e & nl) !== 0, i = (e & rl) !== 0, c = (e & ol) !== 0;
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
    return Aa() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Na = /* @__PURE__ */ new WeakMap();
function Go(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Na.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = _t();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Ev({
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
  Na.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let it = /* @__PURE__ */ new Map();
const sl = new el();
function xv(e) {
  it = new Map(it), it.delete(e);
}
function _a(e, t) {
  for (const [n] of it)
    if (n.id === e)
      return n;
}
function Et(e, t) {
  for (const [n, r] of it)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Dt() {
  return it;
}
function Zo(e, t) {
  return sl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function yt(e, t, n) {
  const r = it.get(e);
  it = new Map(it), it.set(e, t), sl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function al(e) {
  const t = _t();
  let n = !1;
  switch (t.state) {
    case "active":
      Xt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Go(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Et(r.group.id, !0);
        yt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function La(e) {
  e.defaultPrevented || al(e.currentTarget);
}
function Mv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Zc(n, s.rect);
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
function Pv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Rv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Da(e),
    b: Da(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Te(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: $a(Ca(n.a)),
    b: $a(Ca(n.b))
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
const Iv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Av(e) {
  const t = getComputedStyle(il(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Nv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Av(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Iv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ca(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Te(n, "Missing node"), Nv(n)) return n;
  }
  return null;
}
function $a(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Da(e) {
  const t = [];
  for (; e; )
    t.push(e), e = il(e);
  return t;
}
function il(e) {
  const { parentNode: t } = e;
  return Pv(t) ? t.host : t;
}
function _v(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Lv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Gc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Rv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (_v(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Qo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Qc(o), a = Mv(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && Lv({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function Cv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function De(e, t, n = 0) {
  return Math.abs(He(e) - He(t)) <= n;
}
function at(e, t) {
  return De(e, t) ? 0 : e > t ? 1 : -1;
}
function jt({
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
  if (at(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      at(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = He(r), r;
}
function Pn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (De(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Te(u != null, "Invalid first pivot index"), Te(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, m = n[y];
        Te(
          m,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: h = 0
        } = m;
        if (w) {
          const k = i[y];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, b)) {
            const S = h - k;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const y = e < 0 ? u : d, m = n[y];
        Te(
          m,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: h = 0
        } = m;
        if (w) {
          const k = i[y];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, h)) {
            const S = k - b;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, m = n[y];
      Te(
        m,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: w, collapsedSize: h, minSize: k } = m;
      if (w && at(b, k) < 0)
        if (e > 0) {
          const S = k - h, M = S / 2, T = b + e;
          at(T, k) < 0 && (e = at(e, M) <= 0 ? 0 : S);
        } else {
          const S = k - h, M = 100 - S / 2, T = b - e;
          at(T, k) < 0 && (e = at(100 + e, M) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const h = i[m];
      Te(
        h != null,
        `Previous layout not found for panel index ${m}`
      );
      const k = jt({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: h,
        size: 100
      }) - h;
      if (b += k, m += y, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[y];
      Te(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const w = b - m, h = jt({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: w
      });
      if (!De(b, h) && (f += b - h, l[y] = h, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (Cv(c, l))
    return o;
  {
    const y = e < 0 ? d : u, m = i[y];
    Te(
      m != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = m + f, w = jt({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: m,
      size: b
    });
    if (l[y] = w, !De(w, b)) {
      let h = b - w, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = l[k];
        Te(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const M = S + h, T = jt({
          overrideDisabledPanels: a,
          panelConstraints: n[k],
          prevSize: S,
          size: M
        });
        if (De(S, T) || (h -= T - S, l[k] = T), De(h, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const p = Object.values(l).reduce(
    (y, m) => m + y,
    0
  );
  if (!De(p, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return l.reduce((y, m, b) => (y[v[b]] = m, y), {});
}
function Lt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || at(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Ct({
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
  if (!De(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Te(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Te(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Te(l != null, `No layout data found for index ${i}`);
    const u = jt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!De(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Te(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = jt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, De(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function cl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Dt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: v
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: p,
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
    const f = s(), p = l.findIndex((m) => m.id === t), v = p === 0, y = p === l.length - 1;
    if (y && c < f && (v || l.slice(0, p).every((m, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && De(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = l.slice(0, p).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: He(100 - m)
      };
    }
    return Pn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: v,
      separatorToPanels: y
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), b = Ct({
      layout: m,
      panelConstraints: d
    });
    Lt(v, b) || yt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: b,
      separatorToPanels: y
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      return c && De(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = Gt({ group: l }), f = yn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), p = He(f / d * 100);
      i(p);
    }
  };
}
function Oa(e) {
  if (e.defaultPrevented)
    return;
  const t = Dt();
  Qo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = cl({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Gn(e) {
  const t = Dt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function ll({
  groupId: e
}) {
  const t = () => {
    const n = Dt();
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
      } = t(), l = Ct({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Lt(i, l) || yt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Rt(e, t) {
  const n = Gn(e), r = Et(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Te(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Te(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = ll({ groupId: n.id }).getLayout(), c = Pn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Ct({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Lt(i, l) || yt(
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
function Fa(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Gn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Rt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Rt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Rt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Rt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Rt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Gn(t), o = Et(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Te(c, "Matching separator not found");
        const l = i.get(c);
        Te(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Te(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Rt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Gn(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Te(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Rt(t, -100);
        break;
      }
    }
}
function za(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Dt(), n = Qo(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), Xt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ul({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: p } = u, { disableCursor: v } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: h,
      groupSize: k,
      layout: S,
      separatorToPanels: M
    } = b;
    if (h && S && M) {
      const T = Pn({
        delta: y,
        initialLayout: m,
        panelConstraints: h,
        pivotIndices: l.panels.map((R) => p.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Lt(T, S)) {
        if (y !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? tl : nl;
              break;
            }
            case "vertical": {
              i |= y < 0 ? rl : ol;
              break;
            }
          }
      } else
        yt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: h,
          groupSize: k,
          layout: T,
          separatorToPanels: M
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Ra : c |= i & Ra, t.movementY === 0 ? c |= a & Ia : c |= i & Ia, Sv(c), Go(e);
}
function Ba(e) {
  const t = Dt(), n = _t();
  switch (n.state) {
    case "active":
      ul({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ha(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = _t(), n = Dt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Xt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = Et(s.group.id, !0);
          yt(s.group, a, {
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
      ul({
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
      const s = Qo(e, n);
      s.length === 0 ? t.state !== "inactive" && Xt({
        cursorFlags: 0,
        state: "inactive"
      }) : Xt({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Go(e.currentTarget);
      break;
    }
  }
}
function Ua(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (_t().state) {
      case "hover":
        Xt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ja(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || al(e.currentTarget) && e.preventDefault();
}
function Wa(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = He(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = He((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function $v(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Gt({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: He(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function Dv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Ov({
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
        const p = f / 100 * n, v = He(
          p / t * 100
        );
        i.set(d.id, v), o += v;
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
      u[d] = He(
        f / s * l
      );
    }
  else {
    const d = He(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function Fv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Bt = /* @__PURE__ */ new Map();
function zv(e) {
  let t = !0;
  Te(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((v) => {
    for (const y of v) {
      const { borderBoxSize: m, target: b } = y;
      if (b === e.element) {
        if (t) {
          const w = Gt({ group: e });
          if (w === 0)
            return;
          const h = Et(e.id);
          if (!h)
            return;
          const k = io(e), S = h.defaultLayoutDeferred ? Wa(k) : h.layout, M = Ov({
            group: e,
            nextGroupSize: w,
            prevGroupSize: h.groupSize,
            prevLayout: S
          }), T = Ct({
            layout: M,
            panelConstraints: k
          });
          if (!h.defaultLayoutDeferred && Lt(h.layout, T) && Dv(
            h.derivedPanelConstraints,
            k
          ) && h.groupSize === w)
            return;
          yt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: w,
            layout: T,
            separatorToPanels: h.separatorToPanels
          });
        }
      } else
        $v(e, b, m);
    }
  });
  s.observe(e.element), e.panels.forEach((v) => {
    Te(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && s.observe(v.element);
  });
  const a = Gt({ group: e }), i = io(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (Fv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Wa(i), d = Ct({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Bt.set(
    f,
    (Bt.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return Qc(e).forEach((v) => {
    v.separator && p.set(v.separator, v.panels);
  }), yt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((v) => {
    Te(
      !o.has(v.id),
      `Separator ids must be unique; id "${v.id}" was used more than once`
    ), o.add(v.id), v.element.addEventListener("keydown", Fa);
  }), Bt.get(f) === 1 && (f.addEventListener("contextmenu", La, !0), f.addEventListener("dblclick", Oa, !0), f.addEventListener("pointerdown", za, !0), f.addEventListener("pointerleave", Ba), f.addEventListener("pointermove", Ha), f.addEventListener("pointerout", Ua), f.addEventListener("pointerup", ja, !0)), function() {
    t = !1, Bt.set(
      f,
      Math.max(0, (Bt.get(f) ?? 0) - 1)
    ), xv(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", Fa);
    }), Bt.get(f) || (f.removeEventListener(
      "contextmenu",
      La,
      !0
    ), f.removeEventListener(
      "dblclick",
      Oa,
      !0
    ), f.removeEventListener(
      "pointerdown",
      za,
      !0
    ), f.removeEventListener("pointerleave", Ba), f.removeEventListener("pointermove", Ha), f.removeEventListener("pointerout", Ua), f.removeEventListener("pointerup", ja, !0)), s.disconnect();
  };
}
function Bv() {
  const [e, t] = N({}), n = L(() => t({}), []);
  return [e, n];
}
function es(e) {
  const t = ci();
  return `${e ?? t}`;
}
const Ot = typeof window < "u" ? _e : D;
function kn(e) {
  const t = A(e);
  return Ot(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ts(...e) {
  return kn((t) => {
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
function ns(e) {
  const t = A({ ...e });
  return Ot(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const dl = Qt(null);
function Hv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Tv
  });
  po(t, () => n.current, []), Ot(() => {
    Object.assign(
      n.current,
      ll({ groupId: e })
    );
  });
}
function fl({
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
  ...p
}) {
  const v = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = kn((x) => {
    Lt(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), m = kn(
    (x, E) => {
      Lt(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: E }));
    }
  ), b = es(i), w = A(null), [h, k] = Bv(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), M = ts(w, s);
  Hv(b, a);
  const T = kn(
    (x, E) => {
      const I = _t(), $ = _a(x), O = Et(x);
      if (O) {
        let W = !1;
        switch (I.state) {
          case "active": {
            W = I.hitRegions.some(
              (ae) => ae.group === $
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[E] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = ns({
    defaultLayout: n,
    disableCursor: r
  }), P = q(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (x) => {
        const E = S.current;
        return E.panels = co(u, [
          ...E.panels,
          x
        ]), k(), () => {
          E.panels = E.panels.filter(
            (I) => I !== x
          ), k();
        };
      },
      registerSeparator: (x) => {
        const E = S.current;
        return E.separators = co(u, [
          ...E.separators,
          x
        ]), k(), () => {
          E.separators = E.separators.filter(
            (I) => I !== x
          ), k();
        };
      },
      updatePanelProps: (x, { disabled: E }) => {
        const I = S.current.panels.find(
          (W) => W.id === x
        );
        I && (I.panelConstraints.disabled = E);
        const $ = _a(b), O = Et(b);
        $ && O && yt($, {
          ...O,
          derivedPanelConstraints: io($)
        });
      },
      updateSeparatorProps: (x, {
        disabled: E,
        disableDoubleClick: I
      }) => {
        const $ = S.current.separators.find(
          (O) => O.id === x
        );
        $ && ($.disabled = E, $.disableDoubleClick = I);
      }
    }),
    [T, b, k, u, R]
  ), _ = A(null);
  return Ot(() => {
    const x = w.current;
    if (x === null)
      return;
    const E = S.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      I = {};
      for (const pe of E.panels) {
        const me = R.defaultLayout[pe.id];
        me !== void 0 && (I[pe.id] = me);
      }
    }
    const $ = {
      disabled: !!o,
      element: x,
      id: b,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    _.current = $;
    const O = zv($), { defaultLayoutDeferred: W, derivedPanelConstraints: ae, layout: U } = Et($.id, !0);
    !W && ae.length > 0 && (y(U), m(U, !1));
    const Q = Zo(b, (pe) => {
      const { defaultLayoutDeferred: me, derivedPanelConstraints: H, layout: B } = pe.next;
      if (me || H.length === 0)
        return;
      const J = $.panels.map(({ id: ee }) => ee).join(",");
      $.mutableState.layouts[J] = B, H.forEach((ee) => {
        if (ee.collapsible) {
          const { layout: ge } = pe.prev ?? {};
          if (ge) {
            const ce = De(
              ee.collapsedSize,
              B[ee.panelId]
            ), ie = De(
              ee.collapsedSize,
              ge[ee.panelId]
            );
            ce && !ie && ($.mutableState.expandedPanelSizes[ee.panelId] = ge[ee.panelId]);
          }
        }
      });
      const G = _t().state !== "active";
      y(B), G && m(B, pe.isUserInteraction);
    });
    return () => {
      _.current = null, O(), Q();
    };
  }, [
    o,
    b,
    m,
    y,
    u,
    h,
    R
  ]), D(() => {
    const x = _.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(dl.Provider, { value: P, children: /* @__PURE__ */ g(
    "div",
    {
      ...p,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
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
fl.displayName = "Group";
function rs() {
  const e = xt(dl);
  return Te(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Uv(e, t) {
  const { id: n } = rs(), r = A({
    collapse: Rr,
    expand: Rr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Rr
  });
  po(t, () => r.current, []), Ot(() => {
    Object.assign(
      r.current,
      cl({ groupId: n, panelId: e })
    );
  });
}
function lo({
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
  style: p,
  ...v
}) {
  const y = !!c, m = es(c), b = ns({
    disabled: s
  }), w = A(null), h = ts(w, a), {
    getPanelStyles: k,
    id: S,
    orientation: M,
    registerPanel: T,
    updatePanelProps: R
  } = rs(), P = d !== null, _ = kn(
    ($, O, W) => {
      d == null || d($, c, W);
    }
  );
  Ot(() => {
    const $ = w.current;
    if ($ !== null) {
      const O = {
        element: $,
        id: m,
        idIsStable: y,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? _ : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: b.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return T(O);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    m,
    y,
    l,
    u,
    _,
    T,
    b
  ]), D(() => {
    R(m, { disabled: s });
  }, [s, m, R]), Uv(m, f);
  const x = () => {
    const $ = k(S, m);
    if ($)
      return JSON.stringify($);
  }, E = $t(
    ($) => Zo(S, $),
    x,
    x
  );
  let I;
  return E ? I = JSON.parse(E) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...v,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: h,
      style: {
        ...jv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...I
      },
      children: /* @__PURE__ */ g(
        "div",
        {
          className: t,
          style: {
            maxHeight: "100%",
            maxWidth: "100%",
            flexGrow: 1,
            overflow: "auto",
            ...p,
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
lo.displayName = "Panel";
const jv = {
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
function Wv({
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
    s = Ct({
      layout: Pn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Ct({
      layout: Pn({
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
function hl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = es(s), l = ns({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, p] = N("inactive"), [v, y] = N(!1), m = A(null), b = ts(m, o), {
    disableCursor: w,
    id: h,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: M
  } = rs(), T = k === "horizontal" ? "vertical" : "horizontal";
  Ot(() => {
    const _ = m.current;
    if (_ !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: _,
        id: c
      }, E = S(x), I = kv(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), $ = Zo(
        h,
        (O) => {
          const { derivedPanelConstraints: W, layout: ae, separatorToPanels: U } = O.next, Q = U.get(x);
          if (Q) {
            const pe = Q[0], me = Q.indexOf(pe);
            d(
              Wv({
                layout: ae,
                panelConstraints: W,
                panelId: pe.id,
                panelIndex: me
              })
            );
          }
        }
      );
      return () => {
        I(), $(), E();
      };
    }
  }, [h, c, S, l]), D(() => {
    M(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, M]);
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
        v ? P = "focus" : P = f;
    }
  return /* @__PURE__ */ g(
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
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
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
hl.displayName = "Separator";
const os = 30, ss = 65, Rn = 50, Kv = 100 - ss, qv = 100 - os;
function Vv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ss, Math.max(os, t)) : Rn;
}
function as(e) {
  return 100 - e;
}
function Ht(e) {
  return `${e}%`;
}
const is = "reader-document", In = "reader-assistant", ml = "retainpdf.reader.ai-split-layout.v1", Xv = {
  [is]: as(Rn),
  [In]: Rn
};
function cs(e) {
  const t = Vv(e == null ? void 0 : e[In]);
  return {
    [is]: as(t),
    [In]: t
  };
}
function Jv() {
  try {
    const e = JSON.parse(localStorage.getItem(ml) || "null");
    return cs(e);
  } catch {
    return Xv;
  }
}
function Yv(e) {
  try {
    localStorage.setItem(ml, JSON.stringify(cs(e)));
  } catch {
  }
}
function Ir(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = cs(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[In]}vw`
  );
}
function Gv() {
  const e = A(null), [t] = N(Jv);
  _e(() => {
    const o = e.current;
    return Ir(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Ir(e.current, o);
  }, []), r = L((o, s) => {
    Ir(e.current, o), s.isUserInteraction && Yv(o);
  }, []);
  return /* @__PURE__ */ C(
    fl,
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
        /* @__PURE__ */ g(
          lo,
          {
            id: is,
            defaultSize: Ht(as(Rn)),
            minSize: Ht(Kv),
            maxSize: Ht(qv)
          }
        ),
        /* @__PURE__ */ g(
          hl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          lo,
          {
            id: In,
            defaultSize: Ht(Rn),
            minSize: Ht(os),
            maxSize: Ht(ss)
          }
        )
      ]
    }
  );
}
function Zv({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (D(() => {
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
    n ? /* @__PURE__ */ g(ne, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ g(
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
function Qv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ g(Zv, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ C(Ee, { children: [
    e ? /* @__PURE__ */ g("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ g(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ g("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ g(ne, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function e0(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function t0() {
  const [e, t] = N(!1), n = ci(), r = A(null), o = Bo(), s = q(() => [...wh, ...ug(o)], [o]);
  return D(() => {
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
  }, [e]), D(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || e0(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((a) => !a),
        children: /* @__PURE__ */ g(Tu, { ...Me, "aria-hidden": !0 })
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
            /* @__PURE__ */ g("strong", { children: "快捷键" }),
            /* @__PURE__ */ g(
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
          /* @__PURE__ */ g("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ g("h3", { children: a.title }),
            /* @__PURE__ */ g("ul", { children: a.items.map((i) => /* @__PURE__ */ C("li", { children: [
              /* @__PURE__ */ g("kbd", { children: i.keys }),
              /* @__PURE__ */ g("span", { children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ g("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const n0 = ["source", "sideBySide", "translated"], r0 = { source: "", translated: "", sideBySide: "" };
function o0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Zn(e.sourceUrl), n = Zn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Bu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function s0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? o0(e) : r0,
    [e]
  ), o = q(
    () => n0.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = Zn(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? zu(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Hu(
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
        Uu(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const a0 = {
  source: fi,
  sideBySide: ko,
  translated: hi
}, i0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function c0(e) {
  const t = ut(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = s0(n), i = A(null);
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
  }, []), /* @__PURE__ */ C("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ C("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ g(Eu, { ...Me, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = ql[c], u = Zn(r[c]), d = s.has(c), f = !!u && !d, p = f ? "" : Vl(c, r), v = a0[c];
      return /* @__PURE__ */ C(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), a(c);
          },
          children: [
            /* @__PURE__ */ g(v, { ...Me, "aria-hidden": !0 }),
            /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
                i0[c],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ g("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const l0 = "retainpdf:reader:bookmarks:v1:", u0 = 200;
function ls() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function pl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${l0}${t}` : "";
}
function d0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Sn(e, t = ls()) {
  const n = pl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = d0(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const uo = /* @__PURE__ */ new Set();
function f0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return uo.add(n), () => {
    uo.delete(n);
  };
}
function fo(e, t, n) {
  const r = pl(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, u0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...uo]) s(e);
  return o;
}
function h0(e, t, n = "", { storage: r = ls(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Sn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? fo(e, s.filter((i) => i.page !== a), r) : fo(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function m0(e, t, n = ls()) {
  return fo(e, Sn(e, n).filter((r) => r.page !== t), n);
}
function p0(e, t) {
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
function gl(e, t) {
  const [n, r] = N(() => Sn(e));
  D(() => (r(Sn(e)), f0(e, () => r(Sn(e)))), [e]);
  const o = L((a) => {
    r(h0(e, a, p0(t, a)));
  }, [e, t]), s = L((a) => r(m0(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function g0({ filled: e }) {
  return /* @__PURE__ */ g(xu, { ...Me, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function y0({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: s } = gl(e, r);
  if (!e || n <= 0) return null;
  const a = Math.min(Math.max(t, 1), n), i = o.some((c) => c.page === a);
  return /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${a} 页的书签` : `给第 ${a} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => s(a),
      children: /* @__PURE__ */ g(g0, { filled: i })
    }
  ) });
}
function b0(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function w0(e) {
  var S;
  const t = ut(), n = ur(), { mode: r = "compare", modeControls: o } = e, s = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, a = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : Vd(s), f = u ? u.zoom > 0.86 : s > Di + 1e-3, p = u ? u.zoom < 3.99 : s < or - 1e-3, v = Ut(r, Wt()), y = u ? "恢复整本刚好放下" : v >= or ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, b] = N(!1), [w, h] = N(`${i}`);
  D(() => {
    m || h(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, m]);
  const k = () => {
    if (b(!1), !l || c <= 0)
      return;
    const M = Number(`${w}`.trim());
    l(Xi(M, c));
  };
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        y0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: "往前翻（←）", disabled: i <= 1, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ g(bo, { ...Me, "aria-hidden": !0 }) }) : null,
        m ? /* @__PURE__ */ C(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (M) => {
              M.preventDefault(), k();
            },
            children: [
              /* @__PURE__ */ g(
                "input",
                {
                  className: "reader-react-hud-page-input",
                  type: "text",
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  "aria-label": "跳转到页码",
                  value: w,
                  autoFocus: !0,
                  onChange: (M) => h(M.target.value.replace(/[^\d]/g, "")),
                  onBlur: k,
                  onKeyDown: (M) => {
                    M.key === "Escape" && (M.preventDefault(), b(!1), h(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
                "/ ",
                c || "—"
              ] })
            ]
          }
        ) : /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-page reader-react-hud-page-btn",
            "aria-label": c > 0 ? `跳转页码，当前第 ${i} 页，共 ${c} 页` : "页码",
            title: c > 0 ? "点击输入页码跳转" : void 0,
            disabled: !l || c <= 0,
            onClick: () => {
              !l || c <= 0 || (h(`${i}`), b(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: "往后翻（→）", disabled: u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ g(Eo, { ...Me, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : b0(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(ko, { ...Me, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ g(Mu, { ...Me, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(Pu, { ...Me, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : a(xn(s, -1)),
            children: /* @__PURE__ */ g(yi, { ...Me, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ C(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${y}`,
            title: y,
            onClick: () => u ? u.onZoomReset() : a(v),
            children: [
              d,
              "%"
            ]
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !p,
            onClick: () => u ? u.onZoom(1) : a(xn(s, 1)),
            children: /* @__PURE__ */ g(bi, { ...Me, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(t0, {}) })
    ] })
  ] });
}
function Ka(e) {
  var t, n;
  return Hi(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function v0(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Ka(Ue(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ka(Ue(e))
    });
  }, [e]), D(() => {
    t.scope === e && nn(t.scope, {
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
const ho = "download-toast";
function k0({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ g("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ g("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ g("div", { className: "download-toast-track", children: /* @__PURE__ */ g("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ g("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function S0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Or.dismiss(ho);
    return;
  }
  Or.custom(
    () => /* @__PURE__ */ g(k0, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: ho, duration: 1 / 0 }
  );
}
function T0() {
  const e = L((t) => {
    t && (t.setState = S0, t.hide = () => Or.dismiss(ho));
  }, []);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(ru, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const qa = { itemId: null, origin: null };
function E0() {
  let e = qa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? qa : { itemId: n, origin: r };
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
const Va = ["ask"];
function x0(e) {
  const t = (n) => {
    const r = Va.indexOf(n.id);
    return r < 0 ? Va.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function mo({
  place: e,
  active: t = null,
  extensions: n = mr,
  without: r,
  off: o
}) {
  const s = e === "side" ? x0(n) : n, [a, i] = N(null), c = Bo(), l = (v) => {
    var y;
    return (((y = c.find((m) => m.id === v)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((m) => (m.place ?? "side") === e && !(r != null && r.includes(m.key)));
  }, u = () => i(null), d = (() => {
    if (!a) return null;
    for (const { id: v } of s)
      for (const y of l(v)) {
        if (`${v}:${y.key}:popup` === a && y.popup) return y.popup(u);
        if (`${v}:${y.key}:dropdown` === a && y.dropdown) return y.dropdown(u);
      }
    return null;
  })(), f = A(null);
  D(() => {
    if (!a) return;
    const v = (m) => {
      var b;
      (b = f.current) != null && b.contains(m.target) || u();
    }, y = (m) => {
      m.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", y);
    };
  }, [a]);
  const p = s.map((v) => {
    const y = l(v.id), m = e === "side" ? Jo([v]) : [];
    return !y.length && !m.length ? null : /* @__PURE__ */ C(ar, { children: [
      y.map((b) => {
        const w = `${v.id}:${b.key}`, h = b.Icon;
        return /* @__PURE__ */ C("span", { className: "reader-bar-tool-group", "data-has-dropdown": b.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            ne,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": b.label,
              title: (o == null ? void 0 : o[b.key]) ?? (b.title || b.label),
              disabled: !!(o != null && o[b.key]),
              "aria-pressed": !!b.pressed || a === `${w}:popup`,
              "aria-expanded": b.popup ? a === `${w}:popup` : void 0,
              "data-bar-tool": b.key,
              onClick: () => {
                var k;
                if (b.popup) {
                  i((S) => S === `${w}:popup` ? null : `${w}:popup`);
                  return;
                }
                (k = b.onClick) == null || k.call(b), u();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Qn, { ...Os, "aria-hidden": !0 }) : b.mark ?? /* @__PURE__ */ g(h, { ...Me, "aria-hidden": !0 })
            }
          ),
          b.dropdown ? /* @__PURE__ */ g(
            ne,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${b.label}：选项`,
              title: `${b.label}的选项`,
              "aria-expanded": a === `${w}:dropdown`,
              "data-bar-tool-caret": b.key,
              onClick: () => i((k) => k === `${w}:dropdown` ? null : `${w}:dropdown`),
              children: /* @__PURE__ */ g(Qn, { ...Os, "aria-hidden": !0 })
            }
          ) : null
        ] }, w);
      }),
      m.length ? /* @__PURE__ */ g(uv, { active: t, tabs: m }) : null
    ] }, v.id);
  }).filter(Boolean);
  return p.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    p,
    d ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const Xa = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, M0 = [];
function P0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ C(ne, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(wi, { ...Me, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function R0({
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
  const p = ((R = ut()) == null ? void 0 : R.regions) ?? M0, v = q(() => qh(p, a), [p, a]), [y, m] = N(-1);
  D(() => m(-1), [a]);
  const b = A(null), w = A(null), h = A(n);
  h.current = n, D(() => {
    if (c) return;
    const P = (x) => {
      var I, $;
      const E = x.target;
      !E || (I = w.current) != null && I.contains(E) || ($ = E.closest) != null && $.call(E, ".reader-finder-toggles, [data-finder-toggle]") || h.current();
    }, _ = (x) => {
      x.key === "Escape" && h.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", _), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", _);
    };
  }, [c]);
  const k = A(null);
  D(() => {
    var P;
    e === "search" && ((P = b.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, _, x;
    e === "search" && y >= 0 && ((x = (_ = (P = k.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : _.scrollIntoView) == null || x.call(_, { block: "nearest" }));
  }, [e, y]);
  const S = (P) => {
    const _ = v[P];
    _ && (m(P), r(_.itemId));
  }, M = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = M.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Xa[T]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: M.map((P) => /* @__PURE__ */ C(ne, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        Xa[P],
        P === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ g(ne, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(bt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          Mo,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              sc(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(Vh(y, v.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: k, className: "reader-finder-list", children: v.map((P, _) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(ne, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": _ === y ? "true" : void 0, onClick: () => S(_), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ g("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
function yl(e, t = []) {
  for (const n of e)
    t.push(n), yl(n.children, t);
  return t;
}
const I0 = 24, dn = 28, Ja = 15;
function bl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function A0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: yl(o.children).map((s) => ({ id: s.id, title: s.title, page: s.page, depth: s.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, s = n[n.length - 1];
    r.level > 1 && s ? s.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function N0(e, t) {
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
function _0(e, t) {
  const n = bl(e) > I0, r = Math.max(1, Math.ceil(e.length / dn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= dn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(dn / 2)), o.length - dn);
  return o.slice(a, a + dn);
}
function L0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const C0 = [];
function Ya({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var _, x;
  const a = ((_ = ut()) == null ? void 0 : _.regions) ?? C0, i = ((x = ur()) == null ? void 0 : x.currentPage) ?? 1, c = q(() => A0(e, jh(a)), [e, a]), l = q(() => N0(c, i), [c, i]), u = q(() => _0(c, l), [c, l]), d = bl(c), [f, p] = N(""), v = q(() => L0(c, f), [c, f]), [y, m] = N(() => /* @__PURE__ */ new Set()), b = A(null), w = A(!1), h = () => {
    l.chapterId && !y.has(l.chapterId) && m((E) => new Set(E).add(l.chapterId)), w.current = !0;
  };
  if (D(() => {
    (r || o) && h();
  }, [r, o]), _e(() => {
    var E, I, $;
    w.current && (w.current = !1, ($ = (I = (E = b.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || $.call(I, { block: "center" }));
  }), !c.length) return null;
  const k = (E) => m((I) => {
    const $ = new Set(I);
    return $.has(E) ? $.delete(E) : $.add(E), $;
  }), S = (E, I) => {
    m(($) => $.has(I) ? $ : new Set($).add(I)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, M = !!f.trim(), T = (E, I) => /* @__PURE__ */ C(
    ne,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, I),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", P = /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(ne, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ g(Ru, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(di, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ja ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(wi, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        Mo,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => p(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? p("") : (E.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ g(ne, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ g(bt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: b, children: v.length ? v.map((E) => {
      const I = M || y.has(E.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ g(
            ne,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${E.title}」`,
              onClick: () => k(E.id),
              children: I ? /* @__PURE__ */ g(Qn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(Eo, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        I ? E.children.map(($) => /* @__PURE__ */ g("div", { children: T($, E.id) }, $.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: P }) : /* @__PURE__ */ C(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : h,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && h();
      },
      children: [
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= Ja ? "true" : void 0, children: P })
      ]
    }
  );
}
function $0({ active: e }) {
  return /* @__PURE__ */ C("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(mo, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(c0, {})
  ] });
}
function D0(e) {
  const [t, n] = N([]);
  return D(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = et().loadIssues;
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
function O0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const F0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, z0 = ["failed", "content", "layout"];
function B0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function H0(e, t, n) {
  const r = D0(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = L((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || B0(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, v = O0(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), p(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function U0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function j0(e) {
  var r, o;
  if (e.shiftKey || U0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ci}`)) && !Mn(t)) return null;
  const n = Number((o = (r = Ko(e).target) == null ? void 0 : r.closest(`[${Pe}]`)) == null ? void 0 : o.getAttribute(Pe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function W0({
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
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ C("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ g("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ C(
      ne,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.hint,
        onClick: () => {
          c.onSelect(), t();
        },
        children: [
          c.label,
          c.hint ? /* @__PURE__ */ g("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ g(ar, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function K0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
      ne,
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
const wl = "retainpdf:reader:doc-theme:v1", Ga = "data-reader-doc";
function vl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function q0(e = vl()) {
  try {
    return (e == null ? void 0 : e.getItem(wl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function V0(e, t = vl()) {
  try {
    t == null || t.setItem(wl, e);
  } catch {
  }
}
function Za(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ga, "dark") : t.removeAttribute(Ga));
}
function X0() {
  const [e, t] = N(() => q0());
  D(() => {
    Za(e);
  }, [e]), D(() => () => Za("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return V0(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function J0({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = gl(e, t);
  return s.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
      ne,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ g("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ g(ne, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function Y0({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    z0.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          F0[o],
          /* @__PURE__ */ g("span", { children: s.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(ne, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ g("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
            "第 ",
            a.page,
            " 页"
          ] }),
          a.detail ? /* @__PURE__ */ g("span", { className: "reader-issues-detail", children: a.detail }) : null
        ] }) }, `${a.kind}:${a.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function G0(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function Z0(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Q0({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = G0(t, s.page);
      return /* @__PURE__ */ g("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        ne,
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
                Z0(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function ek({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, v = ut(), y = ur(), m = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ g(Ee, { children: s ? /* @__PURE__ */ g(
    R0,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ g(
        J0,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: m,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        Q0,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ g(Y0, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function tk({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ g(Ee, { children: n ? /* @__PURE__ */ g(
    Ew,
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
function nk(e) {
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
const rk = 720;
function ok(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= rk;
}
function sk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function ak(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = nk({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = oh({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  D(() => {
    s(!1);
  }, [e.viewStateKey]), D(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return D(() => {
    d.current !== e.viewStateKey && ih({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function ik(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = sh(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && ch({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = q(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function ck() {
  const [e] = N(rg), t = hg(e), n = cg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function lk(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function uk(e, t, {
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
  translatedPane: p,
  panelHost: v = null,
  goToPage: y
}) {
  const { session: m, panes: b } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const h = L(() => w.current, []), k = q(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    title: m.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: b.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: v,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: h,
    translatedPane: p
  }), [
    m.documentId,
    m.jobId,
    m.title,
    n,
    m.regions,
    m.readerMetadata,
    r,
    b.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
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
    v,
    p
  ]), { contributionStore: S, contributions: M, reserveRight: T } = t, R = q(() => og(M), [M]), P = q(() => lg(M), [M]), _ = q(() => ig(M), [M]), x = q(() => sg(M), [M]), E = ag(M);
  return { readerApi: k, contributionStore: S, contributions: M, pageLayers: R, compareVersion: P, textMarks: _, menuSections: x, pointerTakenId: E, reserveRight: T };
}
function dk() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const fk = "这本书正在处理（翻译或排版），处理完才能改。", hk = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function mk({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = dk(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Yh(a), l = !t || En(t), u = nm(n), [d, f] = N(""), [p, v] = N(null), [y, m] = N(() => /* @__PURE__ */ new Map()), [b, w] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [h, k] = N(() => /* @__PURE__ */ new Map()), [S, M] = N({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), T.drafts.clear(), T.generation.current = null, k(/* @__PURE__ */ new Map()), M({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || c || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((W) => {
      O || f(`${W || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, c, s, a]), D(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let O = !1;
    return s.fetchRevisions(d).then((W) => {
      O || m(rm(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const R = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        R || M({ phase: "running", seenActive: !0 });
        return;
      }
      R && M(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, l, t]);
  const P = q(() => {
    const O = new Map(y);
    if (b.renderedAt === u)
      for (const [W, ae] of b.edits) O.set(W, ae);
    return O;
  }, [y, b, u]), _ = L((O) => {
    const W = `${O || ""}`.trim();
    W && v({ itemId: W, page: Gh(W) });
  }, []), x = L(() => v(null), []), E = L((O, W) => {
    w((ae) => {
      const U = new Map(ae.renderedAt === u ? ae.edits : []);
      return U.set(O, W), { renderedAt: u, edits: U };
    }), k((ae) => new Map(ae).set(O, (ae.get(O) || 0) + 1));
  }, [u]), I = L(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      M({ phase: "submitting" });
      try {
        await s.rerender(a), M({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        M({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), $ = c ? hk : !l || S.phase === "running" || S.phase === "submitting" ? fk : "";
  return q(() => ({
    available: i,
    blockedReason: $,
    port: s,
    ownerJobId: d,
    target: p,
    select: _,
    close: x,
    memory: T,
    pendingEdits: P,
    savedCounts: h,
    markSaved: E,
    rerender: S,
    startRerender: I
  }), [i, $, s, d, p, _, x, T, P, h, E, S, I]);
}
function pk(e, t) {
  D(() => {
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
function gk(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = mk({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = L((f, p) => {
    tc(c, f) && (t === "source" && i("compare"), p != null && p.trim() && l.set(f, p), a(f));
  }, [c, a, t, i, l]);
  pk(s.available ? u : null, n);
  const d = q(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, v] of s.savedCounts) f.set(p, (f.get(p) || 0) + v);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const yk = "reader-finder-input";
function bk(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function wk(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!bk(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(yk) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const kl = "retainpdf.reader.sidebar.v1", vk = ["search", "bookmarks", "visited", "issues"], kk = 900;
function Sk() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(kl)) || "{}");
    return { tab: vk.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Tk(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(kl, JSON.stringify(e));
  } catch {
  }
}
function Ek() {
  const e = `(min-width: ${kk}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return D(() => {
    var s;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (s = r.addEventListener) == null || s.call(r, "change", o), () => {
      var a;
      return (a = r.removeEventListener) == null ? void 0 : a.call(r, "change", o);
    };
  }, [e]), t;
}
function xk(e, t) {
  const [n] = N(Sk), [r, o] = N(null), [s, a] = N(n.tab), c = Ek(), l = L((M) => {
    o(M), M && a(M);
  }, []);
  D(() => {
    Tk({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((M) => M ? null : s), [s]), d = L((M) => {
    o((T) => T === M ? null : M), a(M);
  }, []), [f, p] = N(""), [v, y] = N("");
  D(() => {
    const M = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(M), M ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [m, b] = N(0), w = L(() => {
    l("search"), b((M) => M + 1);
  }, [l]);
  wk(w);
  const h = L(() => {
    c || o(null);
  }, [c]), k = L((M) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: M }), h();
  }, [e.jumpToAnchor, h, t]), S = L((M) => {
    t == null || t("书签"), e.goToPage(M), h();
  }, [e.goToPage, h, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: p,
    findTerm: v,
    findFocus: m,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const Mk = 1500, Pk = 30, Rk = 450, Qa = { back: [], forward: [], visited: [] };
function Sl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Pk);
}
function Ik(e, t, n) {
  const r = Sl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Ak(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Nk(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function _k({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(Qa), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  D(() => {
    o(Qa), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => Kt(s.current.shellEl, s.current.pane), []), u = L((y) => At(s.current.shellEl, y, "auto", s.current.pane), []), d = L((y) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const b = Date.now(), w = b - a.current < Mk;
    a.current = b, o((h) => Ik(h, { ...m, at: b, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const h = l();
      h && !i.current && o((k) => ({ ...k, visited: Sl(k.visited, { ...h, at: Date.now(), source: y }) }));
    }, Rk);
  }, [l]), f = L((y, m) => (...b) => {
    d(y), m(...b);
  }, [d]), p = L((y) => {
    const m = l();
    if (!m) return !1;
    const b = Ak(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [l, u]);
  D(() => {
    const y = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || Nk(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [p]);
  const v = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: l, restore: u, pause: v };
}
const Lk = 250, Ck = 6, $k = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Dk(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: b } = a;
      a = null;
      let w = 0;
      const h = () => {
        if (!r.current.restore(m) && w < 6) {
          w += 1, requestAnimationFrame(h);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      h(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var w, h;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (h = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : h.call(w, $k);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: b }, l(), o = window.setTimeout(() => {
        var M, T;
        o = null;
        const k = r.current.here();
        if (!s || !k) return;
        const S = r.current.pause();
        a = { from: k, release: S }, n(k.page), (T = (M = window.getSelection) == null ? void 0 : M.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, Lk));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > Ck && (l(), s = null);
    }, p = () => {
      a ? u() : (l(), s = null);
    }, v = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, y = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", v, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function Ok({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Fk(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Fi(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function zk(e, t) {
  return t === null || e !== t;
}
function Bk(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ue(e.viewStateKey), a = Fk({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Wt()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      zk(e.mode, o.current) && (o.current = null, nn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Hk = [];
function Uk(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((m, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: m } }));
  }, []), a = q(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : Hk;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = L((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, l((w) => w + 1);
  }, []), [d, f] = N(null), p = L((m) => f(m), []), v = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = q(() => {
    const m = (b, w) => {
      const h = i.current[b];
      return h && h.url === w ? h.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: v, zoomDocuments: y };
}
function Tl() {
  const e = Bo();
  return q(() => {
    var n, r, o;
    const t = e.flatMap(({ contribution: s }) => s.book ?? []);
    return {
      ink: ((n = t.find((s) => s.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((s) => s.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((s) => s.notes)) == null ? void 0 : o.notes) ?? null,
      paint: (s, a) => t.flatMap((i) => {
        var c;
        return [...((c = i.paint) == null ? void 0 : c.call(i, s, a)) ?? []];
      })
    };
  }, [e]);
}
const jk = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Wk({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s }) {
  const { ink: a, notes: i } = Tl();
  return a ? /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ g(Uc, { ink: a, titles: jk }),
    t || !i ? null : /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ g(So, { ...Me, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ g(gi, { ...Me, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ g(Iu, { ...Me, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ g(Au, { ...Me, "aria-hidden": !0 }) })
  ] }) : null;
}
const Kk = 120, ei = 12, qk = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Vn(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function Vk(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ei && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ei) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Vn(t, o, e.top) || Vn(t, o, e.bottom) || Vn(t, e.left, s) || Vn(t, e.right, s)) return !0;
  }
  return !1;
}
function Xk(e, t, n) {
  const r = () => e.querySelectorAll(qk);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, Vk(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, Kk));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const Jk = 5, Ar = [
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
];
function Yk({ stage: e, ink: t, lit: n, onLamp: r, pad: o, sheet: s, onSheet: a, onFrame: i }) {
  const c = A(null), l = A(null), u = s ? "pad" : hr(t);
  D(() => {
    const h = () => {
      var S, M;
      const k = new Map((((S = e.current) == null ? void 0 : S.desk.spots()) ?? []).map((T) => [T.key, T]));
      for (const T of ((M = c.current) == null ? void 0 : M.querySelectorAll("[data-desk]")) ?? []) {
        const R = k.get(T.dataset.desk ?? "");
        if (T.hidden = !R, !R) continue;
        const P = `translate(${(R.x - R.w / 2).toFixed(1)}px, ${(R.y - R.h / 2).toFixed(1)}px) rotate(${R.turn.toFixed(3)}rad)`;
        T.style.transform !== P && Object.assign(T.style, { transform: P, width: `${R.w.toFixed(1)}px`, height: `${R.h.toFixed(1)}px` });
      }
    };
    return h(), i(h);
  }, [i, e, o]), D(() => {
    var h;
    return (h = e.current) == null ? void 0 : h.desk.lay(o);
  }, [e, o]), D(() => {
    var h, k;
    (h = e.current) == null || h.desk.hold(u), (t == null ? void 0 : t.tool) === "pen" && u !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, u, t]), D(() => {
    const h = () => {
      var P;
      const S = c.current;
      if (!S) return;
      const [M, T, R] = no("var(--bg)", S);
      (P = e.current) == null || P.desk.dress(Object.fromEntries(fr.map((_) => [_, no(`var(--${_})`, S)])), M + T + R < 300);
    };
    h();
    const k = new MutationObserver(h);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
  }, [e]);
  const d = (h) => {
    if (h === "lamp" || h === "shade") {
      r();
      return;
    }
    if (h === "pad") {
      a(!s);
      return;
    }
    a(!1), t && Bc(t, h === "cup" ? null : h);
  }, f = (h) => {
    const k = c.current.getBoundingClientRect();
    return [h.clientX - k.left, h.clientY - k.top];
  }, p = (h) => (k) => {
    var P;
    const S = (P = e.current) == null ? void 0 : P.desk;
    if (k.button > 0 || !S) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [M, T] = f(k), R = S.footOf(h);
    l.current = { thing: h, x: M, y: T, dx: R[0] - M, dy: R[1] - T, moved: !1 };
  }, v = (h) => {
    var T, R, P;
    const k = l.current, [S, M] = f(h);
    if (!k || !h.buttons) {
      const _ = b(h.currentTarget.dataset.desk ?? "", [S, M]);
      h.currentTarget.title = w(_), (T = e.current) == null || T.desk.hover(_);
      return;
    }
    !k.moved && Math.hypot(S - k.x, M - k.y) < Jk || (k.moved = !0, (R = c.current) == null || R.setAttribute("data-dragging", "true"), (P = e.current) == null || P.desk.drag(k.thing, S + k.dx, M + k.dy));
  }, y = () => {
    var h, k, S;
    (h = c.current) == null || h.removeAttribute("data-dragging"), (k = l.current) != null && k.moved && ((S = e.current) == null || S.desk.settle(l.current.thing));
  }, m = (h) => () => {
    const k = l.current;
    l.current = null, k != null && k.moved || d(k ? b(h, [k.x, k.y]) : h);
  }, b = (h, [k, S]) => {
    var M, T;
    return ((M = Ar.find((R) => R.key === h)) == null ? void 0 : M.thing) === "cup" ? ((T = e.current) == null ? void 0 : T.desk.penAt(k, S)) ?? h : h;
  }, w = (h) => {
    var k;
    return h === "lamp" || h === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : u && (h === u || h === "cup") ? "放回去（Esc）" : ((k = Ar.find((S) => S.key === h)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ g("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Ar.filter(({ thing: h }) => h === "pad" ? o : t || h === "lamp").map(({ key: h, thing: k, label: S }) => /* @__PURE__ */ g(
    ne,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": h,
      "aria-label": S || void 0,
      "aria-hidden": S ? void 0 : !0,
      tabIndex: S ? void 0 : -1,
      "aria-pressed": k === "lamp" ? n : h === "cup" ? void 0 : u === h,
      title: w(h),
      onPointerDown: p(k),
      onPointerMove: v,
      onPointerUp: y,
      onPointerCancel: y,
      onPointerLeave: () => {
        var T;
        return (T = e.current) == null ? void 0 : T.desk.hover(null);
      },
      onClick: m(h)
    },
    h
  )) });
}
const Oe = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Xn = 0.03, Gk = 5e-3, Nr = { wide: 0.03, high: 0.034 }, El = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', us = (e) => !e.source && !e.anchor.selectedText, Zk = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function xl(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const Qk = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Ml(e, t, n = (Oe.wide - 2 * Oe.pad) / Oe.font, r = Oe.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(Qk) ?? []) {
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
const An = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Pl(e, t, n) {
  const r = (2 * Oe.pad + Math.max(Oe.minLines, t) * Oe.font * Oe.line) / n, o = e ?? { x: 1 - Oe.wide / 2 - 0.02, y: 0.04 };
  return { x: An(o.x - Oe.wide / 2, 0, 1 - Oe.wide), y: An(o.y, 0, 1 - r), w: Oe.wide, h: r };
}
function Rl(e, t, n) {
  const r = Nr.high / t;
  return { x: n ? 1 - Nr.wide : 0, y: An(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Nr.wide, h: r };
}
function eS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!us(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Rl(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = Ml(xl(u.body), o), v = Pl(d ? a : u.anchor.point, p.length, n), y = c(u.id), m = y > 0 ? { up: y, box: { ...v, h: Math.max(Gk / n, v.h * Math.cos(y * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - Xn, y: v.y + v.h - Xn / n, w: Xn, h: Xn / n } };
    l.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function tS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function nS({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function rS(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: An(e.x, 0, 1), y: An(e.y, 0, 1) },
    selectedText: ""
  };
}
let Jn;
const Yn = /* @__PURE__ */ new Map();
function Il(e) {
  const t = Yn.get(e);
  if (t !== void 0) return t;
  if (Jn ?? (Jn = document.createElement("canvas").getContext("2d")), !Jn) return [...e].length;
  Jn.font = `100px ${El}`;
  const n = Jn.measureText(e).width / 100;
  return Yn.size > 5e3 && Yn.clear(), Yn.set(e, n), n;
}
const ti = 900;
class oS {
  constructor(t, n, r) {
    ot(this, "pages", /* @__PURE__ */ new Map());
    ot(this, "wanted", "");
    ot(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (ti + 40)}px`, s.pieces = aS(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = ti / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Pe, `${t}`), s.setAttribute(xe, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Tn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: iS(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = sS(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function sS(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function ni(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function aS(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function iS(e, t) {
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
const cS = 420, _r = 3, ri = 9, lS = 34;
class uS {
  constructor(t, n, r, o) {
    ot(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ot(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ot(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ot(this, "touch", !1);
    ot(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const f = this.doing.kind === "maybe" ? this.doing.down : null, p = this.doing.kind === "draw";
      if (this.doing.kind !== "maybe" && !p || (this.drop(), p)) return;
      f && this.stage.pointerDown(f), this.stage.pointerDown(t);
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
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      fn(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      fn(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || nS(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (fn(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Lr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: ro[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = fn(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), cS)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > _r && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? _r : ri)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? _r : ri;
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
        s.points = Kc(s.points, oi(r.x), oi(r.y)), this.changed();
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
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: s, pane: a } = this.tools(), i = o && (s == null ? void 0 : s.at(o.page, a, o.x, o.y));
      if (r || n.quiet || i) return;
      this.stage.pointerDown(n.down), this.stage.pointerUp(t);
      return;
    }
    if (this.doing = null, n.kind === "stick" || n.kind === "note" || n.kind === "idle") {
      this.dragged = !0;
      const { notes: o } = this.tools();
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o[n.flip ? "flip" : "open"](n.note.id));
      const s = n.kind === "stick" && !r ? this.stage.spotAt(t.clientX, t.clientY) : null;
      s && (o == null || o.stick(s));
      return;
    }
    if (n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && fn();
    }
    n.kind === "draw" && this.finishStroke(!r), n.kind === "erase" && this.finishErase(n), this.changed();
  }
  /** 离开书本、换了书：手里的都放下。 */
  drop() {
    var t, n, r;
    ((t = this.doing) == null ? void 0 : t.kind) === "maybe" && clearTimeout(this.doing.timer), ((n = this.doing) == null ? void 0 : n.kind) === "note" && ((r = this.tools().notes) == null || r.drag(null)), this.doing = null, this.live && (this.live = null, this.changed());
  }
  /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
  hover(t) {
    const { stage: n } = this, { style: r } = n.app.canvas, { ink: o, marker: s, pane: a, notes: i } = this.tools(), c = !!(o != null && o.tool || i != null && i.sheet);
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = s != null && s.at(l.page, a, l.x, l.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Lr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = ni(s.start, n.from.start) ? s.start : n.from.start, i = ni(n.from.end, s.end) ? s.end : n.from.end;
    Lr(a, i);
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
      const p = l.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const m = y.getBoundingClientRect().left || p.right, b = this.stage.pointOf(f.page, (m - v.left) / f.width, ((l === s ? p.top : p.bottom) - v.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < lS) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Wc(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const oi = (e) => Math.min(1, Math.max(0, e));
function Lr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function fn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const dS = 206, Jt = 10, Al = 60;
function fS({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const p = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(p);
  }, [c, a, l]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === qt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ g(mS, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ g(hS, { ...f, sheet: us(u), children: /* @__PURE__ */ g(Ec, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Nl(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Pl(t.point, n, o) : Rl(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const sr = (e, t, n) => Math.max(t, Math.min(e, n));
function hS({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return _e(() => {
    const a = () => {
      const l = s.current, u = Nl(e.current, t, Oe.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${sr(p, Jt, d.clientWidth - l.offsetWidth - Jt)}px`, l.style.top = `${sr(u.y, Jt, d.clientHeight - l.offsetHeight - Al)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const c = n(a);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ g("div", { ref: s, className: "reader-book-note", children: o });
}
function mS({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), p = A(!1), v = A(r);
  v.current = r;
  const y = A({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: h, state: k } = y.current, S = h.trim();
    try {
      if (!r && S) {
        let { id: M } = await k.create(t, S);
        s.push({ undo: () => k.drop(M), redo: async () => {
          ({ id: M } = await k.create(t, S));
        } });
      } else r && !S ? await k.remove(r.id) : r && S !== r.body && await k.updateBody(r.id, S);
      p.current || k.close();
    } catch {
      f.current = !1;
    }
  }, b = A(m);
  b.current = m;
  const w = A(!1);
  return D(() => {
    a ? w.current = !0 : w.current && b.current();
  }, [a]), D(() => (p.current = !1, () => {
    var h;
    p.current = !0, y.current.text.trim() !== (((h = v.current) == null ? void 0 : h.body) ?? "") && b.current();
  }), []), _e(() => {
    const h = l.current;
    h && (h.style.height = "0", h.style.height = `${h.scrollHeight}px`);
  }, [u]), _e(() => {
    const h = Ml(xl((r == null ? void 0 : r.body) ?? ""), Il).length;
    let k = !0;
    const S = () => {
      var I, $, O;
      const R = c.current, P = R == null ? void 0 : R.parentElement, _ = Nl(e.current, t, h, !0);
      if (!R || !P || (R.style.visibility = _ ? "" : "hidden", !_)) return;
      const x = Math.max(_.w, dS);
      if (R.style.width = `${x}px`, R.style.fontSize = `${x / Oe.wide * Oe.font}px`, R.style.left = `${sr(_.x + (_.w - x) / 2, Jt, P.clientWidth - x - Jt)}px`, R.style.top = `${sr(_.y, Jt, P.clientHeight - R.offsetHeight - Al)}px`, !k) return;
      k = !1, R.style.setProperty("--from", `${_.w / x}`), (I = l.current) == null || I.focus({ preventScroll: !0 });
      const E = (($ = l.current) == null ? void 0 : $.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(E, E);
    };
    S();
    const M = new ResizeObserver(S);
    c.current && M.observe(c.current);
    const T = n(S);
    return () => {
      M.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ C(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: El },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (h) => h.stopPropagation(),
      onMouseDown: (h) => {
        h.target === h.currentTarget && h.preventDefault();
      },
      onContextMenu: (h) => h.stopPropagation(),
      onWheel: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ g(
          xo,
          {
            ref: l,
            rows: Oe.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (h) => d(h.target.value),
            onBlur: (h) => {
              var k;
              (k = c.current) != null && k.contains(h.relatedTarget) || m();
            },
            onKeyDown: (h) => {
              h.key !== "Escape" && !(h.key === "Enter" && (h.metaKey || h.ctrlKey)) || (h.preventDefault(), h.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (h) => h.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ g(ir, { size: 13, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const _l = "retainpdf.reader.notes-up.v1", pS = 260;
function gS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(_l)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function yS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(_l, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function bS(e) {
  var m, b;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(gS), i = A(/* @__PURE__ */ new Map()), c = L((w, h) => {
    if ((a.get(w) ?? 0) === h) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const k = a.get(w) ?? 0, S = performance.now(), M = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : pS, T = () => {
      const R = M ? Math.min(1, (performance.now() - S) / M) : 1, P = k + (h - k) * R * R * (3 - 2 * R);
      P > 0 ? a.set(w, P) : a.delete(w), R < 1 ? i.current.set(w, requestAnimationFrame(T)) : (i.current.delete(w), yS([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  D(() => () => {
    for (const w of i.current.values()) cancelAnimationFrame(w);
  }, []);
  const l = (m = e.notes) == null ? void 0 : m.pointed;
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
    const w = (h) => {
      h.key === "Escape" && (h.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  D(() => {
    var h;
    if (!f) return;
    if (r) {
      (h = t.current.notes) == null || h.state.close();
      return;
    }
    const w = (k) => {
      var S;
      k.key !== "Escape" || k.defaultPrevented || (k.preventDefault(), k.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const p = L((w, h = () => !1) => {
    var R;
    const { notes: k, stage: S } = t.current, M = (R = S.current) == null ? void 0 : R.aspectOf(w);
    if (!k || !M) return [];
    const { open: T } = k.state;
    return eS({
      notes: k.state.notes,
      page: w,
      aspect: M,
      right: S.current.onRightHand(w),
      measure: Il,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: k.pointed && h(k.pointed.serial) ? k.pointed : null
    });
  }, [a]), v = q(() => ({
    at: (w) => tS(p(w.page), w.x, w.y),
    leave: () => {
      var h, k, S;
      const w = (h = t.current.notes) == null ? void 0 : h.state;
      return w != null && w.open ? (w.open.editing ? (S = (k = document.activeElement) == null ? void 0 : k.blur) == null || S.call(k) : w.close(), !0) : !1;
    },
    open: (w) => {
      var S;
      const h = (S = t.current.notes) == null ? void 0 : S.state, k = h == null ? void 0 : h.notes.find((M) => M.id === w);
      k && h.setOpen({ id: w, editing: us(k) && !Zk(k.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: h, pane: k, setSheet: S } = t.current;
      S(!1), h == null || h.state.startDraft(rS(w, k, h.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var P, _;
      const w = s.current, { notes: h, history: k } = t.current, S = w && ((P = h == null ? void 0 : h.state.notes.find((x) => x.id === w.id)) == null ? void 0 : P.anchor), M = w && ((_ = p(w.page).find((x) => x.id === w.id)) == null ? void 0 : _.box);
      if (s.current = null, !w || !S || !M) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: w.page, itemId: null, point: { x: M.x + M.w / 2, y: M.y } }, R = (x) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(w.id, x);
      };
      R(T), k.push({ undo: () => R(S), redo: () => R(T) });
    }
  }), [p, c, a]), y = L(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: p, forHand: y };
}
const si = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), ai = 1600;
function Cr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function wS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function vS({ book: e }) {
  var me;
  const t = ((me = ur()) == null ? void 0 : me.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, onDesk: u, onLit: d, onPage: f, onZoom: p, page: v, pageTo: y } = e, m = A(null), b = A(null), w = A(null), h = A(null), k = Tl(), S = A({ tools: k, history: s, pane: r });
  S.current = { tools: k, history: s, pane: r };
  const M = A(/* @__PURE__ */ new Set()), T = L((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), R = A({ serial: 0, over: 0 }), P = A(null), _ = A(null), x = A(e.page);
  x.current = e.page;
  const [E, I] = N("loading"), $ = L((H) => (H !== R.current.serial && (R.current = { serial: H, over: performance.now() + ai }, setTimeout(() => O.current(), ai + 20)), performance.now() < R.current.over), []), O = A(() => {
  }), { on: W, forHand: ae } = bS({ notes: k.notes, ink: k.ink, pane: r, history: s, sheet: i, setSheet: c, stage: _, refresh: () => O.current() }), U = L(() => {
    var oe;
    const H = _.current, B = P.current;
    if (!H || !B) return;
    const J = h.current, G = b.current, ee = ((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null, ce = !!(G && (ee != null && ee.rangeCount) && !ee.isCollapsed && G.contains(ee.getRangeAt(0).startContainer)) ? Cc(ee) : [], ie = J != null && J.marking ? "mark" : "pick";
    H.setMarks((z) => {
      var re, ve;
      const Y = W(z, $), Z = S.current.tools.paint(z, S.current.pane).map((se) => se.kind === "highlight" && se.pointed && !$(se.pointed) ? { ...se, pointed: void 0 } : se);
      ((re = J == null ? void 0 : J.live) == null ? void 0 : re.page) === z && Z.push({ kind: "stroke", id: `live-${J.live.stroke.points.length}`, ...J.live.stroke });
      const V = (ve = ce.find((se) => se.page === z)) == null ? void 0 : ve.rects;
      if (!Z.length && !V && !Y.length) return null;
      const de = !!(J != null && J.touch && !J.marking && ce.length === 1), fe = JSON.stringify([
        Z.map((se) => se.kind === "highlight" ? [se.id, se.pointed ?? 0, se.rects.length] : [se.id, se.color, se.points.length]),
        (V == null ? void 0 : V.map((se) => [se.x, se.y, se.w, se.h].map((K) => +K.toFixed(5)))) ?? null,
        ie,
        de,
        Y
      ]);
      return { paints: Z, notes: Y, selection: V ? { rects: V, tone: ie, ends: de } : null, key: fe };
    }, (z) => Fc(`var(--${z})`, B));
  }, [W, $]);
  O.current = U, D(() => {
    const H = P.current;
    if (!H || !n || t < 1) return;
    let B = null, J = !1;
    I("loading");
    const G = si(H.clientWidth), ee = new ResizeObserver(() => {
      Object.assign(G, si(H.clientWidth)), B == null || B.resize();
    }), ge = Xk(m.current.parentElement, H, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: V, y: de, w: fe, h: re }) => ({ left: V - fe / 2, right: V + fe / 2, top: de - re / 2, bottom: de + re / 2 }))
    }), ce = () => B == null ? void 0 : B.setBackground(getComputedStyle(H).backgroundColor), ie = new MutationObserver(ce);
    (async () => {
      const [{ BookStage: V }, de] = await Promise.all([import("./book-stage-B2DVFD6P.js"), wS(n, t)]);
      if (J) return;
      B = _.current = new V({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: de,
        room: G,
        onPage: f,
        onZoom: p,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var re;
          return (re = m.current) == null ? void 0 : re.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const re of M.current) re();
          u(!!(B != null && B.desk.on)), d(!!(B != null && B.desk.lit)), ge.check();
        },
        page: x.current,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const fe = w.current = new oS(b.current, S.current.pane, n);
      h.current = new uS(B, fe, () => ({
        notes: ae(),
        ink: S.current.tools.ink,
        marker: S.current.tools.marker,
        history: S.current.history,
        pane: S.current.pane
      }), U), o.current = {
        goToPage: (re) => B == null ? void 0 : B.goToPage(re),
        turn: (re) => B == null ? void 0 : B.turn(re),
        zoomBy: (re) => B == null ? void 0 : B.zoomBy(re),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp()
      }, B.reportAgain(), U(), ee.observe(H), ie.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), I("ready");
    })().catch((V) => {
      J || (console.warn("[reader] 书本没打开：", V), I("failed"));
    });
    const oe = (V) => {
      V.preventDefault();
      const { deltaX: de, deltaY: fe, deltaMode: re, ctrlKey: ve, metaKey: se } = V;
      B == null || B.wheel({ ...Cr(V, H), deltaX: de, deltaY: fe, deltaMode: re, ctrlKey: ve, metaKey: se });
    }, z = (V) => {
      var fe;
      if (V.defaultPrevented || V.metaKey || V.ctrlKey || V.altKey || V.shiftKey || V.key !== "ArrowLeft" && V.key !== "ArrowRight") return;
      const de = V.target;
      (fe = de == null ? void 0 : de.closest) != null && fe.call(de, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Zi(de) || (V.preventDefault(), B == null || B.turn(V.key === "ArrowRight" ? 1 : -1));
    }, Y = m.current;
    Y == null || Y.addEventListener("wheel", oe, { passive: !1 });
    const Z = Y ? pc(Y, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const V = B.takeHold();
      return { move: (de, fe) => B == null ? void 0 : B.carry(V, de, fe), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", z), () => {
      var V, de;
      J = !0, ee.disconnect(), ie.disconnect(), ge.stop(), Y == null || Y.removeEventListener("wheel", oe), Z == null || Z(), window.removeEventListener("keydown", z), o.current = null, (V = h.current) == null || V.drop(), h.current = null, (de = w.current) == null || de.clear(), w.current = null, _.current = null, B == null || B.dispose();
    };
  }, [n, t, o, u, d, f, p, U, ae]), D(() => {
    var H;
    E === "ready" && ((H = w.current) == null || H.show(v === y ? [v] : [v, y]).catch(() => {
    }));
  }, [E, v, y, n]), D(U, [U, k, E]), D(() => {
    let H = 0;
    const B = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(U);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", B);
    };
  }, [U]), D(() => {
    const H = m.current;
    if (H)
      return bb(H, {
        flatten: (B, J) => {
          var oe, z;
          const G = P.current, ee = G == null ? void 0 : G.getBoundingClientRect(), ge = ee && ((oe = _.current) == null ? void 0 : oe.spotAt(B - ee.left, J - ee.top)), ce = ge && ((z = w.current) == null ? void 0 : z.slotOf(ge.page));
          if (!ce) return null;
          const ie = ce.slot.getBoundingClientRect();
          return { target: ce.slot, clientX: ie.left + ge.x * ie.width, clientY: ie.top + ge.y * ie.height };
        },
        project: (B) => {
          var oe, z, Y;
          const J = [...((oe = b.current) == null ? void 0 : oe.children) ?? []].find((Z) => {
            const V = Z.getBoundingClientRect();
            return B.left < V.right && B.right > V.left;
          }), G = J && qo(J), ee = (z = P.current) == null ? void 0 : z.getBoundingClientRect();
          if (!G || !ee) return null;
          const ge = [];
          for (const Z of [B.left, B.right])
            for (const V of [B.top, B.bottom]) {
              const de = (Y = _.current) == null ? void 0 : Y.pointOf(G.page, (Z - G.left) / G.width, (V - G.top) / G.height);
              if (!de) return null;
              ge.push(de);
            }
          const ce = ge.map((Z) => Z[0] + ee.left), ie = ge.map((Z) => Z[1] + ee.top);
          return { left: Math.min(...ce), right: Math.max(...ce), top: Math.min(...ie), bottom: Math.max(...ie) };
        }
      });
  }, []), D(() => {
    const H = P.current, B = (J) => {
      var G;
      (G = h.current) != null && G.dragged && J.stopPropagation();
    };
    return H == null || H.addEventListener("click", B), () => H == null ? void 0 : H.removeEventListener("click", B);
  }, [n]);
  const Q = (H) => (B) => {
    var Y;
    const J = h.current;
    if (!J || B.button > 0) return;
    if (H === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: Z, clientY: V } = Cr(B, B.currentTarget);
      (Y = _.current) == null || Y.desk.point(H === "up" ? null : [Z, V]);
    }
    const { pointerId: G, pointerType: ee, buttons: ge, width: ce, height: ie, timeStamp: oe, type: z } = B;
    J[H]({ pointerId: G, pointerType: ee, buttons: ge, width: ce, height: ie, timeStamp: oe, type: z, ...Cr(B, B.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: m, className: "reader-book", "data-reader-book": E, onPointerMoveCapture: (H) => {
    var J, G;
    const B = H.pointerType === "touch" ? null : (J = P.current) == null ? void 0 : J.getBoundingClientRect();
    B && ((G = _.current) == null || G.desk.point([H.clientX - B.left, H.clientY - B.top]));
  }, onPointerLeave: () => {
    var H, B;
    !((H = k.ink) != null && H.tool) && !i && ((B = _.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ g(
      "canvas",
      {
        ref: P,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: Q("down"),
        onMouseDown: (H) => {
          var B;
          (B = h.current) != null && B.dragged && H.preventDefault();
        },
        onPointerMove: Q("move"),
        onPointerUp: Q("up"),
        onPointerCancel: Q("up")
      },
      ii(n)
    ),
    E === "ready" ? /* @__PURE__ */ g(Yk, { stage: _, ink: k.ink, lit: a, onLamp: l, pad: !!k.notes, sheet: i, onSheet: c, onFrame: T }, `desk-${ii(n)}`) : null,
    E === "ready" && k.notes ? /* @__PURE__ */ g(fS, { stage: _, notes: k.notes, history: s, pages: [v, y], onFrame: T }) : null,
    /* @__PURE__ */ g("div", { ref: b, className: "reader-book-flat" }),
    E === "ready" ? null : /* @__PURE__ */ g("p", { className: "reader-book-note", role: "status", children: E === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const $r = /* @__PURE__ */ new WeakMap();
let kS = 1;
function ii(e) {
  return e ? ($r.has(e) || $r.set(e, kS++), $r.get(e)) : 0;
}
function SS(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = L(() => s((p) => p + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), c = L((p, v, y) => {
    const m = p.current.pop();
    m && (v.current.push(m), o.current = o.current.then(() => m[y]()).catch(() => {
    }), a());
  }, [a]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const p = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const TS = 350, ES = 300, xS = 1200;
function MS({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: s, goToPage: a, handle: i }) {
  const [c, l] = N(() => {
    var U;
    return ((U = Ue(e)) == null ? void 0 : U.book) === !0;
  });
  D(() => {
    var U;
    return l(((U = Ue(e)) == null ? void 0 : U.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = N(s), p = A(d);
  p.current = d;
  const [v, y] = N(s), [m, b] = N(1), [w, h] = N(!1), [k, S] = N(!1), [M, T] = N(!1);
  D(() => T(!1), [u, n, e]);
  const R = L(() => {
    var U;
    return (U = i.current) == null ? void 0 : U.toggleLamp();
  }, [i]), P = SS(u, `${e}:${n}`), _ = A({ page: s, goToPage: a, syncedAt: -1 / 0 });
  _.current.page = s, _.current.goToPage = a;
  const x = A(void 0), E = L((U) => {
    U ? (f(_.current.page), b(1)) : x.current && (clearTimeout(x.current), x.current = void 0, f((Q) => (queueMicrotask(() => _.current.goToPage(Q)), Q))), nn(e, { book: U }), l(U);
  }, [e]), I = L(() => E(!c), [E, c]), $ = L((U, Q) => {
    f(U), y(Q);
    const pe = hn(U, "cover") === hn(p.current, "cover");
    p.current = U, !pe && (clearTimeout(x.current), x.current = setTimeout(() => {
      x.current = void 0, hn(U, "cover") !== hn(_.current.page, "cover") && (_.current.syncedAt = performance.now(), _.current.goToPage(U));
    }, TS));
  }, []);
  D(() => () => clearTimeout(x.current), []), D(() => {
    if (!u) return;
    i.current || f(s);
    const U = setTimeout(() => {
      var Q;
      x.current || performance.now() - _.current.syncedAt < xS || (Q = i.current) == null || Q.goToPage(s);
    }, ES);
    return () => clearTimeout(U);
  }, [s, u, i]);
  const O = r[n], [W, ae] = N(null);
  return D(() => {
    if (ae(null), !u || O || n !== "translated") return;
    let U = !1;
    return o().then((Q) => {
      U || ae(Q);
    }), () => {
      U = !0;
    };
  }, [u, O, n, o]), q(
    () => ({ on: u, pane: n, pdf: O ?? W, page: d, pageTo: Math.max(d, v), zoom: m, desk: w, lit: k, sheet: M, setSheet: T, history: P, handle: i, setOn: E, toggle: I, toggleLamp: R, onPage: $, onZoom: b, onDesk: h, onLit: S }),
    [u, n, O, W, d, v, m, w, k, M, P, i, E, I, R, $]
  );
}
const PS = ["ink"], RS = { crop: "截图：书本里还不能用" };
function IS() {
  const e = yh(), { boot: t, panes: n, session: r } = e, o = _k({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Dk(o), i = A(null), c = L((be, Ce, wt = "跳转") => {
    var fs;
    s(wt), (fs = i.current) == null || fs.goToPage(be), e.goToPage(be, Ce);
  }, [s, e.goToPage]), l = L((be, Ce, wt = "跳转") => {
    s(wt), e.jumpToAnchor({ block_id: be }, Ce);
  }, [s, e.jumpToAnchor]), u = L((be) => c(be, void 0, "目录"), [c]), d = L((be) => l(be, void 0, "目录"), [l]), f = L((be) => c(be, void 0, "页码"), [c]), p = v0(e.viewStateKey), v = p.panel, y = p.setPanel, m = v !== null, b = ck(), { reserveRight: w } = b, h = m || w > 0, k = v ? lv(v) : 0, S = m ? k : w, M = xk(e, s), { finder: T, findTerm: R } = M, P = !!T && M.pinned, [_, x] = N(!1), E = _ && M.pinned, I = L(() => {
    y(null);
  }, []);
  lk(w, v, I);
  const { liveTranslationVisible: $, setLiveTranslationVisible: O, paneComposition: W, liveToggles: ae, sourceViewOnly: U, visiblePdfMode: Q } = ak(
    e,
    m,
    ok(e.shell.shellWidth, h || P || E)
  );
  Bk(e, U);
  const pe = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: me, toggleDocDark: H } = X0(), { latestLivePage: B, jumpToLatestLivePage: J, offerCompletion: G, setCompletionDismissedKey: ee, sourcePaneAction: ge } = ik(e, {
    liveTranslationVisible: $,
    setLiveTranslationVisible: O,
    liveToggles: ae,
    sourceViewOnly: U,
    visiblePdfMode: Q
  }), ce = L((be) => {
    const Ce = sk(be, e.liveTranslationAvailable);
    Ce !== null && O(Ce), e.setModeKeepingPage(be);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ie = L((be) => {
    y(be);
  }, []), [oe] = N(E0), z = L((be) => e.jumpToAnchor({ block_id: be }), [e.jumpToAnchor]), Y = L((be) => l(be, void 0, "待改"), [l]), Z = H0(e.sourceOnly ? "" : r.jobId, e.currentPage, Y), [V, de] = N(null), fe = l, { bookmarks: re, onPdfOutline: ve, onPdfDocument: se, zoomItem: K, setZoomItem: he, zoomBlock: ke, closeZoom: $e, zoomDocuments: Fe } = Uk(e), { blockEdit: Ne, editBlock: je, revisedBlocks: We } = gk(e, Q, oe), [Ve, nt] = N(null), Ye = L(() => nt(null), []), rt = fb({ documentId: r.documentId, jobId: r.jobId }), [Ge, dt] = N(!1), Le = Ge ? null : r.translatedLayout, ze = e.sessionFiles.translatedUrl, Be = A(null), Ke = L(() => {
    var be;
    if (!ze) return Promise.resolve(null);
    if (((be = Be.current) == null ? void 0 : be.url) !== ze) {
      const Ce = Pi(ze).catch((wt) => (console.warn("[reader] 译文 PDF 没读到：", wt), Be.current = null, null));
      Be.current = { url: ze, promise: Ce };
    }
    return Be.current.promise;
  }, [ze]), ye = MS({
    persistenceKey: e.viewStateKey,
    available: Q !== "compare" && e.showHud,
    pane: Q === "translated" ? "translated" : "source",
    documents: Fe,
    loadTranslatedPdf: Ke,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ft = L(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  Th({
    toggleDocDark: ye.on ? void 0 : H,
    mode: Q,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ye.on ? i : void 0,
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ye.on ? "cover" : e.layoutSpread,
    toggleSpread: Ft,
    enabled: e.showHud
  });
  const j = q(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: dt,
      layout: Le,
      loadPdf: Ke
    }),
    [r.translatedLayout, Ge, Le, Ke]
  ), {
    readerApi: F,
    contributionStore: X,
    contributions: te,
    pageLayers: ue,
    compareVersion: we,
    textMarks: le,
    menuSections: Se,
    pointerTakenId: Ae
  } = uk(e, b, {
    translationVersions: rt,
    bookmarks: re,
    regionHover: oe,
    assistantPanel: v,
    closeAssistant: I,
    openAssistant: ie,
    visiblePdfMode: Q,
    changeWorkspace: ce,
    jumpToBlockIn: fe,
    zoomDocuments: Fe,
    editBlock: Ne.available && !Ne.blockedReason ? je : null,
    translatedPane: j,
    panelHost: V,
    goToPage: c
  }), ds = !!Ae, [Ll, Cl] = N([]), $l = q(() => ({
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
    regionHover: oe,
    jumpToBlock: z,
    revisedBlocks: We,
    onPdfOutline: ve,
    onPdfDocument: se,
    zoomBlock: ke,
    textMarks: le,
    pageLayers: ue,
    editBlock: Ne.available ? je : void 0,
    blockEdit: Ne,
    editShowsSource: Q !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: we,
    translatedLayout: Le,
    pointerTaken: ds,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: U,
    download: e.download,
    goToPage: f,
    assistant: { select: ie, close: I },
    docDark: me,
    toggleDocDark: H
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
    oe,
    z,
    We,
    ve,
    se,
    ke,
    le,
    ue,
    Ne,
    je,
    Q,
    T,
    R,
    we,
    Le,
    ds,
    e.sourceOnly,
    U,
    e.download,
    f,
    ie,
    I,
    me,
    H
  ]), Dl = q(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), Ol = [
    _i,
    `is-workspace-${pe}`,
    m ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    W.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(dg, { api: F, store: X, children: /* @__PURE__ */ g(fp, { value: $l, hud: Dl, children: /* @__PURE__ */ C(
    "div",
    {
      className: Ol,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": pe,
      "data-pointer-taken": Ae || void 0,
      onContextMenu: (be) => {
        const Ce = j0(be);
        if (!Ce) return;
        const wt = [
          ...Tb(),
          ...ea(te, { ...Ko(be), page: Ce.page })
        ];
        !wt.length && !Se.length || (be.preventDefault(), Cl(wt), nt(Ce));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ g(Ya, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ g(ek, { state: M, bookmarkScope: e.viewStateKey, issues: Z, journal: o, outline: re }),
          /* @__PURE__ */ C("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              ng,
              {
                mode: Q,
                documentReady: !!r.jobId,
                sourceViewOnly: U,
                onModeChange: ce,
                compareExtra: /* @__PURE__ */ g(mo, { place: "compare" }),
                liveTranslation: ae.topBarPill ? {
                  visible: $,
                  state: e.liveTranslation,
                  onToggle: () => O((be) => !be),
                  latestPage: $ ? B : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: J
                } : null,
                completion: G ? {
                  onOpenCompare: () => {
                    ee(e.viewStateKey), ce("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g(Ah, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ g(Ya, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: _, onPinChange: x }),
            /* @__PURE__ */ g($0, { active: v }),
            /* @__PURE__ */ g(Rb, { menuItemsAt: (be) => ea(te, be) }),
            /* @__PURE__ */ g(
              qp,
              {
                paneComposition: W,
                markdownSplit: m,
                assistantSplit: h,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: ge
              }
            ),
            ye.on ? /* @__PURE__ */ g(vS, { book: ye }) : null,
            /* @__PURE__ */ g(Qv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              w0,
              {
                mode: Q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(P0, { open: T, onToggle: M.toggleSidebar, issueCount: Z.issues.length }),
                leftSlot: /* @__PURE__ */ g(K0, { edit: Ne }),
                toolsSlot: /* @__PURE__ */ g(mo, { place: "bottom", without: ye.on ? PS : void 0, off: ye.on ? RS : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Q !== "compare", onToggle: Ft },
                book: {
                  on: ye.on,
                  available: Q !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  tray: /* @__PURE__ */ g(Wk, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet }),
                  onTurn: (be) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.turn(be);
                  },
                  onToggle: ye.toggle,
                  onZoom: (be) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.zoomBy(be);
                  },
                  onZoomReset: () => {
                    var be;
                    return (be = i.current) == null ? void 0 : be.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ C(
            "aside",
            {
              className: "reader-dock",
              hidden: !h,
              "data-dock": S ? "extension" : m ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(dv, { active: v }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: de })
              ]
            }
          )
        ] }),
        m && !k ? /* @__PURE__ */ g(Gv, {}) : null,
        /* @__PURE__ */ g(
          tk,
          {
            session: r,
            zoomDocuments: Fe,
            translatedLayout: Le,
            zoomItem: K,
            setZoomItem: he,
            closeZoom: $e,
            visiblePdfMode: Q
          }
        ),
        /* @__PURE__ */ g(W0, { menu: Ve, onClose: Ye, actions: Ll, sections: Se }),
        /* @__PURE__ */ g(Bg, { extensions: mr }),
        /* @__PURE__ */ g(T0, {}),
        /* @__PURE__ */ g(Ok, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function tT() {
  return /* @__PURE__ */ g(IS, {});
}
export {
  ro as I,
  qg as N,
  GS as P,
  tT as R,
  IS as a,
  ZS as b,
  QS as c,
  Ly as d,
  Ic as e,
  Ng as f,
  Ag as g,
  Wo as h,
  sc as i,
  JS as j,
  YS as k,
  ws as l,
  Hg as m,
  jg as n,
  XS as o,
  qS as p,
  ut as q,
  VS as r,
  eT as s,
  Oe as t,
  tt as u,
  El as v
};
//# sourceMappingURL=ReaderApp-kYsRFTt8.js.map

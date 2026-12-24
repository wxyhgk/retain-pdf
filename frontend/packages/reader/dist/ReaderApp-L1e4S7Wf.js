var El = Object.defineProperty;
var Eo = (e) => {
  throw TypeError(e);
};
var Pl = (e, t, n) => t in e ? El(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Po = (e, t, n) => Pl(e, typeof t != "symbol" ? t + "" : t, n), Mo = (e, t, n) => t.has(e) || Eo("Cannot " + n);
var Gt = (e, t, n) => (Mo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ro = (e, t, n) => t.has(e) ? Eo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Io = (e, t, n, r) => (Mo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as R, jsx as h, Fragment as Se } from "react/jsx-runtime";
import { useState as I, useEffect as $, useMemo as j, useCallback as N, useRef as A, useLayoutEffect as Le, memo as vn, createContext as wn, useContext as Mt, Fragment as Vn, forwardRef as Ml, useImperativeHandle as zr, useSyncExternalStore as _t, Component as Rl, Suspense as fs, lazy as hs, useId as ms } from "react";
import { pdfjs as On, Page as Il, Document as xl } from "react-pdf";
import { getReaderAdapters as Xe, requireAdapter as Xt } from "./adapters.js";
import { resolveReaderDownloadName as Nl, resolveReaderDownloadUrls as Al, READER_PROGRESS_COPY as ut, trimString as zn, READER_DOWNLOAD_ACTIONS as _l, disabledReason as Ll } from "./runtime/state.js";
import { r as Cl, b as $l } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as fr, isFinishedJobStatus as hn } from "@retainpdf/domain/job";
import { n as ps, d as Dl, f as Gn, k as xo, b as Ol, c as zl, j as Ue, p as it, g as Fl, l as st, i as gs } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Bl } from "@retainpdf/api/documents";
import { isReaderTransportError as Hl, createReaderTransportError as Ul } from "./contracts.js";
import { toast as hr, Toaster as jl } from "sonner";
import { ChevronLeft as ys, PenLine as Fn, ZoomIn as Wl, Check as Fr, X as lt, Copy as Br, ChevronUp as Kl, ChevronDown as Bn, History as Vl, LoaderCircle as ql, Pin as bs, LogOut as Jl, FileText as vs, Columns2 as ws, Languages as Ss, Radio as Xl, ArrowDownToLine as Gl, CheckCircle2 as Yl, NotebookPen as Hr, StickyNote as ks, MessageSquareText as Zl, Trash2 as Ur, Pencil as Ql, FileImage as ec, MessageCircle as Ts, Scan as tc, GitCompareArrows as nc, Star as Es, Highlighter as Ps, CodeXml as rc, Eraser as oc, Undo2 as ac, BookText as sc, ChevronRight as Ms, Minus as Rs, Plus as Is, ArrowLeft as ic, Play as lc, Activity as cc, CircleHelp as uc, Download as dc, Bookmark as fc, BookOpen as hc, Contrast as mc, Search as xs, PinOff as pc } from "lucide-react";
import { Button as V, Textarea as Ns, IconButton as Pt, Input as jr } from "@retainpdf/ui";
import { e as As, m as gc, a as _s, c as yc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Ls } from "react-dom";
const bc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, vc = "", wc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Wr = (e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, N0 = (...e) => {
  var n;
  return (((n = Xe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, A0 = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, dt = () => Xt("defaultReaderDataPort"), No = () => Xt("defaultReaderPageConfigPort"), Ao = {
  get apiPrefix() {
    return dt().apiPrefix;
  },
  fetchProtected: (...e) => dt().fetchProtected(...e),
  loadMarkdownPayload: (e) => dt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => dt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => dt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => dt().loadJobPayload(e),
  loadReaderPayload: (e, t) => dt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => dt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return dt().liveTranslation;
  }
}, Cs = {
  messageTargetOrigin: () => No().messageTargetOrigin(),
  readerJobId: () => No().readerJobId()
}, $s = () => {
  var e;
  return ((e = Xe()) == null ? void 0 : e.liveTranslation) ?? null;
}, qt = () => {
  var t;
  const e = Xe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Xe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Xt("fetchDocumentByJobId")(...n),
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
}, Sc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, kc = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Tc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Ec = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Nl(...e);
}, Pc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Al(...e);
}, Mc = (...e) => Xt("downloadProtectedResource")(...e), Rc = (...e) => Xt("failDownloadToast")(...e), _0 = (e, t) => Xt("resolveMarkdownAssetUrl")(e, t), _o = "/api/v1", Ds = 2 * 1024 * 1024, Ic = [500, 2e3];
function Os(e, { onFailure: t, retryDelays: n = Ic } = {}) {
  const r = new On.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let a = !1, s = !1;
  const i = async (l, c) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(l, c);
      } catch (f) {
        if (a) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), a) return;
          continue;
        }
        o.set(l, c), s || (s = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      a || r.onDataRange(l, d);
      return;
    }
  };
  return r.requestDataRange = (l, c) => void i(l, c), r.retry = () => {
    const l = [...o];
    o.clear(), s = !1;
    for (const [c, u] of l) i(c, u);
  }, r.abort = () => {
    a = !0, o.clear();
  }, r;
}
let Lo = !1;
function zs() {
  if (Lo)
    return;
  const e = qt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (On.GlobalWorkerOptions.workerSrc = e, Lo = !0);
}
const xc = 48 * 1024 * 1024;
function Nc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Ac = 2, qe = /* @__PURE__ */ new Map();
function mr(e, t) {
  qe.delete(e), qe.set(e, t);
}
function Co(e) {
  if (qe.size < Ac) return;
  const t = qe.keys().next().value;
  t && qe.delete(t);
}
async function _c(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Kr(e, t = qt().fetchProtected, n = {}) {
  var u, d, f, p, y, m, g, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (qe.has(r)) {
    const b = qe.get(r);
    return mr(r, b), b;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || y.call(p, "abort", a);
  }
  if (!s.ok) {
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const S = await _c(s);
    throw S && (b.reason = S), b;
  }
  const i = Lc(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return Co(), qe.set(r, b), b;
  }
  (g = (m = n.signal) == null ? void 0 : m.addEventListener) == null || g.call(m, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return qe.has(r) ? mr(r, c) : (Co(), qe.set(r, c)), c;
}
function Lc(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < xc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Cc = { file: null, loading: !1, error: "" }, $c = { file: null, loading: !0, error: "" };
function Dc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = I(null);
  if ($(() => {
    if (t || !n) return;
    const s = qe.get(n);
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
  if (!n) return Cc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = qe.get(n);
  return a ? { file: a, loading: !1, error: "" } : $c;
}
async function Fs(e, t) {
  zs();
  const n = await Kr(Wr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = qt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ds,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await On.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((l, c) => a = c);
  s.catch(() => {
  });
  const i = On.getDocument({ ...o, range: Os(n.ranged, { onFailure: (l) => a(l) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function Oc() {
  const e = () => {
    var r;
    return Cl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = I(e);
  return $(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...p) {
          const y = f.apply(this, p);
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
function zc() {
  const e = Oc(), t = j(() => Tc(Cs), [e]), n = j(() => kc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Fc(e) {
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
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", y = n || f, [m, g] = I({
    jobId: "",
    documentId: ""
  }), v = m.jobId === y ? m.documentId : "", w = t || v, b = !!t && !y, [S, k] = I(null), E = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, M = b || !!E, L = N((z) => {
    const P = `${z.documentId || ""}`.trim();
    if (!P || a.current && a.current !== P) return;
    if (!a.current && s.current)
      g({
        jobId: s.current,
        documentId: P
      });
    else if (!a.current)
      return;
    const T = `${z.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: P,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  $(() => {
    k((z) => z && z.sessionIdentity !== r ? null : z);
  }, [r]);
  const _ = N((z) => {
    switch (z.type) {
      case "resolved-document-job":
        c({ documentId: z.documentId, jobId: z.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: z.documentId, jobId: z.jobId });
        break;
      case "resolved-job-document":
        g((P) => P.jobId === z.jobId && P.documentId === z.documentId ? P : { jobId: z.jobId, documentId: z.documentId });
        break;
      case "committed-source":
        k({
          documentId: z.documentId,
          revision: z.revision,
          sessionIdentity: z.sessionIdentity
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
    rejectedDocumentJobId: p,
    sessionJobId: y,
    resolvedJobDocument: m,
    setResolvedJobDocument: g,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: b,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: M,
    refreshCommittedDocument: L,
    applyIdentityEvent: _
  };
}
function $o(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Bc(e) {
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
function Hc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Uc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Hc(a, t))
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
        type: wc.progress,
        stage: n,
        percent: e,
        text: t
      },
      Cs.messageTargetOrigin()
    );
  } catch {
  }
}
function Hn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), pr({ percent: t, text: n, stage: r });
}
function jc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = I(null), [c, u] = I(null), [d, f] = I(""), [p, y] = I(0), m = d === n ? i : null, g = d === n ? c : null, v = $o(m), w = hn(v), b = N(() => {
    y((_) => _ + 1);
  }, []), S = N((_) => {
    l(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = N((_) => {
    l(null), u(null), f(_);
  }, []), E = A(""), M = A(""), L = N(async () => {
    const _ = o.current;
    if (!_ || E.current === _) return;
    const z = et().loadJobPayload;
    if (typeof z != "function") return;
    const P = a.current.value;
    E.current = _;
    try {
      const T = await z(_);
      if (s.current || a.current.value !== P || o.current !== _ || !T || typeof T != "object")
        return;
      const x = $o(T);
      l(T), f(r.current), !hn(x) && M.current === _ && (M.current = ""), x === "succeeded" && M.current !== _ && (M.current = _, y((D) => D + 1));
    } catch {
    } finally {
      E.current === _ && (E.current = "");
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
    scopedManifestPayload: g,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: b,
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
function Wc(e, t) {
  e(t), gr(t);
}
function Kc(e) {
  const [t, n] = I(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), gr(a));
  }, [e]), o = N((a) => {
    Wc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), gr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Oo(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Vc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Oo(n.active_job_id),
    activeVersionId: Oo(n.active_version_id)
  };
}
function qc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Jc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Xc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Gc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Yc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Gc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Zc(e) {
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
  Hn(s, r, n, "download");
  const i = await Kr(t, qt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Hn(s, o, n, "download"), i);
}
async function Qc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Hn(r, 25, "正在下载 PDF…", "download");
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
function eu(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function tu({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Bl,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(eu(o.href, t, a)), !0);
}
function nu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Te = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Vr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Te(t[0]), Te(t[1]), Te(t[2])];
};
function Yt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Bs(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Te(t.index));
  if (n < 0 || !(Te(t.width) > 0) || !(Te(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Te) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Vr(l.fill) }] : [];
  }), o = zo(t.blocks), a = Yn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Yn([l.cover])[0] ?? null, rules: Yn(l.rules), blocks: zo(l.blocks) }] : [];
  });
  return { index: n, width: Te(t.width), height: Te(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Yn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Te) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Vr(n.fill) }] : [];
  });
}
function zo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Te(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Te(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Te(c.w),
          h: Te(c.h),
          d: Te(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Te(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Te(s.x), baseline: Te(s.baseline), width: Te(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Vr(n.color), lines: o }];
  });
}
function ru(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Bs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function ou(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Te(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return ru(a, o);
}
const au = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), su = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function iu(e) {
  const t = `${e || ""}`.trim();
  return au.has(t) ? t : "not_kept";
}
const Fo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, lu = (e) => `RPR ${e}`;
async function br(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Fo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: iu(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(a.pages) ? a.pages : []) {
    const w = v, b = Math.floor(Te(w.index));
    b >= 0 && l.set(b + 1, `${w.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: lu(`${w.family}`), weight: Te(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((v) => `${v}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Te(v))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), g = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(v) {
      const w = l.get(v);
      if (!w) return Promise.resolve(null);
      let b = y.get(v);
      return b || (b = n(w).then(async (S) => S.ok ? Bs(Fo(await S.json())) : null).catch(() => null), y.set(v, b)), b;
    },
    loadMath(v) {
      let w = m.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), m.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: g };
}
function cu(e, t = fetch) {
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
function Hs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Bo = /* @__PURE__ */ new Set();
async function uu(e, t) {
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
async function Us(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await uu(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function du() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const fu = 5e3, hu = 360;
function js() {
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
function mu(e, t) {
  const [n, r] = I({ status: "idle" }), [o, a] = I(0), s = A(du()).current, i = A(js()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await ou(s);
        d = y ? cu(y) : null;
      } else {
        const y = await br(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const m = su.has(y.reason || "");
            r((g) => g.status === "generating" || m ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Us(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Hs(f.fonts) });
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
      if (u += 1, u > hu) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      br(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((p) => p + 1));
      }).catch(() => {
      });
    }, fu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const pu = 3e3, gu = ["erase", "tables"];
function yu(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function bu(e) {
  return !!(e && e.fonts.length && gu.every((t) => e.features.has(t)));
}
async function vu(e, { signal: t, waitMs: n = pu } = {}) {
  const r = js();
  if (!e || !r || yu()) return null;
  const o = (async () => {
    const l = (await br(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !bu(l) || t != null && t.aborted ? null : await Us(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Hs(l.fonts) } : null;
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
const Pn = {
  regions: null,
  metadata: null
};
function wu(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: y,
    sessionEpochRef: m,
    closingRef: g,
    activeLoadAbortRef: v
  } = e, [w, b] = I(""), [S, k] = I(""), [E, M] = I(null), [L, _] = I(null), [z, P] = I(null), [T, x] = I(!1), [D, O] = I(""), [W, q] = I([]), [le, me] = I(!1), [de, oe] = I(() => ({
    source: null,
    translated: null
  })), [J, ie] = I(
    Pn
  ), [Me, ae] = I({
    loading: !0,
    percent: 4,
    text: ut.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const ee = new AbortController(), Ie = m.current.value, se = Zc({
      sessionEpochRef: m,
      closingRef: g,
      abort: ee,
      sessionEpoch: Ie
    });
    v.current = ee;
    const te = et();
    if (g.current)
      return ee.abort(), () => {
        v.current === ee && (v.current = null);
      };
    let ye = !1;
    function F(re, ve) {
      se.markFailed(), me(!0), ae({
        loading: !1,
        percent: 100,
        text: re,
        stage: "failed",
        failed: !0
      }), pr({ percent: 100, text: ve, stage: "failed" });
    }
    function X() {
      x(!0), ye || me(!0), ae({
        loading: !1,
        percent: 100,
        text: ut.ready,
        stage: "ready",
        failed: !1
      }), pr({ percent: 100, text: ut.ready, stage: "ready" });
    }
    function Z() {
      return c != null && c.documentId ? Do(
        c.documentId,
        c.revision
      ) : bc() ? vc : te.resolveResourceUrl(fr(r));
    }
    async function ne() {
      var Q;
      let re = { activeJobId: "", activeVersionId: "" };
      try {
        const fe = await ((Q = te.fetchDocument) == null ? void 0 : Q.call(te, r));
        fe && (re = Vc(fe));
      } catch {
      }
      const ve = qc({
        link: re,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (ve.kind === "follow-active-job") {
        if (se.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const ce = Z();
      if (se.isInactive()) return;
      b(ce), k(""), O(""), f(l);
      const H = await yr({
        url: ce,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: se,
        setBoot: ae
      });
      if (!se.isInactive()) {
        if (!H) {
          F("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(H), X();
      }
    }
    async function be() {
      var Ye;
      const re = !c, ve = !!(re && te.loadSessionSnapshot && te.loadReaderOptionalArtifacts), ce = ve ? te.loadReaderOptionalArtifacts(t) : null, H = await ((Ye = te.loadSessionSnapshot) == null ? void 0 : Ye.call(te, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: re && !ve
      })), Q = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await te.loadReaderPayload(t, {
        includeOptionalArtifacts: re
      });
      if (se.isInactive()) return;
      let fe = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          fe = H.linkedDocument;
        else {
          try {
            fe = await te.fetchDocumentByJobId(_o, t);
          } catch {
          }
          if (se.isInactive()) return;
        }
      const Re = Bc(Q.jobPayload) || `${(fe == null ? void 0 : fe.document_id) || ""}`.trim();
      Re && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Re
      });
      const Ce = Jc({
        payloadDocumentId: Re,
        linkedActiveJobId: `${(fe == null ? void 0 : fe.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(fe == null ? void 0 : fe.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Ce.kind === "restore-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Ce.documentId,
          revision: Ce.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const $e = te.resolveReaderSourcePdf(Q.manifestPayload), Ge = te.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), ze = typeof $e == "string" ? $e : te.resolveReaderArtifactUrl($e), je = r || Re, ct = c != null && c.documentId ? Do(
        c.documentId,
        c.revision
      ) : ze || (je ? te.resolveResourceUrl(fr(je)) : ""), Fe = c ? "" : Ge || "";
      b(ct || ""), k(Fe), O(Uc(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: l
      });
      let nt = null;
      const Be = () => (nt = Fe ? vu(t, { signal: se.signal }) : Promise.resolve(null), Qc({
        sourceFinal: ct || "",
        translatedFinal: nt.then((Ve) => Ve ? "" : Fe),
        fence: se,
        setBoot: ae
      })), He = !!(ct || Fe), Ae = ce && He ? Be() : null;
      Ae == null || Ae.catch(() => {
      });
      const We = (Ve) => {
        se.isInactive() || (q(c ? [] : ps(Ve.regionsPayload)), oe(c ? { source: null, translated: null } : Dl(Ve.readerMetadata)), ie(c ? Pn : Ve.readerErrors ?? Pn), me(!0));
      };
      if (ce ? (ye = !0, ce.then(We)) : We(Q), !He) {
        F(ut.failed, ut.failed);
        return;
      }
      const Ke = await (Ae ?? Be());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          F("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Ke.sourceBytes), _(Ke.translatedBytes), P(await nt ?? null), X();
      }
    }
    async function he() {
      x(!1), M(null), _(null), P(null), q([]), me(!1), oe({ source: null, translated: null }), ie(Pn), Hn(ae, 8, ut.metadata, "metadata");
      try {
        if (s) {
          await ne();
          return;
        }
        if (!t) {
          F(ut.failed, ut.failed);
          return;
        }
        await be();
      } catch (re) {
        if (se.isClosedOrStale() || (re == null ? void 0 : re.name) === "AbortError") return;
        se.markFailed();
        const ve = Number(re == null ? void 0 : re.status), ce = `${(re == null ? void 0 : re.reason) || ""}`, H = Yc({ status: ve, reason: ce, sessionJobId: t });
        if (H && (await tu({
          apiPrefix: _o,
          documentId: H,
          expiredJobId: t
        }) || se.isClosedOrStale()))
          return;
        if (Xc({
          status: ve,
          reason: ce,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const Q = re instanceof Error ? re.message : ut.failed;
        F(Q, Q);
      }
    }
    return he(), () => {
      ee.abort(), v.current === ee && (v.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: E,
    translatedFile: L,
    translatedLayout: z,
    assetsReady: T,
    title: D,
    regions: W,
    regionsSettled: le,
    readerMetadata: de,
    readerErrors: J,
    boot: Me
  };
}
function Su() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = zc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = N(() => u.current(), []), f = Fc({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: y,
    sourceOnly: m,
    sourceViewOnly: g
  } = f, { mode: v, setMode: w, switchSessionMode: b } = Kc(g);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = y, c.current = p;
  const S = jc({
    sessionJobId: p,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: E,
    jobStatus: M,
    jobTerminal: L,
    jobRefreshRevision: _,
    refreshJobArtifacts: z,
    refreshJobStatus: P
  } = S, T = wu({
    sessionJobId: p,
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
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), D = j(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: p,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: g
    }),
    [p, k, E, T.sourceUrl, T.translatedUrl, g]
  );
  return {
    jobId: p,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: L,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: m,
    mode: v,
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
    refreshJobArtifacts: z,
    refreshJobStatus: P,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: x
  };
}
const ku = 160, Tu = 8, Eu = 0;
function Pu() {
  const e = A(null), [t, n] = I(null), [r, o] = I(Eu), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < ku || o((u) => Math.abs(u - c) < Tu ? u : c);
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
function Mu(e) {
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
function Ru(e, t) {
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
  })), [p, y] = I(() => ({ identity: c, tick: 0 })), m = d.identity === c ? d.pages : Zn, g = p.identity === c ? p.tick : 0, v = Mu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = v, b = N((P, T) => {
    u.current === c && f((x) => {
      const D = x.identity === c ? x.pages : Zn;
      return D[T] === P && x.identity === c ? x : {
        identity: c,
        pages: { ...D, [T]: P }
      };
    });
  }, [c]), S = A(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const P = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === P && y((T) => ({
        identity: P,
        tick: T.identity === P ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((P) => P.identity === c && P.pages.source === 0 && P.pages.translated === 0 ? P : { identity: c, pages: { source: 0, translated: 0 } }), y((P) => P.identity === c && P.tick === 0 ? P : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const E = j(
    () => Math.max(m.source, m.translated),
    [m]
  ), M = w === "translated" ? m.translated : m.source || m.translated, L = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, z = `${c}-${g}-${L}-${n}-${m.source}-${m.translated}-${_}`;
  return {
    ...v,
    numPagesByPane: m,
    hudNumPages: E,
    primaryNumPages: M,
    metricsTick: g,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: z
  };
}
const Pe = "data-reader-page", ke = "data-reader-pane", qn = "data-natural-height", Ws = "reader-react-root", Ks = "reader-react-grid", Vs = "reader-react-scroll-shell", Sn = "reader-react-pdf-pane", qs = "reader-react-pdf-page", Un = "reader-react-pdf-page-placeholder", qr = "reader-react-pdf-page-slot";
function jn(e, t) {
  const n = e != null ? `[${Pe}="${e}"]` : `[${Pe}]`;
  return t ? `${n}[${ke}="${t}"]` : n;
}
function Jr() {
  return `.${qr}[${Pe}]`;
}
function Wn(e) {
  return Number(e.getAttribute(Pe));
}
const Js = 0.25, Kn = 1, Iu = 0.05, kn = 0.5, xu = 16, Nu = 8, Xs = xu + Nu, Au = 720;
function Ut() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Gs(e) {
  return Number.isFinite(e) && e < Au;
}
function Bt(e, t = Number.POSITIVE_INFINITY) {
  return Gs(t) && (e === "source" || e === "translated") ? Kn : kn;
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(Kn, Math.max(Js, e)) : kn;
}
function mn(e, t) {
  const n = mt(Number(e) + t * Iu);
  return Math.round(n * 100) / 100;
}
function _u(e) {
  return Math.round(mt(e) * 100);
}
function Ys(e) {
  const n = (Number(e) || 0) - Xs;
  return Math.max(160, Math.floor(n));
}
function Lu(e, t = kn) {
  const n = mt(t);
  return Ys((Number(e) || 0) * n);
}
function Cu(e, t) {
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
const $u = 8;
function Du(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < $u ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Zs = 200, Ou = 960;
function zu(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Fu(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Ou ? "off" : e;
}
function Bu(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Hu(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ho(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Hu(Bu(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Uu = [
  "markdown"
], ju = Uu;
function Qs(e) {
  return ju.includes(e);
}
const Wu = "retainpdf:reader:view:v1:", Uo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Ku = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function ei() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function vr(e) {
  return `${e || ""}`.trim();
}
function Vu({
  documentId: e,
  jobId: t
}) {
  const n = vr(e);
  if (n) return `document:${n}`;
  const r = vr(t);
  return r ? `job:${r}` : "";
}
function ti(e) {
  const t = vr(e);
  return t ? `${Wu}${t}` : "";
}
function qu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Ju(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Uo.has(t) || !Uo.has(n) || t === n))
    return { left: t, right: n };
}
function Xu(e) {
  return e === null ? null : Qs(e) ? e : void 0;
}
function Gu(e) {
  return Ku.has(e) ? e : void 0;
}
function ni(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = qu(t.anchor), r = Number(t.zoom), o = Gu(t.mode), a = zu(t.spread), s = Ju(t.splitLayout), i = Xu(t.assistantPanel);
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
function Je(e, t = ei()) {
  const n = ti(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ni(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Tn(e, t, n = ei()) {
  const r = ti(e);
  if (!r || !n) return null;
  const o = Je(e, n), a = ni({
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
function Yu(e, t, n = "") {
  var f;
  const [r, o] = I(() => {
    var p;
    return ((p = Je(n)) == null ? void 0 : p.zoom) ?? Bt(e, Ut());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Je(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var m;
    if (s.current === n) return;
    s.current = n;
    const p = (m = Je(n)) == null ? void 0 : m.zoom;
    l.current = p !== void 0;
    const y = p ?? Bt(e, Ut());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const p = Bt(e, Ut()), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = 1, a.current = p, o(p));
  }, [e]);
  const c = N((p, y) => {
    const m = mt(p), g = a.current;
    Math.abs(m - g) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : m / (g || 1), a.current = m, l.current = !0, Tn(s.current, { zoom: m }), o(m));
  }, []), u = N((p) => {
    c(mn(a.current, p));
  }, [c]), d = N((p) => {
    c(Bt(p));
  }, [c]);
  return Le(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, Cu(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function Zu(e, t) {
  const [n, r] = I(() => {
    var u;
    return ((u = Je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), a = A(e), s = A(n);
  s.current = n;
  const i = A(t);
  i.current = t, $(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = Je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = N((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Tn(a.current, { spread: u }), r(u));
  }, []), c = N(() => {
    l(s.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const Qu = 160, ed = 3e-3, jo = 50, td = 16, nd = 800;
function rd(e, t = 0) {
  const n = t === 1 ? td : t === 2 ? nd : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-jo, Math.min(jo, r));
  return Math.exp(-o * ed);
}
function od(e, t, n = 0) {
  return mt(e * rd(t, n));
}
function ad(e) {
  return Math.round(mt(e) * 100) / 100;
}
function sd(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const a = (o + Xs) / r;
  return Ys(a * mt(t)) / o;
}
function id(e) {
  return Array.from(e.querySelectorAll(Jr()));
}
function ld(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function cd(e, t, n) {
  let r = null;
  for (const s of id(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = ld(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Pe) || "",
    pane: o.getAttribute(ke) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function ud(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ri(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Jr()}[${Pe}="${t.page}"][${ke}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (ud(n, e).scrollLeft += a);
}
function dd(e, t, n, r) {
  const o = e.querySelector(`.${Ks}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Zt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const fd = 600, hd = 1e3;
function md(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || ri(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), hd);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function pd(e, t, n) {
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
      const d = ad(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Zt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Zt(f.grid));
      }, fd), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const m = s.current;
        m && (m.fallback && clearTimeout(m.fallback), s.current = null, Zt(m.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: cd(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = od(d.target, u.deltaY, u.deltaMode);
      const f = sd(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = dd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Qu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Zt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Le(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Zt(l.grid), !(!e || !l.anchor) && (ri(e, l.anchor), (c = i.current) == null || c.call(i), i.current = md(e, l.anchor)));
  }, [t, e]);
}
function gd(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: N((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Xr = 56;
function oi(e, t = Xr) {
  return e.getBoundingClientRect().top + t;
}
function ai(e, t) {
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
  const o = Wn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function jt(e, t, n = Xr) {
  if (!e)
    return null;
  const r = jn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = oi(e, n), i = ai(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = Xr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(jn(a, r))), i || (i = e.querySelector(jn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function yd(e, t, n = "smooth", r) {
  return Rt(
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
    Rt(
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
function bd(e, t, n) {
  return wr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function si(e, t) {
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
function vd(e, t, n = !0, r = "", o) {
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
    const d = jn(void 0, o), f = () => {
      if (l) return;
      const m = Array.from(i.querySelectorAll(d));
      if (!m.length)
        return;
      const g = oi(i), v = ai(m, g);
      v && s(v.page);
    }, p = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return y(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), a;
}
const wd = `canvas, .react-pdf__Page, .${qs}, .${Un}`, Wo = /* @__PURE__ */ new WeakMap();
function Sd(e) {
  const t = Number(e.getAttribute(qn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Wo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(wd), Wo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function kd(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Td(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Jr()).forEach((r) => {
    const o = Wn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Sd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ed(e, t, n = "", r) {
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
      const S = Td(b);
      kd(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const y = window.setTimeout(p, 100), m = window.setTimeout(() => {
      u = !0, p();
    }, 300), g = window.setTimeout(p, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(v)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(m), window.clearTimeout(g), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Pd = [0, 48, 140, 320, 560], Md = 700, Rd = [80, 200, 400], Id = 500, xd = 50, Nd = /* @__PURE__ */ new Set([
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
]), Ad = 180, Ko = [0, 48, 140, 320, 700, 1200];
function _d(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((T = Je(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), y = A(null), m = A(a), g = A(""), v = A(n);
  v.current = n;
  const w = N(() => {
    var x;
    (x = d.current) == null || x.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = N(() => {
    !c.current && l.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [w]), S = N((x = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const D = () => {
      y.current = null, Tn(m.current, {
        anchor: Ze(i.current)
      });
    };
    x ? D() : y.current = setTimeout(D, Ad);
  }, []), k = N((x) => {
    i.current = Ze(x), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
    }, xd);
  }, []);
  $(() => {
    if (!o)
      return;
    let x = !1, D = null, O = null, W = null;
    const q = () => {
      if (x) return;
      const le = e.current;
      if (!le) {
        W = setTimeout(q, 50);
        return;
      }
      D = le, O = () => {
        if (c.current)
          return;
        const me = jt(D, v.current);
        me && (i.current = me, S());
      }, D.addEventListener("scroll", O, { passive: !0 }), c.current || O();
    };
    return q(), () => {
      x = !0, W != null && clearTimeout(W), D && O && D.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const x = e.current;
    if (!x) return;
    const D = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Nd.has(O.key) && b();
    };
    return x.addEventListener("wheel", b, { passive: !0 }), x.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", D), () => {
      x.removeEventListener("wheel", b), x.removeEventListener("touchmove", b), window.removeEventListener("keydown", D);
    };
  }, [o, e, b]), Le(() => {
    var D;
    if (m.current === a) return;
    S(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), m.current = a, g.current = "";
    const x = (D = Je(a)) == null ? void 0 : D.anchor;
    i.current = x ? Ze(x) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var D;
    if (!o || !s || !a || g.current === a) return;
    g.current = a;
    const x = Ze(
      ((D = Je(a)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = x, l.current = x, c.current = !0, w(), d.current = wr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: Ko,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Math.max(...Ko) + 160), () => w();
  }, [o, s, a, e, k, w]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const x = l.current ? Ze(l.current) : Ze(i.current);
    return c.current = !0, l.current = x, i.current = x, w(), d.current = wr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Pd,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Md), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), S(!0);
  }, [w, S]);
  const E = N(() => {
    const x = jt(
      e.current,
      v.current
    );
    return Ze(x || i.current);
  }, [e]), M = N(() => {
    c.current = !0;
    const x = jt(
      e.current,
      v.current
    ), D = Ze(x ?? i.current);
    return i.current = D, l.current = D, S(), D;
  }, [e, S]), L = N((x, D, O) => {
    const W = O || v.current, q = si(x, D || 1), le = { page: q, fraction: 0 };
    i.current = le, c.current = !0, l.current = le, S(), w(), yd(e.current, q, "smooth", W), d.current = bd(
      () => e.current,
      q,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Rd,
        onDone: () => k(le)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(le);
    }, Id);
  }, [e, k, w, S]), _ = N(() => Ze(i.current), []), z = N(() => c.current, []), P = N(() => {
    if (!c.current || !l.current)
      return;
    const x = Ze(l.current);
    Rt(
      e.current,
      x,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: M,
    goToPage: L,
    getAnchor: _,
    isRestoring: z,
    repinIfRestoring: P
  };
}
function Ld(e, t) {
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
function ii(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Cd = [0, 80, 200, 400, 800], $d = 120, Dd = 400;
function Od(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const p = A(i);
  p.current = i;
  const y = A(n);
  y.current = n, $(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const m = Sc(), g = Ld(m, f.current);
    if (g == null && (m != null && m.blockId) && !u) return;
    const v = ii(m, g, { jobId: l, documentId: c });
    if (t.current === v)
      return;
    if (g == null) {
      t.current = v, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = v, m && ((k = p.current) == null || k.call(p, m, g));
    const w = [];
    let b = 0;
    for (const E of Cd)
      b = Math.max(b, E), w.push(
        setTimeout(() => {
          d.current(g);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = y.current) == null || E.call(y);
      }, b + $d)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, l, c, t, u]);
}
function zd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Fd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Dd,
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
    const p = setTimeout(() => {
      var v;
      const y = ((v = globalThis.location) == null ? void 0 : v.search) || "", m = $l(y, o, u.current);
      if (f.current = o, m === null) return;
      const g = `${new URLSearchParams(m).get("block_id") || ""}`.trim();
      t.current = ii(
        { blockId: g },
        o,
        { jobId: i, documentId: l }
      ), (d.current || zd)(m);
    }, s);
    return () => clearTimeout(p);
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
function Bd(e) {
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
  Od(a, t, o), Fd(e, t, n);
}
const Qt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Hd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Vo(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function li(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Vo(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Vo(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Ud(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = li(r, t, n);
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
function jd(e) {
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
function Wd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Kd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Vd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function qd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const qo = [250, 500, 1e3, 2e3, 4e3], Qn = [80, 160, 320, 640, 1e3, 1500], Jo = [250, 500, 1e3, 2e3, 4e3, 5e3];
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
  return Hl(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = Gr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Jd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (li(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Ul(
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
function Xd({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = I(Qt), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = hn(c) ? c : "";
  return $(() => {
    if (!n || !l) {
      i.current = "", s.current = Qt, a(Qt);
      return;
    }
    const d = r === void 0 ? $s() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Qt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const p = new AbortController();
    let y = !1;
    const m = {
      ...f ? s.current : Qt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = m, a(m);
    const g = (b) => {
      p.signal.aborted || a((S) => {
        const k = b(S);
        return s.current = k, k;
      });
    }, v = async () => {
      let b = 0;
      for (; !p.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: p.signal });
          y = !0, g((k) => ({
            ...k,
            layoutByPage: Hd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Gr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            g((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Mn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            g((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          g((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: c,
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await Sr(qo[Math.min(b, qo.length - 1)], p.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await v(), !y || p.signal.aborted) return;
      let b = 0;
      for (; !p.signal.aborted; ) {
        u || g((S) => ({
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
            signal: p.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Jd(
                  l,
                  S,
                  s.current,
                  p.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || p.signal.aborted) throw E;
                g((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, S.seq),
                  error: Mn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              g((E) => {
                const M = Ud(E, S, k);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...M,
                  jobStatus: c
                };
              }), b = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || p.signal.aborted) return;
          g((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Mn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          g((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await Sr(Jo[Math.min(b, Jo.length - 1)], p.signal).catch(() => {
        }), b += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function Gd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Yd(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = et().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Gd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Zd = 4500;
function Qd(e) {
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
const ef = /* @__PURE__ */ new Set(["book", "translate"]);
function ci(e) {
  return !!(e.jobId && e.sourceUrl && ef.has(e.workflow));
}
function tf(e) {
  return !!(ci(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function nf() {
  const e = Su(), t = ci({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = tf({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !hn(o) && (r.current.running = !0);
  const a = Xd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Pu(), u = Yd(e.jobId, !e.sourceOnly), d = Vu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: y } = Yu(e.mode, s, d);
  pd(i, p, y);
  const m = Ru(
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
    { userZoom: p, shellWidth: l, identityKey: f }
  ), g = A(null), { spread: v, toggleSpread: w } = Zu(d, () => {
    var J;
    return (J = g.current) == null ? void 0 : J.call(g);
  }), b = Fu(v, m.compareMode, l), S = b === "off" ? e.mode : `${e.mode}:${b}`, {
    beginModeSwitch: k,
    goToPage: E,
    repinIfRestoring: M
  } = _d(s, {
    primaryPane: m.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: m.primaryNumPages > 0
  });
  g.current = k, $(() => {
    M();
  }, [l, M]);
  const L = Ed(
    s,
    m.compareMode,
    m.rowSyncRevision,
    M
  ), _ = vd(
    s,
    m.primaryNumPages,
    !e.boot.loading,
    `${S}-${p}-${m.metricsTick}`,
    m.primaryPane
  ), z = N((J, ie) => {
    var ae, ee;
    const Me = Math.max(
      Number(m.hudNumPages) || 0,
      Number(m.primaryNumPages) || 0,
      Number((ae = m.numPagesByPane) == null ? void 0 : ae.source) || 0,
      Number((ee = m.numPagesByPane) == null ? void 0 : ee.translated) || 0
    );
    E(J, Me, ie);
  }, [E, m.hudNumPages, m.primaryNumPages, m.numPagesByPane]), [P, T] = I(null), x = A(null), D = N((J) => {
    x.current && clearTimeout(x.current), T(J), J && (x.current = setTimeout(() => T(null), Zd));
  }, []);
  $(() => () => {
    x.current && clearTimeout(x.current);
  }, []);
  const O = N((J) => {
    const ie = Gn(e.regions, J);
    return ie ? xo(ie, m.primaryPane).page : null;
  }, [e.regions, m.primaryPane]), W = N((J, ie) => {
    const Me = ie || m.primaryPane, ae = typeof J == "object" && J ? `${J.block_id || ""}`.trim() : "", ee = typeof J == "object" && J ? `${J.image_url || ""}`.trim() : "", Ie = typeof J == "object" && J ? J.page_idx != null ? Number(J.page_idx) + 1 : J.page != null ? Number(J.page) : null : typeof J == "number" ? J + 1 : null, se = Ol(e.regions, ee, Ie) || Gn(e.regions, ae) || (typeof J == "object" ? zl(e.regions, J) : null);
    let te = se ? xo(se, Me).page : null;
    te == null && (te = Qd(J)), !(te == null || te < 1) && (D(se), z(te, Me));
  }, [D, z, m.primaryPane, e.regions]);
  Bd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: m.hudNumPages || 0,
    currentPage: _,
    goToPage: z,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (J) => {
      D(Gn(e.regions, J.blockId));
    }
  });
  const { setModeKeepingPage: q } = gd({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  $(() => {
    D(null);
  }, [f, D]);
  const le = !e.boot.loading && !e.boot.failed, me = j(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), de = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), oe = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: y,
    spread: v,
    layoutSpread: b,
    toggleSpread: w,
    shell: me,
    panes: m,
    sessionFiles: de,
    rowHeights: L,
    goToPage: z,
    activeRegion: P,
    jumpToAnchor: W,
    setModeKeepingPage: q,
    download: e.download,
    showHud: le,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, me, m, de, L, z, P, W, q, le, p, y, v, b, w, d, a, n, u]);
  return j(() => ({
    ...oe,
    currentPage: _
  }), [oe, _]);
}
const rf = [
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
], of = [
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
function af(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of rf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function sf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const lf = ".reader-notes-panel";
function cf(e) {
  return e instanceof Element ? !!e.closest(lf) : !1;
}
function uf(e) {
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
    const p = (y) => {
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || sf(y.target) || cf(y.target))
        return;
      const m = y.key, g = af(m);
      if (g) {
        if (g.mode) {
          if (n && g.mode !== "source")
            return;
          y.preventDefault(), r(g.mode);
          return;
        }
        if (g.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (g.action === "doc-dark") {
          if (!c || y.repeat) return;
          y.preventDefault(), c();
          return;
        }
        if (!(g.requiresPages && i <= 0))
          switch (y.preventDefault(), g.action) {
            case "zoom-in":
              a(mn(o, 1));
              return;
            case "zoom-out":
              a(mn(o, -1));
              return;
            case "zoom-reset":
              a(Bt(t, Ut()));
              return;
            case "next-page":
              l(Ho(s, 1, u, i));
              return;
            case "prev-page":
              l(Ho(s, -1, u, i));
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
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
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
const Ne = { size: 16, strokeWidth: 1.75 }, Xo = { size: 12, strokeWidth: 1.75 }, df = "retainpdf:soft-reader-close";
function ff() {
  return new URL("./index.html", window.location.href).href;
}
function hf() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: df },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function mf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function pf() {
  if (!(typeof window > "u") && !hf()) {
    if (mf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(ff());
  }
}
function gf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function yf({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ R(gf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), pf();
  }, children: [
    /* @__PURE__ */ h(ys, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const bf = 3e3, vf = 8;
async function wf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Sf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function kf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = bf;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Sf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, y = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < vf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, p));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await wf(e, i);
  })), a;
}
function ui(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Tf(e, t) {
  let n = null;
  for (const r of ui(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const wt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Ef = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Pf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Mf = {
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
}, Go = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Rf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Go(o ?? a ?? "", Ef)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Go(o ?? a ?? "", Pf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Mf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function If(e) {
  return wt(e.translatedBlockText) || wt(e.translated.text) || wt(e.source.text);
}
const xf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Nf(e) {
  const t = [];
  for (const n of e) {
    if (!xf(n)) continue;
    const r = Rf(If(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Af = 24, _f = 60;
function Yo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Af), o = Math.min(e.length, n + t.length + _f), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Lf(e, t, n = 200) {
  const r = wt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = wt(a.translatedBlockText) || wt(a.translated.text), l = i ? Yo(i, r) : null, c = l ?? Yo(wt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function Rn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function on(e, t) {
  const n = wt(t).toLowerCase();
  if (!n || !e) return Rn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Rn(e.slice(a, s))}<mark class="reader-find-mark">${Rn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Rn(e.slice(a));
}
function Cf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const $f = /^data-[a-z0-9-]+$/;
function Zo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Df(e, t, n = "") {
  if (!t.length) return on(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += on(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => $f.test(l)).map(([l, c]) => ` ${l}="${Zo(c)}"`).join("");
    o += `<mark class="${Zo(s.className)}"${i}>${on(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + on(e.slice(a), n);
}
function Ee(e) {
  return typeof e == "string" ? e : "";
}
function Of(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function zf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Ff(e) {
  return {
    source: Ee(e == null ? void 0 : e.source_text) || Ee(e == null ? void 0 : e.unit_source_text),
    translated: Ee(e == null ? void 0 : e.protected_translated_text) || Ee(e == null ? void 0 : e.translated_text)
  };
}
const Bf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function di(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Hf(e) {
  const t = di(e).sort((r, o) => Ee(r.ts).localeCompare(Ee(o.ts)));
  return t.length ? [
    { text: Ee(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ee(r.new_text),
      label: Bf[Ee(r.source)] || Ee(r.source) || "修订",
      ts: Ee(r.ts),
      reason: Ee(r.reason)
    }))
  ].reverse() : [];
}
function Uf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function jf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ee(r.finished_at) || Ee(n.finished_at) || "";
}
function Wf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = di(e).sort((a, s) => Ee(a.ts).localeCompare(Ee(s.ts)));
  for (const a of o) {
    const s = new Date(Ee(a.ts)).getTime(), i = Ee(a.reader_item_id) || Ee(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Ee(a.new_text));
  }
  return n;
}
const Kf = {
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
function Vf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Kf[Ee(n.kind)] || Ee(n.kind) || "问题", o = Ee(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const qf = /* @__PURE__ */ new Set(["text", "formula"]);
function Yr(e) {
  return qf.has(e);
}
function fi(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Yr(Ue(n));
}
function Jf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Yr(Ue(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Xf = 300, Gf = 72;
function Yf(e, t) {
  if (e.width >= Xf && e.height >= Gf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Zf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Qf(e, t, n) {
  return e.flatMap((r) => {
    if (!Zf.has(Ue(r.region))) return [];
    const o = it(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Qo(e, t, n) {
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
async function eh(e) {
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
const th = "reader-text-hover-copy", nh = "reader-text-hover-edit", rh = "reader-text-hover-zoom", oh = "reader-text-hover-id";
function ah(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const hi = "reader-text-hover-tools";
function In({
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
const sh = 26, ih = 220;
function lh(e, t = ih) {
  return e.height < sh * 2 || e.width < t;
}
function ch({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Fr : e === "failed" ? lt : Br, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function uh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = I("idle"), [u, d] = I("idle"), [f] = I(() => ah()), p = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = p.current;
    return () => {
      k.forEach((E) => window.clearTimeout(E)), p.current = [];
    };
  }, [y]), !e) return null;
  const m = Fl(e.highlight.region, t), g = Ue(e.highlight.region), v = (k, E) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const L = await eh(k);
    E(L ? "copied" : "failed"), p.current.push(window.setTimeout(() => E("idle"), 1200));
  }, w = g === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, S = s || (lh(b) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": g,
      style: b,
      children: /* @__PURE__ */ R(
        "div",
        {
          className: hi,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              In,
              {
                className: oh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: v(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Yr(g) ? /* @__PURE__ */ h(
              In,
              {
                className: nh,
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
              In,
              {
                className: th,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: v(m, c),
                children: /* @__PURE__ */ h(ch, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              In,
              {
                className: rh,
                state: "idle",
                label: "放大看这一块",
                title: g === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Wl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function dh(e, t) {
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
function fh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = it(
      dh(e, a),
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
const hh = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', mh = 256, en = /* @__PURE__ */ new Map();
function ph(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function mi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = As(t, { bareLatex: !0 }), o = ph(n), a = gc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = en.get(t);
  if (!s && (s = _s(o, r), en.set(t, s), en.size > mh)) {
    const i = en.keys().next().value;
    i !== void 0 && en.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function er(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ft(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function gh(e, t) {
  const n = e.typography, r = ft(t) || 1, o = ft(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = er(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ft(n == null ? void 0 : n.fit_min_font_size_pt), u = ft(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, y = ft(n == null ? void 0 : n.leading_em), m = [
    ft(n == null ? void 0 : n.padding_top_pt) || 0,
    ft(n == null ? void 0 : n.padding_right_pt) || 0,
    ft(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ft(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((g) => g * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || hh,
    fontSizePx: Math.max(d, Math.min(f, p)),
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
function yh(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: p, height: y } = e(d), m = p <= t + 0.5 && y <= n + 0.5;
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
const bh = 512, tn = /* @__PURE__ */ new Map();
let kr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  kr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  kr += 1;
}));
function vh(e, t, n, r) {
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
  const n = A(null), r = j(
    () => mi(e.translatedText),
    [e.translatedText]
  ), [o, a] = I(r.fallbackHtml), s = j(
    () => gh(e, t),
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
    const [f, p, y, m] = s.padding, g = Math.max(1, e.rect.width - m - p), v = Math.max(1, e.rect.height - f - y), w = vh(o, g, v, s);
    let b = tn.get(w);
    if (b === void 0 && (b = yh(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      g,
      v,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), tn.set(w, b), tn.size > bh)) {
      const S = tn.keys().next().value;
      S !== void 0 && tn.delete(S);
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
function wh({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => fh(e, t, n, r),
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
const Sh = vn(wh);
function kh({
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
            kind: Ue(a.highlight.region),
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
const Th = vn(kh), pi = 24, bt = pi * 2 + 4, ht = 24, Eh = 4, Ph = 6, It = (e) => e.left + e.width, kt = (e) => e.top + e.height;
function an(e, t) {
  const n = Math.min(It(e), It(t)) - Math.max(e.left, t.left), r = Math.min(kt(e), kt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const ea = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= It(t) && r >= t.top && r <= kt(t);
}, Mh = (e) => e.height > 40 && e.height > e.width * 2.5;
function Rh(e, t, n) {
  if (!t.length || e.height < ht || e.width < n + 8) return null;
  const r = Math.max(...t.map(kt)), o = It(e) - 4 - n;
  for (const a of [r, kt(e) - 2]) {
    const s = Math.max(e.top, a - ht), i = { left: o, top: s, width: n, height: ht };
    if (!t.some((l) => an(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Ih(e, t) {
  const n = [], r = (a) => {
    const s = pi + Eh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: It(e), top: i, width: s, height: bt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: bt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ht - 3, width: bt, height: ht + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: kt(e), width: bt, height: ht + 3 } }), r(!0);
  const o = Rh(e, t, bt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: It(e) - 4 - bt, top: e.top + o, width: bt, height: ht } }), n;
}
function xh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !Mh(w)), i = s.filter((w) => ea(w, t)), l = s.filter((w) => !ea(w, t)), c = n.filter((w) => w !== t && an(w, t) < t.width * t.height * 0.5), u = Ih(t, i).filter(({ box: w, overhang: b }) => {
    const S = b ? Ph : 0;
    return w.left >= -S && It(w) <= r + S && w.top >= 0 && kt(w) <= o;
  }), d = ({ placement: w, tailTop: b }) => b === void 0 ? { placement: w } : { placement: w, tailTop: b }, f = ({ box: w }) => !l.some((b) => an(w, b) > 0), p = u.filter((w) => w.placement !== "tail"), y = p.find((w) => f(w) && !c.some((b) => an(w.box, b) > 0));
  if (y) return d(y);
  const m = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (m) return d(m);
  let g = null, v = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const b = l.reduce((S, k) => S + an(w.box, k), 0);
    b < v && (g = w, v = b);
  }
  return g ? d(g) : { placement: "outside" };
}
function Nh(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ht - 3 : kt(r);
  return t >= r.left - 4 && t <= r.left + bt + 4 && n >= a && n <= a + ht + 3;
}
const tr = (e) => e.left + e.width, nr = (e) => e.top + e.height;
function Ah(e, t, n = 3, r = 6) {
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
function _h(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Lh(e, t, n, r) {
  const [o, a] = I(null);
  return Le(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? _h(s) : [], l = Ue(t.highlight.region) === "figure", c = i.length && !l ? Ah(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...xh({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function gi(e) {
  return e.isComposing || e.keyCode === 229;
}
function Ch({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = I(null), [i, l] = I(!1), [c, u] = I([]), [d, f] = I(""), [p, y] = I(""), [m, g] = I(!1), [v, w] = I(null), [b, S] = I([]), k = r.drafts, E = r.generation, M = N(async (P, T) => {
    if (e)
      try {
        u(Hf(await e.fetchRevisions(P, T)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let P = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (P) return;
      const x = T == null ? void 0 : T.item;
      if (!x) throw new Error("找不到这一段的译文。");
      const D = `${(T == null ? void 0 : T.item_id) || n}`, { source: O, translated: W } = Ff(x);
      s({ readerItemId: n, itemId: D, source: O, current: W }), f(k.get(n) ?? W);
    }).catch((T) => {
      P || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      P || l(!1);
    }), M(t, n), () => {
      P = !0;
    };
  }, [e, t, n, M]);
  const L = N((P) => {
    f(P), n && k.set(n, P);
  }, [n, k]), _ = N(async (P, T) => {
    if (!e || !a || m) return !1;
    const x = P ?? d;
    if (!x.trim()) return !1;
    g(!0), w(null), S([]);
    try {
      const D = await e.revise(t, a.itemId, {
        translated_text: x,
        source: "user",
        reason: (T ?? p).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(O) && (E.current = O), k.delete(a.readerItemId), s({ ...a, current: x }), f(x), y(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, x), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch (D) {
      const O = D;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), S(Vf(O == null ? void 0 : O.issues)), !1;
    } finally {
      g(!1);
    }
  }, [e, a, m, d, p, t, o, M, k, E]), z = N(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: L,
    reason: p,
    setReason: y,
    saving: m,
    status: v,
    issues: b,
    save: _,
    discardDraft: z
  };
}
const yi = "reader-inline-edit";
function $h({ text: e }) {
  const [t, n] = I("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = mi(e);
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
function Dh({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var z;
  const s = e.itemId, i = Ch({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = I(!1), [u, d] = I(!1), f = A(null), p = Yf(e.rect, t), y = j(() => Jf(o), [o]), m = y.indexOf(s), { loaded: g } = i, v = i.saving || i.loading, w = n.blockedReason, b = !g || i.draft === g.current, { close: S, select: k } = n, E = N((P) => {
    const T = y[m + P];
    T && (k(T), a == null || a(T));
  }, [y, m, k, a]), M = N(() => {
    i.discardDraft(), S();
  }, [i, S]), L = N(async (P, T) => {
    await i.save(P, T) && S();
  }, [i, S]);
  $(() => {
    const P = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), E(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", P), () => window.removeEventListener("keydown", P);
  }, [E]), Le(() => {
    const P = f.current;
    if (!P) return;
    P.style.height = "auto";
    const T = p.mode === "inline" ? p.minHeight : 0;
    P.style.height = `${Math.max(T, P.scrollHeight + 2)}px`;
  }, [i.draft, g, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const _ = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ R(Se, { children: [
    p.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ R(
      "div",
      {
        className: `${yi} is-${p.mode}`,
        style: _,
        role: "group",
        "aria-label": `改第 ${((z = n.target) == null ? void 0 : z.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (P) => P.stopPropagation(),
        children: [
          r && (g != null && g.source) ? /* @__PURE__ */ h(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((P) => !P),
              children: g.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          g ? /* @__PURE__ */ h(
            Ns,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (P) => i.setDraft(P.target.value),
              onKeyDown: (P) => {
                P.key === "Enter" && (P.metaKey || P.ctrlKey) ? (P.preventDefault(), b || L()) : P.key === "Escape" && (P.preventDefault(), M());
              }
            }
          ) : null,
          g ? /* @__PURE__ */ h($h, { text: i.draft }) : null,
          /* @__PURE__ */ R("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Pt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: m <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(Kl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Pt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: m < 0 || m >= y.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(Bn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              jr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !g,
                onChange: (P) => i.setReason(P.target.value),
                onKeyDown: (P) => {
                  gi(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), b || L()) : P.key === "Escape" && (P.preventDefault(), M()));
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
                onClick: () => d((P) => !P),
                children: [
                  /* @__PURE__ */ h(Vl, { size: 13, "aria-hidden": !0 }),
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
                disabled: v || !!w || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  L();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((P) => /* @__PURE__ */ h("li", { children: P }, P)) }) : null,
          u && g && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((P, T) => {
            const x = P.text === g.current, D = [Uf(P.ts), P.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ R("li", { "data-block-edit-history": P.label, "data-current": x ? "true" : void 0, children: [
              /* @__PURE__ */ R("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ R("span", { children: [
                  D,
                  x ? "（现在用的）" : "",
                  P.reason ? ` · ${P.reason}` : ""
                ] }),
                x ? null : /* @__PURE__ */ h(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      L(P.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: P.text })
            ] }, `${P.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ta = 6e3;
function bi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function vi(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > ta && (s *= ta / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function En({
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
        const p = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), m = vi(n, p, r, y), g = s.current, v = g == null ? void 0 : g.getContext("2d");
        if (!g || !v) return;
        g.width = m.canvasWidth, g.height = m.canvasHeight, l({ status: "loading", cssHeight: m.cssHeight });
        const w = f.getViewport({ scale: m.scale, offsetX: m.offsetX, offsetY: m.offsetY }), b = f.render({ canvasContext: v, viewport: w });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: m.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((p) => ({ status: "error", cssHeight: p.cssHeight }));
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
const Oh = 1600, Jn = { left: 0, top: 0, width: 1, height: 1 };
function wi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function zh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Fh(e, t, n = Jn, r = Oh) {
  const o = await e.getPage(t), a = vi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, wi(s);
}
async function Bh(e, t = Jn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), wi(s);
}
function Hh(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Si(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const nn = /* @__PURE__ */ new Map(), Uh = 512;
function na(e) {
  let t = nn.get(e);
  if (!t && (t = yc(e, !1).then(Si), nn.set(e, t), nn.size > Uh)) {
    const n = nn.keys().next().value;
    n !== void 0 && nn.delete(n);
  }
  return t;
}
function jh(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ra = "rgb(40, 110, 215)", Wh = 70, Kh = 1400, Vh = 520, qh = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Jh(e) {
  if (qh() || typeof e.animate != "function") return;
  const t = jh(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ra }, { color: ra, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Xh(e, t, n) {
  return !t || !n ? na(e) : n(t).then((r) => Si(r) ?? na(e));
}
function Gh({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const g = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const b of w.lines) for (const S of b.items) "tex" in S && g.set(S.tex, S.svg);
    return [...g];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  $(() => {
    let g = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await Xh(v, w, s)])).then((v) => {
      g && f(new Map(v));
    }), () => {
      g = !1;
    };
  }, [u, s]);
  const p = Date.now() - o < 1500, y = A(null);
  $(() => {
    const g = y.current;
    if (!a || !g || typeof IntersectionObserver > "u") return;
    const v = [...g.querySelectorAll(".reader-layout-block")];
    for (const S of v) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), b = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), b.unobserve(E);
        const M = E.querySelectorAll(".reader-layout-line").length, L = setTimeout(() => {
          w.delete(L), E.setAttribute("data-risen", "done");
        }, Math.min(M * Wh, Kh) + Vh + 100);
        w.add(L);
      }
    }, { threshold: 0.2 });
    for (const S of v) b.observe(S);
    return () => {
      b.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const m = (g) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || Jh(g.currentTarget);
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
        e.erase.map((g, v) => /* @__PURE__ */ h("rect", { x: g.rect[0], y: g.rect[1], width: g.rect[2] - g.rect[0], height: g.rect[3] - g.rect[1], fill: Yt(g.fill) }, `erase:${v}`)),
        e.covers.map((g, v) => /* @__PURE__ */ h(
          "rect",
          {
            x: g.rect[0],
            y: g.rect[1],
            width: g.rect[2] - g.rect[0],
            height: g.rect[3] - g.rect[1],
            fill: Yt(g.fill)
          },
          `${g.block}:${v}`
        )),
        e.tables.flatMap((g) => [
          ...(g.cover ? [g.cover] : []).map((v) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Yt(v.fill) }, `${g.id}:cover`)),
          ...g.rules.map((v, w) => /* @__PURE__ */ h("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Yt(v.fill) }, `${g.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((g) => g.blocks)].map((g, v) => {
          const w = Yt(g.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": g.id,
              fill: w,
              fontSize: g.fontSize,
              fontWeight: g.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: w },
              children: g.lines.map((b, S) => /* @__PURE__ */ R("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? Yh(b, l).map(([k, E], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - g.fontSize * 0.9,
                    width: E - k,
                    height: g.fontSize * 1.2,
                    rx: g.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                b.items.map((k, E) => {
                  const M = `${S}:${E}`;
                  if ("tex" in k) {
                    const L = d.get(k.tex);
                    if (!L) return null;
                    const _ = nu(k, b.baseline, g.fontSize);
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
                      M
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
                    M
                  );
                }),
                c ? Zh(b, c).map(({ mark: k, x0: E, x1: M }, L) => /* @__PURE__ */ R(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: b.baseline - g.fontSize * 0.9, width: M - E, height: g.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: M, y1: b.baseline + g.fontSize * 0.18, y2: b.baseline + g.fontSize * 0.18 })
                    ]
                  },
                  `mark:${L}`
                )) : null
              ] }, S))
            },
            `${g.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Yh(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Qr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(ki(e, s, s + n.length));
  return a;
}
function Qr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function ki(e, t, n) {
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
function Zh(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Qr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = ki(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function eo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = I(null), p = e.pages.has(t);
  $(() => {
    if (!p) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, p]);
  const y = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), m = j(() => (S) => e.loadMath(S), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ R(Se, { children: [
    i && w ? /* @__PURE__ */ h(En, { pdf: i, page: w, region: Jn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Gh,
      {
        page: v,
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
const Ti = wn(null), Ei = wn(null);
function Qh({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Ti.Provider, { value: e, children: /* @__PURE__ */ h(Ei.Provider, { value: t, children: n }) });
}
function tt() {
  return Mt(Ti);
}
function to() {
  return Mt(Ei);
}
const Pi = 1.414;
function em({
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
  hoveredRegionId: p,
  onHoverRegion: y,
  liveTranslationLayout: m,
  liveTranslationPage: g,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, ce;
  const b = tt(), S = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, E = k == null ? void 0 : k.pendingEdits, M = b == null ? void 0 : b.editBlock, L = (b == null ? void 0 : b.findTerm) || "", _ = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", z = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, P = !!(z != null && z.source.pages.has(e)), T = b == null ? void 0 : b.textMarks, x = j(
    () => T ? ({ str: H }) => Df(H, T(H), L) : L ? ({ str: H }) => on(H, L) : void 0,
    [L, T]
  ), D = A(l ?? Pi), [O, W] = I(D.current);
  $(() => {
    l != null && Math.abs(l - D.current) >= 1e-3 && (D.current = l, W(l));
  }, [l]);
  const q = A(u);
  q.current = u;
  const le = A(null), me = A((H) => {
    var Q;
    le.current = H, (Q = q.current) == null || Q.call(q, H);
  }).current, de = A(null), oe = A(`${t}@${n}`);
  Le(() => {
    const H = `${t}@${n}`;
    oe.current !== H && (oe.current = H, o && nm(le.current, de.current));
  }, [o, n, t]), $(() => {
    o || rr(de.current);
  }, [o]), $(() => () => rr(de.current), []);
  const J = Math.max(120, Math.floor(t * O)), ie = Math.max(J, Math.ceil(s || 0)), Me = it(d, t, J), ae = j(
    () => Qf(f, t, J),
    [J, f, t]
  ), [ee, Ie] = I(null), se = typeof y == "function", te = se ? p ?? null : ee, ye = (H) => {
    se ? H !== (p ?? null) && (y == null || y(H)) : Ie((Q) => Q === H ? Q : H);
  }, F = j(
    () => ae.find((H) => H.itemId === te) || null,
    [te, ae]
  ), X = r === "translated" && ((ve = k == null ? void 0 : k.target) == null ? void 0 : ve.itemId) || "", Z = j(
    () => X && ae.find((H) => H.itemId === X) || null,
    [X, ae]
  ), ne = Lh(le, o ? F : null, ae, t), be = (H) => {
    var $e, Ge, ze, je;
    if (H.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      ye(null);
      return;
    }
    if (H.buttons !== 0) {
      ye(null);
      return;
    }
    if ((Ge = ($e = H.target) == null ? void 0 : $e.closest) != null && Ge.call($e, `.${hi}`) || (je = (ze = H.target) == null ? void 0 : ze.closest) != null && je.call(ze, `.${yi}`)) return;
    const Q = H.currentTarget.getBoundingClientRect(), fe = H.clientX - Q.left, Re = H.clientY - Q.top;
    if (Nh(ne, fe, Re)) return;
    const Ce = Qo(ae, fe, Re);
    ye((Ce == null ? void 0 : Ce.itemId) || null);
  }, he = (H) => {
    if (H.pointerType === "mouse") return;
    const Q = H.currentTarget.getBoundingClientRect(), fe = Qo(
      ae,
      H.clientX - Q.left,
      H.clientY - Q.top
    );
    ye((fe == null ? void 0 : fe.itemId) || null);
  }, re = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(D.current - H) < 1e-3 || (D.current = H, W(H), c == null || c(e, H));
  };
  return /* @__PURE__ */ R(
    "div",
    {
      ref: me,
      [Pe]: e,
      [ke]: r,
      [qn]: J,
      className: qr,
      onPointerMoveCapture: be,
      onPointerDown: he,
      onDoubleClick: (H) => {
        const Q = b == null ? void 0 : b.zoomBlock;
        !Q || b != null && b.pointerTaken || !F || Ue(F.highlight.region) === "figure" && (H.preventDefault(), Q(F.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && ye(null);
      },
      style: {
        width: t,
        height: ie,
        minHeight: ie
      },
      children: [
        o ? /* @__PURE__ */ h(
          Il,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !P,
            customTextRenderer: x,
            renderAnnotationLayer: !1,
            className: qs,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Un,
                style: { width: t, height: J }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const Q = H.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const fe = Q.height / Q.width;
                  re(fe);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              rr(de.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Un,
            style: { width: t, height: J },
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
        o && a && v ? /* @__PURE__ */ h(
          Sh,
          {
            layoutPage: m,
            pageState: g,
            width: t,
            height: J
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(Th, { targets: ae, edits: E, width: t, excludeId: Z == null ? void 0 : Z.itemId }) : null,
        o && Z && k ? /* @__PURE__ */ h(
          Dh,
          {
            target: Z,
            page: { width: t, height: J },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ae.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && z && P ? /* @__PURE__ */ h(
          eo,
          {
            source: z.source,
            page: e,
            width: t,
            height: J,
            fontFamily: z.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: L,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (ce = b == null ? void 0 : b.pageLayers) == null ? void 0 : ce.map((H) => /* @__PURE__ */ h(Vn, { children: H.render({ page: e, width: t, height: J, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ h(
          uh,
          {
            target: o && !(b != null && b.pointerTaken) && (F == null ? void 0 : F.itemId) !== (Z == null ? void 0 : Z.itemId) ? F : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: F && (S == null ? void 0 : S.get(F.itemId)) || 0,
            onEdit: M,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: ne == null ? void 0 : ne.rect,
            placement: ne == null ? void 0 : ne.placement,
            tailTop: ne == null ? void 0 : ne.tailTop
          }
        )
      ]
    }
  );
}
const tm = vn(em);
function nm(e, t) {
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
const or = 5, rm = "120% 0px", om = 120, am = "25% 0px";
let oa = 1;
const aa = /* @__PURE__ */ new WeakMap();
function sm(e) {
  if (!e) return 0;
  const t = aa.get(e);
  if (t) return t;
  const n = oa;
  return oa += 1, aa.set(e, n), n;
}
function im() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const lm = Ml(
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
    onOutline: p,
    onDocument: y,
    onMissingPart: m,
    onLoadError: g,
    onNumPagesChange: v,
    activeRegion: w = null,
    regions: b = [],
    readerMetadata: S = null,
    hoveredRegionId: k = null,
    onHoverRegion: E,
    liveTranslation: M,
    showLiveTranslation: L = t === "source",
    liveTranslationPendingLabel: _ = "",
    paneAction: z
  }, P) {
    zs();
    const { file: T, loading: x, error: D } = Dc(n, r), O = `${n}\0${sm(T)}`, W = A(O);
    W.current = O;
    const [q, le] = I(null), me = j(() => {
      const C = Nc(T);
      if (!C) return null;
      if ("ranged" in C) {
        const U = Os(C.ranged, {
          onFailure: () => le({ identity: O, retry: U.retry })
        });
        return { range: U };
      }
      return C;
    }, [T, n]), de = (q == null ? void 0 : q.identity) === O ? q : null, [oe, J] = I(0), ie = oe > 0;
    $(() => {
      if (!(!de || !m))
        return m(t, { opened: ie, retry: () => {
          le(null), de.retry();
        } }), () => m(t, null);
    }, [de, m, ie, t]);
    const [Me, ae] = I(""), [ee, Ie] = I(null), [se, te] = I(480), ye = A(null), F = A(0), X = j(() => im(), []), Z = j(() => ({
      cMapUrl: qt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: qt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ds,
      disableAutoFetch: !0
    }), []);
    zr(P, () => ee, [ee]), $(() => {
      const C = (G) => {
        F.current = G, te(G);
      }, U = (G) => {
        const ge = Du(G, F.current);
        if (ge !== "ignore") {
          if (ye.current && clearTimeout(ye.current), ge === "immediate") {
            C(G);
            return;
          }
          ye.current = setTimeout(() => C(G), Zs);
        }
      }, K = !!(l && l >= 80);
      U(K ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const ue = !K && i && typeof ResizeObserver < "u" ? new ResizeObserver((G) => {
        var ge, xe;
        U(((xe = (ge = G[0]) == null ? void 0 : ge.contentRect) == null ? void 0 : xe.width) ?? i.clientWidth);
      }) : null;
      return ue && i && ue.observe(i), () => {
        ue == null || ue.disconnect(), ye.current && clearTimeout(ye.current);
      };
    }, [l, i, a]);
    const ne = j(
      () => Lu(se, o),
      [se, o]
    ), [be, he] = I(() => /* @__PURE__ */ new Map()), [re, ve] = I(() => /* @__PURE__ */ new Set()), [ce, H] = I(() => /* @__PURE__ */ new Set()), Q = A(/* @__PURE__ */ new Map()), fe = A(null), Re = A(null), [Ce, $e] = I(() => /* @__PURE__ */ new Set()), Ge = A(/* @__PURE__ */ new Map()), ze = N((C, U) => {
      he((K) => {
        if (K.get(C) === U) return K;
        const Y = new Map(K);
        return Y.set(C, U), Y;
      });
    }, []), je = N((C, U) => {
      const K = Q.current, Y = K.get(C), ue = [fe.current, Re.current];
      if (Y)
        for (const G of ue)
          try {
            G == null || G.unobserve(Y);
          } catch {
          }
      if (U) {
        K.set(C, U);
        for (const G of ue)
          try {
            G == null || G.observe(U);
          } catch {
          }
      } else
        K.delete(C);
    }, []), ct = A(/* @__PURE__ */ new Map()), Fe = N((C) => {
      const U = ct.current;
      let K = U.get(C);
      return K || (K = (Y) => je(C, Y), U.set(C, K)), K;
    }, [je]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const C = Ge.current, U = new IntersectionObserver(
        (K) => {
          const Y = [], ue = [];
          for (const G of K) {
            const ge = G.target, xe = Wn(ge);
            Number.isFinite(xe) && (G.isIntersecting ? Y : ue).push(xe);
          }
          if ((Y.length || ue.length) && ve((G) => {
            let ge = null;
            for (const xe of Y)
              G.has(xe) || (ge = ge || new Set(G), ge.add(xe));
            for (const xe of ue)
              G.has(xe) && (ge = ge || new Set(G), ge.delete(xe));
            return ge || G;
          }), Y.length) {
            for (const G of Y) {
              const ge = C.get(G);
              ge && (clearTimeout(ge), C.delete(G));
            }
            H((G) => {
              let ge = null;
              for (const xe of Y)
                G.has(xe) || (ge = ge || new Set(G), ge.add(xe));
              return ge || G;
            });
          }
          for (const G of ue)
            C.has(G) || C.set(G, setTimeout(() => {
              C.delete(G), H((ge) => {
                if (!ge.has(G)) return ge;
                const xe = new Set(ge);
                return xe.delete(G), xe;
              });
            }, om));
        },
        { root: i, rootMargin: rm, threshold: 0 }
      );
      fe.current = U;
      for (const K of Q.current.values())
        try {
          U.observe(K);
        } catch {
        }
      return () => {
        U.disconnect(), fe.current === U && (fe.current = null);
        for (const K of C.values()) clearTimeout(K);
        C.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const C = new IntersectionObserver(
        (U) => {
          $e((K) => {
            let Y = null;
            for (const ue of U) {
              const G = Wn(ue.target);
              !Number.isFinite(G) || ue.isIntersecting === K.has(G) || (Y = Y || new Set(K), ue.isIntersecting ? Y.add(G) : Y.delete(G));
            }
            return Y || K;
          });
        },
        { root: i, rootMargin: am, threshold: 0 }
      );
      Re.current = C;
      for (const U of Q.current.values())
        try {
          C.observe(U);
        } catch {
        }
      return () => {
        C.disconnect(), Re.current === C && (Re.current = null);
      };
    }, [i]);
    const nt = !!i && typeof IntersectionObserver < "u";
    Le(() => {
      J(0), ae(""), ve(/* @__PURE__ */ new Set()), H(/* @__PURE__ */ new Set()), he(/* @__PURE__ */ new Map()), Q.current.clear();
      const C = Ge.current;
      for (const U of C.values()) clearTimeout(U);
      C.clear(), v == null || v(0, t);
    }, [O, v, t]);
    const Be = N(
      (C) => {
        if (W.current !== O) return;
        const U = C.numPages;
        J(U), ae(""), v == null || v(U, t), f == null || f({ numPages: U, pane: t }), y && typeof C.getPage == "function" && y(C, t), p && typeof C.getOutline == "function" && kf(C).then((K) => {
          W.current === O && p(K, t);
        }, () => {
        });
      },
      [O, f, p, y, v, t]
    ), He = N(
      (C) => {
        if (W.current !== O) return;
        const U = (C == null ? void 0 : C.message) || "PDF 解析失败";
        ae(U), J(0), v == null || v(0, t), g == null || g(C, t);
      },
      [O, g, v, t]
    ), Ae = j(
      () => oe > 0 ? Array.from({ length: oe }, (C, U) => U + 1) : [],
      [oe]
    );
    $(() => {
      typeof IntersectionObserver < "u" || H(new Set(Ae));
    }, [Ae]);
    const We = j(
      () => st(w, S, t),
      [w, S, t]
    ), Ke = j(() => {
      const C = /* @__PURE__ */ new Map();
      for (const U of b) {
        const K = st(U, S, t);
        if (!K) continue;
        const Y = C.get(K.box.page) || [];
        Y.push(K), C.set(K.box.page, Y);
      }
      return C;
    }, [t, S, b]), Ye = j(() => {
      const C = /* @__PURE__ */ new Set();
      if (!k) return C;
      for (const [U, K] of Ke)
        K.some((Y) => Y.itemId === k) && C.add(U);
      return C;
    }, [k, Ke]), Ve = j(() => {
      if (oe === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ae);
      if (re.size === 0) {
        const Y = Math.min(oe, or * 2 + 1);
        return new Set(Array.from({ length: Y }, (ue, G) => G + 1));
      }
      const U = /* @__PURE__ */ new Set(), K = c === "off" ? or : or * 2;
      for (const Y of re)
        for (let ue = -K; ue <= K; ue++) {
          const G = Y + ue;
          G >= 1 && G <= oe && U.add(G);
        }
      return U;
    }, [oe, Ae, i, a, re, c]), Dt = !n || !!D || !!Me, B = n && (D || Me) || s;
    return /* @__PURE__ */ R(
      "section",
      {
        ref: Ie,
        className: `reader-panel ${Sn}${a ? "" : " is-hidden"}`,
        [ke]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (M == null ? void 0 : M.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          z ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: z }) : null,
          _ ? /* @__PURE__ */ R("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: _ })
          ] }) : null,
          Dt && !x ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: B }) : null,
          x ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          me && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${ne}px` },
              children: /* @__PURE__ */ h(
                xl,
                {
                  file: me,
                  loading: null,
                  error: null,
                  options: Z,
                  onLoadSuccess: Be,
                  onLoadError: He,
                  className: "reader-react-pdf-document",
                  children: Ae.map((C) => {
                    if (Ve.has(C))
                      return /* @__PURE__ */ h(
                        tm,
                        {
                          pane: t,
                          pageNumber: C,
                          width: ne,
                          devicePixelRatio: X,
                          active: ce.has(C),
                          textLayer: !nt || Ce.has(C),
                          syncedMinHeight: (u == null ? void 0 : u.get(C)) || 0,
                          onMetrics: d,
                          cachedAspect: be.get(C),
                          onAspectChange: ze,
                          sentinelRef: Fe(C),
                          regionHighlight: (We == null ? void 0 : We.box.page) === C ? We : null,
                          regionTargets: Ke.get(C),
                          hoveredRegionId: k && Ye.has(C) ? k : null,
                          onHoverRegion: E,
                          liveTranslationLayout: M == null ? void 0 : M.layoutByPage.get(C - 1),
                          liveTranslationPage: M == null ? void 0 : M.pagesByPage.get(C - 1),
                          showLiveTranslation: L,
                          liveTranslationMissing: Kd(M, C - 1)
                        },
                        `${t}-${C}`
                      );
                    const K = be.get(C) ?? Pi, Y = Math.max(120, Math.floor(ne * K)), ue = Math.max(Y, Math.ceil((u == null ? void 0 : u.get(C)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Fe(C),
                        [Pe]: C,
                        [ke]: t,
                        [qn]: Y,
                        className: `${qr} is-placeholder`,
                        style: {
                          width: ne,
                          height: ue,
                          minHeight: ue
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Un,
                            style: { width: ne, height: Y },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${C}`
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
), sa = vn(lm), cm = 2e3, um = 6, dm = 500, ia = "reader-react-resizing";
function fm(e, t) {
  const n = A(null), r = A(null);
  Le(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = hm(e), k = jt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, p = f, y = 0, m = c;
    const g = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const E of S) {
        const M = Math.round(E.contentRect.height);
        g.has(E.target) && g.get(E.target) !== M && (k = !0), g.set(E.target, M);
      }
      k && Rt(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), v == null || v.disconnect(), e.classList.remove(ia);
      for (const k of la) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, b = () => {
      Rt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === p ? y + 1 : 0, p = S;
      const k = performance.now() - m;
      y >= um && (S !== f || k > dm) || k > cm ? w() : u = requestAnimationFrame(b);
    };
    for (const S of la) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) v == null || v.observe(S);
    e.classList.add(ia), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, m = performance.now(), f = e.scrollHeight, p = f, y = 0, u = requestAnimationFrame(b);
    }, Zs);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function hm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Pe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(ke) || null;
  }
  return null;
}
const la = ["wheel", "touchstart", "keydown", "pointerdown"];
function mm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function pm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Sn)) && ((n = e.hasAttribute) != null && n.call(e, ke)));
}
function gm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!pm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Sn}[${ke}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = mm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ym(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function bm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ca = 12;
function no(e) {
  return Array.from(e.querySelectorAll(`.${Sn}[${ke}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function vm(e) {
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
function wm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Sm(e, t) {
  return e ? no(e).find((n) => n.getAttribute(ke) === t) ?? null : null;
}
function km({ shellEl: e }) {
  const [t, n] = I([]), r = A(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = vm(e);
      n((i) => wm(i, s) ? i : s);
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(Tm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Tm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ca * 2), r = ym(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const p = Sm(t, e.pane);
    p && (p.scrollLeft = f);
  }, s = (f) => {
    var p, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (p = f.currentTarget).setPointerCapture) == null || y.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || a(p.startScroll + bm(e, n, r.size, f.clientX - p.startX));
  }, l = (f) => {
    var p, y, m;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (m = (y = f.currentTarget).releasePointerCapture) == null || m.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), y = f.clientX - p.left, m = e.width * 0.8;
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
      style: { left: e.left + ca, width: n },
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
function Mi(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Em(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Pm({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Mi(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Fr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(ql, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(bs, { size: 13, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(Jl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ua({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Em(t), a = [e === "compare" ? "对比" : "正在读", r, Mi(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ R("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Mm({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = I({ source: null, translated: null });
  return Le(() => {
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
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(ua, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(ua, { role: "reading", ...n }) }) : null
  ] });
}
const Rm = () => () => {
}, da = () => null;
function Im({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function xm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Nm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Am(e) {
  const t = tt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, p = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, y = i ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, g = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, b = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, k = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, M = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", L = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, _ = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, z = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), P = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), T = t == null ? void 0 : t.onPdfOutline, x = t == null ? void 0 : t.onPdfDocument, D = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), O = e.regions ?? (t == null ? void 0 : t.regions) ?? [], W = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [le, me] = I(null), de = _t(
    q ? q.subscribe : Rm,
    q ? () => q.get().itemId : da,
    q ? () => q.get().itemId : da
  ), oe = q ? de : le, J = N((ye) => {
    q ? q.set(ye, "pdf") : me(ye);
  }, [q]), ie = Im({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), ae = Number.isFinite(m) && m > 0 ? xm(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ie.compareMode && y === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth
  ) : null;
  fm(f, ae), gm(f, ie.compareMode);
  const [ee, Ie] = I({}), se = N((ye, F) => {
    Ie((X) => ({ ...X, [ye]: F }));
  }, []), te = [ie.showSource && ee.source, ie.showTranslated && ee.translated].filter((ye) => !!ye);
  return /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ R(
      "div",
      {
        ref: d,
        className: Vs,
        "data-reader-region-count": O.length,
        "data-reader-structured-region-count": O.filter(gs).length,
        "data-reader-metadata-ready": W ? "true" : "false",
        children: [
          /* @__PURE__ */ R(
            "main",
            {
              className: `${Ks} reader-mode-${ie.mode}`,
              "data-reader-mode": ie.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
              children: [
                v ? /* @__PURE__ */ h(
                  sa,
                  {
                    pane: "source",
                    url: k,
                    preloadedFile: L,
                    userZoom: p,
                    visible: ie.showSource,
                    scrollRoot: f,
                    pageWidthOverride: ae,
                    spread: y,
                    rowHeights: ie.compareMode ? g : void 0,
                    onMetrics: z,
                    emptyLabel: b ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: P,
                    onOutline: S ? void 0 : T,
                    onDocument: S ? void 0 : x,
                    onMissingPart: se,
                    activeRegion: D,
                    regions: (S == null ? void 0 : S.regions) ?? O,
                    readerMetadata: W,
                    hoveredRegionId: oe,
                    onHoverRegion: J,
                    liveTranslation: u ? o : void 0,
                    showLiveTranslation: u,
                    liveTranslationPendingLabel: u ? Nm(o) : "",
                    paneAction: u && ie.showTranslated ? /* @__PURE__ */ R(Se, { children: [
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
                w ? /* @__PURE__ */ h(
                  sa,
                  {
                    pane: "translated",
                    url: M,
                    preloadedFile: _,
                    userZoom: p,
                    visible: ie.showTranslated,
                    scrollRoot: f,
                    pageWidthOverride: ae,
                    spread: y,
                    rowHeights: ie.compareMode ? g : void 0,
                    onMetrics: z,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: P,
                    onOutline: E ? void 0 : T,
                    onDocument: E ? void 0 : x,
                    onMissingPart: se,
                    activeRegion: D,
                    regions: O,
                    readerMetadata: W,
                    hoveredRegionId: oe,
                    onHoverRegion: J,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(km, { shellEl: f }),
          S ? /* @__PURE__ */ h(Mm, { shellEl: f, left: S.left, right: S.right }) : null
        ]
      }
    ),
    te.length ? /* @__PURE__ */ R("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: te.every((ye) => ye.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(V, { variant: "ghost", size: "sm", onClick: () => te.forEach((ye) => ye.retry()), children: "重试" })
    ] }) : null
  ] });
}
const _m = 72, xn = 1500, Lm = 2e3, Cm = 1200;
function $m(e, t) {
  return e - t < _m;
}
function Dm(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Om(e, t) {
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
    }, p = (k) => {
      k.pointerType !== "touch" && ($m(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(xn)));
    }, y = () => {
      a.current && (a.current = !1, l(xn));
    }, m = (k) => {
      s.current = k.target instanceof Element && Dm(k.target), s.current && (i(), r(!0));
    }, g = (k) => {
      var L;
      const E = k.relatedTarget;
      if (E instanceof Node && ((L = e.current) != null && L.contains(E))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(xn);
    }, v = () => {
      a.current || (r(!0), l(xn));
    }, w = () => {
      s.current = !1;
    }, b = e.current;
    return l(Lm), b == null || b.addEventListener("focusin", m), b == null || b.addEventListener("focusout", g), b == null || b.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", m), b == null || b.removeEventListener("focusout", g), b == null || b.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Cm)));
  }, [t, l]), n;
}
const zm = [
  { id: "source", label: "原文", Icon: vs },
  { id: "compare", label: "对照", Icon: ws },
  { id: "translated", label: "译文", Icon: Ss }
];
function Fm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Bm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Hm(e) {
  const t = tt(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Fm(a.state) : "", c = A(null), u = Om(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ R("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ R("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: zm.map(({ id: d, label: f, Icon: p }) => {
          const y = n === d, m = Bm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ R(Vn, { children: [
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
                children: /* @__PURE__ */ h(p, { ...Ne, "aria-hidden": !0 })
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
                /* @__PURE__ */ h(Xl, { ...Ne, "aria-hidden": !0 }),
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
                /* @__PURE__ */ h(Gl, { ...Ne, "aria-hidden": !0 }),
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
              /* @__PURE__ */ h(Yl, { ...Ne, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Ri = [];
function Um() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Ri;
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
function fa(e, t) {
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
function jm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Wm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Km(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Vm(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function qm(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Jm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Xm(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Xn = wn(null), Ii = wn(null);
function Gm({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Xn.Provider, { value: r, children: n });
}
function Tt() {
  const e = Mt(Xn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Ym = () => () => {
}, ha = () => Ri;
function Zm(e) {
  return _t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function xi() {
  var t;
  const e = (t = Mt(Xn)) == null ? void 0 : t.store;
  return _t((e == null ? void 0 : e.subscribe) ?? Ym, (e == null ? void 0 : e.getSnapshot) ?? ha, (e == null ? void 0 : e.getSnapshot) ?? ha);
}
function Lt(e) {
  var a;
  const t = (a = Mt(Xn)) == null ? void 0 : a.store, n = Mt(Ii);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Qm extends Rl {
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
const ep = vn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Se, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Qm, { id: n, children: /* @__PURE__ */ h(tp, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function tp({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Ii.Provider, { value: r, children: n });
}
function np({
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
const ma = 5e4, rp = 2e4;
function ar(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function L0(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function op(e, t = null) {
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
function ap(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ni(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function C0(e, t) {
  var r;
  const n = Ni(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function $0(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function sp(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? ip(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function ip(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function lp(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = sp(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: ap(o.selection, n),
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
function cp(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: ar(e.question.text, ma), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: ar(e.answer.text, ma),
      thought: e.answer.thought ? ar(e.answer.thought, rp) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function up(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function dp(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function fp(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function hp(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const cn = "draft";
function sr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function pn(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function mp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [a, s] = I(null), [i, l] = I(null), [c, u] = I(""), d = A(t);
  d.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (b) => {
        w && o(sr(b));
      },
      (b) => {
        w && u(b instanceof Error ? b.message : String(b));
      }
    ), () => {
      w = !1;
    };
  }, [e, t, n]);
  const f = (w) => {
    throw u(w instanceof Error ? w.message : String(w)), w;
  }, p = N(async (w, b, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: b, ...S ? { source: S } : {} }).catch(f);
    return o((E) => sr([...E.filter((M) => M.id !== k.id), k])), k;
  }, [e]), y = N(async (w, b) => {
    if (!e) return;
    if (w === cn) {
      if (!i) return;
      const k = await p(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, w, { body: b }).catch(f);
    o((k) => sr(k.map((E) => E.id === S.id ? S : E))), s({ id: S.id, editing: !1 });
  }, [e, i, p]), m = N(async (w) => {
    if (w === cn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((b) => b.filter((S) => S.id !== w)), s((b) => (b == null ? void 0 : b.id) === w ? null : b));
  }, [e]), g = N((w) => {
    l(w), s({ id: cn, editing: !0 });
  }, []), v = N(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: p, save: y, remove: m, startDraft: g, close: v };
}
function pp(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function gp(e, t, n) {
  var o;
  const r = Ni(e);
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
function yp({ anchorOf: e, sourceOf: t, save: n }) {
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
function bp({ saved: e, onShow: t, onDone: n }) {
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
function vp({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ h("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: pn(n.body, 120), children: [
    /* @__PURE__ */ h("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ h("span", { className: "reader-notes-title", children: pn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ h("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let Nn = null;
function wp() {
  return Nn || (Nn = import("marked").catch((e) => {
    throw Nn = null, e;
  })), Nn;
}
function Sp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function kp(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Sp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Tp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Ep(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Tp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Pp({ body: e, onCite: t }) {
  const n = A(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await wp(), { text: s, slots: i } = As(Ep(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await _s(l, i) : l;
        o && kp(r, c, "");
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
function Mp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? cn, [i, l] = I((e == null ? void 0 : e.body) ?? ""), [c, u] = I(!1), [d, f] = I(!1);
  $(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const p = async (y) => {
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
      "aria-label": e ? `笔记：${pn(e.body)}` : "记一笔",
      onPointerDown: (y) => y.stopPropagation(),
      onKeyDown: (y) => {
        y.key === "Escape" && (y.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(ks, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(lt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ R("form", { className: "reader-note-edit", onSubmit: (y) => {
          y.preventDefault(), i.trim() && p(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Ns,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (y) => l(y.target.value),
              onKeyDown: (y) => {
                y.key === "Enter" && (y.metaKey || y.ctrlKey) && (y.preventDefault(), i.trim() && p(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(V, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ R(Se, { children: [
          /* @__PURE__ */ h(Pp, { body: e.body, onCite: a }),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Zl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ R(Se, { children: [
              /* @__PURE__ */ h("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ h(V, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ h(V, { variant: "danger", size: "sm", pending: c, onClick: () => void p(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ R(Se, { children: [
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ h(Ur, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Ql, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Rp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = e.notes.filter((d) => d.anchor.page === t), l = e.draft && e.draft.page === t ? e.draft : null;
  if (!i.length && !l) return null;
  const c = (d) => {
    var f;
    return Math.round((((f = d.point) == null ? void 0 : f.y) ?? 0.04) * n);
  }, u = [
    ...i.map((d) => ({ note: d, anchor: d.anchor, id: d.id })),
    ...l ? [{ note: null, anchor: l, id: cn }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: u.map(({ note: d, anchor: f, id: p }) => {
    var m, g;
    const y = ((m = e.open) == null ? void 0 : m.id) === p;
    return /* @__PURE__ */ R("div", { className: "reader-note-pin-slot", style: { top: c(f) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        V,
        {
          className: "reader-note-pin",
          "data-draft": d ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": d ? `笔记：${pn(d.body)}` : "正在记的这一笔",
          title: d ? pn(d.body, 80) : "正在记的这一笔",
          onPointerDown: (v) => v.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: p, editing: !d }),
          children: /* @__PURE__ */ h(ks, { size: 12, "aria-hidden": !0 })
        }
      ),
      y && (s || !a || a === f.pane) ? /* @__PURE__ */ h(Mp, { note: d, anchor: f, editing: ((g = e.open) == null ? void 0 : g.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, p);
  }) });
}
function Ai([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Ip(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function _i(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Ai(o, t));
}
function xp(e, t, n = 0.06) {
  var y, m;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((g) => g[3] - g[1]).sort((g, v) => g - v), s = (m = e.sentenceBoxes) != null && m.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((g) => g[1])) - s * 2, l = Math.max(...r.map((g) => g[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((g) => g[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((g) => g[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const g = (n - (l - i)) / 2;
    i = Math.max(0, i - g), l = Math.min(1, l + g);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - p };
}
function Np(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Ap = 4200, _p = 314, Lp = 1.1;
function Cp(e) {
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
function $p({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? xp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(_p, Math.round(a.width * r.width * Lp));
  return /* @__PURE__ */ R("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(En, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    _i(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Np(i, a) }, l))
  ] });
}
function Dp({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function Op({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [l, c] = I(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var S, k;
    const b = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((S = st(b, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((E) => E.page === w.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (w, b) => {
    const S = w.itemId ? n.find((M) => M.itemId === w.itemId) : null, k = st(S, r, "translated"), E = k && k.box.page === b ? it(k, 1, 1) : null;
    return E ? [E] : null;
  };
  const y = N(async (w) => {
    const b = f.current(w);
    if (b || !w.page || !a) return b;
    const S = w.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  $(() => {
    if (!l) return;
    const w = setTimeout(() => c(null), Ap);
    return () => clearTimeout(w);
  }, [l]), $(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const m = N((w) => {
    const b = Ip(w, s);
    if (!b) return;
    const { pane: S, page: k } = b;
    o(k, S, "出处");
    const E = Date.now();
    if (S === "translated") {
      const M = p.current(w, k);
      M ? c({ pane: S, page: k, boxes: M, serial: E }) : y(w).then((L) => c({ pane: S, page: k, boxes: L && w.blockBox ? [Ai(w.blockBox, L)] : [], serial: E }));
      return;
    }
    y(w).then((M) => c({ pane: S, page: k, boxes: _i(w, M), serial: E }));
  }, [o, y, s]), g = N(async (w) => {
    let b = i.current.get(w);
    !b && u && t && ([b] = await u(t, [w]).catch(() => []), b && i.current.set(w, b)), b && m(b);
  }, [u, t, m]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const b = await u(t, w);
      for (const S of b) i.current.set(S.ref, S);
      return b.map(Cp);
    },
    open: (w) => {
      const b = i.current.get(w.ref);
      b && m(b);
    },
    preview: a ? (w) => {
      const b = i.current.get(w.ref);
      return b != null && b.page ? /* @__PURE__ */ h($p, { pdf: a, citation: b, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, m, a, y]), flash: l, openRef: u && t ? g : null };
}
const zp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, pa = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Fp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(zp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Bp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Bp(e) {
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
    t += pa.test(o) || pa.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Hp = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ga(e) {
  return Hp.test(e);
}
function Up(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function jp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (ga(l.text) || Up(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ga(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Wp(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? ya(s) : null;
    i && Kp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = ya(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function ya(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Kp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Tr = ".textLayer, .reader-layout-page, .reader-html-page", An = ".reader-layout-page", ba = "svg.reader-layout-math";
function Er(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Vp(e) {
  var t, n;
  return ((t = Er(e.startContainer)) == null ? void 0 : t.closest(Tr)) ?? ((n = Er(e.endContainer)) == null ? void 0 : n.closest(Tr)) ?? null;
}
const qp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Jp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Xp(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ba}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(ba))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const m = c.textContent || "", g = c.firstChild;
      let v = 0, w = m.length;
      g && g === e.startContainer && (v = e.startOffset), g && g === e.endContainer && (w = e.endOffset), u = m.slice(v, w), p = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, v > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const m = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > m * 0.2 && qp.test(n) && Jp.test(u) && (n += " ");
    }
    n += u, r = p, o = y, a = f;
  }
  return n;
}
function Gp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Er(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(An)) ?? (n != null && n.querySelector(An) ? n : null);
  if (r) {
    const o = r.matches(An) ? [r] : [...r.querySelectorAll(An)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Xp(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Li(e) {
  return Fp(Gp(e));
}
const Yp = 4e3;
function Zp(e, t, n) {
  if (e.length) {
    const o = Tf(e, n), a = o ? ui(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function va(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Pe}]`)) ?? null;
  return r ? { text: Li(e).slice(0, Yp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ci(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = st(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = it(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Qp({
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
  const l = Number(e.getAttribute(Pe)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(ke) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? Ci(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: Zp(s, a, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
const eg = 50, Pr = 1, tg = 200;
function ng(e, t) {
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
function wa(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Sa(e, t, n) {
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
const rg = 8;
function ka(e, t) {
  const n = wa(e), r = wa(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Sa(n.chars, r, !1), s = Sa(n.chars, r, !0), i = Math.min(rg, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function Ta(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function og(e, t, n, r, o, a = 0) {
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
    for (const [d, f, p, y] of u.boxes) {
      const m = i < f ? f - i : i > y ? i - y : 0, g = s < d ? d - s : s > p ? s - p : 0, v = m * 4 + g;
      (!l || v < l.distance) && (l = { index: u.index, distance: v });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function ag(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Pr), a = Math.min(r, n[1] + Pr);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function sg(e, t, n) {
  if (e.selection) {
    const s = ka(e.sourceText, e.selection);
    if (s) return Ta(t, s, "source");
    const i = t.every((l) => l.translated) ? ka(e.translatedText, e.selection) : null;
    return i ? Ta(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = og(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const ig = 1200;
function lg(e, t, n = ig) {
  return Promise.race([cg(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function cg(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < tg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || gs(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Pr || i > eg || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, m) => `${e.itemId}#${m + 1}`), c = ng(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = st(a, o, e.pane), f = d ? it(d, 1, 1) : null, p = sg(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return p ? ag(e, u, p) : e;
  } catch {
    return e;
  }
}
function ug(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Pe}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Pe)) || 0, i = (o.closest(`[${ke}]`) ?? o).getAttribute(ke) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function dg({ onDone: e, onCancel: t }) {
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
      return ug(l, c);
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
        const d = zh(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const fg = 50, $i = 2, ir = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function hg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ea(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function mg({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = I(!1), [i, l] = I(ir), [c, u] = I(!1), [d, f] = I(""), [p, y] = I("idle"), [m, g] = I(null), [v, w] = I(0), [b, S] = I([]), k = N((F) => {
    g(F), S([]);
  }, []), E = N((F) => S((X) => [...X, F].slice(-$i)), []), [M, L] = I(() => /* @__PURE__ */ new Map()), _ = A(/* @__PURE__ */ new Set()), z = A(/* @__PURE__ */ new Map()), P = (F) => {
    if (!F) return null;
    const X = z.current.get(F);
    return X || (T.current.records.some((Z) => Z.message_id === F) ? F : null);
  }, T = A(i);
  T.current = i;
  const x = A(t);
  x.current = t;
  const D = A(0), O = N(async (F, X, Z, ne = []) => {
    if (!r) return;
    const be = await r.messages(F.conversation_id, { limit: fg, ...Z ? { beforeSeq: Z } : {} }), he = [...be.messages, ...ne];
    D.current += 1;
    const re = {
      conversation: F,
      main: X ?? F,
      records: he,
      compactions: be.compactions || [],
      hasMore: be.has_more,
      key: `${F.conversation_id}:${D.current}`,
      initial: lp(he, be.compactions || [], x.current.documentId)
    };
    T.current = re, l(re);
  }, [r]), W = N(async () => {
    s(!0);
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(x.current.documentId || void 0);
        await O(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), q = N((F) => {
    k(F), W();
  }, [W]), le = A(t.documentId);
  $(() => {
    le.current !== t.documentId && (le.current = t.documentId, T.current = ir, l(ir), k(null), L(/* @__PURE__ */ new Map()), z.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const me = N(async () => {
    const F = T.current, X = F.records[0];
    if (!(!F.conversation || !X || !F.hasMore)) {
      u(!0);
      try {
        await O(F.conversation, F.main, X.seq, F.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), de = N(async (F) => {
    const X = () => T.current.records.some((Z) => Z.message_id === F);
    for (let Z = 0; Z < 20 && !X() && T.current.hasMore; Z += 1) await me();
    for (const [Z, ne] of z.current) if (ne === F) return Z;
    return X() ? F : null;
  }, [me]), oe = N(async (F) => {
    const Z = T.current.conversation;
    if (!r || !Z) return;
    for (const ce of F.memoryIds) _.current.add(ce);
    let ne = F.memoryIds;
    if (!ne.length && o && F.startedAt) {
      const ce = dp(
        await o.list({ source_conversation_id: Z.conversation_id, created_after: up(F.startedAt) }).catch(() => []),
        _.current
      );
      for (const Q of ce) _.current.add(Q.id);
      ne = ce.map((Q) => Q.id);
      const H = F.answerId;
      ce.length && H && L((Q) => new Map(Q).set(H, ce));
    }
    const be = cp({ ...F, memoryIds: ne }, x.current.documentId, hg(), P(F.editedFrom));
    let he;
    try {
      he = await r.append(Z.conversation_id, be);
    } catch (ce) {
      if (Z.kind !== "side" || !/ask_conversation_not_open/.test(Ea(ce))) throw ce;
      await r.reopen(Z.conversation_id), he = await r.append(Z.conversation_id, be);
    }
    const [re, ve] = he.messages;
    F.questionId && re && z.current.set(F.questionId, re.message_id), F.answerId && ve && z.current.set(F.answerId, ve.message_id), l((ce) => {
      var H;
      return ((H = ce.conversation) == null ? void 0 : H.conversation_id) === Z.conversation_id ? { ...ce, conversation: he.conversation, records: [...ce.records, ...he.messages] } : ce;
    }), n == null || n(he.messages), he.compaction_due && Z.kind === "main" && r.compact(Z.conversation_id).then(() => w((ce) => ce + 1), () => {
    });
  }, [r, o, n]), J = N(async (F) => {
    const X = T.current.conversation, Z = P(F);
    if (!r || !X || !Z) return null;
    try {
      await r.supersede(X.conversation_id, Z);
    } catch (he) {
      if (!/ask_message_superseded/.test(Ea(he))) throw he;
    }
    const ne = T.current.records.find((he) => he.message_id === Z), be = T.current.records.findIndex((he) => he.message_id === Z);
    return l((he) => ({ ...he, records: he.records.map((re, ve) => ve >= be && be >= 0 && !re.superseded_at ? { ...re, superseded_at: "now" } : re) })), (ne == null ? void 0 : ne.selection) ?? null;
  }, [r]), ie = N((F) => {
    oe(F).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [oe]), Me = N(async (F) => {
    var ne;
    const X = T.current, Z = X.main;
    if (!(!r || !Z || ((ne = X.conversation) == null ? void 0 : ne.kind) !== "main")) {
      f("");
      try {
        const be = fp(X.records, F), he = await r.fork({
          parent_id: Z.conversation_id,
          ...be ? { forked_from_message_id: be } : {},
          title: hp(F.text),
          ...x.current.documentId ? { document_id: x.current.documentId } : {}
        });
        await O(he, Z);
      } catch (be) {
        f(`开不了副对话：${be instanceof Error ? be.message : String(be)}`);
      }
    }
  }, [r, O]), ae = N(async (F) => {
    const X = T.current.main;
    if (r)
      try {
        await O(await r.get(F), X);
      } catch (Z) {
        f(`打不开副对话：${Z instanceof Error ? Z.message : String(Z)}`);
      }
  }, [r, O]), ee = N(async () => {
    const F = T.current.main;
    F && await O(F, F).catch(() => {
    });
  }, [O]), Ie = N(async () => {
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      y("busy");
      try {
        await r.close(F.conversation_id), y("idle"), await ee();
      } catch {
        y("failed");
      }
    }
  }, [r, ee]), se = N(async () => r != null && r.archived ? r.archived(x.current.documentId) : [], [r]), te = N(async (F) => {
    f(""), k(null);
    try {
      await O(F, T.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [O, k]), ye = N(async () => {
    const F = T.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const X = await r.main(x.current.documentId || void 0);
    await O(X, X);
  }, [r, O]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: m,
    compacted: v,
    setPending: k,
    extras: b,
    addExtra: E,
    closingSide: p,
    notices: M,
    persistent: !!r,
    openMain: W,
    ask: q,
    close: N(() => s(!1), []),
    loadEarlier: me,
    locate: de,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: P,
    onTurn: ie,
    rewrite: J,
    fork: Me,
    openSide: ae,
    backToMain: ee,
    closeSide: Ie,
    archiveMain: ye,
    listArchived: se,
    viewArchived: te,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Pa(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = op({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function pg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = I([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var p, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (m) => {
      !d && m.length && a((g) => [...g, ...m]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (m) => f(m.map((g) => ({ key: l(), anchor: g.anchor, threadId: g.threadId, title: g.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (m) => f(m.map((g) => Pa(g, l(), i.current)).filter((g) => !!g)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = N((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => Pa(p, l(), i.current)).filter((p) => !!p);
    f.length && a((p) => [...p.filter((y) => !f.some((m) => m.messageId === y.messageId)), ...f]);
  }, [t]), u = N((d) => a((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const gg = hs(() => import("./ReaderAskPanel-B2bMTXbH.js"));
function yg({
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
  pdfDocuments: p,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: g,
  activePanel: v = null,
  panelHost: w = null
}) {
  const b = j(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((B, C, U) => {
    const K = B ? o.find((G) => G.itemId === B) : null, Y = K ? st(K, a, C) : null, ue = Y && Y.box.page === U ? it(Y, 1, 1) : null;
    return ue ? { x: ue.left, y: ue.top } : null;
  }, [o, a]), k = pg({ port: e, documentId: t, resetKey: l, pointOf: S }), E = mg({ port: e, book: b, onAppended: k.addRecords }), M = mp({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = Op({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: p.source, visibleMode: g }), [_, z] = I(null), [P, T] = I(null), x = N(
    (B, C, U, K) => Qp({
      pageElement: (B == null ? void 0 : B.closest(`[${Pe}]`)) ?? null,
      clientX: C,
      clientY: U,
      itemId: i(),
      selection: K,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), D = N(() => {
    var C;
    const B = va(((C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) ?? null);
    return !B.text || !B.element || !B.rect ? null : x(B.element, B.rect.left + B.rect.width / 2, B.rect.top + B.rect.height / 2, B.text);
  }, [x]), [O, W] = I(null), [q, le] = I(null), me = A({ visible: E.visible, pending: E.pending, legacy: P });
  me.current = { visible: E.visible, pending: E.pending, legacy: P };
  const de = A(0), oe = N((B) => {
    const C = ++de.current;
    lg(B, { citations: e == null ? void 0 : e.citations, jobId: n, regions: o, metadata: a }).then((U) => {
      C === de.current && J(U);
    });
  }, [e, n, o, a, E.ask]), J = (B) => {
    const { visible: C, pending: U, legacy: K } = me.current;
    if (C && !K && U && !bg(U, B)) {
      W(B);
      return;
    }
    W(null), T(null), E.ask(B);
  };
  $(() => {
    (!E.pending || !E.visible) && W(null);
  }, [E.pending, E.visible]);
  const ie = j(() => O ? {
    label: vg(O),
    replace: () => {
      W(null), E.setPending(O);
    },
    ...E.extras.length < $i ? {
      add: () => {
        W(null), E.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, E.extras.length, E.setPending, E.addExtra]);
  $(() => {
    if (!e) return;
    const B = (C) => {
      var Y;
      if (C.key !== "?" || C.metaKey || C.ctrlKey || C.altKey || C.defaultPrevented) return;
      const U = C.target;
      if ((Y = U == null ? void 0 : U.closest) != null && Y.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const K = D();
      K && (C.preventDefault(), C.stopImmediatePropagation(), oe(K));
    };
    return window.addEventListener("keydown", B, !0), () => window.removeEventListener("keydown", B, !0);
  }, [e, D, oe]);
  const Me = A(p);
  Me.current = p;
  const ae = A(y);
  ae.current = y;
  const ee = N(async ({ page: B, pane: C, region: U, canvas: K }) => {
    var G;
    const Y = Me.current[C] ?? (C === "translated" ? await ((G = ae.current) == null ? void 0 : G.call(ae)) ?? null : null);
    let ue;
    if (Y)
      ue = await Fh(Y, B, U);
    else {
      const ge = K ?? document.querySelector(`[${ke}="${C}"] [${Pe}="${B}"] canvas`);
      if (!ge) throw new Error(`第 ${B} 页还没画出来，翻到那一页再试`);
      ue = await Bh(ge, U);
    }
    return new File([ue], Hh(B, U), { type: "image/png" });
  }, []), [Ie, se] = I(null), te = A(E.pending);
  te.current = E.pending;
  const ye = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(ec, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const B = te.current, C = (B == null ? void 0 : B.pane) || (g === "translated" ? "translated" : "source");
      return ee({ page: (B == null ? void 0 : B.page) || m() || 1, pane: C, region: Jn });
    }
  }], [ee, m, g]), [F, X] = I(!1), [Z, ne] = I(""), be = N(async (B) => {
    X(!1), ne("");
    try {
      const C = await ee(B), U = x(B.point.target, B.point.x, B.point.y, "");
      se((K) => ({ id: ((K == null ? void 0 : K.id) || 0) + 1, files: [C] })), U ? oe({ ...U, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (C) {
      ne(C instanceof Error ? C.message : String(C));
    }
  }, [ee, x, oe]), he = N(() => X(!1), []), re = N(() => {
    ne(""), X((B) => !B);
  }, []), ve = N(async (B) => {
    if (B.threadId && (e != null && e.threads) && t) {
      try {
        const C = await e.threads.get(t, B.threadId);
        T({ anchor: C.anchor || B.anchor, messages: C.messages || [], mark: B });
      } catch {
        T({ anchor: B.anchor, messages: [], mark: B });
      }
      return;
    }
    await ce(B.messageId);
  }, [e, t]), ce = async (B) => {
    T(null), await E.openMain();
    const C = B ? await E.locate(B) : null;
    C && le((U) => ({ id: C, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, H = A(ce);
  H.current = ce;
  const Q = N((B) => {
    var C;
    return void H.current((C = B.source) == null ? void 0 : C.messageId);
  }, []), fe = j(() => M.enabled ? yp({
    anchorOf: (B) => gp(B, S, g === "translated" ? "translated" : "source"),
    sourceOf: (B) => {
      var K;
      const C = (K = E.view.conversation) == null ? void 0 : K.conversation_id, U = B ? E.storedIdOf(B) : null;
      return C && U ? { conversationId: C, messageId: U } : null;
    },
    save: (B, C, U) => {
      M.create(B, C, U).then(
        (K) => z((Y) => ({ note: K, error: "", serial: ((Y == null ? void 0 : Y.serial) || 0) + 1 })),
        (K) => z((Y) => ({ note: null, error: K instanceof Error ? K.message : String(K), serial: ((Y == null ? void 0 : Y.serial) || 0) + 1 }))
      );
    }
  }) : null, [M.enabled, M.create, S, g, E.view.conversation, E.storedIdOf]), Re = N((B) => {
    c(B.anchor.page, B.anchor.pane, "笔记"), M.setOpen({ id: B.id, editing: !1 }), z(null);
  }, [c, M.setOpen]), Ce = N((B) => {
    var K;
    if (!e) return [];
    const C = va(((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null), U = x(B.target, B.clientX, B.clientY, C.element ? C.text : "");
    return U ? [{
      key: "ask",
      label: U.selection ? "问这段" : "在这里提问",
      hint: U.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: U.selection ? "提问" : void 0,
      onSelect: () => oe(U)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ne(""), X(!0);
      }
    }, ...M.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => M.startDraft(pp(U, r))
    }] : []] : [];
  }, [e, x, oe, M.enabled, M.startDraft, r]), $e = P ? {
    anchor: P.anchor,
    messages: P.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && P.mark.threadId ? () => {
      e.threads.remove(t, P.mark.threadId).catch(() => {
      }), k.removeMark(P.mark.key), T(null);
    } : void 0
  } : null, Ge = j(() => d ? (B, C) => {
    d(B, C ?? void 0), requestAnimationFrame(() => f(B, "translated"));
  } : null, [d, f]), ze = N((B) => fi(o, B), [o]), [je, ct] = I(0), Fe = N(({ mode: B, width: C }) => {
    ct(B === "dock" ? Math.round(C) : 0);
  }, []), nt = !E.persistent || !!E.view.conversation || !!E.error, [Be, He] = I(0);
  $(() => {
    if (!E.visible) return;
    He(m());
    let B = 0;
    const C = () => {
      window.clearTimeout(B), B = window.setTimeout(() => He(m()), 200);
    };
    return document.addEventListener("scroll", C, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", C, { capture: !0 }), window.clearTimeout(B);
    };
  }, [E.visible, m]);
  const Ae = e && (E.visible && nt || P) ? /* @__PURE__ */ h(fs, { fallback: null, children: /* @__PURE__ */ h(
    gg,
    {
      port: e,
      jobId: n,
      book: b,
      ask: E,
      legacy: $e,
      onShowSelection: ({ page: B, pane: C }) => c(B, C, "提问"),
      onJumpToPage: (B) => c(B, void 0, "提问"),
      pageCount: u,
      onLayout: Fe,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: Ge,
      canEditBlock: ze,
      attachTools: ye,
      attachRequest: Ie,
      reading: Be > 0 ? { page: Be, pane: g === "translated" ? "translated" : "source" } : null,
      contextOffer: ie,
      focusMessage: q,
      extraAnswerActions: fe ? [fe] : void 0,
      citations: L.citations
    }
  ) }) : null, We = N(() => z(null), []), Ke = F || Z || _ ? /* @__PURE__ */ R(Se, { children: [
    F ? /* @__PURE__ */ h(dg, { onDone: (B) => void be(B), onCancel: he }) : null,
    Z ? /* @__PURE__ */ R("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ne(""), children: [
      "截图没成：",
      Z
    ] }) : null,
    /* @__PURE__ */ h(bp, { saved: _, onShow: Re, onDone: We })
  ] }) : null, Ye = E.visible && nt || !!P, Ve = E.close, Dt = N(() => {
    if (Ye) {
      T(null), Ve();
      return;
    }
    E.openMain();
  }, [Ye, Ve, E.openMain]);
  return { marks: k.marks, onMark: ve, menuItems: Ce, panel: Ae, overlay: Ke, cropping: F, toggleCrop: re, open: E.openMain, toggle: Dt, showing: Ye, reserveRight: Ye ? je : 0, enabled: !!e, notes: M, showNote: Re, backToConversation: Q, citationFlash: L.flash, openCitation: L.openRef };
}
function bg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function vg(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const wg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Sg() {
  const e = Tt(), t = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = yg({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: p, notes: y, showNote: m, backToConversation: g, citationFlash: v, openCitation: w } = n, b = y.enabled, S = j(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ts,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: tc,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...b ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Hr,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ h(vp, { notes: y, onPick: (E) => {
        k(), m(E);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || y.notes.length || y.draft || v ? ({ page: k, width: E, height: M, pane: L }) => /* @__PURE__ */ R(Se, { children: [
      /* @__PURE__ */ h(Dp, { flash: v, page: k, pane: L, width: E, height: M }),
      r.length ? /* @__PURE__ */ h(np, { marks: r, page: k, height: M, onOpen: o }) : null,
      b ? /* @__PURE__ */ h(Rp, { notes: y, page: k, height: M, onBack: g, onCite: w, pane: L, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: wg,
    reserveRight: p,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, p, l, c, b, y, m, g, e.visibleMode, v, w]);
  return Lt(S), /* @__PURE__ */ R(Se, { children: [
    s,
    i
  ] });
}
const kg = { id: "ask", title: "提问", Component: Sg };
function Mr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Tg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Eg(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Pg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Mg({ documentId: e, jobId: t }) {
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
  const s = Eg(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Rg({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = I(null), [s, i] = I(""), [l, c] = I(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = N((y) => {
    const m = Mr(), g = n.find((w) => w.versionId === y);
    if (!m || !g || !e) return;
    const v = ++u.current;
    i(y), c(""), (async () => {
      const w = et(), b = await m.resolveJob(e, y);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: g.name, jobId: b, url: k, regions: Tg(ps(S.regionsPayload)) };
    })().then((w) => {
      v === u.current && a(w);
    }).catch((w) => {
      v === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = N(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), p = N(async () => {
    var g, v;
    const y = Mr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const m = (g = globalThis.location) == null ? void 0 : g.href;
    m && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", Pg(m, o.jobId))), a(null);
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
    adopt: p
  }), [n, r, o, s, l, d, f, p]);
}
function Ig(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: nc,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Pm, { compare: e, onDone: t })
  } : null;
}
function xg(e) {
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
function Ng() {
  var i;
  const e = Tt(), t = Rg({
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
    const l = Ig(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: xg(t) };
  }, [t]);
  return Lt(s), null;
}
const Ag = { id: "compare", title: "对比版本", Component: Ng }, _g = "retainpdf:reader:favorites:v1:", Lg = 500, ro = 2e3;
function oo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Di(e) {
  const t = `${e || ""}`.trim();
  return t ? `${_g}${t}` : "";
}
function Cg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ro), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Wt(e, t = oo()) {
  const n = Di(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Cg(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Rr = /* @__PURE__ */ new Set();
function $g(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Rr.add(n), () => {
    Rr.delete(n);
  };
}
function Oi(e, t, n) {
  const r = Di(e), o = t.slice(0, Lg);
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
function zi(e, t, { storage: n = oo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Og } = {}) {
  const a = Wt(e, n), s = `${t.text || ""}`.trim().slice(0, ro), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || ao(a, s, i) ? a : Oi(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Dg(e, t, n = oo()) {
  return Oi(e, Wt(e, n).filter((r) => r.id !== t), n);
}
function Og() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Fi(e) {
  const [t, n] = I(() => Wt(e));
  $(() => (n(Wt(e)), $g(e, () => n(Wt(e)))), [e]);
  const r = N(
    (a) => n(zi(e, a)),
    [e]
  ), o = N((a) => n(Dg(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Bi(e) {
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
    const u = c.closest(`.${Sn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const y = Math.max(p.left, d.left), m = Math.min(p.right, d.right);
        m - y > 0.5 && o.push({ left: y, top: p.top, right: m, bottom: p.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Wp(o);
}
const _n = (e) => Math.min(1, Math.max(0, e));
function zg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = _n((r.left - s.left) / s.width), l = _n((r.top - s.top) / s.height), c = { x: i, y: l, w: _n((r.right - s.left) / s.width) - i, h: _n((r.bottom - s.top) / s.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Hi(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(qn)) || 0;
  return {
    page: Number(e.getAttribute(Pe)) || 0,
    pane: e.getAttribute(ke) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Fg(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Bi(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Pe}][${ke}]`)) {
    const a = Hi(o);
    a && r.push(a);
  }
  return zg(n, r);
}
const Bg = ".textLayer", Ma = 8, Hg = 34, Ug = 56;
function jg(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function un(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Vp(n);
  if (!r) return null;
  const o = Li(e);
  if (!o) return null;
  const a = r.closest(`[${Pe}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Pe)) || 1),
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
const Ui = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Wg(e) {
  const t = un();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Ui ? "⌘C" : "Ctrl+C", onSelect: () => {
    so(t.text);
  } }];
  if (e) {
    const r = ao(Wt(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        zi(e, t);
      }
    });
  }
  return n;
}
function Kg(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Vg(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function qg(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ra(e, t) {
  const n = jg(e), r = n == null ? void 0 : n.closest(Bg), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Kg(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = jp(Vg(l), s - i);
  if (!c) return null;
  const u = qg(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Jg(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ra(t.startContainer, "start"), r = Ra(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Xg({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = I(null), c = A(null), u = N(() => {
    var E;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const p = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null, y = Bi(p), m = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((M, L) => {
      const _ = f.children[L] ?? f.appendChild(document.createElement("div"));
      _.className = "reader-selection-band", _.style.left = `${M.left - m.left}px`, _.style.top = `${M.top - m.top}px`, _.style.width = `${M.right - M.left}px`, _.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const g = un(p);
    if (!g || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const v = y[0], w = y[y.length - 1], b = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - m.left, S = v.top - m.top - Ma - Hg, k = S >= Ug ? S : w.bottom - m.top + Ma;
    l((M) => {
      var P;
      const L = M && M.text === g.text ? M.actions : s.current({
        target: g.layer,
        clientX: (v.left + v.right) / 2,
        clientY: (v.top + v.bottom) / 2,
        page: g.page
      }).filter((T) => T.inSelectionBar), _ = ((P = c.current) == null ? void 0 : P.offsetWidth) || 220, z = Math.min(Math.max(b, _ / 2 + 8), m.width - _ / 2 - 8);
      return M && M.text === g.text && Math.abs(M.left - z) < 0.5 && Math.abs(M.top - k) < 0.5 ? M : { left: z, top: k, text: g.text, page: g.page, pane: g.pane, actions: L };
    });
  }, []), d = N(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return $(() => {
    const f = n.current, p = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${Ws}`);
    if (!f || !p) return;
    const m = () => {
      y && delete y.dataset.selectPane;
    }, g = (S) => {
      var M, L, _;
      const k = S.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      r.current = !1, l(null);
      const E = (_ = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Pe}][${ke}]`)) == null ? void 0 : _.getAttribute(ke);
      o.current = !!E && S.button === 0, y && E && S.button === 0 && (y.dataset.selectPane = E);
    }, v = (S) => {
      var M;
      m();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const E = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      un(E) && (Jg(E), r.current = !0, d());
    }, w = (S) => {
      const k = un();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, b = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return p.addEventListener("pointerdown", g, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", m), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", b), p.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      m(), a.current && cancelAnimationFrame(a.current), p.removeEventListener("pointerdown", g, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", m), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", b), p.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ h(
      Gg,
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
function Gg({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = Fi(t), s = !!t && !!ao(o, e.text, e.page), [i, l] = I(!1);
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
            title: Ui ? "复制（⌘C）" : "复制（Ctrl+C）",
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
              /* @__PURE__ */ h(Es, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => {
          const u = c.icon ?? Ts;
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
function Yg(e, t) {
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
      r((f) => f.map((p) => p.id === u.id ? d : p));
    } catch (d) {
      r((f) => f.filter((p) => p.id !== u.id)), a(lr(d));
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
function Ia(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Zg(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Qg(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const ey = 4e3;
function ty() {
  try {
    return et().highlights ?? null;
  } catch {
    return null;
  }
}
function ny(e, t) {
  const n = un();
  if (!n) return [];
  const r = Fg().filter((s) => s.pane === "source" || s.pane === "translated");
  if (!r.length) return [];
  const o = n.text.slice(0, ey), a = r.every((s) => Qg(t.highlights, s.page, s.pane, o));
  return [{
    key: "highlight",
    label: a ? "已高亮" : "高亮这段",
    inSelectionBar: a ? void 0 : "高亮",
    icon: Ps,
    onSelect: () => {
      var s, i;
      if (!a) {
        for (const l of r) {
          const c = l.pane, u = l.rects[0], d = Ci(e.regions, e.metadata, c, l.page, { x: u.x + Math.min(u.w, 0.01), y: u.y + u.h / 2 });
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
function ry({ highlights: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((r) => r.rects.map((o, a) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${r.color}`,
      style: { left: o.x * t, top: o.y * n, width: o.w * t, height: o.h * n }
    },
    `${r.id}-${a}`
  ))) }) : null;
}
function oy({ picked: e, onRemove: t, onClose: n }) {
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
function ay() {
  const e = Tt(), t = j(ty, []), n = Yg(t, e.documentId), [r, o] = I(null), { shellEl: a, versionId: s } = e, i = !!(t && e.documentId);
  $(() => {
    if (!a || !i) return;
    const y = (v) => {
      var E, M, L, _;
      if (v.button !== 0 || !((M = (E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) != null && M.isCollapsed)) return;
      const w = (_ = (L = v.target) == null ? void 0 : L.closest) == null ? void 0 : _.call(L, `[${Pe}][${ke}]`), b = w ? Hi(w) : null;
      if (!b) return;
      const S = Ia(n.highlights, b.page, b.pane, s), k = Zg(S, (v.clientX - b.left) / b.width, (v.clientY - b.top) / b.height);
      o(k ? { highlight: k, left: v.clientX, top: Math.max(8, v.clientY - 42) } : null);
    }, m = () => o(null), g = (v) => {
      v.key === "Escape" && m();
    };
    return a.addEventListener("click", y), a.addEventListener("scroll", m, { passive: !0 }), document.addEventListener("keydown", g), () => {
      a.removeEventListener("click", y), a.removeEventListener("scroll", m), document.removeEventListener("keydown", g);
    };
  }, [a, i, n.highlights, s]);
  const { highlights: l, add: c } = n, { regions: u, metadata: d } = e, f = N(() => ny({ regions: u, metadata: d, versionId: s }, { highlights: l, add: c }), [u, d, s, l, c]), p = j(() => i ? {
    menuItems: f,
    pageLayer: ({ page: y, pane: m, width: g, height: v, active: w }) => w && m !== "compare" ? /* @__PURE__ */ h(ry, { highlights: Ia(l, y, m, s), width: g, height: v }) : null
  } : {}, [i, f, l, s]);
  return Lt(p), /* @__PURE__ */ R(Se, { children: [
    r ? /* @__PURE__ */ h(
      oy,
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
const sy = { id: "highlights", title: "高亮", Component: ay }, iy = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Ln = 1.5;
function ly(e, t) {
  const n = Ue(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function cy(e) {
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
function uy({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, y) => (p.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const p of d) {
      const y = ly(p, a);
      if (!y) continue;
      const m = st(p, o, "source");
      if (!m || m.box.page !== e) continue;
      const g = it(m, t, n);
      !g || g.width < 2 || g.height < 2 || (!u && ((f = m.pageSize) != null && f.width) && (u = t / m.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: p.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: iy } : void 0,
          rect: {
            left: g.left - Ln,
            top: g.top - Ln,
            width: g.width + Ln * 2,
            height: g.height + Ln * 2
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
const dy = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], xa = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function fy() {
  var E;
  const e = Tt(), [t, n] = I(null), [r, o] = I(0), [a, s] = I(!1), i = j(() => cy(e.regions), [e.regions]), l = mu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((E = c == null ? void 0 : c.source.background) == null ? void 0 : E.url) || "", [y, m] = I(null);
  $(() => {
    if (m(null), !p) return;
    const M = new AbortController();
    return Fs(p, M.signal).then((L) => {
      !M.signal.aborted && L && m(L);
    }).catch((L) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", L);
    }), () => M.abort();
  }, [p]);
  const g = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: b, translatedPane: S } = e, k = j(() => {
    const M = (L) => {
      n(L), o(Date.now()), L && w === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: rc,
        pressed: !!t,
        popup: (L) => /* @__PURE__ */ R("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          dy.filter((_) => _.value !== "translated" || g).map((_) => /* @__PURE__ */ h(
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
              xa[d.reason] || xa.not_kept,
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
      pageLayer: t ? ({ page: L, width: _, height: z, pane: P, active: T }) => !T || P !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        eo,
        {
          source: c.source,
          page: L,
          width: _,
          height: z,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ h(
        uy,
        {
          page: L,
          width: _,
          height: z,
          regions: i.get(L) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, g, w, b, c, a, d, f, u, y, S]);
  return Lt(k), null;
}
const hy = { id: "html-page", title: "HTML 页", Component: fy }, ji = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], Na = { pen: 35e-4, highlighter: 0.018 }, Aa = 0.015, Ir = "retainpdf.reader.ink.v1:";
function _a(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Ir + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function my(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Ir + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Ir + e);
    } catch {
    }
}
function py(e, t, n, r, o, a) {
  const s = Aa * Aa;
  return e.filter((i) => Wi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Wi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function gy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function yy(e) {
  const [t, n] = I(null), [r, o] = I(ji[0].key), [a, s] = I(() => _a(e)), i = A(a), l = A([]);
  $(() => {
    const m = _a(e);
    i.current = m, s(m), l.current = [];
  }, [e]);
  const c = N((m) => {
    i.current = m, s(m), my(e, m);
  }, [e]), u = N((m) => {
    const g = i.current, v = m(g);
    v !== g && (l.current = [...l.current.slice(-49), g], c(v));
  }, [c]), d = N((m) => {
    m.points.length < 1 || u((g) => [...g, { ...m, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((m) => {
    m.length && u((g) => g.filter((v) => !m.includes(v.id)));
  }, [u]), p = N((m) => {
    u((g) => g.some((v) => v.page === m) ? g.filter((v) => v.page !== m) : g);
  }, [u]), y = N(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: p }),
    [t, r, a, d, f, y, p]
  );
}
const by = [
  { tool: "pen", label: "画笔", Icon: Fn },
  { tool: "highlighter", label: "荧光笔", Icon: Ps },
  { tool: "eraser", label: "橡皮", Icon: oc }
];
function vy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function wy({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ R(Se, { children: [
    by.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ h(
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
    ji.map((o) => /* @__PURE__ */ h(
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
    /* @__PURE__ */ h(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(ac, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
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
        children: /* @__PURE__ */ h(lt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function La({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(wy, { ink: e, page: t, onPick: n }) });
}
function Sy(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (vy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const ky = "reader-ink-layer";
function Ty(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ca({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Ty(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Ey({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = I(null), i = A(!1), l = o.strokes.filter((m) => Wi(m, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (m) => {
    const g = m.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (m.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (m.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, d = (m, g) => o.erase(py(o.strokes, e, t, m, g, r / Math.max(1, n))), f = (m) => {
    if (!o.tool || m.button !== 0) return;
    m.preventDefault(), m.stopPropagation(), m.currentTarget.setPointerCapture(m.pointerId), i.current = !0;
    const [g, v] = u(m);
    o.tool === "eraser" ? d(g, v) : s([[g, v]]);
  }, p = (m) => {
    if (!i.current || !o.tool) return;
    m.stopPropagation();
    const [g, v] = u(m);
    o.tool === "eraser" ? d(g, v) : s((w) => w ? gy(w, g, v) : [[g, v]]);
  }, y = (m) => {
    i.current && (i.current = !1, m.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: Na[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      className: ky,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: p,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((m) => /* @__PURE__ */ h(Ca, { stroke: m, width: n, height: r }, m.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ca, { stroke: { tool: o.tool, color: o.color, width: Na[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Py = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function My(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Fn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ R("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Fn, { ...Ne }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ h(La, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ h(La, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ h(Ey, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Py
  };
}
function Ry() {
  const e = Tt(), t = yy(e.resetKey);
  Sy(t);
  const n = j(() => My(t), [t]);
  return Lt(n), null;
}
const Iy = { id: "ink", title: "画笔", Component: Ry };
function xy(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Ny = hs(() => import("./ReaderMarkdownPanel-Brl-Q70U.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Ki = { id: "markdown", label: "Markdown", short: "MD", Icon: sc, needsJob: !0 };
function Ay() {
  const e = Tt(), t = e.activePanel === Ki.id;
  if (!xy(t)) return null;
  const r = /* @__PURE__ */ h(fs, { fallback: null, children: /* @__PURE__ */ h(Ny, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Ls(r, e.panelHost) : r;
}
const _y = {
  id: "markdown",
  title: "Markdown",
  Component: Ay,
  panels: [Ki]
}, Vi = "reader-xref", xr = "data-xref", sn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Ly = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${sn})`), Cy = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Nr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function $y(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Dy(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Oy(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = Ue(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function zy(e, t, n) {
  return (e.find((o) => Ue(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Fy(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Ue(r), s = Dy(r);
    if (a === "formula") {
      for (const y of s.matchAll(Cy)) {
        const m = Nr(y[1]);
        m && n({ key: `equation:${m}`, kind: "equation", label: m, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Ly.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = $y(i[1]), u = Nr(i[2]), d = Oy(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], p = new Map(e.map((y, m) => [y.itemId, m]));
    f.sort((y, m) => (p.get(y) ?? 0) - (p.get(m) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: zy(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const By = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${sn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${sn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${sn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${sn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Hy(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of By) {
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
function Uy(e, t) {
  return Hy(e, t).map((n) => ({ start: n.start, end: n.end, className: Vi, attrs: { [xr]: n.key } }));
}
const jy = { figure: "图", table: "表", equation: "式" };
function $a(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${jy[e.kind]} ${e.label}`;
}
const Da = { figure: "图", table: "表", formula: "公式", text: "文字" }, yt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Wy(e, t, n) {
  const r = st(e, t, n), o = r ? it(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = bi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Ky(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = st(u, t, n), f = d ? it(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = bi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Vy(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function qy(e, t) {
  const n = (o) => {
    const a = Ue(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Jy({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var z;
  const l = t.find((P) => P.itemId === e) ?? null, c = j(() => l ? qy(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = I(yt.indexOf(1)), p = yt[d], y = A(null), [m, g] = I(0);
  Le(() => {
    const P = y.current;
    if (!P) return;
    const T = () => g(P.clientWidth);
    T();
    const x = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return x == null || x.observe(P), () => x == null ? void 0 : x.disconnect();
  }, []);
  const v = N((P) => {
    const T = c[u + P];
    T && s(T.itemId);
  }, [c, u, s]);
  $(() => {
    const P = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), v(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), v(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((x) => Math.min(yt.length - 1, x + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((x) => Math.max(0, x - 1));
      else if (T.key === "0")
        T.preventDefault(), f(yt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", P, !0), () => window.removeEventListener("keydown", P, !0);
  }, [i, v]), $(() => {
    const P = y.current;
    if (!P) return;
    const T = (x) => {
      !x.ctrlKey && !x.metaKey || (x.preventDefault(), f((D) => Math.max(0, Math.min(yt.length - 1, D + (x.deltaY < 0 ? 1 : -1)))));
    };
    return P.addEventListener("wheel", T, { passive: !1 }), () => P.removeEventListener("wheel", T);
  }, []);
  const w = A(null);
  if (!l) return null;
  const b = Ue(l), S = o.map((P) => ({
    pane: P,
    pdf: (P === "translated" && a ? r.source : r[P]) ?? null,
    where: Wy(l, n, P)
  })).filter((P) => !!(P.pdf && P.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, E * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), L = S.length ? Vy(Math.max(120, (m - k * (S.length - 1) - 32) / S.length), M, S.map((P) => P.where.aspect)) : 0, _ = ((z = S[0]) == null ? void 0 : z.where.page) ?? l.source.page;
  return /* @__PURE__ */ R("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Da[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ R("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ R("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ R("span", { className: "reader-zoom-title", children: [
          Da[b] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ R("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Pt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ h(ys, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Pt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => v(1), children: /* @__PURE__ */ h(Ms, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Pt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((P) => Math.max(0, P - 1)), children: /* @__PURE__ */ h(Rs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(yt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Pt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === yt.length - 1, onClick: () => f((P) => Math.min(yt.length - 1, P + 1)), children: /* @__PURE__ */ h(Is, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Pt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(lt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (P) => {
            const T = y.current;
            !T || P.button !== 0 || (w.current = { x: P.clientX, y: P.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(P.pointerId));
          },
          onPointerMove: (P) => {
            const T = y.current, x = w.current;
            !T || !x || (T.scrollLeft = x.left - (P.clientX - x.x), T.scrollTop = x.top - (P.clientY - x.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && m ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: P, pdf: T, where: x }) => /* @__PURE__ */ R("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ h("figcaption", { children: P === "source" ? "原文" : "译文" }) : null,
            P === "translated" && a ? /* @__PURE__ */ h(qi, { layout: a, pdf: T, where: x, cssWidth: L * p }) : /* @__PURE__ */ h(
              En,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: x.page,
                region: x.fraction,
                cssWidth: L * p,
                label: `${P === "source" ? "原文" : "译文"}第 ${x.page} 页`
              }
            )
          ] }, P)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: m ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function qi({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ R("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(En, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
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
const Xy = 380, Gy = 320, Ot = 8;
function Yy(e, t, n) {
  const r = Math.max(Ot, Math.min(e.left, n.width - t.width - Ot)), o = e.bottom + Ot, a = o + t.height <= n.height - Ot ? o : Math.max(Ot, e.top - Ot - t.height);
  return { left: r, top: a };
}
function Zy({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((p) => t.find((y) => y.itemId === p)).filter((p) => !!p);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of s) {
    const y = p === "translated" && !r.translated ? o : null, m = y ? r.source : r[p], g = m ? Ky(a, n, p) : null;
    if (m && g) {
      i = { pdf: m, where: g, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Xy, Gy / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Yy(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ R("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ R("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: $a(e.target) }),
      /* @__PURE__ */ R("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(qi, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(En, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: $a(e.target) })
  ] });
}
const Qy = 250;
function eb(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function tb(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function nb({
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
    const { shellEl: p, primaryPane: y } = u.current;
    return jt(p, y);
  }, []);
  $(() => {
    if (!e) return;
    const p = (b) => {
      var S, k;
      return (k = (S = b.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${Vi}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, m = (b) => {
      var M;
      const S = p(b);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(xr) || "");
      if (!k) return;
      const E = ((M = S.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const L = S.getBoundingClientRect();
        a({ target: k, pane: E, anchor: { left: L.left, top: L.top, right: L.right, bottom: L.bottom } });
      }, Qy);
    }, g = (b) => {
      const S = p(b);
      !S || S.contains(b.relatedTarget) || (y(), a(null));
    }, v = (b) => {
      var L, _;
      const S = p(b);
      if (!S || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((L = window.getSelection) == null ? void 0 : L.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(xr) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), y(), a(null);
      const E = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((z) => eb(z, M)), u.current.follow(k, E);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", m), e.addEventListener("pointerout", g), e.addEventListener("click", v, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", m), e.removeEventListener("pointerout", g), e.removeEventListener("click", v, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = N((p) => {
    const y = d();
    if (!y) return !1;
    const m = tb(l.current, y, p);
    if (!m) return !1;
    const { shellEl: g, primaryPane: v } = u.current;
    return Rt(g, m.to, "auto", v) ? (i(m.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
const rb = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function ob() {
  const e = Tt(), t = j(() => Fy(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = nb({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Uy(s, t) : void 0,
    shortcuts: rb
  }), [t]);
  return Lt(a), /* @__PURE__ */ R(Se, { children: [
    o.preview ? /* @__PURE__ */ h(Zy, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ R(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(ic, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const ab = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: ob }, Oa = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Ji = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, sb = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function ib(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function cr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? ib(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function rt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function za(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function lb(e) {
  return e.role === "reviewer" ? `审校${cr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${cr(e.range)}` : `翻译${cr(e.range)}`;
}
function cb(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Ji[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Qe(c, r, u.map((d) => d.id), (d) => rt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Qe(l, r, [c], (d) => rt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Qe({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: lb(c) }, r, o, (p) => rt(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Qe(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Qe(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => rt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(a, r, t.ok_ids, (f) => rt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => rt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Qe(a, r, o, (u) => rt(u, n, `${sb[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Qe(a, r, o.slice(0, 1), (c) => rt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? za(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Qe(a, r, o.slice(0, 1), (c) => rt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? za(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Qe(a, r, o.slice(0, 1), (c) => rt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function ub(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function db(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const fb = Ji, hb = 1800;
function mb() {
  let e = Oa, t = [];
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
      s && t.push(a), e = cb(e, a), o();
    },
    finish() {
      e = ub(e), o();
    },
    reset(a = !0) {
      e = Oa, a || (t = []), o();
    },
    recorded: () => t
  };
}
function pb(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), hb) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Xi(e, t) {
  return _t(e.subscribe, () => e.get().pages[t]);
}
function gb(e) {
  return _t(e.subscribe, e.get);
}
function yb({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => mb(), [r]), a = _t(o.subscribe, () => o.get().started), [s, i] = I(!0), [l, c] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = A(null), [p, y] = I("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const m = p === r;
  $(() => {
    if (!e || !t || !m) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, m, o]), $(() => {
    if (!a || !t) return;
    const v = $s();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (b) => c(new Map(b.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), $(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const g = N((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = pb(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: g };
}
const bb = 58;
function vb(e) {
  const [t, n] = I(null);
  return Le(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + bb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function wb({ trace: e, shellEl: t, total: n }) {
  const r = gb(e.store), o = vb(t), [a, s] = I(0);
  if ($(() => {
    r.counts.terms && s((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const y of Object.values(p.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return Ls(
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
                /* @__PURE__ */ h(lc, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(lt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Sb = 45, kb = 0.9;
function Tb() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Eb(e, t = !0) {
  const n = [...e], r = !t || Tb() || typeof requestAnimationFrame != "function", [o, a] = I(r ? n.length : 0), s = A(e), i = A(o);
  return $(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const y = l - i.current, m = Math.max(Sb, y / kb);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(m * p))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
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
function Pb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Mb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Eb(e.draft, !n), o = { fontSize: `${t}px` };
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
function Rb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ R("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ R("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(lt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ R("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Ib({ store: e, pageIdx: t }) {
  const n = Xi(e, t);
  if (!n) return null;
  const { done: r, active: o } = db(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${fb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ R("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function xb({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ R("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Pb(t) ? /* @__PURE__ */ h(Mb, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Fa.skipped} · ${t.note}` : Fa[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(Rb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Nb({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Xi(e, o), [s, i] = I(null), l = A(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ R("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(xb, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(Ib, { store: e, pageIdx: o })
  ] });
}
function Ab() {
  const e = Tt(), t = j(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = yb({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: cc,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ h(Nb, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Lt(c), o && a ? /* @__PURE__ */ h(wb, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const _b = { id: "translation-trace", title: "翻译过程", Component: Ab }, io = [Iy, _y, Ag, ab, sy, kg, _b, hy];
function lo(e = io) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Lb(e) {
  const t = tt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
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
function Cb(e) {
  const t = tt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: y }) => /* @__PURE__ */ R(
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
          p ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: p }) : null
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
        children: /* @__PURE__ */ h(lt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function $b(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Db(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Ob(e) {
  return e / 100 * window.innerHeight;
}
function zb(e) {
  return e / 100 * window.innerWidth;
}
function Fb(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function ln({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = Fb(n);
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
      r = Db(t, o);
      break;
    }
    case "em": {
      r = $b(t, o);
      break;
    }
    case "vh": {
      r = Ob(o);
      break;
    }
    case "vw": {
      r = zb(o);
      break;
    }
  }
  return r;
}
function De(e) {
  return parseFloat(e.toFixed(3));
}
function Jt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Ar(e) {
  const { panels: t } = e, n = Jt({ group: e });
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
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = De(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = De(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = De(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = ln({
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
function we(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function _r(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Bb : Hb
  );
}
function Bb(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Hb(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Gi(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Yi(e, t) {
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
function Ub({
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
    const { x: i, y: l } = Yi(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return we(o, "No rect found"), o;
}
let Cn;
function jb() {
  return Cn === void 0 && (typeof matchMedia == "function" ? Cn = !!matchMedia("(pointer:coarse)").matches : Cn = !1), Cn;
}
function Zi(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = _r(
    n,
    Array.from(t.children).filter(Gi).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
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
        const g = r.find(
          (v) => v.element === m
        );
        if (g) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = m.getBoundingClientRect();
            let b;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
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
              switch (p.length) {
                case 0: {
                  b = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const E = p[0], M = Ub({
                    orientation: n,
                    rects: [v, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  b = [
                    E,
                    M === v ? k : S
                  ];
                  break;
                }
                default: {
                  b = p;
                  break;
                }
              }
            } else
              p.length ? b = p : b = [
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
            for (const S of b) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const E = jb() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
              const M = y <= c || y > u;
              !i && !M && s.push({
                group: e,
                groupSize: Jt({ group: e }),
                panels: [f, g],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = g, p = [];
        }
      } else if (m.hasAttribute("data-separator")) {
        m.ariaDisabled !== null && (i = !0);
        const g = o.find(
          (v) => v.element === m
        );
        g ? p.push(g) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return s;
}
var vt;
class Qi {
  constructor() {
    Ro(this, vt, {});
  }
  addListener(t, n) {
    const r = Gt(this, vt)[t];
    return r === void 0 ? Gt(this, vt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Gt(this, vt)[t];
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
    Io(this, vt, {});
  }
  removeListener(t, n) {
    const r = Gt(this, vt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
vt = new WeakMap();
let Kt = {
  cursorFlags: 0,
  state: "inactive"
};
const co = new Qi();
function xt() {
  return Kt;
}
function Wb(e) {
  return co.addListener("change", e);
}
function Kb(e) {
  const t = Kt, n = { ...Kt };
  n.cursorFlags = e, Kt = n, co.emit("change", {
    prev: t,
    next: n
  });
}
function Vt(e) {
  const t = Kt;
  Kt = e, co.emit("change", {
    prev: t,
    next: e
  });
}
const Vb = (e) => e, ur = () => {
}, el = 1, tl = 2, nl = 4, rl = 8, Ba = 3, Ha = 12;
let $n;
function Ua() {
  return $n === void 0 && ($n = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && ($n = !0)), $n;
}
function qb({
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
        if (e && Ua()) {
          const a = (e & el) !== 0, s = (e & tl) !== 0, i = (e & nl) !== 0, l = (e & rl) !== 0;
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
    return Ua() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ja = /* @__PURE__ */ new WeakMap();
function uo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ja.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = xt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = qb({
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
  ja.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let at = /* @__PURE__ */ new Map();
const ol = new Qi();
function Jb(e) {
  at = new Map(at), at.delete(e);
}
function Wa(e, t) {
  for (const [n] of at)
    if (n.id === e)
      return n;
}
function St(e, t) {
  for (const [n, r] of at)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Ct() {
  return at;
}
function fo(e, t) {
  return ol.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function pt(e, t, n) {
  const r = at.get(e);
  at = new Map(at), at.set(e, t), ol.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function al(e) {
  const t = xt();
  let n = !1;
  switch (t.state) {
    case "active":
      Vt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (uo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = St(r.group.id, !0);
        pt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ka(e) {
  e.defaultPrevented || al(e.currentTarget);
}
function Xb(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Yi(n, a.rect);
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
function Gb(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Yb(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ja(e),
    b: Ja(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  we(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: qa(Va(n.a)),
    b: qa(Va(n.b))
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
const Zb = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Qb(e) {
  const t = getComputedStyle(sl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function ev(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Qb(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Zb.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Va(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (we(n, "Missing node"), ev(n)) return n;
  }
  return null;
}
function qa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ja(e) {
  const t = [];
  for (; e; )
    t.push(e), e = sl(e);
  return t;
}
function sl(e) {
  const { parentNode: t } = e;
  return Gb(t) ? t.host : t;
}
function tv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function nv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Gi(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Yb(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (tv(r.getBoundingClientRect(), t))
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
    const a = Zi(o), s = Xb(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && nv({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function rv(e, t) {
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
function ot(e, t) {
  return _e(e, t) ? 0 : e > t ? 1 : -1;
}
function Ht({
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
  if (ot(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      ot(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = De(r), r;
}
function gn({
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
  we(u != null, "Invalid first pivot index"), we(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const m = e < 0 ? d : u, g = n[m];
        we(
          g,
          `Panel constraints not found for index ${m}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = g;
        if (w) {
          const S = i[m];
          if (we(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), _e(S, v)) {
            const k = b - S;
            ot(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const m = e < 0 ? u : d, g = n[m];
        we(
          g,
          `No panel constraints found for index ${m}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = g;
        if (w) {
          const S = i[m];
          if (we(
            S != null,
            `Previous layout not found for panel index ${m}`
          ), _e(S, b)) {
            const k = S - v;
            ot(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const m = e < 0 ? d : u, g = n[m];
      we(
        g,
        `Panel constraints not found for index ${m}`
      );
      const v = i[m], { collapsible: w, collapsedSize: b, minSize: S } = g;
      if (w && ot(v, S) < 0)
        if (e > 0) {
          const k = S - b, E = k / 2, M = v + e;
          ot(M, S) < 0 && (e = ot(e, E) <= 0 ? 0 : k);
        } else {
          const k = S - b, E = 100 - k / 2, M = v - e;
          ot(M, S) < 0 && (e = ot(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const m = e < 0 ? 1 : -1;
    let g = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const b = i[g];
      we(
        b != null,
        `Previous layout not found for panel index ${g}`
      );
      const S = Ht({
        overrideDisabledPanels: s,
        panelConstraints: n[g],
        prevSize: b,
        size: 100
      }) - b;
      if (v += S, g += m, g < 0 || g >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let m = e < 0 ? u : d;
    for (; m >= 0 && m < n.length; ) {
      const g = Math.abs(e) - Math.abs(f), v = i[m];
      we(
        v != null,
        `Previous layout not found for panel index ${m}`
      );
      const w = v - g, b = Ht({
        overrideDisabledPanels: s,
        panelConstraints: n[m],
        prevSize: v,
        size: w
      });
      if (!_e(v, b) && (f += v - b, c[m] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? m-- : m++;
    }
  }
  if (rv(l, c))
    return o;
  {
    const m = e < 0 ? d : u, g = i[m];
    we(
      g != null,
      `Previous layout not found for panel index ${m}`
    );
    const v = g + f, w = Ht({
      overrideDisabledPanels: s,
      panelConstraints: n[m],
      prevSize: g,
      size: v
    });
    if (c[m] = w, !_e(w, v)) {
      let b = v - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        we(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const E = k + b, M = Ht({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: E
        });
        if (_e(k, M) || (b -= M - k, c[S] = M), _e(b, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (m, g) => g + m,
    0
  );
  if (!_e(p, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((m, g, v) => (m[y[v]] = g, m), {});
}
function Nt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ot(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function At({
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
    const u = Ht({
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
      we(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Ht({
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
function il({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Ct();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: y
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: p,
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
    const f = a(), p = c.findIndex((g) => g.id === t), y = p === 0, m = p === c.length - 1;
    if (m && l < f && (y || c.slice(0, p).every((g, v) => {
      const w = d[v];
      return (w == null ? void 0 : w.collapsible) && _e(w.collapsedSize, u[w.panelId]);
    }))) {
      const g = c.slice(0, p).reduce((v, w) => v + u[w.id], 0);
      return {
        ...u,
        [t]: De(100 - g)
      };
    }
    return gn({
      delta: m ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: m ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: y,
      separatorToPanels: m
    } = n(), g = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), v = At({
      layout: g,
      panelConstraints: d
    });
    Nt(y, v) || pt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: v,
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      const { group: c } = n(), { element: u } = o(), d = Jt({ group: c }), f = ln({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = De(f / d * 100);
      i(p);
    }
  };
}
function Xa(e) {
  if (e.defaultPrevented)
    return;
  const t = Ct();
  ho(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = il({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Dn(e) {
  const t = Ct();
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
    const n = Ct();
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
      } = t(), c = At({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Nt(i, c) || pt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function Et(e, t) {
  const n = Dn(e), r = St(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  we(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  we(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = ll({ groupId: n.id }).getLayout(), l = gn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = At({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  Nt(i, c) || pt(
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
function Ga(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Dn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Et(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Et(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Et(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Et(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Et(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Dn(t), o = St(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        we(l, "Matching separator not found");
        const c = i.get(l);
        we(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (we(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Et(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Dn(t).separators.map(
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
        e.preventDefault(), Et(t, -100);
        break;
      }
    }
}
function Ya(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Ct(), n = ho(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Vt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function cl({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: p } = u, { disableCursor: y } = u.mutableState;
    let m = 0;
    a ? f === "horizontal" ? m = (t.clientX - a.x) / d * 100 : m = (t.clientY - a.y) / d * 100 : f === "horizontal" ? m = t.clientX < 0 ? -100 : 100 : m = t.clientY < 0 ? -100 : 100;
    const g = r.get(u), v = o.get(u);
    if (!g || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: b,
      groupSize: S,
      layout: k,
      separatorToPanels: E
    } = v;
    if (b && k && E) {
      const M = gn({
        delta: m,
        initialLayout: g,
        panelConstraints: b,
        pivotIndices: c.panels.map((L) => p.indexOf(L)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Nt(M, k)) {
        if (m !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= m < 0 ? el : tl;
              break;
            }
            case "vertical": {
              i |= m < 0 ? nl : rl;
              break;
            }
          }
      } else
        pt(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: b,
          groupSize: S,
          layout: M,
          separatorToPanels: E
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Ba : l |= i & Ba, t.movementY === 0 ? l |= s & Ha : l |= i & Ha, Kb(l), uo(e);
}
function Za(e) {
  const t = Ct(), n = xt();
  switch (n.state) {
    case "active":
      cl({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Qa(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = xt(), n = Ct();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Vt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = St(a.group.id, !0);
          pt(a.group, s, {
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
      cl({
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
      a.length === 0 ? t.state !== "inactive" && Vt({
        cursorFlags: 0,
        state: "inactive"
      }) : Vt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), uo(e.currentTarget);
      break;
    }
  }
}
function es(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (xt().state) {
      case "hover":
        Vt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ts(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || al(e.currentTarget) && e.preventDefault();
}
function ns(e) {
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
function ov(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Jt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: De(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function av(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function sv({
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
        const p = f / 100 * n, y = De(
          p / t * 100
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
function iv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const zt = /* @__PURE__ */ new Map();
function lv(e) {
  let t = !0;
  we(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const m of y) {
      const { borderBoxSize: g, target: v } = m;
      if (v === e.element) {
        if (t) {
          const w = Jt({ group: e });
          if (w === 0)
            return;
          const b = St(e.id);
          if (!b)
            return;
          const S = Ar(e), k = b.defaultLayoutDeferred ? ns(S) : b.layout, E = sv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), M = At({
            layout: E,
            panelConstraints: S
          });
          if (!b.defaultLayoutDeferred && Nt(b.layout, M) && av(
            b.derivedPanelConstraints,
            S
          ) && b.groupSize === w)
            return;
          pt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        ov(e, v, g);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    we(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = Jt({ group: e }), i = Ar(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (iv(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? ns(i), d = At({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  zt.set(
    f,
    (zt.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return Zi(e).forEach((y) => {
    y.separator && p.set(y.separator, y.panels);
  }), pt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((y) => {
    we(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", Ga);
  }), zt.get(f) === 1 && (f.addEventListener("contextmenu", Ka, !0), f.addEventListener("dblclick", Xa, !0), f.addEventListener("pointerdown", Ya, !0), f.addEventListener("pointerleave", Za), f.addEventListener("pointermove", Qa), f.addEventListener("pointerout", es), f.addEventListener("pointerup", ts, !0)), function() {
    t = !1, zt.set(
      f,
      Math.max(0, (zt.get(f) ?? 0) - 1)
    ), Jb(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", Ga);
    }), zt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ka,
      !0
    ), f.removeEventListener(
      "dblclick",
      Xa,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ya,
      !0
    ), f.removeEventListener("pointerleave", Za), f.removeEventListener("pointermove", Qa), f.removeEventListener("pointerout", es), f.removeEventListener("pointerup", ts, !0)), a.disconnect();
  };
}
function cv() {
  const [e, t] = I({}), n = N(() => t({}), []);
  return [e, n];
}
function mo(e) {
  const t = ms();
  return `${e ?? t}`;
}
const $t = typeof window < "u" ? Le : $;
function dn(e) {
  const t = A(e);
  return $t(() => {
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
  return dn((t) => {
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
  return $t(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const ul = wn(null);
function uv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Vb
  });
  zr(t, () => n.current, []), $t(() => {
    Object.assign(
      n.current,
      ll({ groupId: e })
    );
  });
}
function dl({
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
  ...p
}) {
  const y = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), m = dn((P) => {
    Nt(y.current.onLayoutChange, P) || (y.current.onLayoutChange = P, l == null || l(P));
  }), g = dn(
    (P, T) => {
      Nt(y.current.onLayoutChanged, P) || (y.current.onLayoutChanged = P, c == null || c(P, { isUserInteraction: T }));
    }
  ), v = mo(i), w = A(null), [b, S] = cv(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = po(w, a);
  uv(v, s);
  const M = dn(
    (P, T) => {
      const x = xt(), D = Wa(P), O = St(P);
      if (O) {
        let W = !1;
        switch (x.state) {
          case "active": {
            W = x.hitRegions.some(
              (q) => q.group === D
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[T] ?? 1,
          pointerEvents: W ? "none" : void 0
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
  }), _ = j(
    () => ({
      get disableCursor() {
        return !!L.disableCursor;
      },
      getPanelStyles: M,
      id: v,
      orientation: u,
      registerPanel: (P) => {
        const T = k.current;
        return T.panels = _r(u, [
          ...T.panels,
          P
        ]), S(), () => {
          T.panels = T.panels.filter(
            (x) => x !== P
          ), S();
        };
      },
      registerSeparator: (P) => {
        const T = k.current;
        return T.separators = _r(u, [
          ...T.separators,
          P
        ]), S(), () => {
          T.separators = T.separators.filter(
            (x) => x !== P
          ), S();
        };
      },
      updatePanelProps: (P, { disabled: T }) => {
        const x = k.current.panels.find(
          (W) => W.id === P
        );
        x && (x.panelConstraints.disabled = T);
        const D = Wa(v), O = St(v);
        D && O && pt(D, {
          ...O,
          derivedPanelConstraints: Ar(D)
        });
      },
      updateSeparatorProps: (P, {
        disabled: T,
        disableDoubleClick: x
      }) => {
        const D = k.current.separators.find(
          (O) => O.id === P
        );
        D && (D.disabled = T, D.disableDoubleClick = x);
      }
    }),
    [M, v, S, u, L]
  ), z = A(null);
  return $t(() => {
    const P = w.current;
    if (P === null)
      return;
    const T = k.current;
    let x;
    if (L.defaultLayout !== void 0 && Object.keys(L.defaultLayout).length === T.panels.length) {
      x = {};
      for (const de of T.panels) {
        const oe = L.defaultLayout[de.id];
        oe !== void 0 && (x[de.id] = oe);
      }
    }
    const D = {
      disabled: !!o,
      element: P,
      id: v,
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
    z.current = D;
    const O = lv(D), { defaultLayoutDeferred: W, derivedPanelConstraints: q, layout: le } = St(D.id, !0);
    !W && q.length > 0 && (m(le), g(le, !1));
    const me = fo(v, (de) => {
      const { defaultLayoutDeferred: oe, derivedPanelConstraints: J, layout: ie } = de.next;
      if (oe || J.length === 0)
        return;
      const Me = D.panels.map(({ id: ee }) => ee).join(",");
      D.mutableState.layouts[Me] = ie, J.forEach((ee) => {
        if (ee.collapsible) {
          const { layout: Ie } = de.prev ?? {};
          if (Ie) {
            const se = _e(
              ee.collapsedSize,
              ie[ee.panelId]
            ), te = _e(
              ee.collapsedSize,
              Ie[ee.panelId]
            );
            se && !te && (D.mutableState.expandedPanelSizes[ee.panelId] = Ie[ee.panelId]);
          }
        }
      });
      const ae = xt().state !== "active";
      m(ie), ae && g(ie, de.isUserInteraction);
    });
    return () => {
      z.current = null, O(), me();
    };
  }, [
    o,
    v,
    g,
    m,
    u,
    b,
    L
  ]), $(() => {
    const P = z.current;
    P && (P.mutableState.defaultLayout = n, P.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(ul.Provider, { value: _, children: /* @__PURE__ */ h(
    "div",
    {
      ...p,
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
dl.displayName = "Group";
function yo() {
  const e = Mt(ul);
  return we(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function dv(e, t) {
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
  zr(t, () => r.current, []), $t(() => {
    Object.assign(
      r.current,
      il({ groupId: n, panelId: e })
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
  style: p,
  ...y
}) {
  const m = !!l, g = mo(l), v = go({
    disabled: a
  }), w = A(null), b = po(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: E,
    registerPanel: M,
    updatePanelProps: L
  } = yo(), _ = d !== null, z = dn(
    (D, O, W) => {
      d == null || d(D, l, W);
    }
  );
  $t(() => {
    const D = w.current;
    if (D !== null) {
      const O = {
        element: D,
        id: g,
        idIsStable: m,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: _ ? z : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: v.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return M(O);
    }
  }, [
    i,
    n,
    r,
    o,
    _,
    g,
    m,
    c,
    u,
    z,
    M,
    v
  ]), $(() => {
    L(g, { disabled: a });
  }, [a, g, L]), dv(g, f);
  const P = () => {
    const D = S(k, g);
    if (D)
      return JSON.stringify(D);
  }, T = _t(
    (D) => fo(k, D),
    P,
    P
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
      "data-testid": g,
      id: g,
      ref: b,
      style: {
        ...fv,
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
            ...p,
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
Lr.displayName = "Panel";
const fv = {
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
function hv({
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
    a = At({
      layout: gn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = At({
      layout: gn({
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
function fl({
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
  }), [u, d] = I({}), [f, p] = I("inactive"), [y, m] = I(!1), g = A(null), v = po(g, o), {
    disableCursor: w,
    id: b,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: E
  } = yo(), M = S === "horizontal" ? "vertical" : "horizontal";
  $t(() => {
    const z = g.current;
    if (z !== null) {
      const P = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: z,
        id: l
      }, T = k(P), x = Wb(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === P
            ) ? O.next.state : "inactive"
          );
        }
      ), D = fo(
        b,
        (O) => {
          const { derivedPanelConstraints: W, layout: q, separatorToPanels: le } = O.next, me = le.get(P);
          if (me) {
            const de = me[0], oe = me.indexOf(de);
            d(
              hv({
                layout: q,
                panelConstraints: W,
                panelId: de.id,
                panelIndex: oe
              })
            );
          }
        }
      );
      return () => {
        x(), D(), T();
      };
    }
  }, [b, l, k, c]), $(() => {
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
      ref: v,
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
fl.displayName = "Separator";
const bo = 30, vo = 65, yn = 50, mv = 100 - vo, pv = 100 - bo;
function gv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(vo, Math.max(bo, t)) : yn;
}
function wo(e) {
  return 100 - e;
}
function Ft(e) {
  return `${e}%`;
}
const So = "reader-document", bn = "reader-assistant", hl = "retainpdf.reader.ai-split-layout.v1", yv = {
  [So]: wo(yn),
  [bn]: yn
};
function ko(e) {
  const t = gv(e == null ? void 0 : e[bn]);
  return {
    [So]: wo(t),
    [bn]: t
  };
}
function bv() {
  try {
    const e = JSON.parse(localStorage.getItem(hl) || "null");
    return ko(e);
  } catch {
    return yv;
  }
}
function vv(e) {
  try {
    localStorage.setItem(hl, JSON.stringify(ko(e)));
  } catch {
  }
}
function dr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ko(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[bn]}vw`
  );
}
function wv() {
  const e = A(null), [t] = I(bv);
  Le(() => {
    const o = e.current;
    return dr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = N((o) => {
    dr(e.current, o);
  }, []), r = N((o, a) => {
    dr(e.current, o), a.isUserInteraction && vv(o);
  }, []);
  return /* @__PURE__ */ R(
    dl,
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
            defaultSize: Ft(wo(yn)),
            minSize: Ft(mv),
            maxSize: Ft(pv)
          }
        ),
        /* @__PURE__ */ h(
          fl,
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
            id: bn,
            defaultSize: Ft(yn),
            minSize: Ft(bo),
            maxSize: Ft(vo)
          }
        )
      ]
    }
  );
}
function Sv({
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
function kv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(Sv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ R(Se, { children: [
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
function Tv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Ev() {
  const [e, t] = I(!1), n = ms(), r = A(null), o = xi(), a = j(() => [...of, ...Xm(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Tv(i.target)) return;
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
        children: /* @__PURE__ */ h(uc, { ...Ne, "aria-hidden": !0 })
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
const Pv = ["source", "sideBySide", "translated"], Mv = { source: "", translated: "", sideBySide: "" };
function Rv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = zn(e.sourceUrl), n = zn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Pc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Iv(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Rv(e) : Mv,
    [e]
  ), o = j(
    () => Pv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = zn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Ec(s, {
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
        Rc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const xv = {
  source: vs,
  sideBySide: ws,
  translated: Ss
}, Nv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Av(e) {
  const t = tt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Iv(n), i = A(null);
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
      /* @__PURE__ */ h(dc, { ...Ne, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = _l[l], u = zn(r[l]), d = a.has(l), f = !!u && !d, p = f ? "" : Ll(l, r), y = xv[l];
      return /* @__PURE__ */ R(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ h(y, { ...Ne, "aria-hidden": !0 }),
            /* @__PURE__ */ R("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ R("span", { className: "reader-download-action-label", children: [
                Nv[l],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const _v = "retainpdf:reader:bookmarks:v1:", Lv = 200;
function To() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ml(e) {
  const t = `${e || ""}`.trim();
  return t ? `${_v}${t}` : "";
}
function Cv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function fn(e, t = To()) {
  const n = ml(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Cv(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Cr = /* @__PURE__ */ new Set();
function $v(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Cr.add(n), () => {
    Cr.delete(n);
  };
}
function $r(e, t, n) {
  const r = ml(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Lv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Cr]) a(e);
  return o;
}
function Dv(e, t, n = "", { storage: r = To(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = fn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? $r(e, a.filter((i) => i.page !== s), r) : $r(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Ov(e, t, n = To()) {
  return $r(e, fn(e, n).filter((r) => r.page !== t), n);
}
function zv(e, t) {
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
function pl(e, t) {
  const [n, r] = I(() => fn(e));
  $(() => (r(fn(e)), $v(e, () => r(fn(e)))), [e]);
  const o = N((s) => {
    r(Dv(e, s, zv(t, s)));
  }, [e, t]), a = N((s) => r(Ov(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Fv({ filled: e }) {
  return /* @__PURE__ */ h(fc, { ...Ne, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Bv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = pl(e, r);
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
        children: /* @__PURE__ */ h(Fv, { filled: i })
      }
    ),
    /* @__PURE__ */ h(Hv, { scope: e })
  ] });
}
function Hv({ scope: e }) {
  var l;
  const [t, n] = I(!1), r = A(null), { favorites: o, remove: a } = Fi(e), s = (l = tt()) == null ? void 0 : l.goToPage;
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
        children: /* @__PURE__ */ h(Es, { ...Ne, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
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
            children: /* @__PURE__ */ h(lt, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ h("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function Uv(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function jv(e) {
  const t = tt(), n = to(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = _u(a), d = a > Js + 1e-3, f = a < Kn - 1e-3, p = Bt(r, Ut()), y = p >= Kn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, g] = I(!1), [v, w] = I(`${i}`);
  $(() => {
    m || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, m]);
  const b = () => {
    if (g(!1), !c || l <= 0)
      return;
    const S = Number(`${v}`.trim());
    c(si(S, l));
  };
  return /* @__PURE__ */ R("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ R("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Bv,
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
                value: v,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), g(!1), w(`${i}`));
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
            !c || l <= 0 || (w(`${i}`), g(!0));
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
            title: Uv(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ h(hc, { ...Ne, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ h(mc, { ...Ne, "aria-hidden": !0 })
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
            onClick: () => s(mn(a, -1)),
            children: /* @__PURE__ */ h(Rs, { ...Ne, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ R(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${y}`,
            title: y,
            onClick: () => s(p),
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
            onClick: () => s(mn(a, 1)),
            children: /* @__PURE__ */ h(Is, { ...Ne, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ h(Ev, {}) })
    ] })
  ] });
}
function rs(e) {
  var t, n;
  return Qs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Wv(e) {
  const [t, n] = I(() => ({
    scope: e,
    panel: rs(Je(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: rs(Je(e))
    });
  }, [e]), $(() => {
    t.scope === e && Tn(t.scope, {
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
function Kv({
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
function Vv(e = {}) {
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
    () => /* @__PURE__ */ h(Kv, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Dr, duration: 1 / 0 }
  );
}
function qv() {
  const e = N((t) => {
    t && (t.setState = Vv, t.hide = () => hr.dismiss(Dr));
  }, []);
  return /* @__PURE__ */ R(Se, { children: [
    /* @__PURE__ */ h(jl, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const os = { itemId: null, origin: null };
function Jv() {
  let e = os;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? os : { itemId: n, origin: r };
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
const as = ["ask"];
function Xv(e) {
  const t = (n) => {
    const r = as.indexOf(n.id);
    return r < 0 ? as.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Or({
  place: e,
  active: t = null,
  extensions: n = io
}) {
  const r = e === "side" ? Xv(n) : n, [o, a] = I(null), s = xi(), i = (f) => {
    var p;
    return (((p = s.find((y) => y.id === f)) == null ? void 0 : p.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const p of i(f)) {
        if (`${f}:${p.key}:popup` === o && p.popup) return p.popup(l);
        if (`${f}:${p.key}:dropdown` === o && p.dropdown) return p.dropdown(l);
      }
    return null;
  })(), u = A(null);
  $(() => {
    if (!o) return;
    const f = (y) => {
      var m;
      (m = u.current) != null && m.contains(y.target) || l();
    }, p = (y) => {
      y.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", p), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", p);
    };
  }, [o]);
  const d = r.map((f) => {
    const p = i(f.id), y = e === "side" ? lo([f]) : [];
    return !p.length && !y.length ? null : /* @__PURE__ */ R(Vn, { children: [
      p.map((m) => {
        const g = `${f.id}:${m.key}`, v = m.Icon;
        return /* @__PURE__ */ R("span", { className: "reader-bar-tool-group", "data-has-dropdown": m.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": m.label,
              title: m.title || m.label,
              "aria-pressed": !!m.pressed || o === `${g}:popup`,
              "aria-expanded": m.popup ? o === `${g}:popup` : void 0,
              "data-bar-tool": m.key,
              onClick: () => {
                var w;
                if (m.popup) {
                  a((b) => b === `${g}:popup` ? null : `${g}:popup`);
                  return;
                }
                (w = m.onClick) == null || w.call(m), l();
              },
              children: e === "compare" ? /* @__PURE__ */ h(Bn, { ...Xo, "aria-hidden": !0 }) : m.mark ?? /* @__PURE__ */ h(v, { ...Ne, "aria-hidden": !0 })
            }
          ),
          m.dropdown ? /* @__PURE__ */ h(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${m.label}：选项`,
              title: `${m.label}的选项`,
              "aria-expanded": o === `${g}:dropdown`,
              "data-bar-tool-caret": m.key,
              onClick: () => a((w) => w === `${g}:dropdown` ? null : `${g}:dropdown`),
              children: /* @__PURE__ */ h(Bn, { ...Xo, "aria-hidden": !0 })
            }
          ) : null
        ] }, g);
      }),
      y.length ? /* @__PURE__ */ h(Lb, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ R("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const ss = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Gv = [];
function Yv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ R("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ R(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(xs, { ...Ne, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Zv({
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
  const p = ((L = tt()) == null ? void 0 : L.regions) ?? Gv, y = j(() => Lf(p, s), [p, s]), [m, g] = I(-1);
  $(() => g(-1), [s]);
  const v = A(null), w = A(null), b = A(n);
  b.current = n, $(() => {
    if (l) return;
    const _ = (P) => {
      var x, D;
      const T = P.target;
      !T || (x = w.current) != null && x.contains(T) || (D = T.closest) != null && D.call(T, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, z = (P) => {
      P.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", z), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", z);
    };
  }, [l]);
  const S = A(null);
  $(() => {
    var _;
    e === "search" && ((_ = v.current) == null || _.focus());
  }, [e, i]), $(() => {
    var _, z, P;
    e === "search" && m >= 0 && ((P = (z = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : z.scrollIntoView) == null || P.call(z, { block: "nearest" }));
  }, [e, m]);
  const k = (_) => {
    const z = y[_];
    z && (g(_), r(z.itemId));
  }, E = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], M = E.includes(e) ? e : "search";
  return /* @__PURE__ */ R("aside", { ref: w, className: "reader-finder", "data-finder-tab": M, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${ss[M]}`, children: [
    /* @__PURE__ */ R("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((_) => /* @__PURE__ */ R(V, { className: "reader-finder-tab", role: "tab", "aria-selected": M === _, onClick: () => t(_), children: [
        ss[_],
        _ === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ h(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(lt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    M === "bookmarks" ? c : M === "visited" ? u : M === "issues" ? d : null,
    M !== "search" ? null : /* @__PURE__ */ R(Se, { children: [
      /* @__PURE__ */ R("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          jr,
          {
            ref: v,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (_) => a(_.target.value),
            onKeyDown: (_) => {
              gi(_.nativeEvent) || (_.key === "Enter" ? (_.preventDefault(), k(Cf(m, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), l ? _.currentTarget.blur() : n())), _.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${m >= 0 ? `第 ${m + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${m < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: S, className: "reader-finder-list", children: y.map((_, z) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ R(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": z === m ? "true" : void 0, onClick: () => k(z), children: [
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
function gl(e, t = []) {
  for (const n of e)
    t.push(n), gl(n.children, t);
  return t;
}
const Qv = 24, rn = 28, is = 15;
function yl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function ew(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: gl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function tw(e, t) {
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
function nw(e, t) {
  const n = yl(e) > Qv, r = Math.max(1, Math.ceil(e.length / rn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= rn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(rn / 2)), o.length - rn);
  return o.slice(s, s + rn);
}
function rw(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const ow = [];
function ls({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var z, P;
  const s = ((z = tt()) == null ? void 0 : z.regions) ?? ow, i = ((P = to()) == null ? void 0 : P.currentPage) ?? 1, l = j(() => ew(e, Nf(s)), [e, s]), c = j(() => tw(l, i), [l, i]), u = j(() => nw(l, c), [l, c]), d = yl(l), [f, p] = I(""), y = j(() => rw(l, f), [l, f]), [m, g] = I(() => /* @__PURE__ */ new Set()), v = A(null), w = A(!1), b = () => {
    c.chapterId && !m.has(c.chapterId) && g((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && b();
  }, [r, o]), Le(() => {
    var T, x, D;
    w.current && (w.current = !1, (D = (x = (T = v.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || D.call(x, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => g((x) => {
    const D = new Set(x);
    return D.has(T) ? D.delete(T) : D.add(T), D;
  }), k = (T, x) => {
    g((D) => D.has(x) ? D : new Set(D).add(x)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, E = !!f.trim(), M = (T, x) => /* @__PURE__ */ R(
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
      /* @__PURE__ */ h(V, { className: "reader-toc-pin", "aria-label": L, title: L, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(pc, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(bs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > is ? /* @__PURE__ */ R("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(xs, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        jr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => p(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? p("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ h(lt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: v, children: y.length ? y.map((T) => {
      const x = E || m.has(T.id);
      return /* @__PURE__ */ R("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ R("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ h(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: x ? /* @__PURE__ */ h(Bn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ms, { size: 12, "aria-hidden": !0 })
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
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= is ? "true" : void 0, children: _ })
      ]
    }
  );
}
function aw({ active: e }) {
  return /* @__PURE__ */ R("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ h(Or, { place: "side", active: e }),
    /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Av, {})
  ] });
}
function sw(e) {
  const [t, n] = I([]);
  return $(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = et().loadIssues;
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
function iw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const lw = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, cw = ["failed", "content", "layout"];
function uw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dw(e, t, n) {
  const r = sw(e), [o, a] = I(-1);
  $(() => a(-1), [r]);
  const s = N((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || uw(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, y = iw(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), p(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function fw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function hw(e) {
  var r;
  if (e.shiftKey || fw(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Vs}`))) return null;
  const n = Number((r = t.closest(`[${Pe}]`)) == null ? void 0 : r.getAttribute(Pe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function mw({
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
    r.map((l) => /* @__PURE__ */ h(Vn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function pw({ edit: e }) {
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
const bl = "retainpdf:reader:doc-theme:v1", cs = "data-reader-doc";
function vl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gw(e = vl()) {
  try {
    return (e == null ? void 0 : e.getItem(bl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function yw(e, t = vl()) {
  try {
    t == null || t.setItem(bl, e);
  } catch {
  }
}
function us(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(cs, "dark") : t.removeAttribute(cs));
}
function bw() {
  const [e, t] = I(() => gw());
  $(() => {
    us(e);
  }, [e]), $(() => () => us("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return yw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function vw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = pl(e, t);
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
function ww({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ R("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    cw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ R("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ R("h4", { children: [
          lw[o],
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
function Sw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function kw(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Tw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ R("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Sw(t, a.page);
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
                kw(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function Ew({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, y = tt(), m = to(), g = (m == null ? void 0 : m.currentPage) ?? 1, v = n.issues.length;
  return /* @__PURE__ */ h(Se, { children: a ? /* @__PURE__ */ h(
    Zv,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ h(
        vw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: g,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        Tw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: g,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: v ? /* @__PURE__ */ h(ww, { nav: n }) : void 0,
      issueCount: v
    }
  ) : null });
}
function Pw({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Se, { children: n ? /* @__PURE__ */ h(
    Jy,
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
function Mw(e) {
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
const Rw = 720;
function Iw(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Rw;
}
function xw(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Nw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = I(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Mw({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = jd({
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
    d.current !== e.viewStateKey && Vd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Aw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Wd(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = I(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && qd({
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
function _w() {
  const [e] = I(Um), t = Zm(e), n = qm(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Lw(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Cw(e, t, {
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
  panelHost: p = null,
  goToPage: y
}) {
  const { session: m, panes: g } = e, v = A(e.currentPage);
  v.current = e.currentPage;
  const w = N(() => v.current, []), b = j(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: g.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    panelHost: p,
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
    g.hudNumPages,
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
    p,
    f
  ]), { contributionStore: S, contributions: k, reserveRight: E } = t, M = j(() => jm(k), [k]), L = j(() => Jm(k), [k]), _ = j(() => Vm(k), [k]), z = j(() => Wm(k), [k]), P = Km(k);
  return { readerApi: b, contributionStore: S, contributions: k, pageLayers: M, compareVersion: L, textMarks: _, menuSections: z, pointerTakenId: P, reserveRight: E };
}
function $w() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Dw = "这本书正在处理（翻译或排版），处理完才能改。", Ow = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function zw({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = $w(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Of(s), c = !t || hn(t), u = jf(n), [d, f] = I(""), [p, y] = I(null), [m, g] = I(() => /* @__PURE__ */ new Map()), [v, w] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, S] = I(() => /* @__PURE__ */ new Map()), [k, E] = I({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), M.drafts.clear(), M.generation.current = null, S(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let O = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      O || f(`${W || s}`.trim() || s);
    }).catch(() => {
      O || f(s);
    }), () => {
      O = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (g(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let O = !1;
    return a.fetchRevisions(d).then((W) => {
      O || g(Wf(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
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
    const O = new Map(m);
    if (v.renderedAt === u)
      for (const [W, q] of v.edits) O.set(W, q);
    return O;
  }, [m, v, u]), z = N((O) => {
    const W = `${O || ""}`.trim();
    W && y({ itemId: W, page: zf(W) });
  }, []), P = N(() => y(null), []), T = N((O, W) => {
    w((q) => {
      const le = new Map(q.renderedAt === u ? q.edits : []);
      return le.set(O, W), { renderedAt: u, edits: le };
    }), S((q) => new Map(q).set(O, (q.get(O) || 0) + 1));
  }, [u]), x = N(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), D = l ? Ow : !c || k.phase === "running" || k.phase === "submitting" ? Dw : "";
  return j(() => ({
    available: i,
    blockedReason: D,
    port: a,
    ownerJobId: d,
    target: p,
    select: z,
    close: P,
    memory: M,
    pendingEdits: _,
    savedCounts: b,
    markSaved: T,
    rerender: k,
    startRerender: x
  }), [i, D, a, d, p, z, P, M, _, b, T, k, x]);
}
function Fw(e, t) {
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
function Bw(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = zw({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = N((f, p) => {
    fi(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), s(f));
  }, [l, s, t, i, c]);
  Fw(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, y] of a.savedCounts) f.set(p, (f.get(p) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const Hw = "reader-finder-input";
function Uw(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function jw(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Uw(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(Hw) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const wl = "retainpdf.reader.sidebar.v1", Ww = ["search", "bookmarks", "visited", "issues"], Kw = 900;
function Vw() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(wl)) || "{}");
    return { tab: Ww.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function qw(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(wl, JSON.stringify(e));
  } catch {
  }
}
function Jw() {
  const e = `(min-width: ${Kw}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Xw(e, t) {
  const [n] = I(Vw), [r, o] = I(null), [a, s] = I(n.tab), l = Jw(), c = N((E) => {
    o(E), E && s(E);
  }, []);
  $(() => {
    qw({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((E) => E ? null : a), [a]), d = N((E) => {
    o((M) => M === E ? null : E), s(E);
  }, []), [f, p] = I(""), [y, m] = I("");
  $(() => {
    const E = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => m(E), E ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [g, v] = I(0), w = N(() => {
    c("search"), v((E) => E + 1);
  }, [c]);
  jw(w);
  const b = N(() => {
    l || o(null);
  }, [l]), S = N((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), b();
  }, [e.jumpToAnchor, b, t]), k = N((E) => {
    t == null || t("书签"), e.goToPage(E), b();
  }, [e.goToPage, b, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: y,
    findFocus: g,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const Gw = 1500, Yw = 30, Zw = 450, ds = { back: [], forward: [], visited: [] };
function Sl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Yw);
}
function Qw(e, t, n) {
  const r = Sl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function e0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function t0(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function n0({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(ds), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), l = A(null);
  $(() => {
    o(ds), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = N(() => jt(a.current.shellEl, a.current.pane), []), u = N((m) => Rt(a.current.shellEl, m, "auto", a.current.pane), []), d = N((m) => {
    if (i.current) return;
    const g = c();
    if (!g) return;
    const v = Date.now(), w = v - s.current < Gw;
    s.current = v, o((b) => Qw(b, { ...g, at: v, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const b = c();
      b && !i.current && o((S) => ({ ...S, visited: Sl(S.visited, { ...b, at: Date.now(), source: m }) }));
    }, Zw);
  }, [c]), f = N((m, g) => (...v) => {
    d(m), g(...v);
  }, [d]), p = N((m) => {
    const g = c();
    if (!g) return !1;
    const v = e0(a.current.history, { ...g, at: Date.now(), source: "跳走前" }, m);
    return !v || !u(v.to) ? !1 : (s.current = 0, o(v.history), !0);
  }, [c, u]);
  $(() => {
    const m = (g) => {
      !g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || t0(g.target) || p(g.key === "ArrowLeft" ? "back" : "forward") && g.preventDefault();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [p]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: y };
}
const r0 = 250, o0 = 6, a0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function s0(e) {
  const [t, n] = I(null), r = A(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: g, release: v } = s;
      s = null;
      let w = 0;
      const b = () => {
        if (!r.current.restore(g) && w < 6) {
          w += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(g), v();
        });
      };
      b(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (g) => {
      var w, b;
      if (g.button !== 0 || g.pointerType === "touch" || g.metaKey || g.ctrlKey || g.shiftKey || g.altKey) return;
      const v = (b = (w = g.target) == null ? void 0 : w.closest) == null ? void 0 : b.call(w, a0);
      v && (v.classList.contains("reader-xref") && g.preventDefault(), a = { x: g.clientX, y: g.clientY, target: v }, c(), o = window.setTimeout(() => {
        var E, M;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (M = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || M.removeAllRanges(), a.target.click();
      }, r0));
    }, f = (g) => {
      !a || s || Math.hypot(g.clientX - a.x, g.clientY - a.y) > o0 && (c(), a = null);
    }, p = () => {
      s ? u() : (c(), a = null);
    }, y = (g) => {
      i && (i = !1, g.preventDefault(), g.stopPropagation());
    }, m = (g) => {
      g.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", y, !0), window.addEventListener("keydown", m, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", m, !0);
    };
  }, []), { peekingFrom: t };
}
function i0({ page: e }) {
  return e ? /* @__PURE__ */ R("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function l0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Gs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function c0(e, t) {
  return t === null || e !== t;
}
function u0(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Je(e.viewStateKey), s = l0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Ut()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      c0(e.mode, o.current) && (o.current = null, Tn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const d0 = [];
function f0(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((g, v) => {
    r((w) => ({ ...w, [v]: { url: o.current[v], nodes: g } }));
  }, []), s = j(() => {
    const g = n.source;
    if (g && g.url === t.sourceUrl && g.nodes.length) return g.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : d0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = I(0), u = N((g, v) => {
    i.current[v] = { url: o.current[v], pdf: g }, c((w) => w + 1);
  }, []), [d, f] = I(null), p = N((g) => f(g), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const m = j(() => {
    const g = (v, w) => {
      const b = i.current[v];
      return b && b.url === w ? b.pdf : null;
    };
    return { source: g("source", t.sourceUrl), translated: g("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: y, zoomDocuments: m };
}
function h0() {
  const e = nf(), { boot: t, panes: n, session: r } = e, o = n0({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = s0(o), i = N((pe, Oe, gt = "跳转") => {
    a(gt), e.goToPage(pe, Oe);
  }, [a, e.goToPage]), l = N((pe, Oe, gt = "跳转") => {
    a(gt), e.jumpToAnchor({ block_id: pe }, Oe);
  }, [a, e.jumpToAnchor]), c = N((pe) => i(pe, void 0, "目录"), [i]), u = N((pe) => l(pe, void 0, "目录"), [l]), d = N((pe) => i(pe, void 0, "页码"), [i]), f = N((pe, Oe) => i(pe, Oe, "收藏"), [i]), p = Wv(e.viewStateKey), y = p.panel, m = p.setPanel, g = y !== null, v = _w(), { reserveRight: w } = v, b = g || w > 0, S = Xw(e, a), { finder: k, findTerm: E } = S, M = !!k && S.pinned, [L, _] = I(!1), z = L && S.pinned, P = N(() => {
    m(null);
  }, []);
  Lw(w, y, P);
  const { liveTranslationVisible: T, setLiveTranslationVisible: x, paneComposition: D, liveToggles: O, sourceViewOnly: W, visiblePdfMode: q } = Nw(
    e,
    g,
    Iw(e.shell.shellWidth, b || M || z)
  );
  u0(e, W);
  const le = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: me, toggleDocDark: de } = bw();
  uf({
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
  const { latestLivePage: oe, jumpToLatestLivePage: J, offerCompletion: ie, setCompletionDismissedKey: Me, sourcePaneAction: ae } = Aw(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: x,
    liveToggles: O,
    sourceViewOnly: W,
    visiblePdfMode: q
  }), ee = N((pe) => {
    const Oe = xw(pe, e.liveTranslationAvailable);
    Oe !== null && x(Oe), e.setModeKeepingPage(pe);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Ie = N((pe) => {
    m(pe);
  }, []), [se] = I(Jv), te = N((pe) => e.jumpToAnchor({ block_id: pe }), [e.jumpToAnchor]), ye = N((pe) => l(pe, void 0, "待改"), [l]), F = dw(e.sourceOnly ? "" : r.jobId, e.currentPage, ye), [X, Z] = I(null), ne = l, { bookmarks: be, onPdfOutline: he, onPdfDocument: re, zoomItem: ve, setZoomItem: ce, zoomBlock: H, closeZoom: Q, zoomDocuments: fe } = f0(e), { blockEdit: Re, editBlock: Ce, revisedBlocks: $e } = Bw(e, q, se), [Ge, ze] = I(null), je = N(() => ze(null), []), ct = Mg({ documentId: r.documentId, jobId: r.jobId }), [Fe, nt] = I(!1), Be = Fe ? null : r.translatedLayout, He = e.sessionFiles.translatedUrl, Ae = A(null), We = N(() => {
    var pe;
    if (!He) return Promise.resolve(null);
    if (((pe = Ae.current) == null ? void 0 : pe.url) !== He) {
      const Oe = Fs(He).catch((gt) => (console.warn("[reader] 译文 PDF 没读到：", gt), Ae.current = null, null));
      Ae.current = { url: He, promise: Oe };
    }
    return Ae.current.promise;
  }, [He]), Ke = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Fe,
      setUsePdf: nt,
      layout: Be,
      loadPdf: We
    }),
    [r.translatedLayout, Fe, Be, We]
  ), {
    readerApi: Ye,
    contributionStore: Ve,
    contributions: Dt,
    pageLayers: B,
    compareVersion: C,
    textMarks: U,
    menuSections: K,
    pointerTakenId: Y
  } = Cw(e, v, {
    translationVersions: ct,
    bookmarks: be,
    regionHover: se,
    assistantPanel: y,
    closeAssistant: P,
    visiblePdfMode: q,
    changeWorkspace: ee,
    jumpToBlockIn: ne,
    zoomDocuments: fe,
    editBlock: Re.available && !Re.blockedReason ? Ce : null,
    translatedPane: Ke,
    panelHost: X,
    goToPage: i
  }), ue = !!Y, [G, ge] = I([]), xe = j(() => ({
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
    regionHover: se,
    jumpToBlock: te,
    revisedBlocks: $e,
    onPdfOutline: he,
    onPdfDocument: re,
    zoomBlock: H,
    textMarks: U,
    pageLayers: B,
    editBlock: Re.available ? Ce : void 0,
    blockEdit: Re,
    editShowsSource: q !== "compare",
    findTerm: k === "search" ? E : "",
    compareVersion: C,
    translatedLayout: Be,
    pointerTaken: ue,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: W,
    download: e.download,
    goToPage: f,
    assistant: { select: Ie, close: P },
    docDark: me,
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
    se,
    te,
    $e,
    he,
    re,
    H,
    U,
    B,
    Re,
    Ce,
    q,
    k,
    E,
    C,
    Be,
    ue,
    e.sourceOnly,
    W,
    e.download,
    f,
    Ie,
    P,
    me,
    de
  ]), kl = j(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), Tl = [
    Ws,
    `is-workspace-${le}`,
    g ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    z ? "is-toc-docked" : "",
    D.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(Gm, { api: Ye, store: Ve, children: /* @__PURE__ */ h(Qh, { value: xe, hud: kl, children: /* @__PURE__ */ R(
    "div",
    {
      className: Tl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": le,
      "data-pointer-taken": Y || void 0,
      onContextMenu: (pe) => {
        const Oe = hw(pe);
        if (!Oe) return;
        const gt = [
          ...Wg(e.viewStateKey),
          ...fa(Dt, { target: pe.target, clientX: pe.clientX, clientY: pe.clientY, page: Oe.page })
        ];
        !gt.length && !K.length || (pe.preventDefault(), ge(gt), ze(Oe));
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-workspace", children: [
          z ? /* @__PURE__ */ h(ls, { bookmarks: be, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: _ }) : null,
          /* @__PURE__ */ h(Ew, { state: S, bookmarkScope: e.viewStateKey, issues: F, journal: o, outline: be }),
          /* @__PURE__ */ R("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              Hm,
              {
                mode: q,
                documentReady: !!r.jobId,
                sourceViewOnly: W,
                onModeChange: ee,
                compareExtra: /* @__PURE__ */ h(Or, { place: "compare" }),
                liveTranslation: O.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => x((pe) => !pe),
                  latestPage: T ? oe : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: J
                } : null,
                completion: ie ? {
                  onOpenCompare: () => {
                    Me(e.viewStateKey), ee("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(yf, { onBeforeClose: r.prepareClose })
              }
            ),
            z ? null : /* @__PURE__ */ h(ls, { bookmarks: be, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: _ }),
            /* @__PURE__ */ h(aw, { active: y }),
            /* @__PURE__ */ h(Xg, { scope: e.viewStateKey, menuItemsAt: (pe) => fa(Dt, pe) }),
            /* @__PURE__ */ h(Am, { paneComposition: D, markdownSplit: g, assistantSplit: b, liveTranslation: e.liveTranslation, sourcePaneAction: ae }),
            /* @__PURE__ */ h(kv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              jv,
              {
                mode: q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Yv, { open: k, onToggle: S.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(pw, { edit: Re }),
                toolsSlot: /* @__PURE__ */ h(Or, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: q !== "compare", onToggle: e.toggleSpread }
              }
            )
          ] }),
          /* @__PURE__ */ R(
            "aside",
            {
              className: "reader-dock",
              hidden: !b,
              "data-dock": g ? "panel" : w ? "extension" : void 0,
              style: !g && w ? { "--reader-dock-width": `${w}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(Cb, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: Z })
              ]
            }
          )
        ] }),
        g ? /* @__PURE__ */ h(wv, {}) : null,
        /* @__PURE__ */ h(
          Pw,
          {
            session: r,
            zoomDocuments: fe,
            translatedLayout: Be,
            zoomItem: ve,
            setZoomItem: ce,
            closeZoom: Q,
            visiblePdfMode: q
          }
        ),
        /* @__PURE__ */ h(mw, { menu: Ge, onClose: je, actions: G, sections: K }),
        /* @__PURE__ */ h(ep, { extensions: io }),
        /* @__PURE__ */ h(qv, {}),
        /* @__PURE__ */ h(i0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function D0() {
  return /* @__PURE__ */ h(h0, {});
}
export {
  D0 as R,
  h0 as a,
  L0 as b,
  C0 as c,
  op as d,
  Ni as e,
  Ao as f,
  _0 as g,
  N0 as h,
  wp as l,
  kp as m,
  A0 as r,
  $0 as s,
  tt as u
};
//# sourceMappingURL=ReaderApp-L1e4S7Wf.js.map

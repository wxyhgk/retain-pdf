var Al = Object.defineProperty;
var Io = (e) => {
  throw TypeError(e);
};
var Nl = (e, t, n) => t in e ? Al(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var xo = (e, t, n) => Nl(e, typeof t != "symbol" ? t + "" : t, n), Ao = (e, t, n) => t.has(e) || Io("Cannot " + n);
var Yt = (e, t, n) => (Ao(e, t, "read from private field"), n ? n.call(e) : t.get(e)), No = (e, t, n) => t.has(e) ? Io("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), _o = (e, t, n, r) => (Ao(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as A, jsx as g, Fragment as Se } from "react/jsx-runtime";
import { useState as R, useEffect as $, useMemo as j, useCallback as x, useRef as L, useLayoutEffect as Ce, memo as Vt, createContext as Jt, useContext as Tt, Fragment as Vn, forwardRef as _l, useImperativeHandle as Br, useSyncExternalStore as _t, Component as Ll, Suspense as Hr, lazy as Ur, useId as ys } from "react";
import { pdfjs as Fn, Page as $l, Document as Cl } from "react-pdf";
import { requireAdapter as Xt, getReaderAdapters as Xe } from "./adapters.js";
import { resolveReaderDownloadName as Dl, resolveReaderDownloadUrls as Ol, READER_PROGRESS_COPY as ut, trimString as zn, READER_DOWNLOAD_ACTIONS as Fl, disabledReason as zl } from "./runtime/state.js";
import { r as Bl, b as Hl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as hr, isFinishedJobStatus as gn } from "@retainpdf/domain/job";
import { n as bs, d as Ul, f as Zn, k as Lo, b as jl, c as Wl, j as He, p as at, g as Kl, l as ot, i as vs } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as ql } from "@retainpdf/api/documents";
import { isReaderTransportError as Vl, createReaderTransportError as Jl } from "./contracts.js";
import { toast as mr, Toaster as Xl } from "sonner";
import { ChevronLeft as ws, PenLine as Bn, ZoomIn as Gl, Check as jr, X as gt, Copy as Wr, ChevronUp as Yl, ChevronDown as Hn, History as Zl, LoaderCircle as Ql, Pin as Ss, LogOut as ec, FileText as ks, Columns2 as Ts, Languages as Es, Radio as tc, ArrowDownToLine as nc, CheckCircle2 as rc, StickyNote as Ps, MessageSquareText as oc, Trash2 as Kr, Pencil as ac, NotebookPen as qr, FileImage as sc, MessageCircle as Ms, Scan as ic, GitCompareArrows as lc, Highlighter as Rs, MessageSquarePlus as Is, CodeXml as cc, Eraser as uc, Undo2 as dc, BookText as fc, ChevronRight as xs, Minus as As, Plus as Ns, ArrowLeft as hc, Play as mc, Activity as pc, CircleHelp as gc, Download as yc, Bookmark as bc, BookOpen as vc, Contrast as wc, Search as _s, PinOff as Sc } from "lucide-react";
import { Button as V, Textarea as Ls, IconButton as Mt, Input as Vr } from "@retainpdf/ui";
import { e as $s, m as kc, a as Cs, c as Tc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Jr } from "react-dom";
const Ec = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Pc = "", Mc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Xr = (e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, X0 = (...e) => {
  var n;
  return (((n = Xe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, G0 = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, dt = () => Xt("defaultReaderDataPort"), $o = () => Xt("defaultReaderPageConfigPort"), Co = {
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
}, Ds = {
  messageTargetOrigin: () => $o().messageTargetOrigin(),
  readerJobId: () => $o().readerJobId()
}, Os = () => {
  var e;
  return ((e = Xe()) == null ? void 0 : e.liveTranslation) ?? null;
}, Kt = () => {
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
}, Rc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ic = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, xc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Ac = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Dl(...e);
}, Nc = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Ol(...e);
}, _c = (...e) => Xt("downloadProtectedResource")(...e), Lc = (...e) => Xt("failDownloadToast")(...e), Y0 = (e, t) => Xt("resolveMarkdownAssetUrl")(e, t), Do = "/api/v1", Fs = 2 * 1024 * 1024, $c = [500, 2e3];
function zs(e, { onFailure: t, retryDelays: n = $c } = {}) {
  const r = new Fn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Oo = !1;
function Bs() {
  if (Oo)
    return;
  const e = Kt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Fn.GlobalWorkerOptions.workerSrc = e, Oo = !0);
}
const Cc = 48 * 1024 * 1024;
function Dc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Oc = 2, Ve = /* @__PURE__ */ new Map();
function pr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function Fo(e) {
  if (Ve.size < Oc) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function Fc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Gr(e, t = Kt().fetchProtected, n = {}) {
  var u, d, f, p, y, h, m, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return pr(r, v), v;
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
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await Fc(s);
    throw S && (v.reason = S), v;
  }
  const i = zc(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Fo(), Ve.set(r, v), v;
  }
  (m = (h = n.signal) == null ? void 0 : h.addEventListener) == null || m.call(h, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ve.has(r) ? pr(r, c) : (Fo(), Ve.set(r, c)), c;
}
function zc(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Cc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Bc = { file: null, loading: !1, error: "" }, Hc = { file: null, loading: !0, error: "" };
function Uc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = R(null);
  if ($(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      pr(n, s);
      return;
    }
    const i = new AbortController();
    return Gr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Bc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Hc;
}
async function Hs(e, t) {
  Bs();
  const n = await Gr(Xr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Kt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Fs,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Fn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((l, c) => a = c);
  s.catch(() => {
  });
  const i = Fn.getDocument({ ...o, range: zs(n.ranged, { onFailure: (l) => a(l) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function jc() {
  const e = () => {
    var r;
    return Bl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = R(e);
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
function Wc() {
  const e = jc(), t = j(() => xc(Ds), [e]), n = j(() => Ic(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Kc(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [l, c] = R({
    documentId: "",
    jobId: ""
  }), [u, d] = R({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", y = n || f, [h, m] = R({
    jobId: "",
    documentId: ""
  }), b = h.jobId === y ? h.documentId : "", w = t || b, v = !!t && !y, [S, k] = R(null), M = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, P = v || !!M, _ = x((O) => {
    const E = `${O.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      m({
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
  const N = x((O) => {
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
        m((E) => E.jobId === O.jobId && E.documentId === O.documentId ? E : { jobId: O.jobId, documentId: O.documentId });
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
    rejectedDocumentJobId: p,
    sessionJobId: y,
    resolvedJobDocument: h,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: M,
    sourceViewOnly: P,
    refreshCommittedDocument: _,
    applyIdentityEvent: N
  };
}
function zo(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function qc(e) {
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
function Bo(e, t) {
  return Xr(hr(e, t));
}
function Vc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Jc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Vc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function gr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Mc.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ds.messageTargetOrigin()
    );
  } catch {
  }
}
function Un(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), gr({ percent: t, text: n, stage: r });
}
function Xc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = R(null), [c, u] = R(null), [d, f] = R(""), [p, y] = R(0), h = d === n ? i : null, m = d === n ? c : null, b = zo(h), w = gn(b), v = x(() => {
    y((N) => N + 1);
  }, []), S = x((N) => {
    l(N.jobPayload), u(N.manifestPayload), f(N.sessionIdentity);
  }, []), k = x((N) => {
    l(null), u(null), f(N);
  }, []), M = L(""), P = L(""), _ = x(async () => {
    const N = o.current;
    if (!N || M.current === N) return;
    const O = et().loadJobPayload;
    if (typeof O != "function") return;
    const E = a.current.value;
    M.current = N;
    try {
      const T = await O(N);
      if (s.current || a.current.value !== E || o.current !== N || !T || typeof T != "object")
        return;
      const I = zo(T);
      l(T), f(r.current), !gn(I) && P.current === N && (P.current = ""), I === "succeeded" && P.current !== N && (P.current = N, y((D) => D + 1));
    } catch {
    } finally {
      M.current === N && (M.current = "");
    }
  }, []);
  return $(() => {
    P.current = "";
  }, [n]), $(() => {
    if (!t || w || !h) return;
    const N = window.setInterval(() => {
      document.visibilityState !== "hidden" && _();
    }, 1e3);
    return () => window.clearInterval(N);
  }, [w, _, h, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: h,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: v,
    refreshJobStatus: _,
    publishPayload: S,
    clearPayload: k
  };
}
function yr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Gc(e, t) {
  e(t), yr(t);
}
function Yc(e) {
  const [t, n] = R(e ? "source" : "compare"), r = x((a) => {
    e && a !== "source" || (n(a), yr(a));
  }, [e]), o = x((a) => {
    Gc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), yr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ho(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Zc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ho(n.active_job_id),
    activeVersionId: Ho(n.active_version_id)
  };
}
function Qc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function eu(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function tu(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const nu = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function ru(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = nu.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function ou(e) {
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
async function br(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Un(s, r, n, "download");
  const i = await Gr(t, Kt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Un(s, o, n, "download"), i);
}
async function au(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Un(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    br({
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
    br({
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
function su(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function iu({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = ql,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(su(o.href, t, a)), !0);
}
function lu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Ee = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Yr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ee(t[0]), Ee(t[1]), Ee(t[2])];
};
function Zt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Us(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ee(t.index));
  if (n < 0 || !(Ee(t.width) > 0) || !(Ee(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Ee) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Yr(l.fill) }] : [];
  }), o = Uo(t.blocks), a = Qn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Qn([l.cover])[0] ?? null, rules: Qn(l.rules), blocks: Uo(l.blocks) }] : [];
  });
  return { index: n, width: Ee(t.width), height: Ee(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Qn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ee) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Yr(n.fill) }] : [];
  });
}
function Uo(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Yr(n.color), lines: o }];
  });
}
function cu(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Us(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function uu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ee(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return cu(a, o);
}
const du = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), fu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function hu(e) {
  const t = `${e || ""}`.trim();
  return du.has(t) ? t : "not_kept";
}
const jo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, mu = (e) => `RPR ${e}`;
async function vr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = jo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: hu(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(Ee(w.index));
    v >= 0 && l.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: mu(`${w.family}`), weight: Ee(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Ee(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), m = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(b) {
      const w = l.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Us(jo(await S.json())) : null).catch(() => null), y.set(b, v)), v;
    },
    loadMath(b) {
      let w = h.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), h.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function pu(e, t = fetch) {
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
function js(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Wo = /* @__PURE__ */ new Set();
async function gu(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Wo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Wo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ws(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await gu(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function yu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const bu = 5e3, vu = 360;
function Ks() {
  try {
    const e = Co.fetchProtected;
    return {
      apiPrefix: Co.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Xr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function wu(e, t) {
  const [n, r] = R({ status: "idle" }), [o, a] = R(0), s = L(yu()).current, i = L(Ks()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await uu(s);
        d = y ? pu(y) : null;
      } else {
        const y = await vr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const h = fu.has(y.reason || "");
            r((m) => m.status === "generating" || h ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Ws(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: js(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = x(() => {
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
      if (u += 1, u > vu) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      vr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((p) => p + 1));
      }).catch(() => {
      });
    }, bu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const Su = 3e3, ku = ["erase", "tables"];
function Tu(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Eu(e) {
  return !!(e && e.fonts.length && ku.every((t) => e.features.has(t)));
}
async function Pu(e, { signal: t, waitMs: n = Su } = {}) {
  const r = Ks();
  if (!e || !r || Tu()) return null;
  const o = (async () => {
    const l = (await vr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Eu(l) || t != null && t.aborted ? null : await Ws(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: js(l.fonts) } : null;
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
function Mu(e) {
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
    sessionEpochRef: h,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [w, v] = R(""), [S, k] = R(""), [M, P] = R(null), [_, N] = R(null), [O, E] = R(null), [T, I] = R(!1), [D, F] = R(""), [W, te] = R([]), [G, ee] = R(!1), [ne, Y] = R(() => ({
    source: null,
    translated: null
  })), [q, he] = R(
    Pn
  ), [me, le] = R({
    loading: !0,
    percent: 4,
    text: ut.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const oe = new AbortController(), Re = h.current.value, ce = ou({
      sessionEpochRef: h,
      closingRef: m,
      abort: oe,
      sessionEpoch: Re
    });
    b.current = oe;
    const ae = et();
    if (m.current)
      return oe.abort(), () => {
        b.current === oe && (b.current = null);
      };
    let ke = !1;
    function z(ie, be) {
      ce.markFailed(), ee(!0), le({
        loading: !1,
        percent: 100,
        text: ie,
        stage: "failed",
        failed: !0
      }), gr({ percent: 100, text: be, stage: "failed" });
    }
    function J() {
      I(!0), ke || ee(!0), le({
        loading: !1,
        percent: 100,
        text: ut.ready,
        stage: "ready",
        failed: !1
      }), gr({ percent: 100, text: ut.ready, stage: "ready" });
    }
    function Z() {
      return c != null && c.documentId ? Bo(
        c.documentId,
        c.revision
      ) : Ec() ? Pc : ae.resolveResourceUrl(hr(r));
    }
    async function se() {
      var re;
      let ie = { activeJobId: "", activeVersionId: "" };
      try {
        const pe = await ((re = ae.fetchDocument) == null ? void 0 : re.call(ae, r));
        pe && (ie = Zc(pe));
      } catch {
      }
      const be = Qc({
        link: ie,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (be.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: be.jobId
        }), be.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: be.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (be.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: be.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const ue = Z();
      if (ce.isInactive()) return;
      v(ue), k(""), F(""), f(l);
      const H = await br({
        url: ue,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: le
      });
      if (!ce.isInactive()) {
        if (!H) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        P(H), J();
      }
    }
    async function ve() {
      var Ye;
      const ie = !c, be = !!(ie && ae.loadSessionSnapshot && ae.loadReaderOptionalArtifacts), ue = be ? ae.loadReaderOptionalArtifacts(t) : null, H = await ((Ye = ae.loadSessionSnapshot) == null ? void 0 : Ye.call(ae, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: ie && !be
      })), re = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await ae.loadReaderPayload(t, {
        includeOptionalArtifacts: ie
      });
      if (ce.isInactive()) return;
      let pe = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          pe = H.linkedDocument;
        else {
          try {
            pe = await ae.fetchDocumentByJobId(Do, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const Ne = qc(re.jobPayload) || `${(pe == null ? void 0 : pe.document_id) || ""}`.trim();
      Ne && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ne
      });
      const xe = eu({
        payloadDocumentId: Ne,
        linkedActiveJobId: `${(pe == null ? void 0 : pe.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(pe == null ? void 0 : pe.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (xe.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: xe.documentId,
          revision: xe.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const Le = ae.resolveReaderSourcePdf(re.manifestPayload), Ue = ae.resolveReaderTranslatedPdfUrl(re.jobPayload, re.manifestPayload), je = typeof Le == "string" ? Le : ae.resolveReaderArtifactUrl(Le), Fe = r || Ne, lt = c != null && c.documentId ? Bo(
        c.documentId,
        c.revision
      ) : je || (Fe ? ae.resolveResourceUrl(hr(Fe)) : ""), Ge = c ? "" : Ue || "";
      v(lt || ""), k(Ge), F(Jc(re.jobPayload, t)), d({
        jobPayload: re.jobPayload || null,
        manifestPayload: re.manifestPayload || null,
        sessionIdentity: l
      });
      let We = null;
      const ct = () => (We = Ge ? Pu(t, { signal: ce.signal }) : Promise.resolve(null), au({
        sourceFinal: lt || "",
        translatedFinal: We.then((Ke) => Ke ? "" : Ge),
        fence: ce,
        setBoot: le
      })), ze = !!(lt || Ge), Ae = ue && ze ? ct() : null;
      Ae == null || Ae.catch(() => {
      });
      const Oe = (Ke) => {
        ce.isInactive() || (te(c ? [] : bs(Ke.regionsPayload)), Y(c ? { source: null, translated: null } : Ul(Ke.readerMetadata)), he(c ? Pn : Ke.readerErrors ?? Pn), ee(!0));
      };
      if (ue ? (ke = !0, ue.then(Oe)) : Oe(re), !ze) {
        z(ut.failed, ut.failed);
        return;
      }
      const Be = await (Ae ?? ct());
      if (Be.status !== "inactive") {
        if (Be.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        P(Be.sourceBytes), N(Be.translatedBytes), E(await We ?? null), J();
      }
    }
    async function de() {
      I(!1), P(null), N(null), E(null), te([]), ee(!1), Y({ source: null, translated: null }), he(Pn), Un(le, 8, ut.metadata, "metadata");
      try {
        if (s) {
          await se();
          return;
        }
        if (!t) {
          z(ut.failed, ut.failed);
          return;
        }
        await ve();
      } catch (ie) {
        if (ce.isClosedOrStale() || (ie == null ? void 0 : ie.name) === "AbortError") return;
        ce.markFailed();
        const be = Number(ie == null ? void 0 : ie.status), ue = `${(ie == null ? void 0 : ie.reason) || ""}`, H = ru({ status: be, reason: ue, sessionJobId: t });
        if (H && (await iu({
          apiPrefix: Do,
          documentId: H,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (tu({
          status: be,
          reason: ue,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const re = ie instanceof Error ? ie.message : ut.failed;
        z(re, re);
      }
    }
    return de(), () => {
      oe.abort(), b.current === oe && (b.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: M,
    translatedFile: _,
    translatedLayout: O,
    assetsReady: T,
    title: D,
    regions: W,
    regionsSettled: G,
    readerMetadata: ne,
    readerErrors: q,
    boot: me
  };
}
function Ru() {
  const e = L(!1), t = L(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Wc(), s = L({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = L(a), l = L(""), c = L(""), u = L(() => {
  }), d = x(() => u.current(), []), f = Kc({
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
    sourceOnly: h,
    sourceViewOnly: m
  } = f, { mode: b, setMode: w, switchSessionMode: v } = Yc(m);
  u.current = () => {
    v("source");
  }, i.current = a, l.current = y, c.current = p;
  const S = Xc({
    sessionJobId: p,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: M,
    jobStatus: P,
    jobTerminal: _,
    jobRefreshRevision: N,
    refreshJobArtifacts: O,
    refreshJobStatus: E
  } = S, T = Mu({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: h,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: N,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = x(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), D = j(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: p,
      jobPayload: k,
      manifestPayload: M,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: m
    }),
    [p, k, M, T.sourceUrl, T.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: P,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: _,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: h,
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
    prepareClose: I
  };
}
const Iu = 160, xu = 8, Au = 0;
function Nu() {
  const e = L(null), [t, n] = R(null), [r, o] = R(Au), a = x((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Iu || o((u) => Math.abs(u - c) < xu ? u : c);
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
function _u(e) {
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
const er = { source: 0, translated: 0 };
function Lu(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = L(c);
  u.current = c;
  const [d, f] = R(() => ({
    identity: c,
    pages: er
  })), [p, y] = R(() => ({ identity: c, tick: 0 })), h = d.identity === c ? d.pages : er, m = p.identity === c ? p.tick : 0, b = _u({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = b, v = x((E, T) => {
    u.current === c && f((I) => {
      const D = I.identity === c ? I.pages : er;
      return D[T] === E && I.identity === c ? I : {
        identity: c,
        pages: { ...D, [T]: E }
      };
    });
  }, [c]), S = L(null), k = x(() => {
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
  const M = j(
    () => Math.max(h.source, h.translated),
    [h]
  ), P = w === "translated" ? h.translated : h.source || h.translated, _ = t == null ? void 0 : t.userZoom, N = t == null ? void 0 : t.shellWidth, O = `${c}-${m}-${_}-${n}-${h.source}-${h.translated}-${N}`;
  return {
    ...b,
    numPagesByPane: h,
    hudNumPages: M,
    primaryNumPages: P,
    metricsTick: m,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: O
  };
}
const Me = "data-reader-page", Te = "data-reader-pane", Jn = "data-natural-height", qs = "reader-react-root", Vs = "reader-react-grid", Js = "reader-react-scroll-shell", Sn = "reader-react-pdf-pane", Xs = "reader-react-pdf-page", jn = "reader-react-pdf-page-placeholder", Zr = "reader-react-pdf-page-slot";
function Wn(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${Te}="${t}"]` : n;
}
function Qr() {
  return `.${Zr}[${Me}]`;
}
function Kn(e) {
  return Number(e.getAttribute(Me));
}
const Gs = 0.25, qn = 1, $u = 0.05, kn = 0.5, Cu = 16, Du = 8, Ys = Cu + Du, Ou = 720;
function Ht() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Zs(e) {
  return Number.isFinite(e) && e < Ou;
}
function zt(e, t = Number.POSITIVE_INFINITY) {
  return Zs(t) && (e === "source" || e === "translated") ? qn : kn;
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(qn, Math.max(Gs, e)) : kn;
}
function yn(e, t) {
  const n = mt(Number(e) + t * $u);
  return Math.round(n * 100) / 100;
}
function Fu(e) {
  return Math.round(mt(e) * 100);
}
function Qs(e) {
  const n = (Number(e) || 0) - Ys;
  return Math.max(160, Math.floor(n));
}
function zu(e, t = kn) {
  const n = mt(t);
  return Qs((Number(e) || 0) * n);
}
function Bu(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Te}]`)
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
const Hu = 8;
function Uu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Hu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const ei = 200, ju = 960;
function Wu(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Ku(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < ju ? "off" : e;
}
function qu(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Vu(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ko(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Vu(qu(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Ju = [
  "markdown",
  "annotations"
], Xu = Ju;
function ti(e) {
  return Xu.includes(e);
}
const Gu = "retainpdf:reader:view:v1:", qo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Yu = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function ni() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function wr(e) {
  return `${e || ""}`.trim();
}
function Zu({
  documentId: e,
  jobId: t
}) {
  const n = wr(e);
  if (n) return `document:${n}`;
  const r = wr(t);
  return r ? `job:${r}` : "";
}
function ri(e) {
  const t = wr(e);
  return t ? `${Gu}${t}` : "";
}
function Qu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function ed(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!qo.has(t) || !qo.has(n) || t === n))
    return { left: t, right: n };
}
function td(e) {
  return e === null ? null : ti(e) ? e : void 0;
}
function nd(e) {
  return Yu.has(e) ? e : void 0;
}
function oi(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Qu(t.anchor), r = Number(t.zoom), o = nd(t.mode), a = Wu(t.spread), s = ed(t.splitLayout), i = td(t.assistantPanel);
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
function Je(e, t = ni()) {
  const n = ri(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? oi(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Tn(e, t, n = ni()) {
  const r = ri(e);
  if (!r || !n) return null;
  const o = Je(e, n), a = oi({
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
function rd(e, t, n = "") {
  var f;
  const [r, o] = R(() => {
    var p;
    return ((p = Je(n)) == null ? void 0 : p.zoom) ?? zt(e, Ht());
  }), a = L(r), s = L(n);
  a.current = r;
  const i = L(1), l = L(((f = Je(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const p = (h = Je(n)) == null ? void 0 : h.zoom;
    l.current = p !== void 0;
    const y = p ?? zt(e, Ht());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const p = zt(e, Ht()), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = 1, a.current = p, o(p));
  }, [e]);
  const c = x((p, y) => {
    const h = mt(p), m = a.current;
    Math.abs(h - m) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : h / (m || 1), a.current = h, l.current = !0, Tn(s.current, { zoom: h }), o(h));
  }, []), u = x((p) => {
    c(yn(a.current, p));
  }, [c]), d = x((p) => {
    c(zt(p));
  }, [c]);
  return Ce(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, Bu(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function od(e, t) {
  const [n, r] = R(() => {
    var u;
    return ((u = Je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = L(n === "off" ? "cover" : n), a = L(e), s = L(n);
  s.current = n;
  const i = L(t);
  i.current = t, $(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = Je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = x((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Tn(a.current, { spread: u }), r(u));
  }, []), c = x(() => {
    l(s.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const ad = 160, sd = 3e-3, Vo = 50, id = 16, ld = 800;
function cd(e, t = 0) {
  const n = t === 1 ? id : t === 2 ? ld : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Vo, Math.min(Vo, r));
  return Math.exp(-o * sd);
}
function ud(e, t, n = 0) {
  return mt(e * cd(t, n));
}
function dd(e) {
  return Math.round(mt(e) * 100) / 100;
}
function fd(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const a = (o + Ys) / r;
  return Qs(a * mt(t)) / o;
}
function hd(e) {
  return Array.from(e.querySelectorAll(Qr()));
}
function md(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function pd(e, t, n) {
  let r = null;
  for (const s of hd(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = md(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Me) || "",
    pane: o.getAttribute(Te) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function gd(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ai(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Qr()}[${Me}="${t.page}"][${Te}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (gd(n, e).scrollLeft += a);
}
function yd(e, t, n, r) {
  const o = e.querySelector(`.${Vs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Qt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const bd = 600, vd = 1e3;
function wd(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || ai(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), vd);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function Sd(e, t, n) {
  const r = L(t);
  r.current = t;
  const o = L(n);
  o.current = n;
  const a = L(null), s = L(null), i = L(null);
  $(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = dd(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Qt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Qt(f.grid));
      }, bd), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const h = s.current;
        h && (h.fallback && clearTimeout(h.fallback), s.current = null, Qt(h.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: pd(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = ud(d.target, u.deltaY, u.deltaMode);
      const f = fd(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = yd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, ad);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Qt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Qt(l.grid), !(!e || !l.anchor) && (ai(e, l.anchor), (c = i.current) == null || c.call(i), i.current = wd(e, l.anchor)));
  }, [t, e]);
}
function kd(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = L(t), a = L(n), s = L(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: x((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const eo = 56;
function si(e, t = eo) {
  return e.getBoundingClientRect().top + t;
}
function ii(e, t) {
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
  const o = Kn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Ut(e, t, n = eo) {
  if (!e)
    return null;
  const r = Wn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = si(e, n), i = ii(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = eo) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Wn(a, r))), i || (i = e.querySelector(Wn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Td(e, t, n = "smooth", r) {
  return Rt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Sr(e, t, n) {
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
function Ed(e, t, n) {
  return Sr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function li(e, t) {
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
function Pd(e, t, n = !0, r = "", o) {
  const [a, s] = R(1);
  return $(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Wn(void 0, o), f = () => {
      if (l) return;
      const h = Array.from(i.querySelectorAll(d));
      if (!h.length)
        return;
      const m = si(i), b = ii(h, m);
      b && s(b.page);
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
const Md = `canvas, .react-pdf__Page, .${Xs}, .${jn}`, Jo = /* @__PURE__ */ new WeakMap();
function Rd(e) {
  const t = Number(e.getAttribute(Jn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Jo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Md), Jo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Id(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function xd(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Qr()).forEach((r) => {
    const o = Kn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Rd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ad(e, t, n = "", r) {
  const [o, a] = R(() => /* @__PURE__ */ new Map()), s = L(o), i = L(r);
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
      const S = xd(v);
      Id(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const y = window.setTimeout(p, 100), h = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(h), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Nd = [0, 48, 140, 320, 560], _d = 700, Ld = [80, 200, 400], $d = 500, Cd = 50, Dd = /* @__PURE__ */ new Set([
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
]), Od = 180, Xo = [0, 48, 140, 320, 700, 1200];
function Fd(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = L(
    ((T = Je(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = L(null), c = L(!1), u = L(r), d = L(null), f = L(null), p = L(null), y = L(null), h = L(a), m = L(""), b = L(n);
  b.current = n;
  const w = x(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = x(() => {
    !c.current && l.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [w]), S = x((I = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const D = () => {
      y.current = null, Tn(h.current, {
        anchor: Ze(i.current)
      });
    };
    I ? D() : y.current = setTimeout(D, Od);
  }, []), k = x((I) => {
    i.current = Ze(I), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
    }, Cd);
  }, []);
  $(() => {
    if (!o)
      return;
    let I = !1, D = null, F = null, W = null;
    const te = () => {
      if (I) return;
      const G = e.current;
      if (!G) {
        W = setTimeout(te, 50);
        return;
      }
      D = G, F = () => {
        if (c.current)
          return;
        const ee = Ut(D, b.current);
        ee && (i.current = ee, S());
      }, D.addEventListener("scroll", F, { passive: !0 }), c.current || F();
    };
    return te(), () => {
      I = !0, W != null && clearTimeout(W), D && F && D.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const D = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Dd.has(F.key) && v();
    };
    return I.addEventListener("wheel", v, { passive: !0 }), I.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", D), () => {
      I.removeEventListener("wheel", v), I.removeEventListener("touchmove", v), window.removeEventListener("keydown", D);
    };
  }, [o, e, v]), Ce(() => {
    var D;
    if (h.current === a) return;
    S(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), h.current = a, m.current = "";
    const I = (D = Je(a)) == null ? void 0 : D.anchor;
    i.current = I ? Ze(I) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var D;
    if (!o || !s || !a || m.current === a) return;
    m.current = a;
    const I = Ze(
      ((D = Je(a)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, l.current = I, c.current = !0, w(), d.current = Sr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Xo,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, Math.max(...Xo) + 160), () => w();
  }, [o, s, a, e, k, w]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const I = l.current ? Ze(l.current) : Ze(i.current);
    return c.current = !0, l.current = I, i.current = I, w(), d.current = Sr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Nd,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, _d), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), S(!0);
  }, [w, S]);
  const M = x(() => {
    const I = Ut(
      e.current,
      b.current
    );
    return Ze(I || i.current);
  }, [e]), P = x(() => {
    c.current = !0;
    const I = Ut(
      e.current,
      b.current
    ), D = Ze(I ?? i.current);
    return i.current = D, l.current = D, S(), D;
  }, [e, S]), _ = x((I, D, F) => {
    const W = F || b.current, te = li(I, D || 1), G = { page: te, fraction: 0 };
    i.current = G, c.current = !0, l.current = G, S(), w(), Td(e.current, te, "smooth", W), d.current = Ed(
      () => e.current,
      te,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Ld,
        onDone: () => k(G)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(G);
    }, $d);
  }, [e, k, w, S]), N = x(() => Ze(i.current), []), O = x(() => c.current, []), E = x(() => {
    if (!c.current || !l.current)
      return;
    const I = Ze(l.current);
    Rt(
      e.current,
      I,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: M,
    beginModeSwitch: P,
    goToPage: _,
    getAnchor: N,
    isRestoring: O,
    repinIfRestoring: E
  };
}
function zd(e, t) {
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
function ci(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Bd = [0, 80, 200, 400, 800], Hd = 120, Ud = 400;
function jd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = L(a);
  d.current = a;
  const f = L(s);
  f.current = s;
  const p = L(i);
  p.current = i;
  const y = L(n);
  y.current = n, $(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = Rc(), m = zd(h, f.current);
    if (m == null && (h != null && h.blockId) && !u) return;
    const b = ci(h, m, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, h && ((k = p.current) == null || k.call(p, h, m));
    const w = [];
    let v = 0;
    for (const M of Bd)
      v = Math.max(v, M), w.push(
        setTimeout(() => {
          d.current(m);
        }, M)
      );
    return w.push(
      setTimeout(() => {
        var M;
        (M = y.current) == null || M.call(y);
      }, v + Hd)
    ), () => {
      for (const M of w) clearTimeout(M);
    };
  }, [r, o, l, c, t, u]);
}
function Wd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Kd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Ud,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = L(a);
  u.current = a;
  const d = L(c);
  d.current = c;
  const f = L(0);
  $(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", h = Hl(y, o, u.current);
      if (f.current = o, h === null) return;
      const m = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = ci(
        { blockId: m },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Wd)(h);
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
function qd(e) {
  const t = L(""), [n, r] = R(!1), o = x(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  jd(a, t, o), Kd(e, t, n);
}
const en = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Vd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Go(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ui(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Go(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Go(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Jd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ui(r, t, n);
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
function Xd(e) {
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
function Gd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Yd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Zd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Qd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Yo = [250, 500, 1e3, 2e3, 4e3], tr = [80, 160, 320, 640, 1e3, 1500], Zo = [250, 500, 1e3, 2e3, 4e3, 5e3];
function kr(e, t) {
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
function to(e) {
  return Vl(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = to(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function ef(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ui(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Jl(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = to(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = tr[Math.min(s, tr.length - 1)];
    if (await kr(i, r), s >= tr.length + 2) throw a;
  }
}
function tf({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = R(en), s = L(o), i = L("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = gn(c) ? c : "";
  return $(() => {
    if (!n || !l) {
      i.current = "", s.current = en, a(en);
      return;
    }
    const d = r === void 0 ? Os() : r, f = i.current === l;
    if (i.current = l, !d) {
      const v = {
        ...f ? s.current : en,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const p = new AbortController();
    let y = !1;
    const h = {
      ...f ? s.current : en,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = h, a(h);
    const m = (v) => {
      p.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !p.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: p.signal });
          y = !0, m((k) => ({
            ...k,
            layoutByPage: Vd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = to(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            m((P) => ({
              ...P,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Mn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((P) => ({
              ...P,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          m((P) => ({
            ...P,
            connection: "connecting",
            jobStatus: c,
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await kr(Yo[Math.min(v, Yo.length - 1)], p.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || p.signal.aborted) return;
      let v = 0;
      for (; !p.signal.aborted; ) {
        u || m((S) => ({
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
                k = await ef(
                  l,
                  S,
                  s.current,
                  p.signal,
                  d
                );
              } catch (M) {
                if ((M == null ? void 0 : M.name) === "AbortError" || p.signal.aborted) throw M;
                m((P) => ({
                  ...P,
                  lastSeq: Math.max(P.lastSeq, S.seq),
                  error: Mn(M, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((M) => {
                const P = Jd(M, S, k);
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
          if ((S == null ? void 0 : S.name) === "AbortError" || p.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Mn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await kr(Zo[Math.min(v, Zo.length - 1)], p.signal).catch(() => {
        }), v += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function nf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function rf(e, t = !0) {
  const [n, r] = R(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = et().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(nf(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const of = 4500;
function af(e) {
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
const sf = /* @__PURE__ */ new Set(["book", "translate"]);
function di(e) {
  return !!(e.jobId && e.sourceUrl && sf.has(e.workflow));
}
function lf(e) {
  return !!(di(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function cf() {
  const e = Ru(), t = di({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = lf({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = L({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !gn(o) && (r.current.running = !0);
  const a = tf({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Nu(), u = rf(e.jobId, !e.sourceOnly), d = Zu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: y } = rd(e.mode, s, d);
  Sd(i, p, y);
  const h = Lu(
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
  ), m = L(null), { spread: b, toggleSpread: w } = od(d, () => {
    var q;
    return (q = m.current) == null ? void 0 : q.call(m);
  }), v = Ku(b, h.compareMode, l), S = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: k,
    goToPage: M,
    repinIfRestoring: P
  } = Fd(s, {
    primaryPane: h.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  m.current = k, $(() => {
    P();
  }, [l, P]);
  const _ = Ad(
    s,
    h.compareMode,
    h.rowSyncRevision,
    P
  ), N = Pd(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${S}-${p}-${h.metricsTick}`,
    h.primaryPane
  ), O = x((q, he) => {
    var le, oe;
    const me = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((le = h.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((oe = h.numPagesByPane) == null ? void 0 : oe.translated) || 0
    );
    M(q, me, he);
  }, [M, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [E, T] = R(null), I = L(null), D = x((q) => {
    I.current && clearTimeout(I.current), T(q), q && (I.current = setTimeout(() => T(null), of));
  }, []);
  $(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const F = x((q) => {
    const he = Zn(e.regions, q);
    return he ? Lo(he, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), W = x((q, he) => {
    const me = he || h.primaryPane, le = typeof q == "object" && q ? `${q.block_id || ""}`.trim() : "", oe = typeof q == "object" && q ? `${q.image_url || ""}`.trim() : "", Re = typeof q == "object" && q ? q.page_idx != null ? Number(q.page_idx) + 1 : q.page != null ? Number(q.page) : null : typeof q == "number" ? q + 1 : null, ce = jl(e.regions, oe, Re) || Zn(e.regions, le) || (typeof q == "object" ? Wl(e.regions, q) : null);
    let ae = ce ? Lo(ce, me).page : null;
    ae == null && (ae = af(q)), !(ae == null || ae < 1) && (D(ce), O(ae, me));
  }, [D, O, h.primaryPane, e.regions]);
  qd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: N,
    goToPage: O,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (q) => {
      D(Zn(e.regions, q.blockId));
    }
  });
  const { setModeKeepingPage: te } = kd({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  $(() => {
    D(null);
  }, [f, D]);
  const G = !e.boot.loading && !e.boot.failed, ee = j(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), ne = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), Y = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: y,
    spread: b,
    layoutSpread: v,
    toggleSpread: w,
    shell: ee,
    panes: h,
    sessionFiles: ne,
    rowHeights: _,
    goToPage: O,
    activeRegion: E,
    jumpToAnchor: W,
    setModeKeepingPage: te,
    download: e.download,
    showHud: G,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, ee, h, ne, _, O, E, W, te, G, p, y, b, v, w, d, a, n, u]);
  return j(() => ({
    ...Y,
    currentPage: N
  }), [Y, N]);
}
const uf = [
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
], df = [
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
function ff(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of uf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function hf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const mf = ".reader-notes-panel";
function pf(e) {
  return e instanceof Element ? !!e.closest(mf) : !1;
}
function gf(e) {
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
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || hf(y.target) || pf(y.target))
        return;
      const h = y.key, m = ff(h);
      if (m) {
        if (m.mode) {
          if (n && m.mode !== "source")
            return;
          y.preventDefault(), r(m.mode);
          return;
        }
        if (m.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (m.action === "doc-dark") {
          if (!c || y.repeat) return;
          y.preventDefault(), c();
          return;
        }
        if (!(m.requiresPages && i <= 0))
          switch (y.preventDefault(), m.action) {
            case "zoom-in":
              a(yn(o, 1));
              return;
            case "zoom-out":
              a(yn(o, -1));
              return;
            case "zoom-reset":
              a(zt(t, Ht()));
              return;
            case "next-page":
              l(Ko(s, 1, u, i));
              return;
            case "prev-page":
              l(Ko(s, -1, u, i));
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
const _e = { size: 16, strokeWidth: 1.75 }, Qo = { size: 12, strokeWidth: 1.75 }, yf = "retainpdf:soft-reader-close";
function bf() {
  return new URL("./index.html", window.location.href).href;
}
function vf() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: yf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function wf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Sf() {
  if (!(typeof window > "u") && !vf()) {
    if (wf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(bf());
  }
}
function kf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Tf({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ A(kf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Sf();
  }, children: [
    /* @__PURE__ */ g(ws, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Ef = 3e3, Pf = 8;
async function Mf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Rf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function If(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Ef;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Rf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, y = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < Pf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, p));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Mf(e, i);
  })), a;
}
function fi(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function xf(e, t) {
  let n = null;
  for (const r of fi(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const St = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Af = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Nf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, _f = {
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
}, ea = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Lf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => ea(o ?? a ?? "", Af)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => ea(o ?? a ?? "", Nf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => _f[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function $f(e) {
  return St(e.translatedBlockText) || St(e.translated.text) || St(e.source.text);
}
const Cf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Df(e) {
  const t = [];
  for (const n of e) {
    if (!Cf(n)) continue;
    const r = Lf($f(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Of = 24, Ff = 60;
function ta(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Of), o = Math.min(e.length, n + t.length + Ff), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function zf(e, t, n = 200) {
  const r = St(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = St(a.translatedBlockText) || St(a.translated.text), l = i ? ta(i, r) : null, c = l ?? ta(St(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function Rn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function an(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return Rn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Rn(e.slice(a, s))}<mark class="reader-find-mark">${Rn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Rn(e.slice(a));
}
function Bf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Hf = /^data-[a-z0-9-]+$/;
function na(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Uf(e, t, n = "") {
  if (!t.length) return an(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += an(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Hf.test(l)).map(([l, c]) => ` ${l}="${na(c)}"`).join("");
    o += `<mark class="${na(s.className)}"${i}>${an(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + an(e.slice(a), n);
}
function Pe(e) {
  return typeof e == "string" ? e : "";
}
function jf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Wf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Kf(e) {
  return {
    source: Pe(e == null ? void 0 : e.source_text) || Pe(e == null ? void 0 : e.unit_source_text),
    translated: Pe(e == null ? void 0 : e.protected_translated_text) || Pe(e == null ? void 0 : e.translated_text)
  };
}
const qf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function hi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Vf(e) {
  const t = hi(e).sort((r, o) => Pe(r.ts).localeCompare(Pe(o.ts)));
  return t.length ? [
    { text: Pe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Pe(r.new_text),
      label: qf[Pe(r.source)] || Pe(r.source) || "修订",
      ts: Pe(r.ts),
      reason: Pe(r.reason)
    }))
  ].reverse() : [];
}
function Jf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Xf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Pe(r.finished_at) || Pe(n.finished_at) || "";
}
function Gf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = hi(e).sort((a, s) => Pe(a.ts).localeCompare(Pe(s.ts)));
  for (const a of o) {
    const s = new Date(Pe(a.ts)).getTime(), i = Pe(a.reader_item_id) || Pe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Pe(a.new_text));
  }
  return n;
}
const Yf = {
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
function Zf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Yf[Pe(n.kind)] || Pe(n.kind) || "问题", o = Pe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Qf = /* @__PURE__ */ new Set(["text", "formula"]);
function no(e) {
  return Qf.has(e);
}
function mi(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || no(He(n));
}
function eh(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !no(He(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const th = 300, nh = 72;
function rh(e, t) {
  if (e.width >= th && e.height >= nh)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const oh = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function ah(e, t, n) {
  return e.flatMap((r) => {
    if (!oh.has(He(r.region))) return [];
    const o = at(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ra(e, t, n) {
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
async function sh(e) {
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
const ih = "reader-text-hover-copy", lh = "reader-text-hover-edit", ch = "reader-text-hover-zoom", uh = "reader-text-hover-id";
function dh(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const pi = "reader-text-hover-tools";
function In({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ g(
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
const fh = 26, hh = 220;
function mh(e, t = hh) {
  return e.height < fh * 2 || e.width < t;
}
function ph({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? jr : e === "failed" ? gt : Wr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function gh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = R("idle"), [u, d] = R("idle"), [f] = R(() => dh()), p = L([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = p.current;
    return () => {
      k.forEach((M) => window.clearTimeout(M)), p.current = [];
    };
  }, [y]), !e) return null;
  const h = Kl(e.highlight.region, t), m = He(e.highlight.region), b = (k, M) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const _ = await sh(k);
    M(_ ? "copied" : "failed"), p.current.push(window.setTimeout(() => M("idle"), 1200));
  }, w = m === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (mh(v) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: v,
      children: /* @__PURE__ */ A(
        "div",
        {
          className: pi,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              In,
              {
                className: uh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && no(m) ? /* @__PURE__ */ g(
              In,
              {
                className: lh,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ g(Bn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            h ? /* @__PURE__ */ g(
              In,
              {
                className: ih,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: b(h, c),
                children: /* @__PURE__ */ g(ph, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              In,
              {
                className: ch,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(Gl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function yh(e, t) {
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
function bh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = at(
      yh(e, a),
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
const vh = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', wh = 256, tn = /* @__PURE__ */ new Map();
function Sh(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function gi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = $s(t, { bareLatex: !0 }), o = Sh(n), a = kc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = tn.get(t);
  if (!s && (s = Cs(o, r), tn.set(t, s), tn.size > wh)) {
    const i = tn.keys().next().value;
    i !== void 0 && tn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function nr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ft(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function kh(e, t) {
  const n = e.typography, r = ft(t) || 1, o = ft(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = nr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ft(n == null ? void 0 : n.fit_min_font_size_pt), u = ft(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, y = ft(n == null ? void 0 : n.leading_em), h = [
    ft(n == null ? void 0 : n.padding_top_pt) || 0,
    ft(n == null ? void 0 : n.padding_right_pt) || 0,
    ft(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ft(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || vh,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (nr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : nr(e.kind) ? "center" : "justify",
    padding: h,
    exact: !!o
  };
}
function Th(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: p, height: y } = e(d), h = p <= t + 0.5 && y <= n + 0.5;
    return s.set(d, h), h;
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
const Eh = 512, nn = /* @__PURE__ */ new Map();
let Tr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Tr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Tr += 1;
}));
function Ph(e, t, n, r) {
  return [
    Tr,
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
function ro({ item: e, pageScale: t }) {
  const n = L(null), r = j(
    () => gi(e.translatedText),
    [e.translatedText]
  ), [o, a] = R(r.fallbackHtml), s = j(
    () => kh(e, t),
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
    const [f, p, y, h] = s.padding, m = Math.max(1, e.rect.width - h - p), b = Math.max(1, e.rect.height - f - y), w = Ph(o, m, b, s);
    let v = nn.get(w);
    if (v === void 0 && (v = Th(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), nn.set(w, v), nn.size > Eh)) {
      const S = nn.keys().next().value;
      S !== void 0 && nn.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
  return /* @__PURE__ */ g(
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
      children: /* @__PURE__ */ g(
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
function Mh({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => bh(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ g(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ g(
        ro,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Rh = Vt(Mh);
function Ih({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ A("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ g(
        ro,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: He(a.highlight.region),
            sourceText: a.highlight.box.text || "",
            rect: a.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: s > 0 ? n / s : 1
        }
      ),
      /* @__PURE__ */ g("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const xh = Vt(Ih), yi = 24, vt = yi * 2 + 4, ht = 24, Ah = 4, Nh = 6, It = (e) => e.left + e.width, Et = (e) => e.top + e.height;
function sn(e, t) {
  const n = Math.min(It(e), It(t)) - Math.max(e.left, t.left), r = Math.min(Et(e), Et(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const oa = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= It(t) && r >= t.top && r <= Et(t);
}, _h = (e) => e.height > 40 && e.height > e.width * 2.5;
function Lh(e, t, n) {
  if (!t.length || e.height < ht || e.width < n + 8) return null;
  const r = Math.max(...t.map(Et)), o = It(e) - 4 - n;
  for (const a of [r, Et(e) - 2]) {
    const s = Math.max(e.top, a - ht), i = { left: o, top: s, width: n, height: ht };
    if (!t.some((l) => sn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function $h(e, t) {
  const n = [], r = (a) => {
    const s = yi + Ah, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: It(e), top: i, width: s, height: vt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: vt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ht - 3, width: vt, height: ht + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Et(e), width: vt, height: ht + 3 } }), r(!0);
  const o = Lh(e, t, vt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: It(e) - 4 - vt, top: e.top + o, width: vt, height: ht } }), n;
}
function Ch(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !_h(w)), i = s.filter((w) => oa(w, t)), l = s.filter((w) => !oa(w, t)), c = n.filter((w) => w !== t && sn(w, t) < t.width * t.height * 0.5), u = $h(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? Nh : 0;
    return w.left >= -S && It(w) <= r + S && w.top >= 0 && Et(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !l.some((v) => sn(w, v) > 0), p = u.filter((w) => w.placement !== "tail"), y = p.find((w) => f(w) && !c.some((v) => sn(w.box, v) > 0));
  if (y) return d(y);
  const h = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (h) return d(h);
  let m = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = l.reduce((S, k) => S + sn(w.box, k), 0);
    v < b && (m = w, b = v);
  }
  return m ? d(m) : { placement: "outside" };
}
function Dh(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ht - 3 : Et(r);
  return t >= r.left - 4 && t <= r.left + vt + 4 && n >= a && n <= a + ht + 3;
}
const rr = (e) => e.left + e.width, or = (e) => e.top + e.height;
function Oh(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > rr(e) || d < e.top || d > or(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, rr(c)), i = Math.max(i, or(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(rr(e) + r, s + n) - l.left, l.height = Math.min(or(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Fh(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function zh(e, t, n, r) {
  const [o, a] = R(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Fh(s) : [], l = He(t.highlight.region) === "figure", c = i.length && !l ? Oh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Ch({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function bi(e) {
  return e.isComposing || e.keyCode === 229;
}
function Bh({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = R(null), [i, l] = R(!1), [c, u] = R([]), [d, f] = R(""), [p, y] = R(""), [h, m] = R(!1), [b, w] = R(null), [v, S] = R([]), k = r.drafts, M = r.generation, P = x(async (E, T) => {
    if (e)
      try {
        u(Vf(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
      const I = T == null ? void 0 : T.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const D = `${(T == null ? void 0 : T.item_id) || n}`, { source: F, translated: W } = Kf(I);
      s({ readerItemId: n, itemId: D, source: F, current: W }), f(k.get(n) ?? W);
    }).catch((T) => {
      E || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), P(t, n), () => {
      E = !0;
    };
  }, [e, t, n, P]);
  const _ = x((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), N = x(async (E, T) => {
    if (!e || !a || h) return !1;
    const I = E ?? d;
    if (!I.trim()) return !1;
    m(!0), w(null), S([]);
    try {
      const D = await e.revise(t, a.itemId, {
        translated_text: I,
        source: "user",
        reason: (T ?? p).trim() || "在阅读页手动修改",
        ...M.current != null ? { expected_generation: M.current } : {}
      }), F = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(F) && (M.current = F), k.delete(a.readerItemId), s({ ...a, current: I }), f(I), y(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), P(t, a.readerItemId), !0;
    } catch (D) {
      const F = D;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (M.current = null), w({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), S(Zf(F == null ? void 0 : F.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, a, h, d, p, t, o, P, k, M]), O = x(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: _,
    reason: p,
    setReason: y,
    saving: h,
    status: b,
    issues: v,
    save: N,
    discardDraft: O
  };
}
const vi = "reader-inline-edit";
function Hh({ text: e }) {
  const [t, n] = R("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = gi(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ A("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ g("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ g("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Uh({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = Bh({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = R(!1), [u, d] = R(!1), f = L(null), p = rh(e.rect, t), y = j(() => eh(o), [o]), h = y.indexOf(s), { loaded: m } = i, b = i.saving || i.loading, w = n.blockedReason, v = !m || i.draft === m.current, { close: S, select: k } = n, M = x((E) => {
    const T = y[h + E];
    T && (k(T), a == null || a(T));
  }, [y, h, k, a]), P = x(() => {
    i.discardDraft(), S();
  }, [i, S]), _ = x(async (E, T) => {
    await i.save(E, T) && S();
  }, [i, S]);
  $(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), M(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [M]), Ce(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = p.mode === "inline" ? p.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const N = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ A(Se, { children: [
    p.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ A(
      "div",
      {
        className: `${vi} is-${p.mode}`,
        style: N,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ g(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ g(
            Ls,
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
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), v || _()) : E.key === "Escape" && (E.preventDefault(), P());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ g(Hh, { text: i.draft }) : null,
          /* @__PURE__ */ A("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => M(-1), children: /* @__PURE__ */ g(Yl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= y.length - 1, onClick: () => M(1), children: /* @__PURE__ */ g(Hn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              Vr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !m,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  bi(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), v || _()) : E.key === "Escape" && (E.preventDefault(), P()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ A(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ g(Zl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: P, children: "取消" }),
            /* @__PURE__ */ g(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  _();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ g("li", { children: E }, E)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const I = E.text === m.current, D = [Jf(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ A("li", { "data-block-edit-history": E.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ A("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ A("span", { children: [
                  D,
                  I ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ g(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      _(E.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const aa = 6e3;
function wi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Si(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > aa && (s *= aa / i), {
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
  const s = L(null), [i, l] = R({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return $(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), h = Si(n, p, r, y), m = s.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = h.canvasWidth, m.height = h.canvasHeight, l({ status: "loading", cssHeight: h.cssHeight });
        const w = f.getViewport({ scale: h.scale, offsetX: h.offsetX, offsetY: h.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || l({ status: "ready", cssHeight: h.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((p) => ({ status: "error", cssHeight: p.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ A(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ g("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ g("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const jh = 1600, Xn = { left: 0, top: 0, width: 1, height: 1 };
function ki(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Wh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Kh(e, t, n = Xn, r = jh) {
  const o = await e.getPage(t), a = Si(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, ki(s);
}
async function qh(e, t = Xn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), ki(s);
}
function Vh(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Ti(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const rn = /* @__PURE__ */ new Map(), Jh = 512;
function sa(e) {
  let t = rn.get(e);
  if (!t && (t = Tc(e, !1).then(Ti), rn.set(e, t), rn.size > Jh)) {
    const n = rn.keys().next().value;
    n !== void 0 && rn.delete(n);
  }
  return t;
}
function Xh(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ia = "rgb(40, 110, 215)", Gh = 70, Yh = 1400, Zh = 520, Qh = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function em(e) {
  if (Qh() || typeof e.animate != "function") return;
  const t = Xh(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ia }, { color: ia, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function tm(e, t, n) {
  return !t || !n ? sa(e) : n(t).then((r) => Ti(r) ?? sa(e));
}
function nm({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && m.set(S.tex, S.svg);
    return [...m];
  }, [e]), [d, f] = R(() => /* @__PURE__ */ new Map());
  $(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await tm(b, w, s)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, s]);
  const p = Date.now() - o < 1500, y = L(null);
  $(() => {
    const m = y.current;
    if (!a || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const M = k.target;
        M.setAttribute("data-risen", "run"), v.unobserve(M);
        const P = M.querySelectorAll(".reader-layout-line").length, _ = setTimeout(() => {
          w.delete(_), M.setAttribute("data-risen", "done");
        }, Math.min(P * Gh, Yh) + Zh + 100);
        w.add(_);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const h = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || em(m.currentTarget);
  };
  return /* @__PURE__ */ A(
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
        e.erase.map((m, b) => /* @__PURE__ */ g("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: Zt(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ g(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: Zt(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Zt(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, w) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Zt(b.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const w = Zt(m.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: m.lines.map((v, S) => /* @__PURE__ */ A("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? rm(v, l).map(([k, M], P) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - m.fontSize * 0.9,
                    width: M - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${P}`
                )) : null,
                v.items.map((k, M) => {
                  const P = `${S}:${M}`;
                  if ("tex" in k) {
                    const _ = d.get(k.tex);
                    if (!_) return null;
                    const N = lu(k, v.baseline, m.fontSize);
                    return /* @__PURE__ */ g(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: N.y,
                        width: N.width,
                        height: N.height,
                        viewBox: _.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: _.inner }
                      },
                      P
                    );
                  }
                  return /* @__PURE__ */ g(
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
                c ? om(v, c).map(({ mark: k, x0: M, x1: P }, _) => /* @__PURE__ */ A(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: M, y: v.baseline - m.fontSize * 0.9, width: P - M, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: M, x2: P, y1: v.baseline + m.fontSize * 0.18, y2: v.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${_}`
                )) : null
              ] }, S))
            },
            `${m.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function rm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = oo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Ei(e, s, s + n.length));
  return a;
}
function oo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ei(e, t, n) {
  const { starts: r } = oo(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function om(e, t) {
  if (!e.items.length) return [];
  const { text: n } = oo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Ei(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function ao({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = R(null), p = e.pages.has(t);
  $(() => {
    if (!p) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, p]);
  const y = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), h = j(() => (S) => e.loadMath(S), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ A(Se, { children: [
    i && w ? /* @__PURE__ */ g(En, { pdf: i, page: w, region: Xn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      nm,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: h,
        fontByKey: y,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const Pi = Jt(null), Mi = Jt(null);
function am({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g(Pi.Provider, { value: e, children: /* @__PURE__ */ g(Mi.Provider, { value: t, children: n }) });
}
function st() {
  return Tt(Pi);
}
function so() {
  return Tt(Mi);
}
const Ri = 1.414;
function sm({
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
  liveTranslationLayout: h,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var be, ue;
  const v = st(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, M = k == null ? void 0 : k.pendingEdits, P = v == null ? void 0 : v.editBlock, _ = (v == null ? void 0 : v.findTerm) || "", N = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", O = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(O != null && O.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, I = j(
    () => T ? ({ str: H }) => Uf(H, T(H), _) : _ ? ({ str: H }) => an(H, _) : void 0,
    [_, T]
  ), D = L(l ?? Ri), [F, W] = R(D.current);
  $(() => {
    l != null && Math.abs(l - D.current) >= 1e-3 && (D.current = l, W(l));
  }, [l]);
  const te = L(u);
  te.current = u;
  const G = L(null), ee = L((H) => {
    var re;
    G.current = H, (re = te.current) == null || re.call(te, H);
  }).current, ne = L(null), Y = L(`${t}@${n}`);
  Ce(() => {
    const H = `${t}@${n}`;
    Y.current !== H && (Y.current = H, o && lm(G.current, ne.current));
  }, [o, n, t]), $(() => {
    o || ar(ne.current);
  }, [o]), $(() => () => ar(ne.current), []);
  const q = Math.max(120, Math.floor(t * F)), he = Math.max(q, Math.ceil(s || 0)), me = at(d, t, q), le = j(
    () => ah(f, t, q),
    [q, f, t]
  ), [oe, Re] = R(null), ce = typeof y == "function", ae = ce ? p ?? null : oe, ke = (H) => {
    ce ? H !== (p ?? null) && (y == null || y(H)) : Re((re) => re === H ? re : H);
  }, z = j(
    () => le.find((H) => H.itemId === ae) || null,
    [ae, le]
  ), J = r === "translated" && ((be = k == null ? void 0 : k.target) == null ? void 0 : be.itemId) || "", Z = j(
    () => J && le.find((H) => H.itemId === J) || null,
    [J, le]
  ), se = zh(G, o ? z : null, le, t), ve = (H) => {
    var Le, Ue, je, Fe;
    if (H.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ke(null);
      return;
    }
    if (H.buttons !== 0) {
      ke(null);
      return;
    }
    if ((Ue = (Le = H.target) == null ? void 0 : Le.closest) != null && Ue.call(Le, `.${pi}`) || (Fe = (je = H.target) == null ? void 0 : je.closest) != null && Fe.call(je, `.${vi}`)) return;
    const re = H.currentTarget.getBoundingClientRect(), pe = H.clientX - re.left, Ne = H.clientY - re.top;
    if (Dh(se, pe, Ne)) return;
    const xe = ra(le, pe, Ne);
    ke((xe == null ? void 0 : xe.itemId) || null);
  }, de = (H) => {
    if (H.pointerType === "mouse") return;
    const re = H.currentTarget.getBoundingClientRect(), pe = ra(
      le,
      H.clientX - re.left,
      H.clientY - re.top
    );
    ke((pe == null ? void 0 : pe.itemId) || null);
  }, ie = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(D.current - H) < 1e-3 || (D.current = H, W(H), c == null || c(e, H));
  };
  return /* @__PURE__ */ A(
    "div",
    {
      ref: ee,
      [Me]: e,
      [Te]: r,
      [Jn]: q,
      className: Zr,
      onPointerMoveCapture: ve,
      onPointerDown: de,
      onDoubleClick: (H) => {
        const re = v == null ? void 0 : v.zoomBlock;
        !re || v != null && v.pointerTaken || !z || He(z.highlight.region) === "figure" && (H.preventDefault(), re(z.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && ke(null);
      },
      style: {
        width: t,
        height: he,
        minHeight: he
      },
      children: [
        o ? /* @__PURE__ */ g(
          $l,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: Xs,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: jn,
                style: { width: t, height: q }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const re = H.getViewport({ scale: 1 });
                if (re.width > 0) {
                  const pe = re.height / re.width;
                  ie(pe);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              ar(ne.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: jn,
            style: { width: t, height: q },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: ne, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        me ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: me,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ g(
          Rh,
          {
            layoutPage: h,
            pageState: m,
            width: t,
            height: q
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (M != null && M.size) ? /* @__PURE__ */ g(xh, { targets: le, edits: M, width: t, excludeId: Z == null ? void 0 : Z.itemId }) : null,
        o && Z && k ? /* @__PURE__ */ g(
          Uh,
          {
            target: Z,
            page: { width: t, height: q },
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ g("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ g(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && O && E ? /* @__PURE__ */ g(
          ao,
          {
            source: O.source,
            page: e,
            width: t,
            height: q,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: _,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (ue = v == null ? void 0 : v.pageLayers) == null ? void 0 : ue.map((H) => /* @__PURE__ */ g(Vn, { children: H.render({ page: e, width: t, height: q, pane: N, active: o }) }, H.id)),
        /* @__PURE__ */ g(
          gh,
          {
            target: o && !(v != null && v.pointerTaken) && (z == null ? void 0 : z.itemId) !== (Z == null ? void 0 : Z.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (S == null ? void 0 : S.get(z.itemId)) || 0,
            onEdit: P,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: se == null ? void 0 : se.rect,
            placement: se == null ? void 0 : se.placement,
            tailTop: se == null ? void 0 : se.tailTop
          }
        )
      ]
    }
  );
}
const im = Vt(sm);
function lm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function ar(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const sr = 5, cm = "120% 0px", um = 120, dm = "25% 0px";
let la = 1;
const ca = /* @__PURE__ */ new WeakMap();
function fm(e) {
  if (!e) return 0;
  const t = ca.get(e);
  if (t) return t;
  const n = la;
  return la += 1, ca.set(e, n), n;
}
function hm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const mm = _l(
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
    onMissingPart: h,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: S = null,
    hoveredRegionId: k = null,
    onHoverRegion: M,
    liveTranslation: P,
    showLiveTranslation: _ = t === "source",
    liveTranslationPendingLabel: N = "",
    paneAction: O
  }, E) {
    Bs();
    const { file: T, loading: I, error: D } = Uc(n, r), F = `${n}\0${fm(T)}`, W = L(F);
    W.current = F;
    const [te, G] = R(null), ee = j(() => {
      const C = Dc(T);
      if (!C) return null;
      if ("ranged" in C) {
        const U = zs(C.ranged, {
          onFailure: () => G({ identity: F, retry: U.retry })
        });
        return { range: U };
      }
      return C;
    }, [T, n]), ne = (te == null ? void 0 : te.identity) === F ? te : null, [Y, q] = R(0), he = Y > 0;
    $(() => {
      if (!(!ne || !h))
        return h(t, { opened: he, retry: () => {
          G(null), ne.retry();
        } }), () => h(t, null);
    }, [ne, h, he, t]);
    const [me, le] = R(""), [oe, Re] = R(null), [ce, ae] = R(480), ke = L(null), z = L(0), J = j(() => hm(), []), Z = j(() => ({
      cMapUrl: Kt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Kt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Fs,
      disableAutoFetch: !0
    }), []);
    Br(E, () => oe, [oe]), $(() => {
      const C = (X) => {
        z.current = X, ae(X);
      }, U = (X) => {
        const ge = Uu(X, z.current);
        if (ge !== "ignore") {
          if (ke.current && clearTimeout(ke.current), ge === "immediate") {
            C(X);
            return;
          }
          ke.current = setTimeout(() => C(X), ei);
        }
      }, K = !!(l && l >= 80);
      U(K ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const fe = !K && i && typeof ResizeObserver < "u" ? new ResizeObserver((X) => {
        var ge, Ie;
        U(((Ie = (ge = X[0]) == null ? void 0 : ge.contentRect) == null ? void 0 : Ie.width) ?? i.clientWidth);
      }) : null;
      return fe && i && fe.observe(i), () => {
        fe == null || fe.disconnect(), ke.current && clearTimeout(ke.current);
      };
    }, [l, i, a]);
    const se = j(
      () => zu(ce, o),
      [ce, o]
    ), [ve, de] = R(() => /* @__PURE__ */ new Map()), [ie, be] = R(() => /* @__PURE__ */ new Set()), [ue, H] = R(() => /* @__PURE__ */ new Set()), re = L(/* @__PURE__ */ new Map()), pe = L(null), Ne = L(null), [xe, Le] = R(() => /* @__PURE__ */ new Set()), Ue = L(/* @__PURE__ */ new Map()), je = x((C, U) => {
      de((K) => {
        if (K.get(C) === U) return K;
        const Q = new Map(K);
        return Q.set(C, U), Q;
      });
    }, []), Fe = x((C, U) => {
      const K = re.current, Q = K.get(C), fe = [pe.current, Ne.current];
      if (Q)
        for (const X of fe)
          try {
            X == null || X.unobserve(Q);
          } catch {
          }
      if (U) {
        K.set(C, U);
        for (const X of fe)
          try {
            X == null || X.observe(U);
          } catch {
          }
      } else
        K.delete(C);
    }, []), lt = L(/* @__PURE__ */ new Map()), Ge = x((C) => {
      const U = lt.current;
      let K = U.get(C);
      return K || (K = (Q) => Fe(C, Q), U.set(C, K)), K;
    }, [Fe]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const C = Ue.current, U = new IntersectionObserver(
        (K) => {
          const Q = [], fe = [];
          for (const X of K) {
            const ge = X.target, Ie = Kn(ge);
            Number.isFinite(Ie) && (X.isIntersecting ? Q : fe).push(Ie);
          }
          if ((Q.length || fe.length) && be((X) => {
            let ge = null;
            for (const Ie of Q)
              X.has(Ie) || (ge = ge || new Set(X), ge.add(Ie));
            for (const Ie of fe)
              X.has(Ie) && (ge = ge || new Set(X), ge.delete(Ie));
            return ge || X;
          }), Q.length) {
            for (const X of Q) {
              const ge = C.get(X);
              ge && (clearTimeout(ge), C.delete(X));
            }
            H((X) => {
              let ge = null;
              for (const Ie of Q)
                X.has(Ie) || (ge = ge || new Set(X), ge.add(Ie));
              return ge || X;
            });
          }
          for (const X of fe)
            C.has(X) || C.set(X, setTimeout(() => {
              C.delete(X), H((ge) => {
                if (!ge.has(X)) return ge;
                const Ie = new Set(ge);
                return Ie.delete(X), Ie;
              });
            }, um));
        },
        { root: i, rootMargin: cm, threshold: 0 }
      );
      pe.current = U;
      for (const K of re.current.values())
        try {
          U.observe(K);
        } catch {
        }
      return () => {
        U.disconnect(), pe.current === U && (pe.current = null);
        for (const K of C.values()) clearTimeout(K);
        C.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const C = new IntersectionObserver(
        (U) => {
          Le((K) => {
            let Q = null;
            for (const fe of U) {
              const X = Kn(fe.target);
              !Number.isFinite(X) || fe.isIntersecting === K.has(X) || (Q = Q || new Set(K), fe.isIntersecting ? Q.add(X) : Q.delete(X));
            }
            return Q || K;
          });
        },
        { root: i, rootMargin: dm, threshold: 0 }
      );
      Ne.current = C;
      for (const U of re.current.values())
        try {
          C.observe(U);
        } catch {
        }
      return () => {
        C.disconnect(), Ne.current === C && (Ne.current = null);
      };
    }, [i]);
    const We = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      q(0), le(""), be(/* @__PURE__ */ new Set()), H(/* @__PURE__ */ new Set()), de(/* @__PURE__ */ new Map()), re.current.clear();
      const C = Ue.current;
      for (const U of C.values()) clearTimeout(U);
      C.clear(), b == null || b(0, t);
    }, [F, b, t]);
    const ct = x(
      (C) => {
        if (W.current !== F) return;
        const U = C.numPages;
        q(U), le(""), b == null || b(U, t), f == null || f({ numPages: U, pane: t }), y && typeof C.getPage == "function" && y(C, t), p && typeof C.getOutline == "function" && If(C).then((K) => {
          W.current === F && p(K, t);
        }, () => {
        });
      },
      [F, f, p, y, b, t]
    ), ze = x(
      (C) => {
        if (W.current !== F) return;
        const U = (C == null ? void 0 : C.message) || "PDF 解析失败";
        le(U), q(0), b == null || b(0, t), m == null || m(C, t);
      },
      [F, m, b, t]
    ), Ae = j(
      () => Y > 0 ? Array.from({ length: Y }, (C, U) => U + 1) : [],
      [Y]
    );
    $(() => {
      typeof IntersectionObserver < "u" || H(new Set(Ae));
    }, [Ae]);
    const Oe = j(
      () => ot(w, S, t),
      [w, S, t]
    ), Be = j(() => {
      const C = /* @__PURE__ */ new Map();
      for (const U of v) {
        const K = ot(U, S, t);
        if (!K) continue;
        const Q = C.get(K.box.page) || [];
        Q.push(K), C.set(K.box.page, Q);
      }
      return C;
    }, [t, S, v]), Ye = j(() => {
      const C = /* @__PURE__ */ new Set();
      if (!k) return C;
      for (const [U, K] of Be)
        K.some((Q) => Q.itemId === k) && C.add(U);
      return C;
    }, [k, Be]), Ke = j(() => {
      if (Y === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ae);
      if (ie.size === 0) {
        const Q = Math.min(Y, sr * 2 + 1);
        return new Set(Array.from({ length: Q }, (fe, X) => X + 1));
      }
      const U = /* @__PURE__ */ new Set(), K = c === "off" ? sr : sr * 2;
      for (const Q of ie)
        for (let fe = -K; fe <= K; fe++) {
          const X = Q + fe;
          X >= 1 && X <= Y && U.add(X);
        }
      return U;
    }, [Y, Ae, i, a, ie, c]), Gt = !n || !!D || !!me, B = n && (D || me) || s;
    return /* @__PURE__ */ A(
      "section",
      {
        ref: Re,
        className: `reader-panel ${Sn}${a ? "" : " is-hidden"}`,
        [Te]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (P == null ? void 0 : P.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          O ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: O }) : null,
          N ? /* @__PURE__ */ A("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: N })
          ] }) : null,
          Gt && !I ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: B }) : null,
          I ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ee && !D ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${se}px` },
              children: /* @__PURE__ */ g(
                Cl,
                {
                  file: ee,
                  loading: null,
                  error: null,
                  options: Z,
                  onLoadSuccess: ct,
                  onLoadError: ze,
                  className: "reader-react-pdf-document",
                  children: Ae.map((C) => {
                    if (Ke.has(C))
                      return /* @__PURE__ */ g(
                        im,
                        {
                          pane: t,
                          pageNumber: C,
                          width: se,
                          devicePixelRatio: J,
                          active: ue.has(C),
                          textLayer: !We || xe.has(C),
                          syncedMinHeight: (u == null ? void 0 : u.get(C)) || 0,
                          onMetrics: d,
                          cachedAspect: ve.get(C),
                          onAspectChange: je,
                          sentinelRef: Ge(C),
                          regionHighlight: (Oe == null ? void 0 : Oe.box.page) === C ? Oe : null,
                          regionTargets: Be.get(C),
                          hoveredRegionId: k && Ye.has(C) ? k : null,
                          onHoverRegion: M,
                          liveTranslationLayout: P == null ? void 0 : P.layoutByPage.get(C - 1),
                          liveTranslationPage: P == null ? void 0 : P.pagesByPage.get(C - 1),
                          showLiveTranslation: _,
                          liveTranslationMissing: Yd(P, C - 1)
                        },
                        `${t}-${C}`
                      );
                    const K = ve.get(C) ?? Ri, Q = Math.max(120, Math.floor(se * K)), fe = Math.max(Q, Math.ceil((u == null ? void 0 : u.get(C)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Ge(C),
                        [Me]: C,
                        [Te]: t,
                        [Jn]: Q,
                        className: `${Zr} is-placeholder`,
                        style: {
                          width: se,
                          height: fe,
                          minHeight: fe
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: jn,
                            style: { width: se, height: Q },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${C}`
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
), ua = Vt(mm), pm = 2e3, gm = 6, ym = 500, da = "reader-react-resizing";
function bm(e, t) {
  const n = L(null), r = L(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = vm(e), k = Ut(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, p = f, y = 0, h = c;
    const m = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const M of S) {
        const P = Math.round(M.contentRect.height);
        m.has(M.target) && m.get(M.target) !== P && (k = !0), m.set(M.target, P);
      }
      k && Rt(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(da);
      for (const k of fa) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Rt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === p ? y + 1 : 0, p = S;
      const k = performance.now() - h;
      y >= gm && (S !== f || k > ym) || k > pm ? w() : u = requestAnimationFrame(v);
    };
    for (const S of fa) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(da), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, p = f, y = 0, u = requestAnimationFrame(v);
    }, ei);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function vm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Te) || null;
  }
  return null;
}
const fa = ["wheel", "touchstart", "keydown", "pointerdown"];
function wm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Sm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Sn)) && ((n = e.hasAttribute) != null && n.call(e, Te)));
}
function km(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Sm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Sn}[${Te}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = wm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Tm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function Em(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ha = 12;
function io(e) {
  return Array.from(e.querySelectorAll(`.${Sn}[${Te}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Pm(e) {
  const t = e.getBoundingClientRect();
  return io(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Te) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Mm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Rm(e, t) {
  return e ? io(e).find((n) => n.getAttribute(Te) === t) ?? null : null;
}
function Im({ shellEl: e }) {
  const [t, n] = R([]), r = L(0), o = x(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Pm(e);
      n((i) => Mm(i, s) ? i : s);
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
        for (const d of io(e))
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
  return a.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ g(xm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function xm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ha * 2), r = Tm(e, n), o = L(null);
  if (!r) return null;
  const a = (f) => {
    const p = Rm(t, e.pane);
    p && (p.scrollLeft = f);
  }, s = (f) => {
    var p, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (p = f.currentTarget).setPointerCapture) == null || y.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || a(p.startScroll + Em(e, n, r.size, f.clientX - p.startX));
  }, l = (f) => {
    var p, y, h;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (h = (y = f.currentTarget).releasePointerCapture) == null || h.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), y = f.clientX - p.left, h = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -h : h));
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
      style: { left: e.left + ha, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ g(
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
function Ii(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Am(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Nm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ A("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ A(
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
            /* @__PURE__ */ g("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: Ii(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(jr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ g(Ql, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ A("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ A(
        V,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(Ss, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ A(
        V,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(ec, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ma({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Am(t), a = [e === "compare" ? "对比" : "正在读", r, Ii(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ A("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: a })
  ] });
}
function _m({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = R({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Te}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Te}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ A("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(ma, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(ma, { role: "reading", ...n }) }) : null
  ] });
}
const Lm = () => () => {
}, pa = () => null;
function $m({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Cm(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Dm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Om(e) {
  const t = st(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", l = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", c = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, y = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, h = l ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, M = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", P = (t == null ? void 0 : t.translatedLayout) ?? null, _ = P ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", N = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, O = P ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, E = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), T = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, D = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], te = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), G = (t == null ? void 0 : t.regionHover) ?? null, [ee, ne] = R(null), Y = _t(
    G ? G.subscribe : Lm,
    G ? () => G.get().itemId : pa,
    G ? () => G.get().itemId : pa
  ), q = G ? Y : ee, he = x((z) => {
    G ? G.set(z, "pdf") : ne(z);
  }, [G]), me = $m({
    mode: i,
    compareMode: l,
    showSource: c,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), oe = Number.isFinite(m) && m > 0 ? Cm(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !me.compareMode && h === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  bm(p, oe), km(p, me.compareMode);
  const [Re, ce] = R({}), ae = x((z, J) => {
    ce((Z) => ({ ...Z, [z]: J }));
  }, []), ke = [me.showSource && Re.source, me.showTranslated && Re.translated].filter((z) => !!z);
  return /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ A(
      "div",
      {
        ref: f,
        className: Js,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(vs).length,
        "data-reader-metadata-ready": te ? "true" : "false",
        children: [
          /* @__PURE__ */ A(
            "main",
            {
              className: `${Vs} reader-mode-${me.mode}`,
              "data-reader-mode": me.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ g(
                  ua,
                  {
                    pane: "source",
                    url: M,
                    preloadedFile: N,
                    userZoom: y,
                    visible: me.showSource,
                    scrollRoot: p,
                    pageWidthOverride: oe,
                    spread: h,
                    rowHeights: me.compareMode ? b : void 0,
                    onMetrics: E,
                    emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: T,
                    onOutline: k ? void 0 : I,
                    onDocument: k ? void 0 : D,
                    onMissingPart: ae,
                    activeRegion: F,
                    regions: (k == null ? void 0 : k.regions) ?? W,
                    readerMetadata: te,
                    hoveredRegionId: q,
                    onHoverRegion: he,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Dm(a) : "",
                    paneAction: d && me.showTranslated ? /* @__PURE__ */ A(Se, { children: [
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
                  k ? `compare:${k.url}` : "source"
                ) : null,
                v ? /* @__PURE__ */ g(
                  ua,
                  {
                    pane: "translated",
                    url: _,
                    preloadedFile: O,
                    userZoom: y,
                    visible: me.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: oe,
                    spread: h,
                    rowHeights: me.compareMode ? b : void 0,
                    onMetrics: E,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: T,
                    onOutline: P ? void 0 : I,
                    onDocument: P ? void 0 : D,
                    onMissingPart: ae,
                    activeRegion: F,
                    regions: W,
                    readerMetadata: te,
                    hoveredRegionId: q,
                    onHoverRegion: he,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  P ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g(Im, { shellEl: p }),
          k ? /* @__PURE__ */ g(_m, { shellEl: p, left: k.left, right: k.right }) : null
        ]
      }
    ),
    ke.length ? /* @__PURE__ */ A("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: ke.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(V, { variant: "ghost", size: "sm", onClick: () => ke.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Fm = 72, xn = 1500, zm = 2e3, Bm = 1200;
function Hm(e, t) {
  return e - t < Fm;
}
function Um(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function jm(e, t) {
  const [n, r] = R(!0), o = L(null), a = L(!1), s = L(!1), i = x(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = x((u) => {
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
      k.pointerType !== "touch" && (Hm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(xn)));
    }, y = () => {
      a.current && (a.current = !1, l(xn));
    }, h = (k) => {
      s.current = k.target instanceof Element && Um(k.target), s.current && (i(), r(!0));
    }, m = (k) => {
      var _;
      const M = k.relatedTarget;
      if (M instanceof Node && ((_ = e.current) != null && _.contains(M))) return;
      const P = s.current;
      s.current = !1, P && !a.current && l(xn);
    }, b = () => {
      a.current || (r(!0), l(xn));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return l(zm), v == null || v.addEventListener("focusin", h), v == null || v.addEventListener("focusout", m), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", h), v == null || v.removeEventListener("focusout", m), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = L(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Bm)));
  }, [t, l]), n;
}
const Wm = [
  { id: "source", label: "原文", Icon: ks },
  { id: "compare", label: "对照", Icon: Ts },
  { id: "translated", label: "译文", Icon: Es }
];
function Km(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function qm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Vm(e) {
  const t = st(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Km(a.state) : "", c = L(null), u = jm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ A("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ A("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Wm.map(({ id: d, label: f, Icon: p }) => {
          const y = n === d, h = qm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ A(Vn, { children: [
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: h ? `${f} 需要文档任务` : f,
                disabled: h,
                onClick: () => o(d),
                children: /* @__PURE__ */ g(p, { ..._e, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ A("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ A(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ g(tc, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ A(
            V,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(nc, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ A(
          V,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ g(rc, { ..._e, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const xi = [];
function Jm() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = xi;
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
function ga(e, t) {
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
function Xm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Gm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Ym(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Zm(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Qm(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function ep(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function tp(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Gn = Jt(null), Ai = Jt(null);
function np({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(Gn.Provider, { value: r, children: n });
}
function it() {
  const e = Tt(Gn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const rp = () => () => {
}, ya = () => xi;
function op(e) {
  return _t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Ni() {
  var t;
  const e = (t = Tt(Gn)) == null ? void 0 : t.store;
  return _t((e == null ? void 0 : e.subscribe) ?? rp, (e == null ? void 0 : e.getSnapshot) ?? ya, (e == null ? void 0 : e.getSnapshot) ?? ya);
}
function Lt(e) {
  var a;
  const t = (a = Tt(Gn)) == null ? void 0 : a.store, n = Tt(Ai);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class ap extends Ll {
  constructor() {
    super(...arguments);
    xo(this, "state", { failed: !1 });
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
const sp = Vt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Se, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(ap, { id: n, children: /* @__PURE__ */ g(ip, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function ip({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(Ai.Provider, { value: r, children: n });
}
function lp({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ g(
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
const un = "draft";
function ir(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Er(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function cp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = R([]), [a, s] = R(null), [i, l] = R(null), [c, u] = R(""), [d, f] = R({ status: "loading", message: "" }), [p, y] = R(0), h = x(() => y((_) => _ + 1), []), m = L(t);
  m.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let _ = !0;
    return e.list(t).then(
      (N) => {
        _ && (o(ir(N)), f({ status: "ready", message: "" }));
      },
      (N) => {
        if (!_) return;
        const O = N instanceof Error ? N.message : String(N);
        u(O), f({ status: "failed", message: O });
      }
    ), () => {
      _ = !1;
    };
  }, [e, t, n, p]);
  const b = (_) => {
    throw u(_ instanceof Error ? _.message : String(_)), _;
  }, w = x(async (_, N, O) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const E = await e.create({ documentId: t, anchor: _, body: N, ...O ? { source: O } : {} }).catch(b);
    return m.current === t && o((T) => ir([...T.filter((I) => I.id !== E.id), E])), E;
  }, [e, t]), v = x(async (_, N) => {
    if (!e) return;
    u("");
    const O = await e.update(t, _, { body: N }).catch(b);
    m.current === t && o((E) => ir(E.map((T) => T.id === O.id ? O : T)));
  }, [e, t]), S = x(async (_, N) => {
    if (e) {
      if (_ === un) {
        if (!i) return;
        const O = await w(i, N);
        l(null), s({ id: O.id, editing: !1 });
        return;
      }
      await v(_, N), s({ id: _, editing: !1 });
    }
  }, [e, i, w, v]), k = x(async (_) => {
    if (_ === un) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, _).catch(b), o((N) => N.filter((O) => O.id !== _)), s((N) => (N == null ? void 0 : N.id) === _ ? null : N));
  }, [e, t]), M = x((_) => {
    l(_), s({ id: un, editing: !0 });
  }, []), P = x(() => {
    s(null), l(null);
  }, []);
  return j(
    () => ({ enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, load: d, reload: h, create: w, save: S, updateBody: v, remove: k, startDraft: M, close: P }),
    [e, r, a, i, c, d, h, w, S, v, k, M, P]
  );
}
const up = "retainpdf:reader:favorites:v1:", dp = 500, lo = 2e3;
function co() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function _i(e) {
  const t = `${e || ""}`.trim();
  return t ? `${up}${t}` : "";
}
function fp(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, lo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function dn(e, t = co()) {
  const n = _i(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = fp(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Pr = /* @__PURE__ */ new Set();
function hp(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Pr.add(n), () => {
    Pr.delete(n);
  };
}
function Li(e, t, n) {
  const r = _i(e), o = t.slice(0, dp);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Pr]) a(e);
  return o;
}
function mp(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, lo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function pp(e, t, { storage: n = co(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = yp } = {}) {
  const a = dn(e, n), s = `${t.text || ""}`.trim().slice(0, lo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || mp(a, s, i) ? a : Li(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function gp(e, t, n = co()) {
  return Li(e, dn(e, n).filter((r) => r.id !== t), n);
}
function yp() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function bp(e) {
  const [t, n] = R(() => dn(e));
  $(() => (n(dn(e)), hp(e, () => n(dn(e)))), [e]);
  const r = x(
    (a) => n(pp(e, a)),
    [e]
  ), o = x((a) => n(gp(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const An = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function vp(e, t) {
  const [n, r] = R([]), [o, a] = R(""), [s, i] = R({ status: "loading", message: "" }), [l, c] = R(0), u = x(() => c((y) => y + 1), []), d = L(0);
  $(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (h) => {
        y || (r(h), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (h) => {
        if (y) return;
        const m = (h == null ? void 0 : h.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: An(h) }), m || a(`高亮没读出来：${An(h)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, l]), $(() => {
    if (!o) return;
    const y = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = x(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const h = { ...y, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, h]);
    try {
      const m = await e.create(t, y);
      return r((b) => b.map((w) => w.id === h.id ? m : w)), m;
    } catch (m) {
      return r((b) => b.filter((w) => w.id !== h.id)), a(An(m)), null;
    }
  }, [e, t]), p = x(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let h;
    r((m) => (h = m.find((b) => b.id === y), m.filter((b) => b.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (h && r((b) => [...b, h]), a(An(m)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: p, error: o, load: s, reload: u }), [n, f, p, o, s, u]);
}
const fn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function $i(e, t) {
  const n = fn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === fn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function wp(e) {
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
function Sp({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var c;
    const l = t.find((u) => !r.has(u.id) && $i(u, i)) ?? null;
    return l && r.add(l.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((c = i.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: fn(i.text),
      body: (l == null ? void 0 : l.body) ?? "",
      highlight: i,
      note: l,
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
      quote: fn(i.anchor.selectedText),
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
      quote: fn(i.text),
      body: "",
      highlight: null,
      note: null,
      favorite: i
    });
  const a = (i) => {
    var l, c, u;
    return ((l = i.highlight) == null ? void 0 : l.createdAt) || ((c = i.note) == null ? void 0 : c.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, l) => i.page - l.page || i.y - l.y || a(i).localeCompare(a(l)));
}
function Z0(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function kp(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Tp(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function Q0(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of kp(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Tp(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const Ci = "annotations", Ep = 6e3, Di = Jt(null);
function uo() {
  const e = Tt(Di);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Pp() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Mp({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = it(), o = j(Pp, []), a = vp(o.highlights, t), s = cp({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: l, remove: c } = bp(n), u = j(
    () => Sp({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = L(0), f = L({}), [p, y] = R(null), [h, m] = R(null), [b, w] = R(null);
  $(() => {
    y(null), m(null), w(null);
  }, [n]), $(() => {
    if (!b) return;
    const ee = setTimeout(() => w(null), Ep);
    return () => clearTimeout(ee);
  }, [b]);
  const v = x((ee, ne) => {
    d.current += 1, y({ key: ee, from: ne, serial: d.current });
  }, []), S = x((ee, ne) => {
    d.current += 1, w({ label: ee, restore: ne, serial: d.current });
  }, []), k = x(() => {
    b == null || b.restore().catch(() => {
    }), w(null);
  }, [b]), M = x((ee) => {
    const ne = `highlight:${ee.id}`;
    m(ne), v(ne, "page"), r(Ci);
  }, [r, v]), { create: P, updateBody: _, remove: N } = s, O = x(async (ee) => {
    const ne = s.notes.find((Y) => Y.id === ee);
    await N(ee), ne && S(a.highlights.some((Y) => $i(ne, Y)) ? "批注" : "笔记", () => P(ne.anchor, ne.body, ne.source));
  }, [s.notes, a.highlights, N, P, S]), E = j(() => ({ ...s, remove: O }), [s, O]), T = x(async (ee, ne) => {
    const Y = ne.trim();
    Y !== ee.body.trim() && (ee.note ? Y ? await _(ee.note.id, Y) : ee.highlight && await O(ee.note.id) : Y && ee.highlight && await P(wp(ee.highlight), Y));
  }, [P, _, O]), { add: I, remove: D } = a, F = x(async (ee) => {
    const { highlight: ne, note: Y, favorite: q } = ee;
    if (q) {
      c(q.id), S("收藏", async () => l(q));
      return;
    }
    if (!ne) {
      Y && await O(Y.id);
      return;
    }
    if (!await D(ne.id)) return;
    let he = null;
    Y && (await N(Y.id), he = Y), S("高亮", async () => {
      const { id: me, createdAt: le, ...oe } = ne;
      await I(oe), he && await P(he.anchor, he.body, he.source);
    });
  }, [c, l, O, D, N, I, P, S]), W = !!(o.highlights && t), te = !!(o.notes && t), G = j(
    () => ({ canHighlight: W, canWrite: te, highlights: a, notes: E, annotations: u, focus: p, point: v, editing: h, setEditing: m, annotate: M, saveBody: T, remove: F, removed: b, undo: k, bridge: f }),
    [W, te, a, E, u, p, v, h, M, T, F, b, k]
  );
  return /* @__PURE__ */ g(Di.Provider, { value: G, children: e });
}
const Rp = Vt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Mp, { children: /* @__PURE__ */ g(sp, { extensions: t }) });
});
let Nn = null;
function Ip() {
  return Nn || (Nn = import("marked").catch((e) => {
    throw Nn = null, e;
  })), Nn;
}
function xp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Ap(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, xp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Np = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function _p(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Np, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Lp({ body: e, onCite: t }) {
  const n = L(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await Ip(), { text: s, slots: i } = $s(_p(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await Cs(l, i) : l;
        o && Ap(r, c, "");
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
        var a, s, i;
        const o = (i = (s = (a = r.target).closest) == null ? void 0 : s.call(a, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function $p({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? un, [i, l] = R((e == null ? void 0 : e.body) ?? ""), [c, u] = R(!1);
  $(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ A(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Er(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ A("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(Ps, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ A("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            Ls,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => l(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ A("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ g(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(V, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ A(Se, { children: [
          /* @__PURE__ */ g(Lp, { body: e.body, onCite: a }),
          /* @__PURE__ */ A("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ A(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(oc, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(V, { className: "reader-note-icon", disabled: c, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(Kr, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(ac, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Cp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), l = e.notes.filter((f) => i(f.anchor)), c = e.draft && i(e.draft) ? e.draft : null;
  if (!l.length && !c) return null;
  const u = (f) => {
    var p;
    return Math.round((((p = f.point) == null ? void 0 : p.y) ?? 0.04) * n);
  }, d = [
    ...l.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...c ? [{ note: null, anchor: c, id: un }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: p, id: y }) => {
    var m, b;
    const h = ((m = e.open) == null ? void 0 : m.id) === y;
    return /* @__PURE__ */ A("div", { className: "reader-note-pin-slot", style: { top: u(p) }, "data-open": h ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        V,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": h,
          "aria-label": f ? `笔记：${Er(f.body)}` : "正在记的这一笔",
          title: f ? Er(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => h ? e.close() : e.setOpen({ id: y, editing: !f }),
          children: /* @__PURE__ */ g(Ps, { size: 12, "aria-hidden": !0 })
        }
      ),
      h ? /* @__PURE__ */ g($p, { note: f, anchor: p, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, y);
  }) });
}
function Oi([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Dp(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Fi(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Oi(o, t));
}
function Op(e, t, n = 0.06) {
  var y, h;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), s = (h = e.sentenceBoxes) != null && h.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - s * 2, l = Math.max(...r.map((m) => m[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const m = (n - (l - i)) / 2;
    i = Math.max(0, i - m), l = Math.min(1, l + m);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - p };
}
function Fp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const zp = 4200, Bp = 314, Hp = 1.1;
function Up(e) {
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
function jp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = R(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Op(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Bp, Math.round(a.width * r.width * Hp));
  return /* @__PURE__ */ A("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ g(En, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Fi(t, r).map((i, l) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: Fp(i, a) }, l))
  ] });
}
function Wp({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = L(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return $(() => {
    var c;
    if (!s) return;
    const i = (c = a.current) == null ? void 0 : c.querySelector("span"), l = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(l);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ g("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, l) => /* @__PURE__ */ g("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, l)) }, e.serial);
}
function Kp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = L(/* @__PURE__ */ new Map()), [l, c] = R(null), u = (e == null ? void 0 : e.citations) ?? null, d = L(/* @__PURE__ */ new Map()), f = L(() => null);
  f.current = (w) => {
    var S, k;
    const v = w.itemId ? n.find((M) => M.itemId === w.itemId) : null;
    return ((S = ot(v, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((M) => M.page === w.page)) ?? null;
  };
  const p = L(() => null);
  p.current = (w, v) => {
    const S = w.itemId ? n.find((P) => P.itemId === w.itemId) : null, k = ot(S, r, "translated"), M = k && k.box.page === v ? at(k, 1, 1) : null;
    return M ? [M] : null;
  };
  const y = x(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !a) return v;
    const S = w.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  $(() => {
    if (!l) return;
    const w = setTimeout(() => c(null), zp);
    return () => clearTimeout(w);
  }, [l]), $(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const h = x((w) => {
    const v = Dp(w, s);
    if (!v) return;
    const { pane: S, page: k } = v;
    o(k, S, "出处");
    const M = Date.now();
    if (S === "translated") {
      const P = p.current(w, k);
      P ? c({ pane: S, page: k, boxes: P, serial: M }) : y(w).then((_) => c({ pane: S, page: k, boxes: _ && w.blockBox ? [Oi(w.blockBox, _)] : [], serial: M }));
      return;
    }
    y(w).then((P) => c({ pane: S, page: k, boxes: Fi(w, P), serial: M }));
  }, [o, y, s]), m = x(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && h(v);
  }, [u, t, h]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const S of v) i.current.set(S.ref, S);
      return v.map(Up);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && h(v);
    },
    preview: a ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ g(jp, { pdf: a, citation: v, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, h, a, y]), flash: l, openRef: u && t ? m : null };
}
const qp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ba = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Vp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(qp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Jp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Jp(e) {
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
    t += ba.test(o) || ba.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Xp = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function va(e) {
  return Xp.test(e);
}
function Gp(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Yp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (va(l.text) || Gp(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) va(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Zp(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? wa(s) : null;
    i && Qp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = wa(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function wa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Qp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Mr = ".textLayer, .reader-layout-page, .reader-html-page", _n = ".reader-layout-page", Sa = "svg.reader-layout-math";
function Rr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function eg(e) {
  var t, n;
  return ((t = Rr(e.startContainer)) == null ? void 0 : t.closest(Mr)) ?? ((n = Rr(e.endContainer)) == null ? void 0 : n.closest(Mr)) ?? null;
}
const tg = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, ng = /^[\p{Script=Latin}\p{N}(\[$]/u;
function rg(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${Sa}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(Sa))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const h = c.textContent || "", m = c.firstChild;
      let b = 0, w = h.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = h.slice(b, w), p = c.getAttribute("y");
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
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const h = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > h * 0.2 && tg.test(n) && ng.test(u) && (n += " ");
    }
    n += u, r = p, o = y, a = f;
  }
  return n;
}
function og(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Rr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(_n)) ?? (n != null && n.querySelector(_n) ? n : null);
  if (r) {
    const o = r.matches(_n) ? [r] : [...r.querySelectorAll(_n)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => rg(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function zi(e) {
  return Vp(og(e));
}
const ag = 4e3;
function sg(e, t, n) {
  if (e.length) {
    const o = xf(e, n), a = o ? fi(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ka(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Me}]`)) ?? null;
  return r ? { text: zi(e).slice(0, ag), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Bi(e, t, n, r, o) {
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
function ig({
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
  const c = e.getAttribute(Te) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? Bi(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: sg(s, a, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
const lg = 50, Ir = 1, cg = 200;
function ug(e, t) {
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
function Ta(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ea(e, t, n) {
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
const dg = 8;
function Pa(e, t) {
  const n = Ta(e), r = Ta(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Ea(n.chars, r, !1), s = Ea(n.chars, r, !0), i = Math.min(dg, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function Ma(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function fg(e, t, n, r, o, a = 0) {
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
      const h = i < f ? f - i : i > y ? i - y : 0, m = s < d ? d - s : s > p ? s - p : 0, b = h * 4 + m;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function hg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Ir), a = Math.min(r, n[1] + Ir);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function mg(e, t, n) {
  if (e.selection) {
    const s = Pa(e.sourceText, e.selection);
    if (s) return Ma(t, s, "source");
    const i = t.every((l) => l.translated) ? Pa(e.translatedText, e.selection) : null;
    return i ? Ma(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = fg(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const pg = 1200;
function gg(e, t, n = pg) {
  return Promise.race([yg(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function yg(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < cg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || vs(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Ir || i > lg || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, h) => `${e.itemId}#${h + 1}`), c = ug(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = ot(a, o, e.pane), f = d ? at(d, 1, 1) : null, p = mg(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return p ? hg(e, u, p) : e;
  } catch {
    return e;
  }
}
function bg(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${Te}]`) ?? o).getAttribute(Te) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function vg({ onDone: e, onCancel: t }) {
  const [n, r] = R(null), o = L(null), a = L(null);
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
      return bg(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ A(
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
        const d = Wh(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Ra = 5e4, wg = 2e4;
function lr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function eS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Sg(e, t = null) {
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
function kg(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Hi(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function tS(e, t) {
  var r;
  const n = Hi(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function nS(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Tg(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Eg(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Eg(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Pg(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Tg(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: kg(o.selection, n),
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
function Mg(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: lr(e.question.text, Ra), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: lr(e.answer.text, Ra),
      thought: e.answer.thought ? lr(e.answer.thought, wg) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Rg(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ig(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function xg(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Ag(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Ng = 50, Ui = 2, cr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function _g() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ia(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Lg({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = R(!1), [i, l] = R(cr), [c, u] = R(!1), [d, f] = R(""), [p, y] = R("idle"), [h, m] = R(null), [b, w] = R(0), [v, S] = R([]), k = x((z) => {
    m(z), S([]);
  }, []), M = x((z) => S((J) => [...J, z].slice(-Ui)), []), [P, _] = R(() => /* @__PURE__ */ new Map()), N = L(/* @__PURE__ */ new Set()), O = L(/* @__PURE__ */ new Map()), E = (z) => {
    if (!z) return null;
    const J = O.current.get(z);
    return J || (T.current.records.some((Z) => Z.message_id === z) ? z : null);
  }, T = L(i);
  T.current = i;
  const I = L(t);
  I.current = t;
  const D = L(0), F = x(async (z, J, Z, se = []) => {
    if (!r) return;
    const ve = await r.messages(z.conversation_id, { limit: Ng, ...Z ? { beforeSeq: Z } : {} }), de = [...ve.messages, ...se];
    D.current += 1;
    const ie = {
      conversation: z,
      main: J ?? z,
      records: de,
      compactions: ve.compactions || [],
      hasMore: ve.has_more,
      key: `${z.conversation_id}:${D.current}`,
      initial: Pg(de, ve.compactions || [], I.current.documentId)
    };
    T.current = ie, l(ie);
  }, [r]), W = x(async () => {
    s(!0);
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const J = await r.main(I.current.documentId || void 0);
        await F(J, J);
      } catch (J) {
        f(J instanceof Error ? J.message : String(J));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), te = x((z) => {
    k(z), W();
  }, [W]), G = L(t.documentId);
  $(() => {
    G.current !== t.documentId && (G.current = t.documentId, T.current = cr, l(cr), k(null), _(/* @__PURE__ */ new Map()), O.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const ee = x(async () => {
    const z = T.current, J = z.records[0];
    if (!(!z.conversation || !J || !z.hasMore)) {
      u(!0);
      try {
        await F(z.conversation, z.main, J.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), ne = x(async (z) => {
    const J = () => T.current.records.some((Z) => Z.message_id === z);
    for (let Z = 0; Z < 20 && !J() && T.current.hasMore; Z += 1) await ee();
    for (const [Z, se] of O.current) if (se === z) return Z;
    return J() ? z : null;
  }, [ee]), Y = x(async (z) => {
    const Z = T.current.conversation;
    if (!r || !Z) return;
    for (const ue of z.memoryIds) N.current.add(ue);
    let se = z.memoryIds;
    if (!se.length && o && z.startedAt) {
      const ue = Ig(
        await o.list({ source_conversation_id: Z.conversation_id, created_after: Rg(z.startedAt) }).catch(() => []),
        N.current
      );
      for (const re of ue) N.current.add(re.id);
      se = ue.map((re) => re.id);
      const H = z.answerId;
      ue.length && H && _((re) => new Map(re).set(H, ue));
    }
    const ve = Mg({ ...z, memoryIds: se }, I.current.documentId, _g(), E(z.editedFrom));
    let de;
    try {
      de = await r.append(Z.conversation_id, ve);
    } catch (ue) {
      if (Z.kind !== "side" || !/ask_conversation_not_open/.test(Ia(ue))) throw ue;
      await r.reopen(Z.conversation_id), de = await r.append(Z.conversation_id, ve);
    }
    const [ie, be] = de.messages;
    z.questionId && ie && O.current.set(z.questionId, ie.message_id), z.answerId && be && O.current.set(z.answerId, be.message_id), l((ue) => {
      var H;
      return ((H = ue.conversation) == null ? void 0 : H.conversation_id) === Z.conversation_id ? { ...ue, conversation: de.conversation, records: [...ue.records, ...de.messages] } : ue;
    }), n == null || n(de.messages), de.compaction_due && Z.kind === "main" && r.compact(Z.conversation_id).then(() => w((ue) => ue + 1), () => {
    });
  }, [r, o, n]), q = x(async (z) => {
    const J = T.current.conversation, Z = E(z);
    if (!r || !J || !Z) return null;
    try {
      await r.supersede(J.conversation_id, Z);
    } catch (de) {
      if (!/ask_message_superseded/.test(Ia(de))) throw de;
    }
    const se = T.current.records.find((de) => de.message_id === Z), ve = T.current.records.findIndex((de) => de.message_id === Z);
    return l((de) => ({ ...de, records: de.records.map((ie, be) => be >= ve && ve >= 0 && !ie.superseded_at ? { ...ie, superseded_at: "now" } : ie) })), (se == null ? void 0 : se.selection) ?? null;
  }, [r]), he = x((z) => {
    Y(z).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [Y]), me = x(async (z) => {
    var se;
    const J = T.current, Z = J.main;
    if (!(!r || !Z || ((se = J.conversation) == null ? void 0 : se.kind) !== "main")) {
      f("");
      try {
        const ve = xg(J.records, z), de = await r.fork({
          parent_id: Z.conversation_id,
          ...ve ? { forked_from_message_id: ve } : {},
          title: Ag(z.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await F(de, Z);
      } catch (ve) {
        f(`开不了副对话：${ve instanceof Error ? ve.message : String(ve)}`);
      }
    }
  }, [r, F]), le = x(async (z) => {
    const J = T.current.main;
    if (r)
      try {
        await F(await r.get(z), J);
      } catch (Z) {
        f(`打不开副对话：${Z instanceof Error ? Z.message : String(Z)}`);
      }
  }, [r, F]), oe = x(async () => {
    const z = T.current.main;
    z && await F(z, z).catch(() => {
    });
  }, [F]), Re = x(async () => {
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      y("busy");
      try {
        await r.close(z.conversation_id), y("idle"), await oe();
      } catch {
        y("failed");
      }
    }
  }, [r, oe]), ce = x(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), ae = x(async (z) => {
    f(""), k(null);
    try {
      await F(z, T.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [F, k]), ke = x(async () => {
    const z = T.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const J = await r.main(I.current.documentId || void 0);
    await F(J, J);
  }, [r, F]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: h,
    compacted: b,
    setPending: k,
    extras: v,
    addExtra: M,
    closingSide: p,
    notices: P,
    persistent: !!r,
    openMain: W,
    ask: te,
    close: x(() => s(!1), []),
    loadEarlier: ee,
    locate: ne,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: he,
    rewrite: q,
    fork: me,
    openSide: le,
    backToMain: oe,
    closeSide: Re,
    archiveMain: ke,
    listArchived: ce,
    viewArchived: ae,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function xa(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Sg({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function $g({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = R([]), s = L(0), i = L(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var p, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (h) => {
      !d && h.length && a((m) => [...m, ...h]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (h) => f(h.map((m) => ({ key: l(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (h) => f(h.map((m) => xa(m, l(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = x((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => xa(p, l(), i.current)).filter((p) => !!p);
    f.length && a((p) => [...p.filter((y) => !f.some((h) => h.messageId === y.messageId)), ...f]);
  }, [t]), u = x((d) => a((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
function Cg(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Dg(e, t, n) {
  var o;
  const r = Hi(e);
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
function Og({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(qr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Fg({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ g(qr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ A("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(V, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ A("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const zg = Ur(() => import("./ReaderAskPanel-DTUpwbRS.js"));
function Bg({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: a,
  metadata: s,
  bookmarks: i,
  hoveredItemId: l,
  resetKey: c,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: p,
  pdfDocuments: y,
  loadTranslatedPdf: h,
  currentPage: m,
  visibleMode: b,
  activePanel: w = null,
  panelHost: v = null
}) {
  const S = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = x((B, C, U) => {
    const K = B ? a.find((X) => X.itemId === B) : null, Q = K ? ot(K, s, C) : null, fe = Q && Q.box.page === U ? at(Q, 1, 1) : null;
    return fe ? { x: fe.left, y: fe.top } : null;
  }, [a, s]), M = $g({ port: e, documentId: n, resetKey: c, pointOf: k }), P = Lg({ port: e, book: S, onAppended: M.addRecords }), _ = Kp({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: y.source, visibleMode: b }), [N, O] = R(null), [E, T] = R(null), I = x(
    (B, C, U, K) => ig({
      pageElement: (B == null ? void 0 : B.closest(`[${Me}]`)) ?? null,
      clientX: C,
      clientY: U,
      itemId: l(),
      selection: K,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [l, a, i, s]
  ), D = x(() => {
    var C;
    const B = ka(((C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) ?? null);
    return !B.text || !B.element || !B.rect ? null : I(B.element, B.rect.left + B.rect.width / 2, B.rect.top + B.rect.height / 2, B.text);
  }, [I]), [F, W] = R(null), [te, G] = R(null), ee = L({ visible: P.visible, pending: P.pending, legacy: E });
  ee.current = { visible: P.visible, pending: P.pending, legacy: E };
  const ne = L(0), Y = x((B) => {
    const C = ++ne.current;
    gg(B, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((U) => {
      C === ne.current && q(U);
    });
  }, [e, r, a, s, P.ask]), q = (B) => {
    const { visible: C, pending: U, legacy: K } = ee.current;
    if (C && !K && U && !Hg(U, B)) {
      W(B);
      return;
    }
    W(null), T(null), P.ask(B);
  };
  $(() => {
    (!P.pending || !P.visible) && W(null);
  }, [P.pending, P.visible]);
  const he = j(() => F ? {
    label: Ug(F),
    replace: () => {
      W(null), P.setPending(F);
    },
    ...P.extras.length < Ui ? {
      add: () => {
        W(null), P.addExtra(F);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [F, P.extras.length, P.setPending, P.addExtra]);
  $(() => {
    if (!e) return;
    const B = (C) => {
      var Q;
      if (C.key !== "?" || C.metaKey || C.ctrlKey || C.altKey || C.defaultPrevented) return;
      const U = C.target;
      if ((Q = U == null ? void 0 : U.closest) != null && Q.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const K = D();
      K && (C.preventDefault(), C.stopImmediatePropagation(), Y(K));
    };
    return window.addEventListener("keydown", B, !0), () => window.removeEventListener("keydown", B, !0);
  }, [e, D, Y]);
  const me = L(y);
  me.current = y;
  const le = L(h);
  le.current = h;
  const oe = x(async ({ page: B, pane: C, region: U, canvas: K }) => {
    var X;
    const Q = me.current[C] ?? (C === "translated" ? await ((X = le.current) == null ? void 0 : X.call(le)) ?? null : null);
    let fe;
    if (Q)
      fe = await Kh(Q, B, U);
    else {
      const ge = K ?? document.querySelector(`[${Te}="${C}"] [${Me}="${B}"] canvas`);
      if (!ge) throw new Error(`第 ${B} 页还没画出来，翻到那一页再试`);
      fe = await qh(ge, U);
    }
    return new File([fe], Vh(B, U), { type: "image/png" });
  }, []), [Re, ce] = R(null), ae = L(P.pending);
  ae.current = P.pending;
  const ke = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(sc, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const B = ae.current, C = (B == null ? void 0 : B.pane) || (b === "translated" ? "translated" : "source");
      return oe({ page: (B == null ? void 0 : B.page) || m() || 1, pane: C, region: Xn });
    }
  }], [oe, m, b]), [z, J] = R(!1), [Z, se] = R(""), ve = x(async (B) => {
    J(!1), se("");
    try {
      const C = await oe(B), U = I(B.point.target, B.point.x, B.point.y, "");
      ce((K) => ({ id: ((K == null ? void 0 : K.id) || 0) + 1, files: [C] })), U ? Y({ ...U, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (C) {
      se(C instanceof Error ? C.message : String(C));
    }
  }, [oe, I, Y]), de = x(() => J(!1), []), ie = x(() => {
    se(""), J((B) => !B);
  }, []), be = x(async (B) => {
    if (B.threadId && (e != null && e.threads) && n) {
      try {
        const C = await e.threads.get(n, B.threadId);
        T({ anchor: C.anchor || B.anchor, messages: C.messages || [], mark: B });
      } catch {
        T({ anchor: B.anchor, messages: [], mark: B });
      }
      return;
    }
    await ue(B.messageId);
  }, [e, n]), ue = async (B) => {
    T(null), await P.openMain();
    const C = B ? await P.locate(B) : null;
    C && G((U) => ({ id: C, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, H = L(ue);
  H.current = ue;
  const re = x((B) => {
    var C;
    return void H.current((C = B.source) == null ? void 0 : C.messageId);
  }, []), pe = j(() => t.enabled ? Og({
    anchorOf: (B) => Dg(B, k, b === "translated" ? "translated" : "source"),
    sourceOf: (B) => {
      var K;
      const C = (K = P.view.conversation) == null ? void 0 : K.conversation_id, U = B ? P.storedIdOf(B) : null;
      return C && U ? { conversationId: C, messageId: U } : null;
    },
    save: (B, C, U) => {
      t.create(B, C, U).then(
        (K) => O((Q) => ({ note: K, error: "", serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 })),
        (K) => O((Q) => ({ note: null, error: K instanceof Error ? K.message : String(K), serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, b, P.view.conversation, P.storedIdOf]), Ne = x((B) => {
    u(B.anchor.page, B.anchor.pane, "笔记"), t.setOpen({ id: B.id, editing: !1 }), O(null);
  }, [u, t.setOpen]), xe = x((B) => {
    var K;
    if (!e) return [];
    const C = ka(((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null), U = I(B.target, B.clientX, B.clientY, C.element ? C.text : "");
    return U ? [{
      key: "ask",
      label: U.selection ? "问这段" : "在这里提问",
      hint: U.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: U.selection ? "提问" : void 0,
      onSelect: () => Y(U)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        se(""), J(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !U.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Cg(U, o))
    }] : []] : [];
  }, [e, I, Y, t.enabled, t.startDraft, o]), Le = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), M.removeMark(E.mark.key), T(null);
    } : void 0
  } : null, Ue = j(() => f ? (B, C) => {
    f(B, C ?? void 0), requestAnimationFrame(() => p(B, "translated"));
  } : null, [f, p]), je = x((B) => mi(a, B), [a]), [Fe, lt] = R(0), Ge = x(({ mode: B, width: C }) => {
    lt(B === "dock" ? Math.round(C) : 0);
  }, []), We = !P.persistent || !!P.view.conversation || !!P.error, [ct, ze] = R(0);
  $(() => {
    if (!P.visible) return;
    ze(m());
    let B = 0;
    const C = () => {
      window.clearTimeout(B), B = window.setTimeout(() => ze(m()), 200);
    };
    return document.addEventListener("scroll", C, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", C, { capture: !0 }), window.clearTimeout(B);
    };
  }, [P.visible, m]);
  const Ae = e && (P.visible && We || E) ? /* @__PURE__ */ g(Hr, { fallback: null, children: /* @__PURE__ */ g(
    zg,
    {
      port: e,
      jobId: r,
      book: S,
      ask: P,
      legacy: Le,
      onShowSelection: ({ page: B, pane: C }) => u(B, C, "提问"),
      onJumpToPage: (B) => u(B, void 0, "提问"),
      pageCount: d,
      onLayout: Ge,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Ue,
      canEditBlock: je,
      attachTools: ke,
      attachRequest: Re,
      reading: ct > 0 ? { page: ct, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: he,
      focusMessage: te,
      extraAnswerActions: pe ? [pe] : void 0,
      citations: _.citations
    }
  ) }) : null, Oe = x(() => O(null), []), Be = z || Z || N ? /* @__PURE__ */ A(Se, { children: [
    z ? /* @__PURE__ */ g(vg, { onDone: (B) => void ve(B), onCancel: de }) : null,
    Z ? /* @__PURE__ */ A("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => se(""), children: [
      "截图没成：",
      Z
    ] }) : null,
    /* @__PURE__ */ g(Fg, { saved: N, onShow: Ne, onDone: Oe })
  ] }) : null, Ye = P.visible && We || !!E, Ke = P.close, Gt = x(() => {
    if (Ye) {
      T(null), Ke();
      return;
    }
    P.openMain();
  }, [Ye, Ke, P.openMain]);
  return { marks: M.marks, onMark: be, menuItems: xe, panel: Ae, overlay: Be, cropping: z, toggleCrop: ie, open: P.openMain, toggle: Gt, showing: Ye, reserveRight: Ye ? Fe : 0, enabled: !!e, backToConversation: re, citationFlash: _.flash, openCitation: _.openRef };
}
function Hg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Ug(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const jg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Wg() {
  const e = it(), t = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = uo(), o = Bg({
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
  }), { marks: a, onMark: s, menuItems: i, panel: l, overlay: c, cropping: u, toggleCrop: d, enabled: f, toggle: p, showing: y, reserveRight: h, backToConversation: m, citationFlash: b, openCitation: w } = o, v = n.enabled;
  $(() => (r.current = f ? { backToConversation: m, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, m, w]);
  const S = j(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ms,
      pressed: y,
      onClick: p
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: ic,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || b ? ({ page: k, width: M, height: P, pane: _ }) => /* @__PURE__ */ A(Se, { children: [
      /* @__PURE__ */ g(Wp, { flash: b, page: k, pane: _, width: M, height: P }),
      a.length ? /* @__PURE__ */ g(lp, { marks: a, page: k, height: P, onOpen: s }) : null,
      v ? /* @__PURE__ */ g(Cp, { notes: n, page: k, height: P, onBack: m, onCite: w, pane: _, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: jg,
    reserveRight: h,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, p, y, h, u, d, v, n, m, e.visibleMode, b, w]);
  return Lt(S), /* @__PURE__ */ A(Se, { children: [
    l,
    c
  ] });
}
const Kg = { id: "ask", title: "提问", Component: Wg };
function qg({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ A("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ A("span", { children: [
      "已删除",
      e.label
    ] }),
    /* @__PURE__ */ g(V, { className: "reader-note-saved-show", onClick: t, children: "撤销" })
  ] }, e.serial) : null;
}
function ji(e) {
  const t = L(!1);
  return e && (t.current = !0), t.current;
}
const Vg = Ur(() => import("./AnnotationsPanel-CLtZg-cR.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Wi = { id: Ci, label: "批注", short: "批注", Icon: qr, needsJob: !1, width: 340 };
function Jg() {
  const e = it(), t = e.activePanel === Wi.id;
  if (!ji(t)) return null;
  const r = /* @__PURE__ */ g(Hr, { fallback: null, children: /* @__PURE__ */ g(Vg, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Jr(r, e.panelHost) : r;
}
function Xg() {
  const { removed: e, undo: t } = uo();
  return /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ g(Jg, {}),
    /* @__PURE__ */ g(qg, { removed: e, onUndo: t })
  ] });
}
const Gg = {
  id: "annotations",
  title: "批注",
  Component: Xg,
  panels: [Wi]
};
function xr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Yg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Zg(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Qg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function ey({ documentId: e, jobId: t }) {
  const [n, r] = R([]), [o, a] = R(null);
  $(() => {
    r([]);
    const i = xr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = Zg(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function ty({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = R(null), [s, i] = R(""), [l, c] = R(""), u = L(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = x((y) => {
    const h = xr(), m = n.find((w) => w.versionId === y);
    if (!h || !m || !e) return;
    const b = ++u.current;
    i(y), c(""), (async () => {
      const w = et(), v = await h.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: m.name, jobId: v, url: k, regions: Yg(bs(S.regionsPayload)) };
    })().then((w) => {
      b === u.current && a(w);
    }).catch((w) => {
      b === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = x(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), p = x(async () => {
    var m, b;
    const y = xr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const h = (m = globalThis.location) == null ? void 0 : m.href;
    h && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Qg(h, o.jobId))), a(null);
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
function ny(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: lc,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g(Nm, { compare: e, onDone: t })
  } : null;
}
function ry(e) {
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
function oy() {
  var i;
  const e = it(), t = ty({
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
    const l = ny(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: ry(t) };
  }, [t]);
  return Lt(s), null;
}
const ay = { id: "compare", title: "对比版本", Component: oy };
function Ki(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(Mr);
    if (!c) continue;
    const u = c.closest(`.${Sn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const y = Math.max(p.left, d.left), h = Math.min(p.right, d.right);
        h - y > 0.5 && o.push({ left: y, top: p.top, right: h, bottom: p.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Zp(o);
}
const Ln = (e) => Math.min(1, Math.max(0, e));
function sy(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Ln((r.left - s.left) / s.width), l = Ln((r.top - s.top) / s.height), c = { x: i, y: l, w: Ln((r.right - s.left) / s.width) - i, h: Ln((r.bottom - s.top) / s.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function qi(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Jn)) || 0;
  return {
    page: Number(e.getAttribute(Me)) || 0,
    pane: e.getAttribute(Te) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function iy(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Ki(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Me}][${Te}]`)) {
    const a = qi(o);
    a && r.push(a);
  }
  return sy(n, r);
}
const ly = ".textLayer", Aa = 8, cy = 34, uy = 56;
function dy(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function hn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = eg(n);
  if (!r) return null;
  const o = zi(e);
  if (!o) return null;
  const a = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Me)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Te)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function fo(e) {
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
const Vi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function fy() {
  const e = hn();
  return e ? [{ key: "copy", label: "复制", hint: Vi ? "⌘C" : "Ctrl+C", onSelect: () => {
    fo(e.text);
  } }] : [];
}
function hy(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function my(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function py(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Na(e, t) {
  const n = dy(e), r = n == null ? void 0 : n.closest(ly), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = hy(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Yp(my(l), s - i);
  if (!c) return null;
  const u = py(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function gy(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Na(t.startContainer, "start"), r = Na(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function yy({ menuItemsAt: e }) {
  const t = L(null), n = L(!1), r = L(!1), o = L(0), a = L(e);
  a.current = e;
  const [s, i] = R(null), l = L(null), c = x(() => {
    var k;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) ?? null, p = Ki(f), y = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((M, P) => {
      const _ = d.children[P] ?? d.appendChild(document.createElement("div"));
      _.className = "reader-selection-band", _.style.left = `${M.left - y.left}px`, _.style.top = `${M.top - y.top}px`, _.style.width = `${M.right - M.left}px`, _.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const h = hn(f);
    if (!h || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const m = p[0], b = p[p.length - 1], w = (Math.min(...p.map((M) => M.left)) + Math.max(...p.map((M) => M.right))) / 2 - y.left, v = m.top - y.top - Aa - cy, S = v >= uy ? v : b.bottom - y.top + Aa;
    i((M) => {
      var O;
      const P = M && M.text === h.text ? M.actions : a.current({
        target: h.layer,
        clientX: (m.left + m.right) / 2,
        clientY: (m.top + m.bottom) / 2,
        page: h.page
      }).filter((E) => E.inSelectionBar), _ = ((O = l.current) == null ? void 0 : O.offsetWidth) || 220, N = Math.min(Math.max(w, _ / 2 + 8), y.width - _ / 2 - 8);
      return M && M.text === h.text && Math.abs(M.left - N) < 0.5 && Math.abs(M.top - S) < 0.5 ? M : { left: N, top: S, text: h.text, page: h.page, pane: h.pane, actions: P };
    });
  }, []), u = x(() => {
    o.current || (o.current = requestAnimationFrame(c));
  }, [c]);
  return $(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, p = d == null ? void 0 : d.closest(`.${qs}`);
    if (!d || !f) return;
    const y = () => {
      p && delete p.dataset.selectPane;
    }, h = (v) => {
      var M, P, _;
      const S = v.target;
      if (S && ((M = l.current) != null && M.contains(S))) return;
      n.current = !1, i(null);
      const k = (_ = (P = S == null ? void 0 : S.closest) == null ? void 0 : P.call(S, `[${Me}][${Te}]`)) == null ? void 0 : _.getAttribute(Te);
      r.current = !!k && v.button === 0, p && k && v.button === 0 && (p.dataset.selectPane = k);
    }, m = (v) => {
      var M;
      y();
      const S = r.current;
      if (r.current = !1, v.button !== 0 || !S) return;
      const k = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      hn(k) && (gy(k), n.current = !0, u());
    }, b = (v) => {
      const S = hn();
      !S || !v.clipboardData || (v.clipboardData.setData("text/plain", S.text), v.preventDefault());
    }, w = (v) => {
      v.key === "Escape" && n.current && (v.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", h, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      y(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", h, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ g(
      by,
      {
        ref: l,
        bar: s,
        onDone: () => {
          n.current = !1, i(null);
        }
      }
    ) : null
  ] });
}
function by({ bar: e, onDone: t, ref: n }) {
  const [r, o] = R(!1);
  return $(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ A(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ A(
          V,
          {
            className: "reader-selection-action",
            title: Vi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              fo(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ g(jr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(Wr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Ms;
          return /* @__PURE__ */ A(
            V,
            {
              className: "reader-selection-action",
              title: a.hint ? `${a.label}（${a.hint}）` : a.label,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ g(s, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { children: a.inSelectionBar })
              ]
            },
            a.key
          );
        })
      ]
    }
  );
}
function _a(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function vy(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function La(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const wy = 4e3, Sy = 104;
function ky(e, t, n = null) {
  const r = hn();
  if (!r) return [];
  const o = iy().filter((l) => l.pane === "source" || l.pane === "translated");
  if (!o.length) return [];
  const a = r.text.slice(0, wy), s = o.every((l) => La(t.highlights, l.page, l.pane, a)), i = async () => {
    var c, u;
    const l = o.map((d) => {
      const f = d.pane, p = La(t.highlights, d.page, f, a);
      if (p) return p;
      const y = d.rects[0], h = Bi(e.regions, e.metadata, f, d.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 });
      return t.add({
        page: d.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (h == null ? void 0 : h.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: a,
        color: "yellow"
      });
    });
    return (u = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || u.removeAllRanges(), await l[0] ?? null;
  };
  return [{
    key: "highlight",
    label: s ? "已高亮" : "高亮这段",
    inSelectionBar: s ? void 0 : "高亮",
    icon: Rs,
    onSelect: () => {
      s || i();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Is,
    onSelect: () => void i().then((l) => {
      l && n(l);
    })
  }] : []];
}
function Ty({ highlights: e, width: t, height: n, focus: r }) {
  var s;
  const o = L(null), a = (r == null ? void 0 : r.from) === "list" ? (s = e.find((i) => `highlight:${i.id}` === r.key)) == null ? void 0 : s.id : void 0;
  return $(() => {
    if (!a) return;
    const i = setTimeout(() => {
      var l, c, u;
      return (u = (c = (l = o.current) == null ? void 0 : l.querySelector(".is-pointed")) == null ? void 0 : c.scrollIntoView) == null ? void 0 : u.call(c, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(i);
  }, [a, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ g("div", { ref: o, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((i) => i.rects.map((l, c) => /* @__PURE__ */ g(
    "div",
    {
      className: `reader-highlight is-${i.color}${i.id === a ? " is-pointed" : ""}`,
      style: { left: l.x * t, top: l.y * n, width: l.w * t, height: l.h * n }
    },
    `${i.id}-${c}${i.id === a ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function Ey({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = R(!1);
  return /* @__PURE__ */ A(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ A(V, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(Is, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ A(V, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          fo(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(Wr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ A(V, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(Kr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Py() {
  const e = it(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: l } = uo(), [c, u] = R(null), d = L(!1);
  d.current = !!c;
  const { shellEl: f, versionId: p } = e;
  $(() => {
    if (!f || !r) return;
    const S = (P) => {
      var T, I, D, F;
      if (P.button !== 0 || !((I = (T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) != null && I.isCollapsed)) return;
      const _ = (F = (D = P.target) == null ? void 0 : D.closest) == null ? void 0 : F.call(D, `[${Me}][${Te}]`), N = _ ? qi(_) : null;
      if (!N) return;
      const O = _a(t.highlights, N.page, N.pane, p), E = vy(O, (P.clientX - N.left) / N.width, (P.clientY - N.top) / N.height);
      u(E ? { highlight: E, left: Math.max(Sy, P.clientX), top: Math.max(8, P.clientY - 42) } : null), E && s(`highlight:${E.id}`, "page");
    }, k = () => u(null), M = (P) => {
      P.key !== "Escape" || !d.current || (P.stopPropagation(), k());
    };
    return f.addEventListener("click", S), f.addEventListener("scroll", k, { passive: !0 }), document.addEventListener("keydown", M), () => {
      f.removeEventListener("click", S), f.removeEventListener("scroll", k), document.removeEventListener("keydown", M);
    };
  }, [f, r, t.highlights, p, s]);
  const { highlights: y, add: h } = t, { regions: m, metadata: b } = e, w = x(() => ky({ regions: m, metadata: b, versionId: p }, { highlights: y, add: h }, o ? i : null), [m, b, p, y, h, o, i]), v = j(() => r ? {
    menuItems: w,
    pageLayer: ({ page: S, pane: k, width: M, height: P, active: _ }) => _ && k !== "compare" ? /* @__PURE__ */ g(Ty, { highlights: _a(y, S, k, p), width: M, height: P, focus: a }) : null
  } : {}, [r, w, y, p, a]);
  return Lt(v), /* @__PURE__ */ A(Se, { children: [
    c ? /* @__PURE__ */ g(
      Ey,
      {
        picked: c,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(c.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const S = n.find(({ highlight: k }) => (k == null ? void 0 : k.id) === c.highlight.id);
          S && l(S).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const My = { id: "highlights", title: "高亮", Component: Py }, Ry = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', $n = 1.5;
function Iy(e, t) {
  const n = He(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function xy(e) {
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
function Ay({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, y) => (p.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const p of d) {
      const y = Iy(p, a);
      if (!y) continue;
      const h = ot(p, o, "source");
      if (!h || h.box.page !== e) continue;
      const m = at(h, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: p.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: Ry } : void 0,
          rect: {
            left: m.left - $n,
            top: m.top - $n,
            width: m.width + $n * 2,
            height: m.height + $n * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ g("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ g(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ g(ro, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const Ny = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], $a = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function _y() {
  var M;
  const e = it(), [t, n] = R(null), [r, o] = R(0), [a, s] = R(!1), i = j(() => xy(e.regions), [e.regions]), l = wu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((M = c == null ? void 0 : c.source.background) == null ? void 0 : M.url) || "", [y, h] = R(null);
  $(() => {
    if (h(null), !p) return;
    const P = new AbortController();
    return Hs(p, P.signal).then((_) => {
      !P.signal.aborted && _ && h(_);
    }).catch((_) => {
      P.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", _);
    }), () => P.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = j(() => {
    const P = (_) => {
      n(_), o(Date.now()), _ && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: cc,
        pressed: !!t,
        popup: (_) => /* @__PURE__ */ A("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Ny.filter((N) => N.value !== "translated" || m).map((N) => /* @__PURE__ */ g(
            V,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === N.value,
              title: N.hint,
              onClick: () => {
                P(N.value), _();
              },
              children: N.label
            },
            N.label
          )),
          t === "translated" && d ? /* @__PURE__ */ A(Se, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ A("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              $a[d.reason] || $a.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
              V,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), _();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ A(Se, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ A(Se, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), _();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ A(Se, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((N) => !N), t || P("translated"), _();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: _, width: N, height: O, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ g(
        ao,
        {
          source: c.source,
          page: _,
          width: N,
          height: O,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ g(
        Ay,
        {
          page: _,
          width: N,
          height: O,
          regions: i.get(_) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, w, v, c, a, d, f, u, y, S]);
  return Lt(k), null;
}
const Ly = { id: "html-page", title: "HTML 页", Component: _y }, Ji = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], Ca = { pen: 35e-4, highlighter: 0.018 }, Da = 0.015, Ar = "retainpdf.reader.ink.v1:";
function Oa(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Ar + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function $y(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Ar + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Ar + e);
    } catch {
    }
}
function Cy(e, t, n, r, o, a) {
  const s = Da * Da;
  return e.filter((i) => Xi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Xi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Dy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Oy(e) {
  const [t, n] = R(null), [r, o] = R(Ji[0].key), [a, s] = R(() => Oa(e)), i = L(a), l = L([]);
  $(() => {
    const h = Oa(e);
    i.current = h, s(h), l.current = [];
  }, [e]);
  const c = x((h) => {
    i.current = h, s(h), $y(e, h);
  }, [e]), u = x((h) => {
    const m = i.current, b = h(m);
    b !== m && (l.current = [...l.current.slice(-49), m], c(b));
  }, [c]), d = x((h) => {
    h.points.length < 1 || u((m) => [...m, { ...h, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = x((h) => {
    h.length && u((m) => m.filter((b) => !h.includes(b.id)));
  }, [u]), p = x((h) => {
    u((m) => m.some((b) => b.page === h) ? m.filter((b) => b.page !== h) : m);
  }, [u]), y = x(() => {
    const h = l.current.pop();
    h && c(h);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: p }),
    [t, r, a, d, f, y, p]
  );
}
const Fy = [
  { tool: "pen", label: "画笔", Icon: Bn },
  { tool: "highlighter", label: "荧光笔", Icon: Rs },
  { tool: "eraser", label: "橡皮", Icon: uc }
];
function zy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function By({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ A(Se, { children: [
    Fy.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ g(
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
        children: /* @__PURE__ */ g(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Ji.map((o) => /* @__PURE__ */ g(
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
        children: /* @__PURE__ */ g("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(dc, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(Kr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ g(gt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Fa({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(By, { ink: e, page: t, onPick: n }) });
}
function Hy(e) {
  const t = L(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (zy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Uy = "reader-ink-layer";
function jy(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function za({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: jy(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Wy({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = R(null), i = L(!1), l = o.strokes.filter((h) => Xi(h, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (h) => {
    const m = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - m.left) / Math.max(1, m.width))),
      Math.min(1, Math.max(0, (h.clientY - m.top) / Math.max(1, m.height)))
    ];
  }, d = (h, m) => o.erase(Cy(o.strokes, e, t, h, m, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [m, b] = u(h);
    o.tool === "eraser" ? d(m, b) : s([[m, b]]);
  }, p = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [m, b] = u(h);
    o.tool === "eraser" ? d(m, b) : s((w) => w ? Dy(w, m, b) : [[m, b]]);
  }, y = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: Ca[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ A(
    "svg",
    {
      className: Uy,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: p,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((h) => /* @__PURE__ */ g(za, { stroke: h, width: n, height: r }, h.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(za, { stroke: { tool: o.tool, color: o.color, width: Ca[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Ky = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function qy(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Bn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ A("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ g(Bn, { ..._e }),
        /* @__PURE__ */ g("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ g(Fa, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ g(Fa, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ g(Wy, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Ky
  };
}
function Vy() {
  const e = it(), t = Oy(e.resetKey);
  Hy(t);
  const n = j(() => qy(t), [t]);
  return Lt(n), null;
}
const Jy = { id: "ink", title: "画笔", Component: Vy }, Xy = Ur(() => import("./ReaderMarkdownPanel-DYLtwdhw.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Gi = { id: "markdown", label: "Markdown", short: "MD", Icon: fc, needsJob: !0 };
function Gy() {
  const e = it(), t = e.activePanel === Gi.id;
  if (!ji(t)) return null;
  const r = /* @__PURE__ */ g(Hr, { fallback: null, children: /* @__PURE__ */ g(Xy, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Jr(r, e.panelHost) : r;
}
const Yy = {
  id: "markdown",
  title: "Markdown",
  Component: Gy,
  panels: [Gi]
}, Yi = "reader-xref", Nr = "data-xref", ln = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Zy = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${ln})`), Qy = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function _r(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function eb(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function tb(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function nb(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = He(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function rb(e, t, n) {
  return (e.find((o) => He(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function ob(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = He(r), s = tb(r);
    if (a === "formula") {
      for (const y of s.matchAll(Qy)) {
        const h = _r(y[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Zy.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = eb(i[1]), u = _r(i[2]), d = nb(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], p = new Map(e.map((y, h) => [y.itemId, h]));
    f.sort((y, h) => (p.get(y) ?? 0) - (p.get(h) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: rb(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const ab = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${ln})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${ln})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${ln})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${ln})\s*[）)]`, "g"), kind: () => "equation" }
];
function sb(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of ab) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = _r(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function ib(e, t) {
  return sb(e, t).map((n) => ({ start: n.start, end: n.end, className: Yi, attrs: { [Nr]: n.key } }));
}
const lb = { figure: "图", table: "表", equation: "式" };
function Ba(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${lb[e.kind]} ${e.label}`;
}
const Ha = { figure: "图", table: "表", formula: "公式", text: "文字" }, bt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function cb(e, t, n) {
  const r = ot(e, t, n), o = r ? at(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = wi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function ub(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = ot(u, t, n), f = d ? at(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = wi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function db(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function fb(e, t) {
  const n = (o) => {
    const a = He(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function hb({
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
  const l = t.find((E) => E.itemId === e) ?? null, c = j(() => l ? fb(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = R(bt.indexOf(1)), p = bt[d], y = L(null), [h, m] = R(0);
  Ce(() => {
    const E = y.current;
    if (!E) return;
    const T = () => m(E.clientWidth);
    T();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return I == null || I.observe(E), () => I == null ? void 0 : I.disconnect();
  }, []);
  const b = x((E) => {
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
        T.preventDefault(), f((I) => Math.min(bt.length - 1, I + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (T.key === "0")
        T.preventDefault(), f(bt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, b]), $(() => {
    const E = y.current;
    if (!E) return;
    const T = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f((D) => Math.max(0, Math.min(bt.length - 1, D + (I.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const w = L(null);
  if (!l) return null;
  const v = He(l), S = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: cb(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, M = typeof window > "u" ? 800 : window.innerHeight, P = Math.min(880, M * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), _ = S.length ? db(Math.max(120, (h - k * (S.length - 1) - 32) / S.length), P, S.map((E) => E.where.aspect)) : 0, N = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ A("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ha[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ A("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ A("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ A("span", { className: "reader-zoom-title", children: [
          Ha[v] ?? "这一块",
          " · 第 ",
          N,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ A("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ g(ws, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ g(xs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ g(As, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ A(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(bt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === bt.length - 1, onClick: () => f((E) => Math.min(bt.length - 1, E + 1)), children: /* @__PURE__ */ g(Ns, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(gt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const T = y.current;
            !T || E.button !== 0 || (w.current = { x: E.clientX, y: E.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const T = y.current, I = w.current;
            !T || !I || (T.scrollLeft = I.left - (E.clientX - I.x), T.scrollTop = I.top - (E.clientY - I.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && h ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: E, pdf: T, where: I }) => /* @__PURE__ */ A("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ g("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ g(Zi, { layout: a, pdf: T, where: I, cssWidth: _ * p }) : /* @__PURE__ */ g(
              En,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: I.page,
                region: I.fraction,
                cssWidth: _ * p,
                label: `${E === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Zi({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ A("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(En, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ g(
          ao,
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
const mb = 380, pb = 320, Dt = 8;
function gb(e, t, n) {
  const r = Math.max(Dt, Math.min(e.left, n.width - t.width - Dt)), o = e.bottom + Dt, a = o + t.height <= n.height - Dt ? o : Math.max(Dt, e.top - Dt - t.height);
  return { left: r, top: a };
}
function yb({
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
    const y = p === "translated" && !r.translated ? o : null, h = y ? r.source : r[p], m = h ? ub(a, n, p) : null;
    if (h && m) {
      i = { pdf: h, where: m, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(mb, pb / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = gb(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ A("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ A("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: Ba(e.target) }),
      /* @__PURE__ */ A("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(Zi, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ g(En, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: Ba(e.target) })
  ] });
}
const bb = 250;
function vb(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function wb(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Sb({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = R(null), [s, i] = R({ back: [], forward: [] }), l = L(s);
  l.current = s;
  const c = L(null), u = L({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = x(() => {
    const { shellEl: p, primaryPane: y } = u.current;
    return Ut(p, y);
  }, []);
  $(() => {
    if (!e) return;
    const p = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${Yi}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, h = (v) => {
      var P;
      const S = p(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Nr) || "");
      if (!k) return;
      const M = ((P = S.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const _ = S.getBoundingClientRect();
        a({ target: k, pane: M, anchor: { left: _.left, top: _.top, right: _.right, bottom: _.bottom } });
      }, bb);
    }, m = (v) => {
      const S = p(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var _, N;
      const S = p(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((_ = window.getSelection) == null ? void 0 : _.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Nr) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const M = ((N = S.closest("[data-reader-pane]")) == null ? void 0 : N.getAttribute("data-reader-pane")) || u.current.primaryPane, P = d();
      P && i((O) => vb(O, P)), u.current.follow(k, M);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", h), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", h), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = x((p) => {
    const y = d();
    if (!y) return !1;
    const h = wb(l.current, y, p);
    if (!h) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return Rt(m, h.to, "auto", b) ? (i(h.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: x(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: x(() => f("back"), [f])
  };
}
const kb = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Tb() {
  const e = it(), t = j(() => ob(e.regions), [e.regions]), { jumpToBlock: n } = e, r = x((s, i) => n(s.itemId, i, "引用"), [n]), o = Sb({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => ib(s, t) : void 0,
    shortcuts: kb
  }), [t]);
  return Lt(a), /* @__PURE__ */ A(Se, { children: [
    o.preview ? /* @__PURE__ */ g(yb, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ A(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(hc, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Eb = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Tb }, Ua = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Qi = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Pb = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Mb(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function ur([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Mb(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function tt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ja(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Rb(e) {
  return e.role === "reviewer" ? `审校${ur(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${ur(e.range)}` : `翻译${ur(e.range)}`;
}
function Ib(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Qi[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Qe(c, r, u.map((d) => d.id), (d) => tt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Qe(l, r, [c], (d) => tt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Qe({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: Rb(c) }, r, o, (p) => tt(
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
      return Qe(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => tt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(a, r, t.ok_ids, (f) => tt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => tt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Qe(a, r, o, (u) => tt(u, n, `${Pb[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Qe(a, r, o.slice(0, 1), (c) => tt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? ja(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Qe(a, r, o.slice(0, 1), (c) => tt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? ja(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Qe(a, r, o.slice(0, 1), (c) => tt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function xb(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Ab(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Nb = Qi, _b = 1800;
function Lb() {
  let e = Ua, t = [];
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
      s && t.push(a), e = Ib(e, a), o();
    },
    finish() {
      e = xb(e), o();
    },
    reset(a = !0) {
      e = Ua, a || (t = []), o();
    },
    recorded: () => t
  };
}
function $b(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), _b) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function el(e, t) {
  return _t(e.subscribe, () => e.get().pages[t]);
}
function Cb(e) {
  return _t(e.subscribe, e.get);
}
function Db({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => Lb(), [r]), a = _t(o.subscribe, () => o.get().started), [s, i] = R(!0), [l, c] = R(/* @__PURE__ */ new Map()), [u, d] = R(!1), f = L(null), [p, y] = R("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const h = p === r;
  $(() => {
    if (!e || !t || !h) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, h, o]), $(() => {
    if (!a || !t) return;
    const b = Os();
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
  const m = x((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = $b(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: m };
}
const Ob = 58;
function Fb(e) {
  const [t, n] = R(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Ob, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function zb({ trace: e, shellEl: t, total: n }) {
  const r = Cb(e.store), o = Fb(t), [a, s] = R(0);
  if ($(() => {
    r.counts.terms && s((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const y of Object.values(p.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return Jr(
    /* @__PURE__ */ A(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ A("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ g("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ g("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ g("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ g("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ A("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ A("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ A("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ A("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ A(Se, { children: [
              /* @__PURE__ */ A(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(mc, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Bb = 45, Hb = 0.9;
function Ub() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function jb(e, t = !0) {
  const n = [...e], r = !t || Ub() || typeof requestAnimationFrame != "function", [o, a] = R(r ? n.length : 0), s = L(e), i = L(o);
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
      const y = l - i.current, h = Math.max(Bb, y / Hb);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(h * p))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Wa = {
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
function Wb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Kb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = jb(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ A("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ g("del", { children: n.before }),
      /* @__PURE__ */ g("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ g("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ A("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ g("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function qb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ A("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ A("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ A("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Vb({ store: e, pageIdx: t }) {
  const n = el(e, t);
  if (!n) return null;
  const { done: r, active: o } = Ab(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Nb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ A("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Jb({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ A("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Wb(t) ? /* @__PURE__ */ g(Kb, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ g(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Wa.skipped} · ${t.note}` : Wa[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(qb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Xb({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = el(e, o), [s, i] = R(null), l = L(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ A("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(Jb, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(Vb, { store: e, pageIdx: o })
  ] });
}
function Gb() {
  const e = it(), t = j(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Db({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: pc,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ g(Xb, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Lt(c), o && a ? /* @__PURE__ */ g(zb, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const Yb = { id: "translation-trace", title: "翻译过程", Component: Gb }, Yn = [Jy, Yy, Gg, ay, Eb, My, Kg, Yb, Ly];
function ho(e = Yn) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Zb(e, t = Yn) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Qb(e) {
  const t = st(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(Se, { children: (e.tabs ?? ho()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ g(l, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function ev(e) {
  const t = st(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = ho().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ A("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: y }) => /* @__PURE__ */ A(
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
          /* @__PURE__ */ g(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { className: "reader-assistant-dock-tab-label", children: c }),
          p ? /* @__PURE__ */ g("span", { className: "reader-assistant-dock-badge", children: p }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function tv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function nv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function rv(e) {
  return e / 100 * window.innerHeight;
}
function ov(e) {
  return e / 100 * window.innerWidth;
}
function av(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function cn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = av(n);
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
      r = nv(t, o);
      break;
    }
    case "em": {
      r = tv(t, o);
      break;
    }
    case "vh": {
      r = rv(o);
      break;
    }
    case "vw": {
      r = ov(o);
      break;
    }
  }
  return r;
}
function De(e) {
  return parseFloat(e.toFixed(3));
}
function qt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Lr(e) {
  const { panels: t } = e, n = qt({ group: e });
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
      const u = cn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = De(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = cn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = De(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = cn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = De(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = cn({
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
function $r(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? sv : iv
  );
}
function sv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function iv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function tl(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function nl(e, t) {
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
function lv({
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
    const { x: i, y: l } = nl(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return we(o, "No rect found"), o;
}
let Cn;
function cv() {
  return Cn === void 0 && (typeof matchMedia == "function" ? Cn = !!matchMedia("(pointer:coarse)").matches : Cn = !1), Cn;
}
function rl(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = $r(
    n,
    Array.from(t.children).filter(tl).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
  {
    let y = -1;
    for (const h of a)
      h.hasAttribute("data-panel") && (y++, h.hasAttribute("data-disabled") || (d++, c === -1 && (c = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const h of a)
      if (h.hasAttribute("data-panel")) {
        y++;
        const m = r.find(
          (b) => b.element === h
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = h.getBoundingClientRect();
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
              switch (p.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const M = p[0], P = lv({
                    orientation: n,
                    rects: [b, w],
                    targetRect: M.element.getBoundingClientRect()
                  });
                  v = [
                    M,
                    P === b ? k : S
                  ];
                  break;
                }
                default: {
                  v = p;
                  break;
                }
              }
            } else
              p.length ? v = p : v = [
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
              const M = cv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < M) {
                const _ = M - k.width;
                k = new DOMRect(
                  k.x - _ / 2,
                  k.y,
                  k.width + _,
                  k.height
                );
              }
              if (k.height < M) {
                const _ = M - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - _ / 2,
                  k.width,
                  k.height + _
                );
              }
              const P = y <= c || y > u;
              !i && !P && s.push({
                group: e,
                groupSize: qt({ group: e }),
                panels: [f, m],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = m, p = [];
        }
      } else if (h.hasAttribute("data-separator")) {
        h.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === h
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return s;
}
var wt;
class ol {
  constructor() {
    No(this, wt, {});
  }
  addListener(t, n) {
    const r = Yt(this, wt)[t];
    return r === void 0 ? Yt(this, wt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Yt(this, wt)[t];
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
    _o(this, wt, {});
  }
  removeListener(t, n) {
    const r = Yt(this, wt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
wt = new WeakMap();
let jt = {
  cursorFlags: 0,
  state: "inactive"
};
const mo = new ol();
function xt() {
  return jt;
}
function uv(e) {
  return mo.addListener("change", e);
}
function dv(e) {
  const t = jt, n = { ...jt };
  n.cursorFlags = e, jt = n, mo.emit("change", {
    prev: t,
    next: n
  });
}
function Wt(e) {
  const t = jt;
  jt = e, mo.emit("change", {
    prev: t,
    next: e
  });
}
const fv = (e) => e, dr = () => {
}, al = 1, sl = 2, il = 4, ll = 8, Ka = 3, qa = 12;
let Dn;
function Va() {
  return Dn === void 0 && (Dn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Dn = !0)), Dn;
}
function hv({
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
        if (e && Va()) {
          const a = (e & al) !== 0, s = (e & sl) !== 0, i = (e & il) !== 0, l = (e & ll) !== 0;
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
    return Va() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ja = /* @__PURE__ */ new WeakMap();
function po(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ja.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = xt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = hv({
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
  Ja.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let rt = /* @__PURE__ */ new Map();
const cl = new ol();
function mv(e) {
  rt = new Map(rt), rt.delete(e);
}
function Xa(e, t) {
  for (const [n] of rt)
    if (n.id === e)
      return n;
}
function kt(e, t) {
  for (const [n, r] of rt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function $t() {
  return rt;
}
function go(e, t) {
  return cl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function pt(e, t, n) {
  const r = rt.get(e);
  rt = new Map(rt), rt.set(e, t), cl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function ul(e) {
  const t = xt();
  let n = !1;
  switch (t.state) {
    case "active":
      Wt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (po(e), n = !0, t.hitRegions.forEach((r) => {
        const o = kt(r.group.id, !0);
        pt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ga(e) {
  e.defaultPrevented || ul(e.currentTarget);
}
function pv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = nl(n, a.rect);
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
function gv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function yv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Qa(e),
    b: Qa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  we(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Za(Ya(n.a)),
    b: Za(Ya(n.b))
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
const bv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function vv(e) {
  const t = getComputedStyle(dl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function wv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || vv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || bv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ya(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (we(n, "Missing node"), wv(n)) return n;
  }
  return null;
}
function Za(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Qa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = dl(e);
  return t;
}
function dl(e) {
  const { parentNode: t } = e;
  return gv(t) ? t.host : t;
}
function Sv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function kv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!tl(n) || n.contains(e) || e.contains(n))
    return !0;
  if (yv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Sv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function yo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = rl(o), s = pv(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && kv({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Tv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function $e(e, t, n = 0) {
  return Math.abs(De(e) - De(t)) <= n;
}
function nt(e, t) {
  return $e(e, t) ? 0 : e > t ? 1 : -1;
}
function Bt({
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
function bn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if ($e(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  we(u != null, "Invalid first pivot index"), we(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const h = e < 0 ? d : u, m = n[h];
        we(
          m,
          `Panel constraints not found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const S = i[h];
          if (we(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, b)) {
            const k = v - S;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const h = e < 0 ? u : d, m = n[h];
        we(
          m,
          `No panel constraints found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const S = i[h];
          if (we(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, v)) {
            const k = S - b;
            nt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const h = e < 0 ? d : u, m = n[h];
      we(
        m,
        `Panel constraints not found for index ${h}`
      );
      const b = i[h], { collapsible: w, collapsedSize: v, minSize: S } = m;
      if (w && nt(b, S) < 0)
        if (e > 0) {
          const k = S - v, M = k / 2, P = b + e;
          nt(P, S) < 0 && (e = nt(e, M) <= 0 ? 0 : k);
        } else {
          const k = S - v, M = 100 - k / 2, P = b - e;
          nt(P, S) < 0 && (e = nt(100 + e, M) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[m];
      we(
        v != null,
        `Previous layout not found for panel index ${m}`
      );
      const S = Bt({
        overrideDisabledPanels: s,
        panelConstraints: n[m],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, m += h, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let h = e < 0 ? u : d;
    for (; h >= 0 && h < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[h];
      we(
        b != null,
        `Previous layout not found for panel index ${h}`
      );
      const w = b - m, v = Bt({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: b,
        size: w
      });
      if (!$e(b, v) && (f += b - v, c[h] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? h-- : h++;
    }
  }
  if (Tv(l, c))
    return o;
  {
    const h = e < 0 ? d : u, m = i[h];
    we(
      m != null,
      `Previous layout not found for panel index ${h}`
    );
    const b = m + f, w = Bt({
      overrideDisabledPanels: s,
      panelConstraints: n[h],
      prevSize: m,
      size: b
    });
    if (c[h] = w, !$e(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        we(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const M = k + v, P = Bt({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: M
        });
        if ($e(k, P) || (v -= P - k, c[S] = P), $e(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (h, m) => m + h,
    0
  );
  if (!$e(p, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((h, m, b) => (h[y[b]] = m, h), {});
}
function At(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || nt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Nt({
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
  if (!$e(o, 100) && r.length > 0)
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
    const u = Bt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!$e(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      we(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Bt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, $e(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function fl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = $t();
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
    const f = a(), p = c.findIndex((m) => m.id === t), y = p === 0, h = p === c.length - 1;
    if (h && l < f && (y || c.slice(0, p).every((m, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && $e(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = c.slice(0, p).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: De(100 - m)
      };
    }
    return bn({
      delta: h ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: h ? [p - 1, p] : [p, p + 1],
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
      separatorToPanels: h
    } = n(), m = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = Nt({
      layout: m,
      panelConstraints: d
    });
    At(y, b) || pt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: b,
      separatorToPanels: h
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
      return l && $e(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = qt({ group: c }), f = cn({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = De(f / d * 100);
      i(p);
    }
  };
}
function es(e) {
  if (e.defaultPrevented)
    return;
  const t = $t();
  yo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = fl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function On(e) {
  const t = $t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function hl({
  groupId: e
}) {
  const t = () => {
    const n = $t();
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
      } = t(), c = Nt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (At(i, c) || pt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function Pt(e, t) {
  const n = On(e), r = kt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  we(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  we(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = hl({ groupId: n.id }).getLayout(), l = bn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = Nt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  At(i, c) || pt(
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
function ts(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = On(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Pt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Pt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Pt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Pt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Pt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = On(t), o = kt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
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
          Pt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = On(t).separators.map(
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
        e.preventDefault(), Pt(t, -100);
        break;
      }
    }
}
function ns(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = $t(), n = yo(e, t), r = /* @__PURE__ */ new Map();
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
function ml({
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
    let h = 0;
    a ? f === "horizontal" ? h = (t.clientX - a.x) / d * 100 : h = (t.clientY - a.y) / d * 100 : f === "horizontal" ? h = t.clientX < 0 ? -100 : 100 : h = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: M
    } = b;
    if (v && k && M) {
      const P = bn({
        delta: h,
        initialLayout: m,
        panelConstraints: v,
        pivotIndices: c.panels.map((_) => p.indexOf(_)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (At(P, k)) {
        if (h !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? al : sl;
              break;
            }
            case "vertical": {
              i |= h < 0 ? il : ll;
              break;
            }
          }
      } else
        pt(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: P,
          separatorToPanels: M
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Ka : l |= i & Ka, t.movementY === 0 ? l |= s & qa : l |= i & qa, dv(l), po(e);
}
function rs(e) {
  const t = $t(), n = xt();
  switch (n.state) {
    case "active":
      ml({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function os(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = xt(), n = $t();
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
          const s = kt(a.group.id, !0);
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
      ml({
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
      const a = yo(e, n);
      a.length === 0 ? t.state !== "inactive" && Wt({
        cursorFlags: 0,
        state: "inactive"
      }) : Wt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), po(e.currentTarget);
      break;
    }
  }
}
function as(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (xt().state) {
      case "hover":
        Wt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ss(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || ul(e.currentTarget) && e.preventDefault();
}
function is(e) {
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
function Ev(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = qt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: De(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Pv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Mv({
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
function Rv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Ot = /* @__PURE__ */ new Map();
function Iv(e) {
  let t = !0;
  we(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const h of y) {
      const { borderBoxSize: m, target: b } = h;
      if (b === e.element) {
        if (t) {
          const w = qt({ group: e });
          if (w === 0)
            return;
          const v = kt(e.id);
          if (!v)
            return;
          const S = Lr(e), k = v.defaultLayoutDeferred ? is(S) : v.layout, M = Mv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), P = Nt({
            layout: M,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && At(v.layout, P) && Pv(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          pt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: P,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        Ev(e, b, m);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    we(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = qt({ group: e }), i = Lr(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Rv(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? is(i), d = Nt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Ot.set(
    f,
    (Ot.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return rl(e).forEach((y) => {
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
    ), o.add(y.id), y.element.addEventListener("keydown", ts);
  }), Ot.get(f) === 1 && (f.addEventListener("contextmenu", Ga, !0), f.addEventListener("dblclick", es, !0), f.addEventListener("pointerdown", ns, !0), f.addEventListener("pointerleave", rs), f.addEventListener("pointermove", os), f.addEventListener("pointerout", as), f.addEventListener("pointerup", ss, !0)), function() {
    t = !1, Ot.set(
      f,
      Math.max(0, (Ot.get(f) ?? 0) - 1)
    ), mv(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", ts);
    }), Ot.get(f) || (f.removeEventListener(
      "contextmenu",
      Ga,
      !0
    ), f.removeEventListener(
      "dblclick",
      es,
      !0
    ), f.removeEventListener(
      "pointerdown",
      ns,
      !0
    ), f.removeEventListener("pointerleave", rs), f.removeEventListener("pointermove", os), f.removeEventListener("pointerout", as), f.removeEventListener("pointerup", ss, !0)), a.disconnect();
  };
}
function xv() {
  const [e, t] = R({}), n = x(() => t({}), []);
  return [e, n];
}
function bo(e) {
  const t = ys();
  return `${e ?? t}`;
}
const Ct = typeof window < "u" ? Ce : $;
function mn(e) {
  const t = L(e);
  return Ct(() => {
    t.current = e;
  }, [e]), x(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function vo(...e) {
  return mn((t) => {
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
function wo(e) {
  const t = L({ ...e });
  return Ct(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const pl = Jt(null);
function Av(e, t) {
  const n = L({
    getLayout: () => ({}),
    setLayout: fv
  });
  Br(t, () => n.current, []), Ct(() => {
    Object.assign(
      n.current,
      hl({ groupId: e })
    );
  });
}
function gl({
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
  const y = L({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), h = mn((E) => {
    At(y.current.onLayoutChange, E) || (y.current.onLayoutChange = E, l == null || l(E));
  }), m = mn(
    (E, T) => {
      At(y.current.onLayoutChanged, E) || (y.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), b = bo(i), w = L(null), [v, S] = xv(), k = L({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), M = vo(w, a);
  Av(b, s);
  const P = mn(
    (E, T) => {
      const I = xt(), D = Xa(E), F = kt(E);
      if (F) {
        let W = !1;
        switch (I.state) {
          case "active": {
            W = I.hitRegions.some(
              (te) => te.group === D
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[T] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), _ = wo({
    defaultLayout: n,
    disableCursor: r
  }), N = j(
    () => ({
      get disableCursor() {
        return !!_.disableCursor;
      },
      getPanelStyles: P,
      id: b,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = $r(u, [
          ...T.panels,
          E
        ]), S(), () => {
          T.panels = T.panels.filter(
            (I) => I !== E
          ), S();
        };
      },
      registerSeparator: (E) => {
        const T = k.current;
        return T.separators = $r(u, [
          ...T.separators,
          E
        ]), S(), () => {
          T.separators = T.separators.filter(
            (I) => I !== E
          ), S();
        };
      },
      updatePanelProps: (E, { disabled: T }) => {
        const I = k.current.panels.find(
          (W) => W.id === E
        );
        I && (I.panelConstraints.disabled = T);
        const D = Xa(b), F = kt(b);
        D && F && pt(D, {
          ...F,
          derivedPanelConstraints: Lr(D)
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: I
      }) => {
        const D = k.current.separators.find(
          (F) => F.id === E
        );
        D && (D.disabled = T, D.disableDoubleClick = I);
      }
    }),
    [P, b, S, u, _]
  ), O = L(null);
  return Ct(() => {
    const E = w.current;
    if (E === null)
      return;
    const T = k.current;
    let I;
    if (_.defaultLayout !== void 0 && Object.keys(_.defaultLayout).length === T.panels.length) {
      I = {};
      for (const ne of T.panels) {
        const Y = _.defaultLayout[ne.id];
        Y !== void 0 && (I[ne.id] = Y);
      }
    }
    const D = {
      disabled: !!o,
      element: E,
      id: b,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!_.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    O.current = D;
    const F = Iv(D), { defaultLayoutDeferred: W, derivedPanelConstraints: te, layout: G } = kt(D.id, !0);
    !W && te.length > 0 && (h(G), m(G, !1));
    const ee = go(b, (ne) => {
      const { defaultLayoutDeferred: Y, derivedPanelConstraints: q, layout: he } = ne.next;
      if (Y || q.length === 0)
        return;
      const me = D.panels.map(({ id: oe }) => oe).join(",");
      D.mutableState.layouts[me] = he, q.forEach((oe) => {
        if (oe.collapsible) {
          const { layout: Re } = ne.prev ?? {};
          if (Re) {
            const ce = $e(
              oe.collapsedSize,
              he[oe.panelId]
            ), ae = $e(
              oe.collapsedSize,
              Re[oe.panelId]
            );
            ce && !ae && (D.mutableState.expandedPanelSizes[oe.panelId] = Re[oe.panelId]);
          }
        }
      });
      const le = xt().state !== "active";
      h(he), le && m(he, ne.isUserInteraction);
    });
    return () => {
      O.current = null, F(), ee();
    };
  }, [
    o,
    b,
    m,
    h,
    u,
    v,
    _
  ]), $(() => {
    const E = O.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(pl.Provider, { value: N, children: /* @__PURE__ */ g(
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
gl.displayName = "Group";
function So() {
  const e = Tt(pl);
  return we(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Nv(e, t) {
  const { id: n } = So(), r = L({
    collapse: dr,
    expand: dr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: dr
  });
  Br(t, () => r.current, []), Ct(() => {
    Object.assign(
      r.current,
      fl({ groupId: n, panelId: e })
    );
  });
}
function Cr({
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
  const h = !!l, m = bo(l), b = wo({
    disabled: a
  }), w = L(null), v = vo(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: M,
    registerPanel: P,
    updatePanelProps: _
  } = So(), N = d !== null, O = mn(
    (D, F, W) => {
      d == null || d(D, l, W);
    }
  );
  Ct(() => {
    const D = w.current;
    if (D !== null) {
      const F = {
        element: D,
        id: m,
        idIsStable: h,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: N ? O : void 0,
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
      return P(F);
    }
  }, [
    i,
    n,
    r,
    o,
    N,
    m,
    h,
    c,
    u,
    O,
    P,
    b
  ]), $(() => {
    _(m, { disabled: a });
  }, [a, m, _]), Nv(m, f);
  const E = () => {
    const D = S(k, m);
    if (D)
      return JSON.stringify(D);
  }, T = _t(
    (D) => go(k, D),
    E,
    E
  );
  let I;
  return T ? I = JSON.parse(T) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: v,
      style: {
        ..._v,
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
Cr.displayName = "Panel";
const _v = {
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
function Lv({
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
    a = Nt({
      layout: bn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Nt({
      layout: bn({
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
function yl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = bo(a), c = wo({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = R({}), [f, p] = R("inactive"), [y, h] = R(!1), m = L(null), b = vo(m, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: M
  } = So(), P = S === "horizontal" ? "vertical" : "horizontal";
  Ct(() => {
    const O = m.current;
    if (O !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, T = k(E), I = uv(
        (F) => {
          p(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (W) => W.separator === E
            ) ? F.next.state : "inactive"
          );
        }
      ), D = go(
        v,
        (F) => {
          const { derivedPanelConstraints: W, layout: te, separatorToPanels: G } = F.next, ee = G.get(E);
          if (ee) {
            const ne = ee[0], Y = ee.indexOf(ne);
            d(
              Lv({
                layout: te,
                panelConstraints: W,
                panelId: ne.id,
                panelIndex: Y
              })
            );
          }
        }
      );
      return () => {
        I(), D(), T();
      };
    }
  }, [v, l, k, c]), $(() => {
    M(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, M]);
  let _;
  n && !w && (_ = "not-allowed");
  let N;
  if (n)
    N = "disabled";
  else
    switch (f) {
      case "active": {
        N = "active";
        break;
      }
      default:
        y ? N = "focus" : N = f;
    }
  return /* @__PURE__ */ g(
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
      "data-separator": N,
      "data-testid": l,
      id: l,
      onBlur: () => h(!1),
      onFocus: () => h(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: _,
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
yl.displayName = "Separator";
const ko = 30, To = 65, vn = 50, $v = 100 - To, Cv = 100 - ko;
function Dv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(To, Math.max(ko, t)) : vn;
}
function Eo(e) {
  return 100 - e;
}
function Ft(e) {
  return `${e}%`;
}
const Po = "reader-document", wn = "reader-assistant", bl = "retainpdf.reader.ai-split-layout.v1", Ov = {
  [Po]: Eo(vn),
  [wn]: vn
};
function Mo(e) {
  const t = Dv(e == null ? void 0 : e[wn]);
  return {
    [Po]: Eo(t),
    [wn]: t
  };
}
function Fv() {
  try {
    const e = JSON.parse(localStorage.getItem(bl) || "null");
    return Mo(e);
  } catch {
    return Ov;
  }
}
function zv(e) {
  try {
    localStorage.setItem(bl, JSON.stringify(Mo(e)));
  } catch {
  }
}
function fr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Mo(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[wn]}vw`
  );
}
function Bv() {
  const e = L(null), [t] = R(Fv);
  Ce(() => {
    const o = e.current;
    return fr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = x((o) => {
    fr(e.current, o);
  }, []), r = x((o, a) => {
    fr(e.current, o), a.isUserInteraction && zv(o);
  }, []);
  return /* @__PURE__ */ A(
    gl,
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
          Cr,
          {
            id: Po,
            defaultSize: Ft(Eo(vn)),
            minSize: Ft($v),
            maxSize: Ft(Cv)
          }
        ),
        /* @__PURE__ */ g(
          yl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          Cr,
          {
            id: wn,
            defaultSize: Ft(vn),
            minSize: Ft(ko),
            maxSize: Ft(To)
          }
        )
      ]
    }
  );
}
function Hv({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = R(!1);
  if ($(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ A("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ A("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ g(V, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function Uv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ g(Hv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ A(Se, { children: [
    e ? /* @__PURE__ */ g("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ A("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ g(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ A("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ g("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ g(V, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function jv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Wv() {
  const [e, t] = R(!1), n = ys(), r = L(null), o = Ni(), a = j(() => [...df, ...tp(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || jv(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ A("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ g(gc, { ..._e, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ A(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ A("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ g("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ A("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ g("h3", { children: s.title }),
            /* @__PURE__ */ g("ul", { children: s.items.map((i) => /* @__PURE__ */ A("li", { children: [
              /* @__PURE__ */ g("kbd", { children: i.keys }),
              /* @__PURE__ */ g("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ g("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Kv = ["source", "sideBySide", "translated"], qv = { source: "", translated: "", sideBySide: "" };
function Vv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = zn(e.sourceUrl), n = zn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Nc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Jv(e) {
  const [t, n] = R(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Vv(e) : qv,
    [e]
  ), o = j(
    () => Kv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = x(async (s) => {
    if (!e) return;
    const i = zn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Ac(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await _c(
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
        Lc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Xv = {
  source: ks,
  sideBySide: Ts,
  translated: Es
}, Gv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Yv(e) {
  const t = st(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Jv(n), i = L(null);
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
  }, []), /* @__PURE__ */ A("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ A("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ g(yc, { ..._e, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = Fl[l], u = zn(r[l]), d = a.has(l), f = !!u && !d, p = f ? "" : zl(l, r), y = Xv[l];
      return /* @__PURE__ */ A(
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
            /* @__PURE__ */ g(y, { ..._e, "aria-hidden": !0 }),
            /* @__PURE__ */ A("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ A("span", { className: "reader-download-action-label", children: [
                Gv[l],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ g("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const Zv = "retainpdf:reader:bookmarks:v1:", Qv = 200;
function Ro() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function vl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Zv}${t}` : "";
}
function ew(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function pn(e, t = Ro()) {
  const n = vl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = ew(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Dr = /* @__PURE__ */ new Set();
function tw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Dr.add(n), () => {
    Dr.delete(n);
  };
}
function Or(e, t, n) {
  const r = vl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Qv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Dr]) a(e);
  return o;
}
function nw(e, t, n = "", { storage: r = Ro(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = pn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Or(e, a.filter((i) => i.page !== s), r) : Or(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function rw(e, t, n = Ro()) {
  return Or(e, pn(e, n).filter((r) => r.page !== t), n);
}
function ow(e, t) {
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
function wl(e, t) {
  const [n, r] = R(() => pn(e));
  $(() => (r(pn(e)), tw(e, () => r(pn(e)))), [e]);
  const o = x((s) => {
    r(nw(e, s, ow(t, s)));
  }, [e, t]), a = x((s) => r(rw(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function aw({ filled: e }) {
  return /* @__PURE__ */ g(bc, { ..._e, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function sw({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = wl(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(s),
      children: /* @__PURE__ */ g(aw, { filled: i })
    }
  ) });
}
function iw(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function lw(e) {
  const t = st(), n = so(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Fu(a), d = a > Gs + 1e-3, f = a < qn - 1e-3, p = zt(r, Ht()), y = p >= qn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, m] = R(!1), [b, w] = R(`${i}`);
  $(() => {
    h || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, h]);
  const v = () => {
    if (m(!1), !c || l <= 0)
      return;
    const S = Number(`${b}`.trim());
    c(li(S, l));
  };
  return /* @__PURE__ */ A("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ A("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        sw,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ A("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "页码", children: h ? /* @__PURE__ */ A(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), v();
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
                value: b,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: v,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), m(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ A("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (w(`${i}`), m(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread ? /* @__PURE__ */ A("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available ? "true" : "false",
            "aria-label": "双页",
            title: iw(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(vc, { ..._e, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(wc, { ..._e, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ A("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(yn(a, -1)),
            children: /* @__PURE__ */ g(As, { ..._e, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ A(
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
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !f,
            onClick: () => s(yn(a, 1)),
            children: /* @__PURE__ */ g(Ns, { ..._e, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ A("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(Wv, {}) })
    ] })
  ] });
}
function ls(e) {
  var t, n;
  return ti(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function cw(e) {
  const [t, n] = R(() => ({
    scope: e,
    panel: ls(Je(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: ls(Je(e))
    });
  }, [e]), $(() => {
    t.scope === e && Tn(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = x((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Fr = "download-toast";
function uw({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ A("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ A("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ g("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ g("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ g("div", { className: "download-toast-track", children: /* @__PURE__ */ g("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ g("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function dw(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    mr.dismiss(Fr);
    return;
  }
  mr.custom(
    () => /* @__PURE__ */ g(uw, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Fr, duration: 1 / 0 }
  );
}
function fw() {
  const e = x((t) => {
    t && (t.setState = dw, t.hide = () => mr.dismiss(Fr));
  }, []);
  return /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ g(Xl, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const cs = { itemId: null, origin: null };
function hw() {
  let e = cs;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? cs : { itemId: n, origin: r };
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
const us = ["ask"];
function mw(e) {
  const t = (n) => {
    const r = us.indexOf(n.id);
    return r < 0 ? us.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function zr({
  place: e,
  active: t = null,
  extensions: n = Yn
}) {
  const r = e === "side" ? mw(n) : n, [o, a] = R(null), s = Ni(), i = (f) => {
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
  })(), u = L(null);
  $(() => {
    if (!o) return;
    const f = (y) => {
      var h;
      (h = u.current) != null && h.contains(y.target) || l();
    }, p = (y) => {
      y.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", p), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", p);
    };
  }, [o]);
  const d = r.map((f) => {
    const p = i(f.id), y = e === "side" ? ho([f]) : [];
    return !p.length && !y.length ? null : /* @__PURE__ */ A(Vn, { children: [
      p.map((h) => {
        const m = `${f.id}:${h.key}`, b = h.Icon;
        return /* @__PURE__ */ A("span", { className: "reader-bar-tool-group", "data-has-dropdown": h.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": h.label,
              title: h.title || h.label,
              "aria-pressed": !!h.pressed || o === `${m}:popup`,
              "aria-expanded": h.popup ? o === `${m}:popup` : void 0,
              "data-bar-tool": h.key,
              onClick: () => {
                var w;
                if (h.popup) {
                  a((v) => v === `${m}:popup` ? null : `${m}:popup`);
                  return;
                }
                (w = h.onClick) == null || w.call(h), l();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Hn, { ...Qo, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ g(b, { ..._e, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ g(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${h.label}：选项`,
              title: `${h.label}的选项`,
              "aria-expanded": o === `${m}:dropdown`,
              "data-bar-tool-caret": h.key,
              onClick: () => a((w) => w === `${m}:dropdown` ? null : `${m}:dropdown`),
              children: /* @__PURE__ */ g(Hn, { ...Qo, "aria-hidden": !0 })
            }
          ) : null
        ] }, m);
      }),
      y.length ? /* @__PURE__ */ g(Qb, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ A("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const ds = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, pw = [];
function gw({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ A("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ A(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(_s, { ..._e, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function yw({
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
  var _;
  const p = ((_ = st()) == null ? void 0 : _.regions) ?? pw, y = j(() => zf(p, s), [p, s]), [h, m] = R(-1);
  $(() => m(-1), [s]);
  const b = L(null), w = L(null), v = L(n);
  v.current = n, $(() => {
    if (l) return;
    const N = (E) => {
      var I, D;
      const T = E.target;
      !T || (I = w.current) != null && I.contains(T) || (D = T.closest) != null && D.call(T, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, O = (E) => {
      E.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", N, !0), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", N, !0), document.removeEventListener("keydown", O);
    };
  }, [l]);
  const S = L(null);
  $(() => {
    var N;
    e === "search" && ((N = b.current) == null || N.focus());
  }, [e, i]), $(() => {
    var N, O, E;
    e === "search" && h >= 0 && ((E = (O = (N = S.current) == null ? void 0 : N.querySelector('[aria-current="true"]')) == null ? void 0 : O.scrollIntoView) == null || E.call(O, { block: "nearest" }));
  }, [e, h]);
  const k = (N) => {
    const O = y[N];
    O && (m(N), r(O.itemId));
  }, M = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], P = M.includes(e) ? e : "search";
  return /* @__PURE__ */ A("aside", { ref: w, className: "reader-finder", "data-finder-tab": P, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${ds[P]}`, children: [
    /* @__PURE__ */ A("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: M.map((N) => /* @__PURE__ */ A(V, { className: "reader-finder-tab", role: "tab", "aria-selected": P === N, onClick: () => t(N), children: [
        ds[N],
        N === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, N)) }),
      /* @__PURE__ */ g(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? c : P === "visited" ? u : P === "issues" ? d : null,
    P !== "search" ? null : /* @__PURE__ */ A(Se, { children: [
      /* @__PURE__ */ A("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          Vr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (N) => a(N.target.value),
            onKeyDown: (N) => {
              bi(N.nativeEvent) || (N.key === "Enter" ? (N.preventDefault(), k(Bf(h, y.length, N.shiftKey))) : N.key === "Escape" && (N.preventDefault(), l ? N.currentTarget.blur() : n())), N.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${h >= 0 ? `第 ${h + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${h < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: S, className: "reader-finder-list", children: y.map((N, O) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ A(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": O === h ? "true" : void 0, onClick: () => k(O), children: [
        /* @__PURE__ */ A("span", { className: "reader-finder-entry-text", children: [
          N.snippet.slice(0, N.at),
          /* @__PURE__ */ g("mark", { children: N.snippet.slice(N.at, N.at + N.length) }),
          N.snippet.slice(N.at + N.length)
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: N.page })
      ] }) }, N.itemId)) })
    ] })
  ] });
}
function Sl(e, t = []) {
  for (const n of e)
    t.push(n), Sl(n.children, t);
  return t;
}
const bw = 24, on = 28, fs = 15;
function kl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function vw(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Sl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function ww(e, t) {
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
function Sw(e, t) {
  const n = kl(e) > bw, r = Math.max(1, Math.ceil(e.length / on)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= on) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(on / 2)), o.length - on);
  return o.slice(s, s + on);
}
function kw(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Tw = [];
function hs({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, E;
  const s = ((O = st()) == null ? void 0 : O.regions) ?? Tw, i = ((E = so()) == null ? void 0 : E.currentPage) ?? 1, l = j(() => vw(e, Df(s)), [e, s]), c = j(() => ww(l, i), [l, i]), u = j(() => Sw(l, c), [l, c]), d = kl(l), [f, p] = R(""), y = j(() => kw(l, f), [l, f]), [h, m] = R(() => /* @__PURE__ */ new Set()), b = L(null), w = L(!1), v = () => {
    c.chapterId && !h.has(c.chapterId) && m((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && v();
  }, [r, o]), Ce(() => {
    var T, I, D;
    w.current && (w.current = !1, (D = (I = (T = b.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || D.call(I, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => m((I) => {
    const D = new Set(I);
    return D.has(T) ? D.delete(T) : D.add(T), D;
  }), k = (T, I) => {
    m((D) => D.has(I) ? D : new Set(D).add(I)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, M = !!f.trim(), P = (T, I) => /* @__PURE__ */ A(
    V,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, I),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ A("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), _ = r ? "取消固定" : "固定在左边", N = /* @__PURE__ */ A(Se, { children: [
    /* @__PURE__ */ A("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(V, { className: "reader-toc-pin", "aria-label": _, title: _, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ g(Sc, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(Ss, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > fs ? /* @__PURE__ */ A("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(_s, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        Vr,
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
      f ? /* @__PURE__ */ g(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ g(gt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((T) => {
      const I = M || h.has(T.id);
      return /* @__PURE__ */ A("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ A("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ g(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: I ? /* @__PURE__ */ g(Hn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(xs, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          P(T, T.id)
        ] }),
        I ? T.children.map((D) => /* @__PURE__ */ g("div", { children: P(D, T.id) }, D.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: N }) : /* @__PURE__ */ A(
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
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= fs ? "true" : void 0, children: N })
      ]
    }
  );
}
function Ew({ active: e }) {
  return /* @__PURE__ */ A("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(zr, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(Yv, {})
  ] });
}
function Pw(e) {
  const [t, n] = R([]);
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
function Mw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Rw = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Iw = ["failed", "content", "layout"];
function xw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Aw(e, t, n) {
  const r = Pw(e), [o, a] = R(-1);
  $(() => a(-1), [r]);
  const s = x((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = L({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || xw(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, y = Mw(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), p(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Nw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function _w(e) {
  var r;
  if (e.shiftKey || Nw(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Js}`))) return null;
  const n = Number((r = t.closest(`[${Me}]`)) == null ? void 0 : r.getAttribute(Me)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Lw({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = L(null);
  if ($(() => {
    if (!e) return;
    const l = (u) => {
      var d;
      (d = o.current) != null && d.contains(u.target) || t();
    }, c = (u) => {
      u.key === "Escape" && (u.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c);
    };
  }, [e, t]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ A("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ g("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ A(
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
          l.hint ? /* @__PURE__ */ g("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ g(Vn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function $w({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ A("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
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
const Tl = "retainpdf:reader:doc-theme:v1", ms = "data-reader-doc";
function El() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Cw(e = El()) {
  try {
    return (e == null ? void 0 : e.getItem(Tl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Dw(e, t = El()) {
  try {
    t == null || t.setItem(Tl, e);
  } catch {
  }
}
function ps(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ms, "dark") : t.removeAttribute(ms));
}
function Ow() {
  const [e, t] = R(() => Cw());
  $(() => {
    ps(e);
  }, [e]), $(() => () => ps("light"), []);
  const n = x(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Dw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Fw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = wl(e, t);
  return a.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ A("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ A(
      V,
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
    /* @__PURE__ */ g(V, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function zw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ A("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Iw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ A("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ A("h4", { children: [
          Rw[o],
          /* @__PURE__ */ g("span", { children: a.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ A(V, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ g("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ A("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ g("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function Bw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function Hw(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Uw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ A("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Bw(t, a.page);
      return /* @__PURE__ */ g("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ A(
        V,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ A("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ A("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                Hw(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function jw({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, y = st(), h = so(), m = (h == null ? void 0 : h.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ g(Se, { children: a ? /* @__PURE__ */ g(
    yw,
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
      bookmarkPane: t ? /* @__PURE__ */ g(
        Fw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: m,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        Uw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ g(zw, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function Ww({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ g(Se, { children: n ? /* @__PURE__ */ g(
    hb,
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
function Kw(e) {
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
const qw = 720;
function Vw(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= qw;
}
function Jw(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Xw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = R(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Kw({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Xd({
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
  const d = L(null);
  return $(() => {
    d.current !== e.viewStateKey && Zd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Gw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Gd(e.liveTranslation), i = x(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = R(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && Qd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function Yw() {
  const [e] = R(Jm), t = op(e), n = Qm(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Zw(e, t, n) {
  const r = L(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Qw(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: a,
  closeAssistant: s,
  openAssistant: i,
  visiblePdfMode: l,
  changeWorkspace: c,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: p,
  panelHost: y = null,
  goToPage: h
}) {
  const { session: m, panes: b } = e, w = L(e.currentPage);
  w.current = e.currentPage;
  const v = x(() => w.current, []), S = j(() => ({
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
    goToPage: h ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: y,
    visibleMode: l,
    setWorkspace: c,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: v,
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
    h,
    e.sourceOnly,
    e.liveTranslationAvailable,
    a,
    s,
    i,
    l,
    c,
    u,
    e.shell.shellEl,
    e.panes.primaryPane,
    d,
    f,
    y,
    p
  ]), { contributionStore: k, contributions: M, reserveRight: P } = t, _ = j(() => Xm(M), [M]), N = j(() => ep(M), [M]), O = j(() => Zm(M), [M]), E = j(() => Gm(M), [M]), T = Ym(M);
  return { readerApi: S, contributionStore: k, contributions: M, pageLayers: _, compareVersion: N, textMarks: O, menuSections: E, pointerTakenId: T, reserveRight: P };
}
function e0() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const t0 = "这本书正在处理（翻译或排版），处理完才能改。", n0 = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function r0({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = e0(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = jf(s), c = !t || gn(t), u = Xf(n), [d, f] = R(""), [p, y] = R(null), [h, m] = R(() => /* @__PURE__ */ new Map()), [b, w] = R(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = R(() => /* @__PURE__ */ new Map()), [k, M] = R({ phase: "idle" }), P = L({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), P.drafts.clear(), P.generation.current = null, S(/* @__PURE__ */ new Map()), M({ phase: "idle" });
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
    if (m(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let F = !1;
    return a.fetchRevisions(d).then((W) => {
      F || m(Gf(W, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, c]);
  const _ = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!c) {
        _ || M({ phase: "running", seenActive: !0 });
        return;
      }
      _ && M(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, _, c, t]);
  const N = j(() => {
    const F = new Map(h);
    if (b.renderedAt === u)
      for (const [W, te] of b.edits) F.set(W, te);
    return F;
  }, [h, b, u]), O = x((F) => {
    const W = `${F || ""}`.trim();
    W && y({ itemId: W, page: Wf(W) });
  }, []), E = x(() => y(null), []), T = x((F, W) => {
    w((te) => {
      const G = new Map(te.renderedAt === u ? te.edits : []);
      return G.set(F, W), { renderedAt: u, edits: G };
    }), S((te) => new Map(te).set(F, (te.get(F) || 0) + 1));
  }, [u]), I = x(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      M({ phase: "submitting" });
      try {
        await a.rerender(s), M({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        M({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), D = l ? n0 : !c || k.phase === "running" || k.phase === "submitting" ? t0 : "";
  return j(() => ({
    available: i,
    blockedReason: D,
    port: a,
    ownerJobId: d,
    target: p,
    select: O,
    close: E,
    memory: P,
    pendingEdits: N,
    savedCounts: v,
    markSaved: T,
    rerender: k,
    startRerender: I
  }), [i, D, a, d, p, O, E, P, N, v, T, k, I]);
}
function o0(e, t) {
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
function a0(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = r0({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = x((f, p) => {
    mi(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), s(f));
  }, [l, s, t, i, c]);
  o0(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, y] of a.savedCounts) f.set(p, (f.get(p) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const s0 = "reader-finder-input";
function i0(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function l0(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!i0(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(s0) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Pl = "retainpdf.reader.sidebar.v1", c0 = ["search", "bookmarks", "visited", "issues"], u0 = 900;
function d0() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Pl)) || "{}");
    return { tab: c0.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function f0(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Pl, JSON.stringify(e));
  } catch {
  }
}
function h0() {
  const e = `(min-width: ${u0}px)`, [t, n] = R(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function m0(e, t) {
  const [n] = R(d0), [r, o] = R(null), [a, s] = R(n.tab), l = h0(), c = x((M) => {
    o(M), M && s(M);
  }, []);
  $(() => {
    f0({ tab: r || a });
  }, [r, a]);
  const u = x(() => o((M) => M ? null : a), [a]), d = x((M) => {
    o((P) => P === M ? null : M), s(M);
  }, []), [f, p] = R(""), [y, h] = R("");
  $(() => {
    const M = f.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => h(M), M ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [f]);
  const [m, b] = R(0), w = x(() => {
    c("search"), b((M) => M + 1);
  }, [c]);
  l0(w);
  const v = x(() => {
    l || o(null);
  }, [l]), S = x((M) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: M }), v();
  }, [e.jumpToAnchor, v, t]), k = x((M) => {
    t == null || t("书签"), e.goToPage(M), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: y,
    findFocus: m,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const p0 = 1500, g0 = 30, y0 = 450, gs = { back: [], forward: [], visited: [] };
function Ml(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, g0);
}
function b0(e, t, n) {
  const r = Ml(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function v0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function w0(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function S0({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = R(gs), a = L({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = L(0), i = L(0), l = L(null);
  $(() => {
    o(gs), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = x(() => Ut(a.current.shellEl, a.current.pane), []), u = x((h) => Rt(a.current.shellEl, h, "auto", a.current.pane), []), d = x((h) => {
    if (i.current) return;
    const m = c();
    if (!m) return;
    const b = Date.now(), w = b - s.current < p0;
    s.current = b, o((v) => b0(v, { ...m, at: b, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const v = c();
      v && !i.current && o((S) => ({ ...S, visited: Ml(S.visited, { ...v, at: Date.now(), source: h }) }));
    }, y0);
  }, [c]), f = x((h, m) => (...b) => {
    d(h), m(...b);
  }, [d]), p = x((h) => {
    const m = c();
    if (!m) return !1;
    const b = v0(a.current.history, { ...m, at: Date.now(), source: "跳走前" }, h);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [c, u]);
  $(() => {
    const h = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || w0(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [p]);
  const y = x(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: y };
}
const k0 = 250, T0 = 6, E0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function P0(e) {
  const [t, n] = R(null), r = L(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: m, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(m) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      v(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var w, v;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (v = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, E0);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), a = { x: m.clientX, y: m.clientY, target: b }, c(), o = window.setTimeout(() => {
        var M, P;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (P = (M = window.getSelection) == null ? void 0 : M.call(window)) == null || P.removeAllRanges(), a.target.click();
      }, k0));
    }, f = (m) => {
      !a || s || Math.hypot(m.clientX - a.x, m.clientY - a.y) > T0 && (c(), a = null);
    }, p = () => {
      s ? u() : (c(), a = null);
    }, y = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, h = (m) => {
      m.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", y, !0), window.addEventListener("keydown", h, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", h, !0);
    };
  }, []), { peekingFrom: t };
}
function M0({ page: e }) {
  return e ? /* @__PURE__ */ A("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function R0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Zs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function I0(e, t) {
  return t === null || e !== t;
}
function x0(e, t) {
  const { boot: n } = e, r = L(null), o = L(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Je(e.viewStateKey), s = R0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Ht()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      I0(e.mode, o.current) && (o.current = null, Tn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const A0 = [];
function N0(e) {
  const { sessionFiles: t } = e, [n, r] = R({}), o = L({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = x((m, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: m } }));
  }, []), s = j(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : A0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = L({}), [l, c] = R(0), u = x((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, c((w) => w + 1);
  }, []), [d, f] = R(null), p = x((m) => f(m), []), y = x(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const h = j(() => {
    const m = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: y, zoomDocuments: h };
}
function _0() {
  const e = cf(), { boot: t, panes: n, session: r } = e, o = S0({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = P0(o), i = x((ye, qe, yt = "跳转") => {
    a(yt), e.goToPage(ye, qe);
  }, [a, e.goToPage]), l = x((ye, qe, yt = "跳转") => {
    a(yt), e.jumpToAnchor({ block_id: ye }, qe);
  }, [a, e.jumpToAnchor]), c = x((ye) => i(ye, void 0, "目录"), [i]), u = x((ye) => l(ye, void 0, "目录"), [l]), d = x((ye) => i(ye, void 0, "页码"), [i]), f = cw(e.viewStateKey), p = f.panel, y = f.setPanel, h = p !== null, m = Yw(), { reserveRight: b } = m, w = h || b > 0, v = p ? Zb(p) : 0, S = h ? v : b, k = m0(e, a), { finder: M, findTerm: P } = k, _ = !!M && k.pinned, [N, O] = R(!1), E = N && k.pinned, T = x(() => {
    y(null);
  }, []);
  Zw(b, p, T);
  const { liveTranslationVisible: I, setLiveTranslationVisible: D, paneComposition: F, liveToggles: W, sourceViewOnly: te, visiblePdfMode: G } = Xw(
    e,
    h,
    Vw(e.shell.shellWidth, w || _ || E)
  );
  x0(e, te);
  const ee = p || (e.mode === "compare" ? "compare" : "reading"), { docDark: ne, toggleDocDark: Y } = Ow();
  gf({
    toggleDocDark: Y,
    mode: G,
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
  const { latestLivePage: q, jumpToLatestLivePage: he, offerCompletion: me, setCompletionDismissedKey: le, sourcePaneAction: oe } = Gw(e, {
    liveTranslationVisible: I,
    setLiveTranslationVisible: D,
    liveToggles: W,
    sourceViewOnly: te,
    visiblePdfMode: G
  }), Re = x((ye) => {
    const qe = Jw(ye, e.liveTranslationAvailable);
    qe !== null && D(qe), e.setModeKeepingPage(ye);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ce = x((ye) => {
    y(ye);
  }, []), [ae] = R(hw), ke = x((ye) => e.jumpToAnchor({ block_id: ye }), [e.jumpToAnchor]), z = x((ye) => l(ye, void 0, "待改"), [l]), J = Aw(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [Z, se] = R(null), ve = l, { bookmarks: de, onPdfOutline: ie, onPdfDocument: be, zoomItem: ue, setZoomItem: H, zoomBlock: re, closeZoom: pe, zoomDocuments: Ne } = N0(e), { blockEdit: xe, editBlock: Le, revisedBlocks: Ue } = a0(e, G, ae), [je, Fe] = R(null), lt = x(() => Fe(null), []), Ge = ey({ documentId: r.documentId, jobId: r.jobId }), [We, ct] = R(!1), ze = We ? null : r.translatedLayout, Ae = e.sessionFiles.translatedUrl, Oe = L(null), Be = x(() => {
    var ye;
    if (!Ae) return Promise.resolve(null);
    if (((ye = Oe.current) == null ? void 0 : ye.url) !== Ae) {
      const qe = Hs(Ae).catch((yt) => (console.warn("[reader] 译文 PDF 没读到：", yt), Oe.current = null, null));
      Oe.current = { url: Ae, promise: qe };
    }
    return Oe.current.promise;
  }, [Ae]), Ye = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: We,
      setUsePdf: ct,
      layout: ze,
      loadPdf: Be
    }),
    [r.translatedLayout, We, ze, Be]
  ), {
    readerApi: Ke,
    contributionStore: Gt,
    contributions: B,
    pageLayers: C,
    compareVersion: U,
    textMarks: K,
    menuSections: Q,
    pointerTakenId: fe
  } = Qw(e, m, {
    translationVersions: Ge,
    bookmarks: de,
    regionHover: ae,
    assistantPanel: p,
    closeAssistant: T,
    openAssistant: ce,
    visiblePdfMode: G,
    changeWorkspace: Re,
    jumpToBlockIn: ve,
    zoomDocuments: Ne,
    editBlock: xe.available && !xe.blockedReason ? Le : null,
    translatedPane: Ye,
    panelHost: Z,
    goToPage: i
  }), X = !!fe, [ge, Ie] = R([]), Rl = j(() => ({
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
    regionHover: ae,
    jumpToBlock: ke,
    revisedBlocks: Ue,
    onPdfOutline: ie,
    onPdfDocument: be,
    zoomBlock: re,
    textMarks: K,
    pageLayers: C,
    editBlock: xe.available ? Le : void 0,
    blockEdit: xe,
    editShowsSource: G !== "compare",
    findTerm: M === "search" ? P : "",
    compareVersion: U,
    translatedLayout: ze,
    pointerTaken: X,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: te,
    download: e.download,
    goToPage: d,
    assistant: { select: ce, close: T },
    docDark: ne,
    toggleDocDark: Y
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
    ae,
    ke,
    Ue,
    ie,
    be,
    re,
    K,
    C,
    xe,
    Le,
    G,
    M,
    P,
    U,
    ze,
    X,
    e.sourceOnly,
    te,
    e.download,
    d,
    ce,
    T,
    ne,
    Y
  ]), Il = j(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), xl = [
    qs,
    `is-workspace-${ee}`,
    h ? "is-assistant-open" : "",
    M ? "is-finder-open" : "",
    _ ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    F.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(np, { api: Ke, store: Gt, children: /* @__PURE__ */ g(am, { value: Rl, hud: Il, children: /* @__PURE__ */ A(
    "div",
    {
      className: xl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ee,
      "data-pointer-taken": fe || void 0,
      onContextMenu: (ye) => {
        const qe = _w(ye);
        if (!qe) return;
        const yt = [
          ...fy(),
          ...ga(B, { target: ye.target, clientX: ye.clientX, clientY: ye.clientY, page: qe.page })
        ];
        !yt.length && !Q.length || (ye.preventDefault(), Ie(yt), Fe(qe));
      },
      children: [
        /* @__PURE__ */ A("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ g(hs, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: O }) : null,
          /* @__PURE__ */ g(jw, { state: k, bookmarkScope: e.viewStateKey, issues: J, journal: o, outline: de }),
          /* @__PURE__ */ A("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              Vm,
              {
                mode: G,
                documentReady: !!r.jobId,
                sourceViewOnly: te,
                onModeChange: Re,
                compareExtra: /* @__PURE__ */ g(zr, { place: "compare" }),
                liveTranslation: W.topBarPill ? {
                  visible: I,
                  state: e.liveTranslation,
                  onToggle: () => D((ye) => !ye),
                  latestPage: I ? q : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: he
                } : null,
                completion: me ? {
                  onOpenCompare: () => {
                    le(e.viewStateKey), Re("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g(Tf, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ g(hs, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: N, onPinChange: O }),
            /* @__PURE__ */ g(Ew, { active: p }),
            /* @__PURE__ */ g(yy, { menuItemsAt: (ye) => ga(B, ye) }),
            /* @__PURE__ */ g(
              Om,
              {
                paneComposition: F,
                markdownSplit: h,
                assistantSplit: w,
                fixedPanelWidth: v,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: oe
              }
            ),
            /* @__PURE__ */ g(Uv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              lw,
              {
                mode: G,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(gw, { open: M, onToggle: k.toggleSidebar, issueCount: J.issues.length }),
                leftSlot: /* @__PURE__ */ g($w, { edit: xe }),
                toolsSlot: /* @__PURE__ */ g(zr, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: G !== "compare", onToggle: e.toggleSpread }
              }
            )
          ] }),
          /* @__PURE__ */ A(
            "aside",
            {
              className: "reader-dock",
              hidden: !w,
              "data-dock": S ? "extension" : h ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(ev, { active: p }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: se })
              ]
            }
          )
        ] }),
        h && !v ? /* @__PURE__ */ g(Bv, {}) : null,
        /* @__PURE__ */ g(
          Ww,
          {
            session: r,
            zoomDocuments: Ne,
            translatedLayout: ze,
            zoomItem: ue,
            setZoomItem: H,
            closeZoom: pe,
            visiblePdfMode: G
          }
        ),
        /* @__PURE__ */ g(Lw, { menu: je, onClose: lt, actions: ge, sections: Q }),
        /* @__PURE__ */ g(Rp, { extensions: Yn }),
        /* @__PURE__ */ g(fw, {}),
        /* @__PURE__ */ g(M0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function rS() {
  return /* @__PURE__ */ g(_0, {});
}
export {
  Lp as N,
  rS as R,
  _0 as a,
  eS as b,
  tS as c,
  Sg as d,
  Hi as e,
  Tp as f,
  kp as g,
  uo as h,
  bi as i,
  Z0 as j,
  Q0 as k,
  Co as l,
  Ip as m,
  Ap as n,
  Y0 as o,
  X0 as p,
  st as q,
  G0 as r,
  nS as s,
  it as u
};
//# sourceMappingURL=ReaderApp-C999hyMv.js.map

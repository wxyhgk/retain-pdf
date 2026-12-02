import { jsxs as _, jsx as g } from "react/jsx-runtime";
import { useEffect as Y, useRef as T, useState as z, useMemo as $e } from "react";
import { Search as Ee, ChevronUp as Le, ChevronDown as Ue, ListTree as Ne } from "lucide-react";
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderMarkdownPanel-WrOsSG87.js
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderMarkdownPanel-WrOsSG87.js
import { f as be, l as he, m as se, g as oe, h as fe, u as De } from "./ReaderApp-DhjFtEOq.js";
========
import { f as be, l as he, m as se, g as oe, h as fe, u as De } from "./ReaderApp-DdsmobWk.js";
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderMarkdownPanel-jJNJOlH1.js
========
import { f as be, l as he, m as se, g as oe, h as fe, u as De } from "./ReaderApp-BffbMb01.js";
>>>>>>>> feat/ask-opencode-default:frontend/packages/reader/dist/ReaderMarkdownPanel-B0SOoQ9Z.js
import { e as me, m as xe, a as we } from "./markdown-math-B8jhIfTG.js";
import { n as ze } from "./markdown-payload-kK3ewW_I.js";
import { r as Pe, b as Te } from "./reader-blocks-DasBcCfQ.js";
const pe = "h1, h2, h3, h4, h5, h6, p, li, td, th, blockquote, pre";
function Re(a) {
  a.querySelectorAll(".reader-markdown-search-hit, .reader-markdown-search-hit-active").forEach((n) => {
    n.classList.remove("reader-markdown-search-hit", "reader-markdown-search-hit-active");
  });
}
function Ie(a, n) {
  Re(a);
  const o = n.trim().toLocaleLowerCase();
  if (!o) return [];
  const l = [...a.querySelectorAll(pe)].filter((r) => [...r.children].some((m) => m.matches(pe)) ? !1 : (r.textContent || "").toLocaleLowerCase().includes(o));
  return l.forEach((r) => r.classList.add("reader-markdown-search-hit")), l;
}
function Se({
  id: a,
  open: n,
  ariaLabel: o,
  className: c = "",
  onClose: l,
  toolbar: r,
  children: m
}) {
  return Y(() => {
    if (!n) return;
    const w = (U) => {
      var N;
      if (U.key !== "Escape") return;
      const b = U.target;
      (N = b == null ? void 0 : b.closest) != null && N.call(b, "textarea, input, select, [contenteditable='true']") || (U.preventDefault(), l());
    };
    return window.addEventListener("keydown", w), () => window.removeEventListener("keydown", w);
  }, [n, l]), n ? /* @__PURE__ */ _(
    "aside",
    {
      id: a,
      className: `reader-notes-panel reader-notes-panel--workspace${r ? " has-panel-toolbar" : ""} ${c}`.trim(),
      "aria-label": o,
      role: "dialog",
      "aria-modal": "false",
      children: [
        r ? /* @__PURE__ */ g("div", { className: "reader-notes-panel-toolbar", children: r }) : null,
        /* @__PURE__ */ g("div", { className: "reader-notes-panel-body", children: m })
      ]
    }
  ) : null;
}
function Be(a) {
  return a.normalize("NFKC").trim().toLocaleLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
}
function ae(a, n = /* @__PURE__ */ new Map()) {
  return [...a.querySelectorAll("h1, h2, h3, h4, h5, h6")].flatMap((o) => {
    const c = (o.textContent || "").replace(/\s+/g, " ").trim();
    if (!c) return [];
    const l = Be(c), r = (n.get(l) || 0) + 1;
    n.set(l, r);
    const m = r === 1 ? `reader-md-${l}` : `reader-md-${l}-${r}`;
    return o.id = m, [{ id: m, level: Number(o.tagName.slice(1)), text: c }];
  });
}
function Ve(a, n = "http://localhost/") {
  var o;
  if (/^mock:\/\//i.test(a)) return !0;
  try {
    const c = ((o = globalThis.location) == null ? void 0 : o.href) || "http://localhost/", l = new URL(n, c), r = new URL(a, l);
    if (!/\/api\/v1\/jobs\/[^/]+\/(?:markdown|files\/output\/ocr)\/images\//.test(r.pathname)) return !1;
    if (!/^[a-z][a-z\d+.-]*:/i.test(a)) return !0;
    const m = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(r.hostname);
    return r.origin === l.origin || m;
  } catch {
    return !1;
  }
}
function qe(a, n) {
  if (/^data:image\//i.test(a) || /^blob:/i.test(a)) return !0;
  try {
    const o = new URL(a, n);
    return o.protocol === "http:" || o.protocol === "https:";
  } catch {
    return !1;
  }
}
function ge(a, n) {
  let o = !1, c = 0, l = 0, r = 0;
  const m = [], w = [], U = /* @__PURE__ */ new Set(), b = (u, v) => {
    const f = u.ownerDocument.createElement("span");
    f.className = "reader-markdown-image-missing", f.textContent = v, f.title = u.getAttribute("data-reader-md-src") || "", u.replaceWith(f);
  };
  for (const u of a) {
    const v = u.getAttribute("data-reader-md-src") || "", f = u.ownerDocument.baseURI || "http://localhost/";
    Ve(v, n.protectedBaseUrl || f) ? w.push(u) : qe(v, f) ? u.src = v : b(u, "[图片地址不可用]");
  }
  const N = () => {
    var u;
    return (u = n.onProgress) == null ? void 0 : u.call(n, { failed: r, loaded: l, total: w.length });
  }, h = () => {
    if (!o)
      for (; c < 4 && m.length > 0; ) {
        const u = m.shift();
        if (!(u != null && u.isConnected)) continue;
        c += 1;
        const v = u.getAttribute("data-reader-md-src") || "";
        n.fetchImage(v, n.signal ? { signal: n.signal } : void 0).then(async (f) => {
          if (!(f != null && f.ok)) throw new Error(`HTTP ${(f == null ? void 0 : f.status) || 0}`);
          const q = URL.createObjectURL(await f.blob());
          if (o || !u.isConnected) {
            try {
              URL.revokeObjectURL(q);
            } catch {
            }
            return;
          }
          n.onObjectUrl(q), u.src = q, l += 1;
        }).catch(() => {
          o || !u.isConnected || (r += 1, b(u, "[图片暂不可用]"));
        }).finally(() => {
          c -= 1, o || (N(), h());
        });
      }
  }, M = (u) => {
    o || U.has(u) || (U.add(u), m.push(u), h());
  }, B = globalThis.IntersectionObserver;
  let p = null;
  return B && w.length > 0 ? (p = new B((u) => {
    u.forEach((v) => {
      if (!v.isIntersecting) return;
      const f = v.target;
      p == null || p.unobserve(f), M(f);
    });
  }, { root: n.root || null, rootMargin: "600px 0px" }), w.forEach((u) => p == null ? void 0 : p.observe(u))) : w.forEach(M), N(), () => {
    o = !0, m.length = 0, p == null || p.disconnect();
  };
}
function Ke(a, n) {
  let o = n;
  for (; o < a.length; ) {
    const c = a.indexOf(`
`, o), l = c === -1 ? a.length : c, r = a.slice(o, l).trim();
    if (r !== "") return r;
    if (c === -1) return null;
    o = c + 1;
  }
  return null;
}
const _e = /^\s{0,3}\[[^\]]+\]:/;
function ve(a) {
  const n = a.match(/^(?:([-*+])|(\d+)([.)]))\s+/);
  return n ? n[1] ? `ul:${n[1]}` : `ol:${n[3]}` : null;
}
function Fe(a, n, o) {
  const c = Ke(a, n);
  if (!c) return !1;
  if (_e.test(c)) return !0;
  const l = o ? ve(o) : null, r = ve(c);
  return l != null && l === r;
}
function ye(a, { minChars: n = 16384 } = {}) {
  if (!a) return null;
  let o = "", c = null, l = 0;
  const r = a.length;
  for (; l < r; ) {
    const m = a.indexOf(`
`, l), w = m === -1 ? r : m, b = a.slice(l, w).trim(), N = b.match(/^(`{3,}|~{3,})/);
    if (N) {
      const h = N[1][0];
      o ? o === h && (o = "") : o = h;
    }
    if (!o && b === "") {
      const h = m === -1 ? r : m + 1;
      if (h >= n && !Fe(a, h, c))
        return { complete: a.slice(0, h), rest: a.slice(h) };
    } else b !== "" && (c = b);
    if (m === -1) break;
    l = m + 1;
  }
  return null;
}
function We({
  open: a,
  jobId: n,
  sourceOnly: o,
  searchQueryRef: c,
  reapplySearchRef: l
}) {
  const r = T(null), [m, w] = z("尚未加载"), U = T([]), b = T(null), N = T(/* @__PURE__ */ new Map()), h = T([]), M = T(null), B = T(!1), p = T(!1), u = T(null), [v, f] = z([]), [q, A] = z(!1), [O, R] = z(!1), C = () => {
    for (const t of U.current)
      try {
        URL.revokeObjectURL(t);
      } catch {
      }
    U.current = [];
  }, I = () => {
    var t, i;
    (t = b.current) == null || t.call(b), b.current = null;
    for (const d of h.current) d();
    h.current = [], (i = M.current) == null || i.call(M), M.current = null, C();
  }, $ = () => {
    const t = r.current;
    t && (N.current = /* @__PURE__ */ new Map(), f(ae(t, N.current)));
  }, e = () => {
    const t = u.current, i = r.current;
    if (!t || !i) return;
    const d = [...i.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((E) => E.id === t);
    d && (u.current = null, typeof d.scrollIntoView == "function" && d.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  return Y(() => () => {
    var t;
    (t = b.current) == null || t.call(b), C();
  }, []), Y(() => {
    if (!a) {
      I(), f([]), p.current = !1, A(!1);
      return;
    }
    let t = !1;
    I(), N.current = /* @__PURE__ */ new Map(), p.current = !1, A(!1), f([]), B.current = !1, u.current = null, R(!1);
    const i = new AbortController(), d = be;
    async function E() {
      var s, k, D, P, S, F;
      const V = n.startsWith("doc:");
      if (!n || V) {
        w(!n && o ? "源文档阅读不提供 Markdown 产物" : "该任务暂无 Markdown 产物"), r.current && (r.current.replaceChildren(), r.current.classList.add("hidden"));
        return;
      }
      w("正在加载 Markdown…"), (s = r.current) == null || s.replaceChildren(), (k = r.current) == null || k.classList.add("hidden");
      try {
        if (typeof (d == null ? void 0 : d.loadMarkdownSource) == "function" && typeof (d == null ? void 0 : d.loadMarkdownRange) == "function") {
          const x = await d.loadMarkdownSource(n, i.signal);
          if (t) return;
          if (x != null && x.rawUrl) {
            await L(x);
            return;
          }
        }
      } catch {
      }
      try {
        const x = await be.loadMarkdownPayload(n);
        if (t) return;
        const { content: W, imagesBaseUrl: X } = ze(x);
        if (!W.trim()) {
          w("该任务暂无 Markdown 产物"), (D = r.current) == null || D.replaceChildren(), (P = r.current) == null || P.classList.add("hidden");
          return;
        }
        const { marked: K } = await he();
        if (t || !r.current) return;
        const { text: j, slots: G } = me(W, { bareLatex: !0 }), te = String(K.parse(j, { async: !1 })), ne = xe(te, G);
        se(r.current, ne, X, {
          resolveAssetUrl: oe
        }), f(ae(r.current)), (S = l.current) == null || S.call(l), w(G.length > 0 ? `正文已显示 · 正在渲染 ${G.length} 个公式…` : "");
        const le = G.length > 0 ? await we(te, G) : te;
        if (t || !r.current) return;
        const ce = se(r.current, le, X, {
          resolveAssetUrl: oe
        });
        f(ae(r.current)), p.current = !0, A(!0), (F = l.current) == null || F.call(l), w("");
        const ue = r.current.closest(".reader-notes-panel-body");
        b.current = ge(ce, {
          root: ue,
          protectedBaseUrl: X || r.current.ownerDocument.baseURI,
          fetchImage: fe,
          signal: i.signal,
          onObjectUrl: (J) => U.current.push(J),
          onProgress: ({ failed: J }) => {
            !t && J > 0 && w(`正文已加载 · ${J} 张图片不可用`);
          }
        });
      } catch (x) {
        if (t) return;
        w(x instanceof Error ? x.message : "Markdown 加载失败");
      }
    }
    async function L(V) {
      var J;
      const s = r.current;
      if (!s) return;
      const k = 262144, D = 8192, P = `${V.imagesBaseUrl || ""}`, S = s.closest(".reader-notes-panel-body");
      let F = new TextDecoder(), x = 0, W = `${V.etag || ""}`, X = Number.isFinite(Number(V.totalBytes)) ? Number(V.totalBytes) : null, K = "", j = !1;
      const G = 4, te = 4e3;
      let ne = 0;
      const le = () => {
        for (const y of h.current) y();
        h.current = [], C(), N.current = /* @__PURE__ */ new Map(), f([]);
      }, ce = async (y) => {
        const { marked: H } = await he();
        if (t || !r.current) return;
        const { text: Q, slots: Z } = me(y, { bareLatex: !0 }), re = String(H.parse(Q, { async: !1 })), de = Z.length > 0 ? await we(re, Z) : re;
        if (t || !r.current) return;
        const ie = s.ownerDocument.createElement("section");
        ie.className = "reader-markdown-chunk";
        const Ae = se(ie, de, P, {
          resolveAssetUrl: oe
        });
        s.appendChild(ie), s.classList.remove("hidden");
        const ke = ae(ie, N.current);
        ke.length && f((ee) => [...ee, ...ke]), e();
        const Oe = ge(Ae, {
          root: S,
          protectedBaseUrl: P || s.ownerDocument.baseURI,
          fetchImage: fe,
          signal: i.signal,
          onObjectUrl: (ee) => U.current.push(ee),
          onProgress: ({ failed: ee }) => {
            !t && ee > 0 && w(`正文已加载 · ${ee} 张图片不可用`);
          }
        });
        h.current.push(Oe);
      }, ue = async () => {
        B.current || !S || t || s.scrollHeight <= S.clientHeight * 2 || (R(!0), w("已加载部分 · 滚动或点击继续加载"), await new Promise((y) => {
          let H = !1, Q = null;
          const Z = (de) => {
            H || (H = !0, S.removeEventListener("scroll", re), Q && (clearTimeout(Q), Q = null), M.current = null, t || (R(!1), de && (ne = 0)), y());
          }, re = () => {
            (s.scrollHeight <= S.clientHeight * 2 || S.scrollTop + S.clientHeight >= s.scrollHeight - 800) && Z(!0);
          };
          M.current = () => Z(!0), S.addEventListener("scroll", re, { passive: !0 }), ne < G && (ne += 1, Q = setTimeout(() => Z(!1), te));
        }));
      };
      try {
        for (; !j && !t; ) {
          const y = await d.loadMarkdownRange(
            V.rawUrl,
            x,
            x + k - 1,
            W || void 0,
            i.signal
          );
          if (t) return;
          if (y.status === 404) {
            w("该任务暂无 Markdown 产物"), s.replaceChildren(), s.classList.add("hidden");
            return;
          }
          if (y.status === 200)
            s.replaceChildren(), le(), F = new TextDecoder(), K = F.decode(y.bytes, { stream: !1 }), j = !0;
          else if (y.status === 206) {
            if (W && y.etag && y.etag !== W) {
              s.replaceChildren(), le(), F = new TextDecoder(), K = "", x = 0, j = !1, W = y.etag;
              continue;
            }
            !W && y.etag && (W = y.etag), y.totalBytes != null && (X = y.totalBytes);
            const Q = y.rangeEnd != null ? y.rangeEnd + 1 : x + y.bytes.length;
            j = X != null ? Q >= X : y.bytes.length < k, K += F.decode(y.bytes, { stream: !j }), x = Q;
          } else
            throw new Error(`读取 Markdown 失败，请稍后重试。(${y.status})`);
          let H = ye(K, { minChars: D });
          for (; H && !t; ) {
            if (K = H.rest, await ce(H.complete), t) return;
            await ue(), H = ye(K, { minChars: D });
          }
          j && K.trim() && (await ce(K), K = "");
        }
        t || ($(), p.current = !0, A(!0), e(), w(""), c.current.trim() && ((J = l.current) == null || J.call(l)));
      } catch (y) {
        if (t || i.signal.aborted) return;
        w(y instanceof Error ? y.message : "Markdown 加载失败");
      }
    }
    return E(), () => {
      t = !0, i.abort(), I();
    };
  }, [a, n, o]), {
    contentRef: r,
    status: m,
    setStatus: w,
    outline: v,
    setOutline: f,
    outlineComplete: q,
    setOutlineComplete: A,
    outlineCompleteRef: p,
    pendingResume: O,
    rebuildOutline: $,
    renderAllRef: B,
    pendingAnchorRef: u,
    resumeCleanupRef: M
  };
}
const Me = 40, Ce = { resolveAssetUrl: oe };
function He(a, n, o, c) {
  const [l, r] = z(""), [m, w] = z([]), U = T(/* @__PURE__ */ new Map()), [b, N] = z(0);
  return Y(() => {
    const h = a.current;
    if (!c || !h) return;
    let M = !1;
    const B = new AbortController(), p = [], u = [], v = /* @__PURE__ */ new Map();
    U.current = v, h.replaceChildren(), r("正在排版…");
    const f = h.closest(".reader-notes-panel-body"), q = async (O, R) => {
      const { text: C, slots: I } = me(O, { bareLatex: !0 }), $ = R(C);
      return I.length > 0 ? we($, I) : $;
    }, A = async (O, R, C, I) => {
      if (R.kind === "figure") {
        const e = R.assetUrls.map((t) => `<img src="${Qe(t)}" alt="">`).join("");
        return se(O, e, "", Ce);
      }
      let $ = await q(Pe(R, C), I);
      return R.kind === "formula" && R.label && ($ += `<span class="reader-md-formula-label">${je(R.label)}</span>`), se(O, $, "", Ce);
    };
    return (async () => {
      try {
        const { marked: O } = await he(), R = (C) => String(O.parse(C, { async: !1 }));
        for (let C = 0; C < n.length; C += Me) {
          if (M) return;
          const I = h.ownerDocument.createDocumentFragment(), $ = [];
          for (const e of n.slice(C, C + Me)) {
            const t = h.ownerDocument.createElement("div");
            t.className = `reader-md-block is-${e.kind}`, t.dataset.mdBlock = e.key, t.dataset.mdPage = `${e.page}`, t.tabIndex = 0, t.setAttribute("role", "button"), t.setAttribute("aria-label", `跳到第 ${e.page} 页的这一块`);
            const i = o === "bilingual" && e.hasTranslation, d = i ? ["source", "translated"] : [o === "source" ? "source" : "translated"];
            for (const E of d) {
              const L = h.ownerDocument.createElement("div");
              if (L.className = i ? `reader-md-block-${E}` : "reader-md-block-body", $.push(...await A(L, e, E, R)), M) return;
              t.appendChild(L);
            }
            for (const E of e.itemIds) v.set(E, t);
            I.appendChild(t);
          }
          h.appendChild(I), h.classList.remove("hidden"), u.push(ge($, {
            root: f,
            // 受保护的判断要以 API 地址为准（它可能是局域网 IP，和静态页不同源）。
            protectedBaseUrl: oe("", "/api/v1/"),
            fetchImage: fe,
            signal: B.signal,
            onObjectUrl: (e) => p.push(e)
          })), await new Promise((e) => setTimeout(e, 0));
        }
        if (M) return;
        w(ae(h).filter((C) => {
          var I;
          return !((I = h.querySelector(`#${CSS.escape(C.id)}`)) != null && I.closest(".reader-md-block-source"));
        })), r(`${n.length} 块`), N((C) => C + 1);
      } catch (O) {
        M || r(O instanceof Error ? O.message : "Markdown 排版失败");
      }
    })(), () => {
      M = !0, B.abort();
      for (const O of u) O();
      for (const O of p)
        try {
          URL.revokeObjectURL(O);
        } catch {
        }
    };
  }, [n, o, c, a]), { status: l, outline: m, elementsRef: U, renderedRevision: b };
}
function Qe(a) {
  return a.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function je(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
const Xe = [
  { value: "translated", label: "译文" },
  { value: "source", label: "原文" },
  { value: "bilingual", label: "双语" }
];
function Ge({
  open: a,
  blocks: n,
  side: o = "right",
  regionHover: c,
  jumpToBlock: l,
  onClose: r
}) {
  const m = T(null), w = n.some((e) => e.hasTranslation), [U, b] = z(w ? "translated" : "source"), { status: N, outline: h, elementsRef: M, renderedRevision: B } = He(m, n, U, a), [p, u] = z(!1), [v, f] = z(""), q = T([]), [A, O] = z(0), [R, C] = z(-1);
  Y(() => {
    if (!c) return;
    let e = null;
    const t = () => {
      const { itemId: d, origin: E } = c.get(), L = d ? M.current.get(d) ?? null : null;
      L !== e && (e == null || e.classList.remove("is-linked"), e = L, L && (L.classList.add("is-linked"), E === "pdf" && typeof L.scrollIntoView == "function" && L.scrollIntoView({ block: "nearest", behavior: "smooth" })));
    };
    t();
    const i = c.subscribe(t);
    return () => {
      i(), e == null || e.classList.remove("is-linked");
    };
  }, [c, M, B]), Y(() => {
    const e = m.current;
    if (!e) return;
    const t = (s) => s instanceof Element ? s.closest("[data-md-block]") : null, i = (s) => {
      const k = t(s.target);
      c == null || c.set((k == null ? void 0 : k.dataset.mdBlock) ?? null, "markdown");
    }, d = () => c == null ? void 0 : c.set(null, "markdown"), E = (s) => {
      const k = s == null ? void 0 : s.dataset.mdBlock;
      k && (l == null || l(k));
    }, L = (s) => {
      var k;
      (k = e.ownerDocument.getSelection()) != null && k.toString() || s.target instanceof Element && s.target.closest("a[href]") || E(t(s.target));
    }, V = (s) => {
      if (s.key !== "Enter" && s.key !== " ") return;
      const k = t(s.target);
      !k || k !== s.target || (s.preventDefault(), E(k));
    };
    return e.addEventListener("mouseover", i), e.addEventListener("mouseleave", d), e.addEventListener("click", L), e.addEventListener("keydown", V), () => {
      e.removeEventListener("mouseover", i), e.removeEventListener("mouseleave", d), e.removeEventListener("click", L), e.removeEventListener("keydown", V);
    };
  }, [c, l]);
  const I = (e, t = !0) => {
    const i = q.current;
    if (i.forEach((L) => L.classList.remove("reader-markdown-search-hit-active")), i.length === 0) {
      C(-1);
      return;
    }
    const d = (e + i.length) % i.length, E = i[d];
    E.classList.add("reader-markdown-search-hit-active"), C(d), t && typeof E.scrollIntoView == "function" && E.scrollIntoView({ block: "center", behavior: "smooth" });
  }, $ = (e, t = !1) => {
    const i = m.current;
    if (!i) return;
    e.trim() || Re(i);
    const d = e.trim() ? Ie(i, e) : [];
    q.current = d, O(d.length), I(d.length > 0 ? 0 : -1, t);
  };
  return Y(() => {
    v.trim() && $(v);
  }, [B]), /* @__PURE__ */ _(
    Se,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${o}`,
      onClose: r,
      toolbar: /* @__PURE__ */ g("span", { className: "reader-notes-count", children: N || "已加载" }),
      children: [
        /* @__PURE__ */ _("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          w ? /* @__PURE__ */ g("div", { className: "reader-md-view-switch", role: "tablist", "aria-label": "显示原文还是译文", children: Xe.map((e) => /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": U === e.value,
              className: U === e.value ? "is-active" : void 0,
              onClick: () => b(e.value),
              children: e.label
            },
            e.value
          )) }) : null,
          /* @__PURE__ */ _("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ee, { size: 13, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: v,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (e) => {
                  f(e.target.value), $(e.target.value, !1);
                },
                onKeyDown: (e) => {
                  e.key !== "Enter" || A === 0 || (e.preventDefault(), I(R + (e.shiftKey ? -1 : 1)));
                }
              }
            ),
            v ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: A > 0 ? `${R + 1}/${A}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: A === 0,
                onClick: () => I(R - 1),
                children: /* @__PURE__ */ g(Le, { size: 13, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: A === 0,
                onClick: () => I(R + 1),
                children: /* @__PURE__ */ g(Ue, { size: 13, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": p,
              disabled: h.length === 0,
              onClick: () => u((e) => !e),
              children: [
                /* @__PURE__ */ g(Ne, { size: 13, "aria-hidden": !0 }),
                "目录",
                h.length > 0 ? ` ${h.length}` : ""
              ]
            }
          )
        ] }),
        p && h.length > 0 ? /* @__PURE__ */ g("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: h.map((e) => /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            style: { "--reader-md-outline-level": e.level - 1 },
            onClick: () => {
              var d, E, L;
              const t = (d = m.current) == null ? void 0 : d.querySelector(`#${CSS.escape(e.id)}`);
              (E = t == null ? void 0 : t.scrollIntoView) == null || E.call(t, { block: "start", behavior: "smooth" });
              const i = (L = t == null ? void 0 : t.closest("[data-md-block]")) == null ? void 0 : L.dataset.mdBlock;
              i && (l == null || l(i));
            },
            children: e.text
          },
          e.id
        )) }) : null,
        /* @__PURE__ */ g(
          "article",
          {
            ref: m,
            id: "reader-markdown-content",
            className: "reader-markdown-content reader-float-markdown-content is-blocks"
          }
        )
      ]
    }
  );
}
function st(a) {
  const n = De(), o = n == null ? void 0 : n.regions, c = $e(() => o ? Te(o) : null, [o]);
  return c && c.length > 0 ? /* @__PURE__ */ g(
    Ge,
    {
      open: a.open,
      blocks: c,
      side: a.side,
      regionHover: n == null ? void 0 : n.regionHover,
      jumpToBlock: n == null ? void 0 : n.jumpToBlock,
      onClose: a.onClose
    }
  ) : /* @__PURE__ */ g(Je, { ...a });
}
function Je({
  open: a,
  jobId: n,
  sourceOnly: o,
  side: c = "right",
  onClose: l
}) {
  var L, V;
  const r = T([]), m = T(""), w = T(() => {
  }), [U, b] = z(!1), [N, h] = z(""), [M, B] = z(0), [p, u] = z(-1), {
    contentRef: v,
    status: f,
    setStatus: q,
    outline: A,
    outlineComplete: O,
    setOutlineComplete: R,
    outlineCompleteRef: C,
    pendingResume: I,
    rebuildOutline: $,
    renderAllRef: e,
    pendingAnchorRef: t,
    resumeCleanupRef: i
  } = We({
    open: a,
    jobId: n,
    sourceOnly: o,
    searchQueryRef: m,
    reapplySearchRef: w
  }), d = (s, k = !0) => {
    const D = r.current;
    if (D.forEach((F) => F.classList.remove("reader-markdown-search-hit-active")), D.length === 0) {
      u(-1);
      return;
    }
    const P = (s + D.length) % D.length, S = D[P];
    S.classList.add("reader-markdown-search-hit-active"), u(P), k && typeof S.scrollIntoView == "function" && S.scrollIntoView({ block: "center", behavior: "smooth" });
  }, E = (s, k = !1) => {
    var S;
    const D = `${s || ""}`.trim();
    if (e.current = D.length > 0, e.current && ((S = i.current) == null || S.call(i)), !v.current) return;
    const P = Ie(v.current, s);
    r.current = P, B(P.length), d(P.length > 0 ? 0 : -1, k);
  };
  return w.current = () => E(m.current), /* @__PURE__ */ _(
    Se,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${c}`,
      onClose: l,
      toolbar: /* @__PURE__ */ g("span", { className: "reader-notes-count", children: f || "已加载" }),
      children: [
        /* @__PURE__ */ _("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          /* @__PURE__ */ _("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ee, { size: 13, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: N,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (s) => {
                  const k = s.target.value;
                  m.current = k, h(k), E(k, !1);
                },
                onKeyDown: (s) => {
                  s.key !== "Enter" || M === 0 || (s.preventDefault(), d(p + (s.shiftKey ? -1 : 1)));
                }
              }
            ),
            N ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: M > 0 ? `${p + 1}/${M}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: M === 0,
                onClick: () => d(p - 1),
                children: /* @__PURE__ */ g(Le, { size: 13, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: M === 0,
                onClick: () => d(p + 1),
                children: /* @__PURE__ */ g(Ue, { size: 13, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": U,
              disabled: A.length === 0,
              onClick: () => {
                $(), R(C.current), b((s) => !s);
              },
              children: [
                /* @__PURE__ */ g(Ne, { size: 13, "aria-hidden": !0 }),
                "目录",
                A.length > 0 ? ` ${A.length}` : ""
              ]
            }
          ),
          I ? /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: "reader-markdown-resume",
              onClick: () => {
                var s;
                return (s = i.current) == null ? void 0 : s.call(i);
              },
              children: "继续加载"
            }
          ) : null
        ] }),
        U && A.length > 0 ? /* @__PURE__ */ _("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: [
          O ? null : /* @__PURE__ */ g("p", { className: "reader-markdown-outline-note", children: "仅显示已加载内容，滚动可加载更多" }),
          A.map((s) => /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              style: { "--reader-md-outline-level": s.level - 1 },
              onClick: () => {
                var D, P;
                const k = [...((D = v.current) == null ? void 0 : D.querySelectorAll("h1, h2, h3, h4, h5, h6")) || []].find((S) => S.id === s.id);
                if (k && typeof k.scrollIntoView == "function") {
                  k.scrollIntoView({ block: "start", behavior: "smooth" });
                  return;
                }
                t.current = s.id, e.current = !0, (P = i.current) == null || P.call(i), q("正在加载目标章节…");
              },
              children: s.text
            },
            s.id
          ))
        ] }) : null,
        f && !((V = (L = v.current) == null ? void 0 : L.childNodes) != null && V.length) ? /* @__PURE__ */ g("p", { className: "reader-notes-empty", children: f }) : null,
        /* @__PURE__ */ g(
          "article",
          {
            ref: v,
            id: "reader-markdown-content",
            className: "reader-markdown-content reader-float-markdown-content"
          }
        )
      ]
    }
  );
}
export {
  st as ReaderMarkdownPanel,
  ae as buildMarkdownOutline,
  Re as clearMarkdownSearchHighlights,
  Ie as findMarkdownSearchTargets,
  Ve as isProtectedMarkdownAssetUrl,
  ge as startMarkdownImageLoading
};
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderMarkdownPanel-WrOsSG87.js
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderMarkdownPanel-WrOsSG87.js
//# sourceMappingURL=ReaderMarkdownPanel-WrOsSG87.js.map
========
//# sourceMappingURL=ReaderMarkdownPanel-jJNJOlH1.js.map
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderMarkdownPanel-jJNJOlH1.js
========
//# sourceMappingURL=ReaderMarkdownPanel-B0SOoQ9Z.js.map
>>>>>>>> feat/ask-opencode-default:frontend/packages/reader/dist/ReaderMarkdownPanel-B0SOoQ9Z.js

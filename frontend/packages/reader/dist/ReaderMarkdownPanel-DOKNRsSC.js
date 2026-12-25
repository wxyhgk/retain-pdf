import { jsxs as Q, jsx as g } from "react/jsx-runtime";
import { useRef as T, useState as z, useEffect as ee, useMemo as $e } from "react";
import { Search as Ee, ChevronUp as Le, ChevronDown as Ue, ListTree as Re } from "lucide-react";
import { R as Ie } from "./ReaderPanelShell-BtjqCMQJ.js";
import { l as be, m as he, n as se, o as oe, p as fe, q as De } from "./ReaderApp-kYsRFTt8.js";
import { e as me, m as xe, a as we } from "./markdown-math-B8jhIfTG.js";
import { n as ze } from "./markdown-payload-kK3ewW_I.js";
import { r as Pe, b as Te } from "./reader-blocks-DasBcCfQ.js";
const pe = "h1, h2, h3, h4, h5, h6, p, li, td, th, blockquote, pre";
function Ne(a) {
  a.querySelectorAll(".reader-markdown-search-hit, .reader-markdown-search-hit-active").forEach((n) => {
    n.classList.remove("reader-markdown-search-hit", "reader-markdown-search-hit-active");
  });
}
function Se(a, n) {
  Ne(a);
  const o = n.trim().toLocaleLowerCase();
  if (!o) return [];
  const l = [...a.querySelectorAll(pe)].filter((s) => [...s.children].some((m) => m.matches(pe)) ? !1 : (s.textContent || "").toLocaleLowerCase().includes(o));
  return l.forEach((s) => s.classList.add("reader-markdown-search-hit")), l;
}
function Be(a) {
  return a.normalize("NFKC").trim().toLocaleLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
}
function ae(a, n = /* @__PURE__ */ new Map()) {
  return [...a.querySelectorAll("h1, h2, h3, h4, h5, h6")].flatMap((o) => {
    const c = (o.textContent || "").replace(/\s+/g, " ").trim();
    if (!c) return [];
    const l = Be(c), s = (n.get(l) || 0) + 1;
    n.set(l, s);
    const m = s === 1 ? `reader-md-${l}` : `reader-md-${l}-${s}`;
    return o.id = m, [{ id: m, level: Number(o.tagName.slice(1)), text: c }];
  });
}
function Ve(a, n = "http://localhost/") {
  var o;
  if (/^mock:\/\//i.test(a)) return !0;
  try {
    const c = ((o = globalThis.location) == null ? void 0 : o.href) || "http://localhost/", l = new URL(n, c), s = new URL(a, l);
    if (!/\/api\/v1\/jobs\/[^/]+\/(?:markdown|files\/output\/ocr)\/images\//.test(s.pathname)) return !1;
    if (!/^[a-z][a-z\d+.-]*:/i.test(a)) return !0;
    const m = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(s.hostname);
    return s.origin === l.origin || m;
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
  let o = !1, c = 0, l = 0, s = 0;
  const m = [], k = [], A = /* @__PURE__ */ new Set(), L = (u, p) => {
    const f = u.ownerDocument.createElement("span");
    f.className = "reader-markdown-image-missing", f.textContent = p, f.title = u.getAttribute("data-reader-md-src") || "", u.replaceWith(f);
  };
  for (const u of a) {
    const p = u.getAttribute("data-reader-md-src") || "", f = u.ownerDocument.baseURI || "http://localhost/";
    Ve(p, n.protectedBaseUrl || f) ? k.push(u) : qe(p, f) ? u.src = p : L(u, "[图片地址不可用]");
  }
  const O = () => {
    var u;
    return (u = n.onProgress) == null ? void 0 : u.call(n, { failed: s, loaded: l, total: k.length });
  }, h = () => {
    if (!o)
      for (; c < 4 && m.length > 0; ) {
        const u = m.shift();
        if (!(u != null && u.isConnected)) continue;
        c += 1;
        const p = u.getAttribute("data-reader-md-src") || "";
        n.fetchImage(p, n.signal ? { signal: n.signal } : void 0).then(async (f) => {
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
          o || !u.isConnected || (s += 1, L(u, "[图片暂不可用]"));
        }).finally(() => {
          c -= 1, o || (O(), h());
        });
      }
  }, M = (u) => {
    o || A.has(u) || (A.add(u), m.push(u), h());
  }, B = globalThis.IntersectionObserver;
  let b = null;
  return B && k.length > 0 ? (b = new B((u) => {
    u.forEach((p) => {
      if (!p.isIntersecting) return;
      const f = p.target;
      b == null || b.unobserve(f), M(f);
    });
  }, { root: n.root || null, rootMargin: "600px 0px" }), k.forEach((u) => b == null ? void 0 : b.observe(u))) : k.forEach(M), O(), () => {
    o = !0, m.length = 0, b == null || b.disconnect();
  };
}
function Ke(a, n) {
  let o = n;
  for (; o < a.length; ) {
    const c = a.indexOf(`
`, o), l = c === -1 ? a.length : c, s = a.slice(o, l).trim();
    if (s !== "") return s;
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
  const l = o ? ve(o) : null, s = ve(c);
  return l != null && l === s;
}
function Me(a, { minChars: n = 16384 } = {}) {
  if (!a) return null;
  let o = "", c = null, l = 0;
  const s = a.length;
  for (; l < s; ) {
    const m = a.indexOf(`
`, l), k = m === -1 ? s : m, L = a.slice(l, k).trim(), O = L.match(/^(`{3,}|~{3,})/);
    if (O) {
      const h = O[1][0];
      o ? o === h && (o = "") : o = h;
    }
    if (!o && L === "") {
      const h = m === -1 ? s : m + 1;
      if (h >= n && !Fe(a, h, c))
        return { complete: a.slice(0, h), rest: a.slice(h) };
    } else L !== "" && (c = L);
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
  const s = T(null), [m, k] = z("尚未加载"), A = T([]), L = T(null), O = T(/* @__PURE__ */ new Map()), h = T([]), M = T(null), B = T(!1), b = T(!1), u = T(null), [p, f] = z([]), [q, N] = z(!1), [S, U] = z(!1), y = () => {
    for (const t of A.current)
      try {
        URL.revokeObjectURL(t);
      } catch {
      }
    A.current = [];
  }, R = () => {
    var t, i;
    (t = L.current) == null || t.call(L), L.current = null;
    for (const d of h.current) d();
    h.current = [], (i = M.current) == null || i.call(M), M.current = null, y();
  }, $ = () => {
    const t = s.current;
    t && (O.current = /* @__PURE__ */ new Map(), f(ae(t, O.current)));
  }, e = () => {
    const t = u.current, i = s.current;
    if (!t || !i) return;
    const d = [...i.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((C) => C.id === t);
    d && (u.current = null, typeof d.scrollIntoView == "function" && d.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  return ee(() => () => {
    var t;
    (t = L.current) == null || t.call(L), y();
  }, []), ee(() => {
    if (!a) {
      R(), f([]), b.current = !1, N(!1);
      return;
    }
    let t = !1;
    R(), O.current = /* @__PURE__ */ new Map(), b.current = !1, N(!1), f([]), B.current = !1, u.current = null, U(!1);
    const i = new AbortController(), d = be;
    async function C() {
      var r, w, D, P, I, _;
      const V = n.startsWith("doc:");
      if (!n || V) {
        k(!n && o ? "源文档阅读不提供 Markdown 产物" : "该任务暂无 Markdown 产物"), s.current && (s.current.replaceChildren(), s.current.classList.add("hidden"));
        return;
      }
      k("正在加载 Markdown…"), (r = s.current) == null || r.replaceChildren(), (w = s.current) == null || w.classList.add("hidden");
      try {
        if (typeof (d == null ? void 0 : d.loadMarkdownSource) == "function" && typeof (d == null ? void 0 : d.loadMarkdownRange) == "function") {
          const x = await d.loadMarkdownSource(n, i.signal);
          if (t) return;
          if (x != null && x.rawUrl) {
            await E(x);
            return;
          }
        }
      } catch {
      }
      try {
        const x = await be.loadMarkdownPayload(n);
        if (t) return;
        const { content: F, imagesBaseUrl: X } = ze(x);
        if (!F.trim()) {
          k("该任务暂无 Markdown 产物"), (D = s.current) == null || D.replaceChildren(), (P = s.current) == null || P.classList.add("hidden");
          return;
        }
        const { marked: K } = await he();
        if (t || !s.current) return;
        const { text: j, slots: G } = me(F, { bareLatex: !0 }), te = String(K.parse(j, { async: !1 })), ne = xe(te, G);
        se(s.current, ne, X, {
          resolveAssetUrl: oe
        }), f(ae(s.current)), (I = l.current) == null || I.call(l), k(G.length > 0 ? `正文已显示 · 正在渲染 ${G.length} 个公式…` : "");
        const ce = G.length > 0 ? await we(te, G) : te;
        if (t || !s.current) return;
        const le = se(s.current, ce, X, {
          resolveAssetUrl: oe
        });
        f(ae(s.current)), b.current = !0, N(!0), (_ = l.current) == null || _.call(l), k("");
        const ue = s.current.closest(".reader-notes-panel-body");
        L.current = ge(le, {
          root: ue,
          protectedBaseUrl: X || s.current.ownerDocument.baseURI,
          fetchImage: fe,
          signal: i.signal,
          onObjectUrl: (J) => A.current.push(J),
          onProgress: ({ failed: J }) => {
            !t && J > 0 && k(`正文已加载 · ${J} 张图片不可用`);
          }
        });
      } catch (x) {
        if (t) return;
        k(x instanceof Error ? x.message : "Markdown 加载失败");
      }
    }
    async function E(V) {
      var J;
      const r = s.current;
      if (!r) return;
      const w = 262144, D = 8192, P = `${V.imagesBaseUrl || ""}`, I = r.closest(".reader-notes-panel-body");
      let _ = new TextDecoder(), x = 0, F = `${V.etag || ""}`, X = Number.isFinite(Number(V.totalBytes)) ? Number(V.totalBytes) : null, K = "", j = !1;
      const G = 4, te = 4e3;
      let ne = 0;
      const ce = () => {
        for (const v of h.current) v();
        h.current = [], y(), O.current = /* @__PURE__ */ new Map(), f([]);
      }, le = async (v) => {
        const { marked: W } = await he();
        if (t || !s.current) return;
        const { text: H, slots: Y } = me(v, { bareLatex: !0 }), re = String(W.parse(H, { async: !1 })), de = Y.length > 0 ? await we(re, Y) : re;
        if (t || !s.current) return;
        const ie = r.ownerDocument.createElement("section");
        ie.className = "reader-markdown-chunk";
        const Ae = se(ie, de, P, {
          resolveAssetUrl: oe
        });
        r.appendChild(ie), r.classList.remove("hidden");
        const ke = ae(ie, O.current);
        ke.length && f((Z) => [...Z, ...ke]), e();
        const Oe = ge(Ae, {
          root: I,
          protectedBaseUrl: P || r.ownerDocument.baseURI,
          fetchImage: fe,
          signal: i.signal,
          onObjectUrl: (Z) => A.current.push(Z),
          onProgress: ({ failed: Z }) => {
            !t && Z > 0 && k(`正文已加载 · ${Z} 张图片不可用`);
          }
        });
        h.current.push(Oe);
      }, ue = async () => {
        B.current || !I || t || r.scrollHeight <= I.clientHeight * 2 || (U(!0), k("已加载部分 · 滚动或点击继续加载"), await new Promise((v) => {
          let W = !1, H = null;
          const Y = (de) => {
            W || (W = !0, I.removeEventListener("scroll", re), H && (clearTimeout(H), H = null), M.current = null, t || (U(!1), de && (ne = 0)), v());
          }, re = () => {
            (r.scrollHeight <= I.clientHeight * 2 || I.scrollTop + I.clientHeight >= r.scrollHeight - 800) && Y(!0);
          };
          M.current = () => Y(!0), I.addEventListener("scroll", re, { passive: !0 }), ne < G && (ne += 1, H = setTimeout(() => Y(!1), te));
        }));
      };
      try {
        for (; !j && !t; ) {
          const v = await d.loadMarkdownRange(
            V.rawUrl,
            x,
            x + w - 1,
            F || void 0,
            i.signal
          );
          if (t) return;
          if (v.status === 404) {
            k("该任务暂无 Markdown 产物"), r.replaceChildren(), r.classList.add("hidden");
            return;
          }
          if (v.status === 200)
            r.replaceChildren(), ce(), _ = new TextDecoder(), K = _.decode(v.bytes, { stream: !1 }), j = !0;
          else if (v.status === 206) {
            if (F && v.etag && v.etag !== F) {
              r.replaceChildren(), ce(), _ = new TextDecoder(), K = "", x = 0, j = !1, F = v.etag;
              continue;
            }
            !F && v.etag && (F = v.etag), v.totalBytes != null && (X = v.totalBytes);
            const H = v.rangeEnd != null ? v.rangeEnd + 1 : x + v.bytes.length;
            j = X != null ? H >= X : v.bytes.length < w, K += _.decode(v.bytes, { stream: !j }), x = H;
          } else
            throw new Error(`读取 Markdown 失败，请稍后重试。(${v.status})`);
          let W = Me(K, { minChars: D });
          for (; W && !t; ) {
            if (K = W.rest, await le(W.complete), t) return;
            await ue(), W = Me(K, { minChars: D });
          }
          j && K.trim() && (await le(K), K = "");
        }
        t || ($(), b.current = !0, N(!0), e(), k(""), c.current.trim() && ((J = l.current) == null || J.call(l)));
      } catch (v) {
        if (t || i.signal.aborted) return;
        k(v instanceof Error ? v.message : "Markdown 加载失败");
      }
    }
    return C(), () => {
      t = !0, i.abort(), R();
    };
  }, [a, n, o]), {
    contentRef: s,
    status: m,
    setStatus: k,
    outline: p,
    setOutline: f,
    outlineComplete: q,
    setOutlineComplete: N,
    outlineCompleteRef: b,
    pendingResume: S,
    rebuildOutline: $,
    renderAllRef: B,
    pendingAnchorRef: u,
    resumeCleanupRef: M
  };
}
const ye = 40, Ce = { resolveAssetUrl: oe };
function He(a, n, o, c) {
  const [l, s] = z(""), [m, k] = z([]), A = T(/* @__PURE__ */ new Map()), [L, O] = z(0);
  return ee(() => {
    const h = a.current;
    if (!c || !h) return;
    let M = !1;
    const B = new AbortController(), b = [], u = [], p = /* @__PURE__ */ new Map();
    A.current = p, h.replaceChildren(), s("正在排版…");
    const f = h.closest(".reader-notes-panel-body"), q = async (S, U) => {
      const { text: y, slots: R } = me(S, { bareLatex: !0 }), $ = U(y);
      return R.length > 0 ? we($, R) : $;
    }, N = async (S, U, y, R) => {
      if (U.kind === "figure") {
        const e = U.assetUrls.map((t) => `<img src="${Qe(t)}" alt="">`).join("");
        return se(S, e, "", Ce);
      }
      let $ = await q(Pe(U, y), R);
      return U.kind === "formula" && U.label && ($ += `<span class="reader-md-formula-label">${je(U.label)}</span>`), se(S, $, "", Ce);
    };
    return (async () => {
      try {
        const { marked: S } = await he(), U = (y) => String(S.parse(y, { async: !1 }));
        for (let y = 0; y < n.length; y += ye) {
          if (M) return;
          const R = h.ownerDocument.createDocumentFragment(), $ = [];
          for (const e of n.slice(y, y + ye)) {
            const t = h.ownerDocument.createElement("div");
            t.className = `reader-md-block is-${e.kind}`, t.dataset.mdBlock = e.key, t.dataset.mdPage = `${e.page}`, t.tabIndex = 0, t.setAttribute("role", "button"), t.setAttribute("aria-label", `跳到第 ${e.page} 页的这一块`);
            const i = o === "bilingual" && e.hasTranslation, d = i ? ["source", "translated"] : [o === "source" ? "source" : "translated"];
            for (const C of d) {
              const E = h.ownerDocument.createElement("div");
              if (E.className = i ? `reader-md-block-${C}` : "reader-md-block-body", $.push(...await N(E, e, C, U)), M) return;
              t.appendChild(E);
            }
            for (const C of e.itemIds) p.set(C, t);
            R.appendChild(t);
          }
          h.appendChild(R), h.classList.remove("hidden"), u.push(ge($, {
            root: f,
            // 受保护的判断要以 API 地址为准（它可能是局域网 IP，和静态页不同源）。
            protectedBaseUrl: oe("", "/api/v1/"),
            fetchImage: fe,
            signal: B.signal,
            onObjectUrl: (e) => b.push(e)
          })), await new Promise((e) => setTimeout(e, 0));
        }
        if (M) return;
        k(ae(h).filter((y) => {
          var R;
          return !((R = h.querySelector(`#${CSS.escape(y.id)}`)) != null && R.closest(".reader-md-block-source"));
        })), s(`${n.length} 块`), O((y) => y + 1);
      } catch (S) {
        M || s(S instanceof Error ? S.message : "Markdown 排版失败");
      }
    })(), () => {
      M = !0, B.abort();
      for (const S of u) S();
      for (const S of b)
        try {
          URL.revokeObjectURL(S);
        } catch {
        }
    };
  }, [n, o, c, a]), { status: l, outline: m, elementsRef: A, renderedRevision: L };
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
  onClose: s
}) {
  const m = T(null), k = n.some((e) => e.hasTranslation), [A, L] = z(k ? "translated" : "source"), { status: O, outline: h, elementsRef: M, renderedRevision: B } = He(m, n, A, a), [b, u] = z(!1), [p, f] = z(""), q = T([]), [N, S] = z(0), [U, y] = z(-1);
  ee(() => {
    if (!c) return;
    let e = null;
    const t = () => {
      const { itemId: d, origin: C } = c.get(), E = d ? M.current.get(d) ?? null : null;
      E !== e && (e == null || e.classList.remove("is-linked"), e = E, E && (E.classList.add("is-linked"), C === "pdf" && typeof E.scrollIntoView == "function" && E.scrollIntoView({ block: "nearest", behavior: "smooth" })));
    };
    t();
    const i = c.subscribe(t);
    return () => {
      i(), e == null || e.classList.remove("is-linked");
    };
  }, [c, M, B]), ee(() => {
    const e = m.current;
    if (!e) return;
    const t = (r) => r instanceof Element ? r.closest("[data-md-block]") : null, i = (r) => {
      const w = t(r.target);
      c == null || c.set((w == null ? void 0 : w.dataset.mdBlock) ?? null, "markdown");
    }, d = () => c == null ? void 0 : c.set(null, "markdown"), C = (r) => {
      const w = r == null ? void 0 : r.dataset.mdBlock;
      w && (l == null || l(w));
    }, E = (r) => {
      var w;
      (w = e.ownerDocument.getSelection()) != null && w.toString() || r.target instanceof Element && r.target.closest("a[href]") || C(t(r.target));
    }, V = (r) => {
      if (r.key !== "Enter" && r.key !== " ") return;
      const w = t(r.target);
      !w || w !== r.target || (r.preventDefault(), C(w));
    };
    return e.addEventListener("mouseover", i), e.addEventListener("mouseleave", d), e.addEventListener("click", E), e.addEventListener("keydown", V), () => {
      e.removeEventListener("mouseover", i), e.removeEventListener("mouseleave", d), e.removeEventListener("click", E), e.removeEventListener("keydown", V);
    };
  }, [c, l]);
  const R = (e, t = !0) => {
    const i = q.current;
    if (i.forEach((E) => E.classList.remove("reader-markdown-search-hit-active")), i.length === 0) {
      y(-1);
      return;
    }
    const d = (e + i.length) % i.length, C = i[d];
    C.classList.add("reader-markdown-search-hit-active"), y(d), t && typeof C.scrollIntoView == "function" && C.scrollIntoView({ block: "center", behavior: "smooth" });
  }, $ = (e, t = !1) => {
    const i = m.current;
    if (!i) return;
    e.trim() || Ne(i);
    const d = e.trim() ? Se(i, e) : [];
    q.current = d, S(d.length), R(d.length > 0 ? 0 : -1, t);
  };
  return ee(() => {
    p.trim() && $(p);
  }, [B]), /* @__PURE__ */ Q(
    Ie,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${o}`,
      onClose: s,
      toolbar: /* @__PURE__ */ g("span", { className: "reader-notes-count", children: O || "已加载" }),
      children: [
        /* @__PURE__ */ Q("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          k ? /* @__PURE__ */ g("div", { className: "reader-md-view-switch", role: "tablist", "aria-label": "显示原文还是译文", children: Xe.map((e) => /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": A === e.value,
              className: A === e.value ? "is-active" : void 0,
              onClick: () => L(e.value),
              children: e.label
            },
            e.value
          )) }) : null,
          /* @__PURE__ */ Q("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ee, { size: 13, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: p,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (e) => {
                  f(e.target.value), $(e.target.value, !1);
                },
                onKeyDown: (e) => {
                  e.key !== "Enter" || N === 0 || (e.preventDefault(), R(U + (e.shiftKey ? -1 : 1)));
                }
              }
            ),
            p ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: N > 0 ? `${U + 1}/${N}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: N === 0,
                onClick: () => R(U - 1),
                children: /* @__PURE__ */ g(Le, { size: 13, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: N === 0,
                onClick: () => R(U + 1),
                children: /* @__PURE__ */ g(Ue, { size: 13, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ Q(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": b,
              disabled: h.length === 0,
              onClick: () => u((e) => !e),
              children: [
                /* @__PURE__ */ g(Re, { size: 13, "aria-hidden": !0 }),
                "目录",
                h.length > 0 ? ` ${h.length}` : ""
              ]
            }
          )
        ] }),
        b && h.length > 0 ? /* @__PURE__ */ g("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: h.map((e) => /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            style: { "--reader-md-outline-level": e.level - 1 },
            onClick: () => {
              var d, C, E;
              const t = (d = m.current) == null ? void 0 : d.querySelector(`#${CSS.escape(e.id)}`);
              (C = t == null ? void 0 : t.scrollIntoView) == null || C.call(t, { block: "start", behavior: "smooth" });
              const i = (E = t == null ? void 0 : t.closest("[data-md-block]")) == null ? void 0 : E.dataset.mdBlock;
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
function ot(a) {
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
  var E, V;
  const s = T([]), m = T(""), k = T(() => {
  }), [A, L] = z(!1), [O, h] = z(""), [M, B] = z(0), [b, u] = z(-1), {
    contentRef: p,
    status: f,
    setStatus: q,
    outline: N,
    outlineComplete: S,
    setOutlineComplete: U,
    outlineCompleteRef: y,
    pendingResume: R,
    rebuildOutline: $,
    renderAllRef: e,
    pendingAnchorRef: t,
    resumeCleanupRef: i
  } = We({
    open: a,
    jobId: n,
    sourceOnly: o,
    searchQueryRef: m,
    reapplySearchRef: k
  }), d = (r, w = !0) => {
    const D = s.current;
    if (D.forEach((_) => _.classList.remove("reader-markdown-search-hit-active")), D.length === 0) {
      u(-1);
      return;
    }
    const P = (r + D.length) % D.length, I = D[P];
    I.classList.add("reader-markdown-search-hit-active"), u(P), w && typeof I.scrollIntoView == "function" && I.scrollIntoView({ block: "center", behavior: "smooth" });
  }, C = (r, w = !1) => {
    var I;
    const D = `${r || ""}`.trim();
    if (e.current = D.length > 0, e.current && ((I = i.current) == null || I.call(i)), !p.current) return;
    const P = Se(p.current, r);
    s.current = P, B(P.length), d(P.length > 0 ? 0 : -1, w);
  };
  return k.current = () => C(m.current), /* @__PURE__ */ Q(
    Ie,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${c}`,
      onClose: l,
      toolbar: /* @__PURE__ */ g("span", { className: "reader-notes-count", children: f || "已加载" }),
      children: [
        /* @__PURE__ */ Q("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          /* @__PURE__ */ Q("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ee, { size: 13, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: O,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (r) => {
                  const w = r.target.value;
                  m.current = w, h(w), C(w, !1);
                },
                onKeyDown: (r) => {
                  r.key !== "Enter" || M === 0 || (r.preventDefault(), d(b + (r.shiftKey ? -1 : 1)));
                }
              }
            ),
            O ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: M > 0 ? `${b + 1}/${M}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: M === 0,
                onClick: () => d(b - 1),
                children: /* @__PURE__ */ g(Le, { size: 13, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: M === 0,
                onClick: () => d(b + 1),
                children: /* @__PURE__ */ g(Ue, { size: 13, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ Q(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": A,
              disabled: N.length === 0,
              onClick: () => {
                $(), U(y.current), L((r) => !r);
              },
              children: [
                /* @__PURE__ */ g(Re, { size: 13, "aria-hidden": !0 }),
                "目录",
                N.length > 0 ? ` ${N.length}` : ""
              ]
            }
          ),
          R ? /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: "reader-markdown-resume",
              onClick: () => {
                var r;
                return (r = i.current) == null ? void 0 : r.call(i);
              },
              children: "继续加载"
            }
          ) : null
        ] }),
        A && N.length > 0 ? /* @__PURE__ */ Q("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: [
          S ? null : /* @__PURE__ */ g("p", { className: "reader-markdown-outline-note", children: "仅显示已加载内容，滚动可加载更多" }),
          N.map((r) => /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              style: { "--reader-md-outline-level": r.level - 1 },
              onClick: () => {
                var D, P;
                const w = [...((D = p.current) == null ? void 0 : D.querySelectorAll("h1, h2, h3, h4, h5, h6")) || []].find((I) => I.id === r.id);
                if (w && typeof w.scrollIntoView == "function") {
                  w.scrollIntoView({ block: "start", behavior: "smooth" });
                  return;
                }
                t.current = r.id, e.current = !0, (P = i.current) == null || P.call(i), q("正在加载目标章节…");
              },
              children: r.text
            },
            r.id
          ))
        ] }) : null,
        f && !((V = (E = p.current) == null ? void 0 : E.childNodes) != null && V.length) ? /* @__PURE__ */ g("p", { className: "reader-notes-empty", children: f }) : null,
        /* @__PURE__ */ g(
          "article",
          {
            ref: p,
            id: "reader-markdown-content",
            className: "reader-markdown-content reader-float-markdown-content"
          }
        )
      ]
    }
  );
}
export {
  ot as ReaderMarkdownPanel,
  ae as buildMarkdownOutline,
  Ne as clearMarkdownSearchHighlights,
  Se as findMarkdownSearchTargets,
  Ve as isProtectedMarkdownAssetUrl,
  ge as startMarkdownImageLoading
};
//# sourceMappingURL=ReaderMarkdownPanel-DOKNRsSC.js.map

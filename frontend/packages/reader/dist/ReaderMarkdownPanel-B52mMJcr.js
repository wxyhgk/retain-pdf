import { jsx as g, jsxs as F, Fragment as Le } from "react/jsx-runtime";
import { useRef as T, useState as B, useEffect as te, useMemo as xe } from "react";
import { SearchIcon as Ie, ITEM_ICON as X, UpIcon as Ue, DownIcon as Re, OutlineIcon as Ne } from "@retainpdf/icons";
import { R as Se } from "./ReaderPanelShell-BtjqCMQJ.js";
import { y as pe, z as fe, A as oe, B as ce, C as me, D as Be } from "./ReaderApp-CDQohrio.js";
import { e as we, m as Pe, a as ge } from "./markdown-math-B8jhIfTG.js";
import { n as Te } from "./markdown-payload-kK3ewW_I.js";
import { r as Ve, b as qe } from "./reader-blocks-DasBcCfQ.js";
const ve = "h1, h2, h3, h4, h5, h6, p, li, td, th, blockquote, pre";
function Oe(a) {
  a.querySelectorAll(".reader-markdown-search-hit, .reader-markdown-search-hit-active").forEach((n) => {
    n.classList.remove("reader-markdown-search-hit", "reader-markdown-search-hit-active");
  });
}
function Ae(a, n) {
  Oe(a);
  const o = n.trim().toLocaleLowerCase();
  if (!o) return [];
  const l = [...a.querySelectorAll(ve)].filter((s) => [...s.children].some((m) => m.matches(ve)) ? !1 : (s.textContent || "").toLocaleLowerCase().includes(o));
  return l.forEach((s) => s.classList.add("reader-markdown-search-hit")), l;
}
function _e(a) {
  return a.normalize("NFKC").trim().toLocaleLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
}
function se(a, n = /* @__PURE__ */ new Map()) {
  return [...a.querySelectorAll("h1, h2, h3, h4, h5, h6")].flatMap((o) => {
    const c = (o.textContent || "").replace(/\s+/g, " ").trim();
    if (!c) return [];
    const l = _e(c), s = (n.get(l) || 0) + 1;
    n.set(l, s);
    const m = s === 1 ? `reader-md-${l}` : `reader-md-${l}-${s}`;
    return o.id = m, [{ id: m, level: Number(o.tagName.slice(1)), text: c }];
  });
}
function ze(a, n = "http://localhost/") {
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
function Fe(a, n) {
  if (/^data:image\//i.test(a) || /^blob:/i.test(a)) return !0;
  try {
    const o = new URL(a, n);
    return o.protocol === "http:" || o.protocol === "https:";
  } catch {
    return !1;
  }
}
function ke(a, n) {
  let o = !1, c = 0, l = 0, s = 0;
  const m = [], k = [], A = /* @__PURE__ */ new Set(), L = (u, p) => {
    const h = u.ownerDocument.createElement("span");
    h.className = "reader-markdown-image-missing", h.textContent = p, h.title = u.getAttribute("data-reader-md-src") || "", u.replaceWith(h);
  };
  for (const u of a) {
    const p = u.getAttribute("data-reader-md-src") || "", h = u.ownerDocument.baseURI || "http://localhost/";
    ze(p, n.protectedBaseUrl || h) ? k.push(u) : Fe(p, h) ? u.src = p : L(u, "[图片地址不可用]");
  }
  const R = () => {
    var u;
    return (u = n.onProgress) == null ? void 0 : u.call(n, { failed: s, loaded: l, total: k.length });
  }, f = () => {
    if (!o)
      for (; c < 4 && m.length > 0; ) {
        const u = m.shift();
        if (!(u != null && u.isConnected)) continue;
        c += 1;
        const p = u.getAttribute("data-reader-md-src") || "";
        n.fetchImage(p, n.signal ? { signal: n.signal } : void 0).then(async (h) => {
          if (!(h != null && h.ok)) throw new Error(`HTTP ${(h == null ? void 0 : h.status) || 0}`);
          const _ = URL.createObjectURL(await h.blob());
          if (o || !u.isConnected) {
            try {
              URL.revokeObjectURL(_);
            } catch {
            }
            return;
          }
          n.onObjectUrl(_), u.src = _, l += 1;
        }).catch(() => {
          o || !u.isConnected || (s += 1, L(u, "[图片暂不可用]"));
        }).finally(() => {
          c -= 1, o || (R(), f());
        });
      }
  }, M = (u) => {
    o || A.has(u) || (A.add(u), m.push(u), f());
  }, V = globalThis.IntersectionObserver;
  let b = null;
  return V && k.length > 0 ? (b = new V((u) => {
    u.forEach((p) => {
      if (!p.isIntersecting) return;
      const h = p.target;
      b == null || b.unobserve(h), M(h);
    });
  }, { root: n.root || null, rootMargin: "600px 0px" }), k.forEach((u) => b == null ? void 0 : b.observe(u))) : k.forEach(M), R(), () => {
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
const We = /^\s{0,3}\[[^\]]+\]:/;
function Me(a) {
  const n = a.match(/^(?:([-*+])|(\d+)([.)]))\s+/);
  return n ? n[1] ? `ul:${n[1]}` : `ol:${n[3]}` : null;
}
function He(a, n, o) {
  const c = Ke(a, n);
  if (!c) return !1;
  if (We.test(c)) return !0;
  const l = o ? Me(o) : null, s = Me(c);
  return l != null && l === s;
}
function ye(a, { minChars: n = 16384 } = {}) {
  if (!a) return null;
  let o = "", c = null, l = 0;
  const s = a.length;
  for (; l < s; ) {
    const m = a.indexOf(`
`, l), k = m === -1 ? s : m, L = a.slice(l, k).trim(), R = L.match(/^(`{3,}|~{3,})/);
    if (R) {
      const f = R[1][0];
      o ? o === f && (o = "") : o = f;
    }
    if (!o && L === "") {
      const f = m === -1 ? s : m + 1;
      if (f >= n && !He(a, f, c))
        return { complete: a.slice(0, f), rest: a.slice(f) };
    } else L !== "" && (c = L);
    if (m === -1) break;
    l = m + 1;
  }
  return null;
}
function Qe({
  open: a,
  jobId: n,
  sourceOnly: o,
  searchQueryRef: c,
  reapplySearchRef: l
}) {
  const s = T(null), [m, k] = B("尚未加载"), A = T([]), L = T(null), R = T(/* @__PURE__ */ new Map()), f = T([]), M = T(null), V = T(!1), b = T(!1), u = T(null), [p, h] = B([]), [_, S] = B(!1), [O, I] = B(!1), y = () => {
    for (const t of A.current)
      try {
        URL.revokeObjectURL(t);
      } catch {
      }
    A.current = [];
  }, U = () => {
    var t, i;
    (t = L.current) == null || t.call(L), L.current = null;
    for (const d of f.current) d();
    f.current = [], (i = M.current) == null || i.call(M), M.current = null, y();
  }, $ = () => {
    const t = s.current;
    t && (R.current = /* @__PURE__ */ new Map(), h(se(t, R.current)));
  }, e = () => {
    const t = u.current, i = s.current;
    if (!t || !i) return;
    const d = [...i.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((C) => C.id === t);
    d && (u.current = null, typeof d.scrollIntoView == "function" && d.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  return te(() => () => {
    var t;
    (t = L.current) == null || t.call(L), y();
  }, []), te(() => {
    if (!a) {
      U(), h([]), b.current = !1, S(!1);
      return;
    }
    let t = !1;
    U(), R.current = /* @__PURE__ */ new Map(), b.current = !1, S(!1), h([]), V.current = !1, u.current = null, I(!1);
    const i = new AbortController(), d = pe;
    async function C() {
      var r, w, D, P, N, K;
      const q = n.startsWith("doc:");
      if (!n || q) {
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
        const x = await pe.loadMarkdownPayload(n);
        if (t) return;
        const { content: W, imagesBaseUrl: G } = Te(x);
        if (!W.trim()) {
          k("该任务暂无 Markdown 产物"), (D = s.current) == null || D.replaceChildren(), (P = s.current) == null || P.classList.add("hidden");
          return;
        }
        const { marked: z } = await fe();
        if (t || !s.current) return;
        const { text: j, slots: J } = we(W, { bareLatex: !0 }), ne = String(z.parse(j, { async: !1 })), re = Pe(ne, J);
        oe(s.current, re, G, {
          resolveAssetUrl: ce
        }), h(se(s.current)), (N = l.current) == null || N.call(l), k(J.length > 0 ? `正文已显示 · 正在渲染 ${J.length} 个公式…` : "");
        const le = J.length > 0 ? await ge(ne, J) : ne;
        if (t || !s.current) return;
        const ie = oe(s.current, le, G, {
          resolveAssetUrl: ce
        });
        h(se(s.current)), b.current = !0, S(!0), (K = l.current) == null || K.call(l), k("");
        const de = s.current.closest(".reader-notes-panel-body");
        L.current = ke(ie, {
          root: de,
          protectedBaseUrl: G || s.current.ownerDocument.baseURI,
          fetchImage: me,
          signal: i.signal,
          onObjectUrl: (Y) => A.current.push(Y),
          onProgress: ({ failed: Y }) => {
            !t && Y > 0 && k(`正文已加载 · ${Y} 张图片不可用`);
          }
        });
      } catch (x) {
        if (t) return;
        k(x instanceof Error ? x.message : "Markdown 加载失败");
      }
    }
    async function E(q) {
      var Y;
      const r = s.current;
      if (!r) return;
      const w = 262144, D = 8192, P = `${q.imagesBaseUrl || ""}`, N = r.closest(".reader-notes-panel-body");
      let K = new TextDecoder(), x = 0, W = `${q.etag || ""}`, G = Number.isFinite(Number(q.totalBytes)) ? Number(q.totalBytes) : null, z = "", j = !1;
      const J = 4, ne = 4e3;
      let re = 0;
      const le = () => {
        for (const v of f.current) v();
        f.current = [], y(), R.current = /* @__PURE__ */ new Map(), h([]);
      }, ie = async (v) => {
        const { marked: H } = await fe();
        if (t || !s.current) return;
        const { text: Q, slots: Z } = we(v, { bareLatex: !0 }), ae = String(H.parse(Q, { async: !1 })), he = Z.length > 0 ? await ge(ae, Z) : ae;
        if (t || !s.current) return;
        const ue = r.ownerDocument.createElement("section");
        ue.className = "reader-markdown-chunk";
        const $e = oe(ue, he, P, {
          resolveAssetUrl: ce
        });
        r.appendChild(ue), r.classList.remove("hidden");
        const be = se(ue, R.current);
        be.length && h((ee) => [...ee, ...be]), e();
        const De = ke($e, {
          root: N,
          protectedBaseUrl: P || r.ownerDocument.baseURI,
          fetchImage: me,
          signal: i.signal,
          onObjectUrl: (ee) => A.current.push(ee),
          onProgress: ({ failed: ee }) => {
            !t && ee > 0 && k(`正文已加载 · ${ee} 张图片不可用`);
          }
        });
        f.current.push(De);
      }, de = async () => {
        V.current || !N || t || r.scrollHeight <= N.clientHeight * 2 || (I(!0), k("已加载部分 · 滚动或点击继续加载"), await new Promise((v) => {
          let H = !1, Q = null;
          const Z = (he) => {
            H || (H = !0, N.removeEventListener("scroll", ae), Q && (clearTimeout(Q), Q = null), M.current = null, t || (I(!1), he && (re = 0)), v());
          }, ae = () => {
            (r.scrollHeight <= N.clientHeight * 2 || N.scrollTop + N.clientHeight >= r.scrollHeight - 800) && Z(!0);
          };
          M.current = () => Z(!0), N.addEventListener("scroll", ae, { passive: !0 }), re < J && (re += 1, Q = setTimeout(() => Z(!1), ne));
        }));
      };
      try {
        for (; !j && !t; ) {
          const v = await d.loadMarkdownRange(
            q.rawUrl,
            x,
            x + w - 1,
            W || void 0,
            i.signal
          );
          if (t) return;
          if (v.status === 404) {
            k("该任务暂无 Markdown 产物"), r.replaceChildren(), r.classList.add("hidden");
            return;
          }
          if (v.status === 200)
            r.replaceChildren(), le(), K = new TextDecoder(), z = K.decode(v.bytes, { stream: !1 }), j = !0;
          else if (v.status === 206) {
            if (W && v.etag && v.etag !== W) {
              r.replaceChildren(), le(), K = new TextDecoder(), z = "", x = 0, j = !1, W = v.etag;
              continue;
            }
            !W && v.etag && (W = v.etag), v.totalBytes != null && (G = v.totalBytes);
            const Q = v.rangeEnd != null ? v.rangeEnd + 1 : x + v.bytes.length;
            j = G != null ? Q >= G : v.bytes.length < w, z += K.decode(v.bytes, { stream: !j }), x = Q;
          } else
            throw new Error(`读取 Markdown 失败，请稍后重试。(${v.status})`);
          let H = ye(z, { minChars: D });
          for (; H && !t; ) {
            if (z = H.rest, await ie(H.complete), t) return;
            await de(), H = ye(z, { minChars: D });
          }
          j && z.trim() && (await ie(z), z = "");
        }
        t || ($(), b.current = !0, S(!0), e(), k(""), c.current.trim() && ((Y = l.current) == null || Y.call(l)));
      } catch (v) {
        if (t || i.signal.aborted) return;
        k(v instanceof Error ? v.message : "Markdown 加载失败");
      }
    }
    return C(), () => {
      t = !0, i.abort(), U();
    };
  }, [a, n, o]), {
    contentRef: s,
    status: m,
    setStatus: k,
    outline: p,
    setOutline: h,
    outlineComplete: _,
    setOutlineComplete: S,
    outlineCompleteRef: b,
    pendingResume: O,
    rebuildOutline: $,
    renderAllRef: V,
    pendingAnchorRef: u,
    resumeCleanupRef: M
  };
}
const Ce = 40, Ee = { resolveAssetUrl: ce };
function je(a, n, o, c) {
  const [l, s] = B(""), [m, k] = B([]), A = T(/* @__PURE__ */ new Map()), [L, R] = B(0);
  return te(() => {
    const f = a.current;
    if (!c || !f) return;
    let M = !1;
    const V = new AbortController(), b = [], u = [], p = /* @__PURE__ */ new Map();
    A.current = p, f.replaceChildren(), s("正在排版…");
    const h = f.closest(".reader-notes-panel-body"), _ = async (O, I) => {
      const { text: y, slots: U } = we(O, { bareLatex: !0 }), $ = I(y);
      return U.length > 0 ? ge($, U) : $;
    }, S = async (O, I, y, U) => {
      if (I.kind === "figure") {
        const e = I.assetUrls.map((t) => `<img src="${Xe(t)}" alt="">`).join("");
        return oe(O, e, "", Ee);
      }
      let $ = await _(Ve(I, y), U);
      return I.kind === "formula" && I.label && ($ += `<span class="reader-md-formula-label">${Ge(I.label)}</span>`), oe(O, $, "", Ee);
    };
    return (async () => {
      try {
        const { marked: O } = await fe(), I = (y) => String(O.parse(y, { async: !1 }));
        for (let y = 0; y < n.length; y += Ce) {
          if (M) return;
          const U = f.ownerDocument.createDocumentFragment(), $ = [];
          for (const e of n.slice(y, y + Ce)) {
            const t = f.ownerDocument.createElement("div");
            t.className = `reader-md-block is-${e.kind}`, t.dataset.mdBlock = e.key, t.dataset.mdPage = `${e.page}`, t.tabIndex = 0, t.setAttribute("role", "button"), t.setAttribute("aria-label", `跳到第 ${e.page} 页的这一块`);
            const i = o === "bilingual" && e.hasTranslation, d = i ? ["source", "translated"] : [o === "source" ? "source" : "translated"];
            for (const C of d) {
              const E = f.ownerDocument.createElement("div");
              if (E.className = i ? `reader-md-block-${C}` : "reader-md-block-body", $.push(...await S(E, e, C, I)), M) return;
              t.appendChild(E);
            }
            for (const C of e.itemIds) p.set(C, t);
            U.appendChild(t);
          }
          f.appendChild(U), f.classList.remove("hidden"), u.push(ke($, {
            root: h,
            // 受保护的判断要以 API 地址为准（它可能是局域网 IP，和静态页不同源）。
            protectedBaseUrl: ce("", "/api/v1/"),
            fetchImage: me,
            signal: V.signal,
            onObjectUrl: (e) => b.push(e)
          })), await new Promise((e) => setTimeout(e, 0));
        }
        if (M) return;
        k(se(f).filter((y) => {
          var U;
          return !((U = f.querySelector(`#${CSS.escape(y.id)}`)) != null && U.closest(".reader-md-block-source"));
        })), s(`${n.length} 块`), R((y) => y + 1);
      } catch (O) {
        M || s(O instanceof Error ? O.message : "Markdown 排版失败");
      }
    })(), () => {
      M = !0, V.abort();
      for (const O of u) O();
      for (const O of b)
        try {
          URL.revokeObjectURL(O);
        } catch {
        }
    };
  }, [n, o, c, a]), { status: l, outline: m, elementsRef: A, renderedRevision: L };
}
function Xe(a) {
  return a.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Ge(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
const Je = [
  { value: "translated", label: "译文" },
  { value: "source", label: "原文" },
  { value: "bilingual", label: "双语" }
];
function Ye({
  open: a,
  blocks: n,
  side: o = "right",
  regionHover: c,
  jumpToBlock: l,
  onClose: s
}) {
  const m = T(null), k = n.some((e) => e.hasTranslation), [A, L] = B(k ? "translated" : "source"), { status: R, outline: f, elementsRef: M, renderedRevision: V } = je(m, n, A, a), [b, u] = B(!1), [p, h] = B(""), _ = T([]), [S, O] = B(0), [I, y] = B(-1);
  te(() => {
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
  }, [c, M, V]), te(() => {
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
    }, q = (r) => {
      if (r.key !== "Enter" && r.key !== " ") return;
      const w = t(r.target);
      !w || w !== r.target || (r.preventDefault(), C(w));
    };
    return e.addEventListener("mouseover", i), e.addEventListener("mouseleave", d), e.addEventListener("click", E), e.addEventListener("keydown", q), () => {
      e.removeEventListener("mouseover", i), e.removeEventListener("mouseleave", d), e.removeEventListener("click", E), e.removeEventListener("keydown", q);
    };
  }, [c, l]);
  const U = (e, t = !0) => {
    const i = _.current;
    if (i.forEach((E) => E.classList.remove("reader-markdown-search-hit-active")), i.length === 0) {
      y(-1);
      return;
    }
    const d = (e + i.length) % i.length, C = i[d];
    C.classList.add("reader-markdown-search-hit-active"), y(d), t && typeof C.scrollIntoView == "function" && C.scrollIntoView({ block: "center", behavior: "smooth" });
  }, $ = (e, t = !1) => {
    const i = m.current;
    if (!i) return;
    e.trim() || Oe(i);
    const d = e.trim() ? Ae(i, e) : [];
    _.current = d, O(d.length), U(d.length > 0 ? 0 : -1, t);
  };
  return te(() => {
    p.trim() && $(p);
  }, [V]), /* @__PURE__ */ g(
    Se,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${o}`,
      onClose: s,
      toolbar: /* @__PURE__ */ F(Le, { children: [
        /* @__PURE__ */ F("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          k ? /* @__PURE__ */ g("div", { className: "reader-md-view-switch", role: "tablist", "aria-label": "显示原文还是译文", children: Je.map((e) => /* @__PURE__ */ g(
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
          /* @__PURE__ */ F("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ie, { ...X, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: p,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (e) => {
                  h(e.target.value), $(e.target.value, !1);
                },
                onKeyDown: (e) => {
                  e.key !== "Enter" || S === 0 || (e.preventDefault(), U(I + (e.shiftKey ? -1 : 1)));
                }
              }
            ),
            p ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: S > 0 ? `${I + 1}/${S}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: S === 0,
                onClick: () => U(I - 1),
                children: /* @__PURE__ */ g(Ue, { ...X, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: S === 0,
                onClick: () => U(I + 1),
                children: /* @__PURE__ */ g(Re, { ...X, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ F(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": b,
              disabled: f.length === 0,
              onClick: () => u((e) => !e),
              children: [
                /* @__PURE__ */ g(Ne, { ...X, "aria-hidden": !0 }),
                "目录",
                f.length > 0 ? ` ${f.length}` : ""
              ]
            }
          )
        ] }),
        b && f.length > 0 ? /* @__PURE__ */ g("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: f.map((e) => /* @__PURE__ */ g(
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
        /* @__PURE__ */ g("span", { className: "reader-notes-count", "data-quiet": !R || /^\d+ 块$/.test(R) ? "true" : void 0, children: R || "已加载" })
      ] }),
      children: /* @__PURE__ */ g(
        "article",
        {
          ref: m,
          id: "reader-markdown-content",
          className: "reader-markdown-content reader-float-markdown-content is-blocks"
        }
      )
    }
  );
}
function lt(a) {
  const n = Be(), o = n == null ? void 0 : n.regions, c = xe(() => o ? qe(o) : null, [o]);
  return c && c.length > 0 ? /* @__PURE__ */ g(
    Ye,
    {
      open: a.open,
      blocks: c,
      side: a.side,
      regionHover: n == null ? void 0 : n.regionHover,
      jumpToBlock: n == null ? void 0 : n.jumpToBlock,
      onClose: a.onClose
    }
  ) : /* @__PURE__ */ g(Ze, { ...a });
}
function Ze({
  open: a,
  jobId: n,
  sourceOnly: o,
  side: c = "right",
  onClose: l
}) {
  var E, q;
  const s = T([]), m = T(""), k = T(() => {
  }), [A, L] = B(!1), [R, f] = B(""), [M, V] = B(0), [b, u] = B(-1), {
    contentRef: p,
    status: h,
    setStatus: _,
    outline: S,
    outlineComplete: O,
    setOutlineComplete: I,
    outlineCompleteRef: y,
    pendingResume: U,
    rebuildOutline: $,
    renderAllRef: e,
    pendingAnchorRef: t,
    resumeCleanupRef: i
  } = Qe({
    open: a,
    jobId: n,
    sourceOnly: o,
    searchQueryRef: m,
    reapplySearchRef: k
  }), d = (r, w = !0) => {
    const D = s.current;
    if (D.forEach((K) => K.classList.remove("reader-markdown-search-hit-active")), D.length === 0) {
      u(-1);
      return;
    }
    const P = (r + D.length) % D.length, N = D[P];
    N.classList.add("reader-markdown-search-hit-active"), u(P), w && typeof N.scrollIntoView == "function" && N.scrollIntoView({ block: "center", behavior: "smooth" });
  }, C = (r, w = !1) => {
    var N;
    const D = `${r || ""}`.trim();
    if (e.current = D.length > 0, e.current && ((N = i.current) == null || N.call(i)), !p.current) return;
    const P = Ae(p.current, r);
    s.current = P, V(P.length), d(P.length > 0 ? 0 : -1, w);
  };
  return k.current = () => C(m.current), /* @__PURE__ */ F(
    Se,
    {
      id: "reader-markdown-panel",
      open: a,
      ariaLabel: "Markdown 预览",
      className: `is-pane-${c}`,
      onClose: l,
      toolbar: /* @__PURE__ */ F(Le, { children: [
        /* @__PURE__ */ F("div", { className: "reader-markdown-nav", "aria-label": "Markdown 导航与搜索", children: [
          /* @__PURE__ */ F("label", { className: "reader-markdown-search", children: [
            /* @__PURE__ */ g(Ie, { ...X, "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              "input",
              {
                type: "search",
                value: R,
                placeholder: "搜索正文",
                "aria-label": "搜索 Markdown 正文",
                onChange: (r) => {
                  const w = r.target.value;
                  m.current = w, f(w), C(w, !1);
                },
                onKeyDown: (r) => {
                  r.key !== "Enter" || M === 0 || (r.preventDefault(), d(b + (r.shiftKey ? -1 : 1)));
                }
              }
            ),
            R ? /* @__PURE__ */ g("span", { className: "reader-markdown-search-count", "aria-live": "polite", children: M > 0 ? `${b + 1}/${M}` : "0/0" }) : null,
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "上一个搜索结果",
                disabled: M === 0,
                onClick: () => d(b - 1),
                children: /* @__PURE__ */ g(Ue, { ...X, "aria-hidden": !0 })
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                "aria-label": "下一个搜索结果",
                disabled: M === 0,
                onClick: () => d(b + 1),
                children: /* @__PURE__ */ g(Re, { ...X, "aria-hidden": !0 })
              }
            )
          ] }),
          /* @__PURE__ */ F(
            "button",
            {
              type: "button",
              className: "reader-markdown-outline-toggle",
              "aria-expanded": A,
              disabled: S.length === 0,
              onClick: () => {
                $(), I(y.current), L((r) => !r);
              },
              children: [
                /* @__PURE__ */ g(Ne, { ...X, "aria-hidden": !0 }),
                "目录",
                S.length > 0 ? ` ${S.length}` : ""
              ]
            }
          ),
          U ? /* @__PURE__ */ g(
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
        A && S.length > 0 ? /* @__PURE__ */ F("nav", { className: "reader-markdown-outline", "aria-label": "Markdown 目录", children: [
          O ? null : /* @__PURE__ */ g("p", { className: "reader-markdown-outline-note", children: "仅显示已加载内容，滚动可加载更多" }),
          S.map((r) => /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              style: { "--reader-md-outline-level": r.level - 1 },
              onClick: () => {
                var D, P;
                const w = [...((D = p.current) == null ? void 0 : D.querySelectorAll("h1, h2, h3, h4, h5, h6")) || []].find((N) => N.id === r.id);
                if (w && typeof w.scrollIntoView == "function") {
                  w.scrollIntoView({ block: "start", behavior: "smooth" });
                  return;
                }
                t.current = r.id, e.current = !0, (P = i.current) == null || P.call(i), _("正在加载目标章节…");
              },
              children: r.text
            },
            r.id
          ))
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "reader-notes-count", "data-quiet": h ? void 0 : "true", children: h || "已加载" })
      ] }),
      children: [
        h && !((q = (E = p.current) == null ? void 0 : E.childNodes) != null && q.length) ? /* @__PURE__ */ g("p", { className: "reader-notes-empty", children: h }) : null,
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
  lt as ReaderMarkdownPanel,
  se as buildMarkdownOutline,
  Oe as clearMarkdownSearchHighlights,
  Ae as findMarkdownSearchTargets,
  ze as isProtectedMarkdownAssetUrl,
  ke as startMarkdownImageLoading
};
//# sourceMappingURL=ReaderMarkdownPanel-B52mMJcr.js.map

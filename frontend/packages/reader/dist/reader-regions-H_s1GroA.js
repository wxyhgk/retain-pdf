const A = /^p0*(\d+)-b0*(\d+)$/i;
function y(r) {
  const t = A.exec(`${r || ""}`.trim());
  return t ? `p${Number(t[1])}-b${Number(t[2])}` : `${r || ""}`.trim();
}
function p(r) {
  return r && typeof r == "object" && !Array.isArray(r) ? r : null;
}
function m(r) {
  const t = p(r);
  return t && "data" in t ? t.data : r;
}
function h(r) {
  const t = Number(r);
  return Number.isFinite(t) && t > 0 ? t : null;
}
function $(r) {
  const t = p(r);
  if (!t || !Array.isArray(t.bbox) || t.bbox.length !== 4) return null;
  const n = t.bbox.map(Number);
  if (!n.every(Number.isFinite)) return null;
  const o = h(t.page);
  if (o == null) return null;
  const [s, a, e, u] = n, l = Math.min(s, e), i = Math.min(a, u), f = Math.max(s, e), c = Math.max(a, u);
  if (f <= l || c <= i) return null;
  const g = `${t.unit || "pdf_point"}`.trim().toLowerCase();
  if (g !== "pdf_point" && g !== "pt") return null;
  const d = `${t.origin || "top_left"}`.trim().toLowerCase();
  return d !== "top_left" && d !== "bottom_left" ? null : {
    page: Math.floor(o),
    bbox: [l, i, f, c],
    unit: "pdf_point",
    origin: d,
    text: `${t.text || ""}`
  };
}
function N(r) {
  const t = {}, n = Number((r == null ? void 0 : r.reading_order) ?? (r == null ? void 0 : r.readingOrder));
  ((r == null ? void 0 : r.reading_order) != null || (r == null ? void 0 : r.readingOrder) != null) && Number.isFinite(n) && (t.readingOrder = n);
  const o = Number((r == null ? void 0 : r.heading_level) ?? (r == null ? void 0 : r.headingLevel));
  Number.isFinite(o) && o > 0 && (t.headingLevel = o);
  const s = `${(r == null ? void 0 : r.sub_type) ?? (r == null ? void 0 : r.subType) ?? ""}`.trim();
  s && (t.subType = s);
  const a = `${(r == null ? void 0 : r.continuation_group_id) ?? (r == null ? void 0 : r.continuationGroupId) ?? ""}`.trim();
  a && (t.continuationGroupId = a);
  const e = (r == null ? void 0 : r.translated_block_text) ?? (r == null ? void 0 : r.translatedBlockText);
  typeof e == "string" && e && (t.translatedBlockText = e);
  const u = C((r == null ? void 0 : r.study_words) ?? (r == null ? void 0 : r.studyWords));
  return u.length && (t.studyWords = u), t;
}
function C(r) {
  return Array.isArray(r) ? r.flatMap((t) => {
    const n = p(t), o = `${(n == null ? void 0 : n.word) || ""}`.trim(), s = `${(n == null ? void 0 : n.zh) || ""}`.trim(), a = Array.isArray(n == null ? void 0 : n.range) ? n.range.map(Number) : [];
    return !o || !s || a.length !== 2 || !a.every(Number.isInteger) ? [] : [{ word: o, zh: s, lemma: `${(n == null ? void 0 : n.lemma) || o}`.trim(), kind: (n == null ? void 0 : n.kind) === "term" ? "term" : "general", range: [a[0], a[1]] }];
  }) : [];
}
function S(r) {
  const t = m(r), n = p(t), o = Array.isArray(t) ? t : Array.isArray(n == null ? void 0 : n.items) ? n.items : [], s = [];
  for (const a of o) {
    const e = p(a), u = `${(e == null ? void 0 : e.item_id) || (e == null ? void 0 : e.itemId) || ""}`.trim(), l = $(e == null ? void 0 : e.source), i = $(e == null ? void 0 : e.translated);
    !u || !l || !i || s.push({
      itemId: u,
      source: l,
      translated: i,
      markdown: `${(e == null ? void 0 : e.markdown) || ""}`,
      regionType: `${(e == null ? void 0 : e.region_type) || (e == null ? void 0 : e.regionType) || ""}`,
      status: `${(e == null ? void 0 : e.status) || ""}`,
      assetIds: (Array.isArray(e == null ? void 0 : e.asset_ids) ? e.asset_ids : Array.isArray(e == null ? void 0 : e.assetIds) ? e.assetIds : []).map((f) => `${f || ""}`.trim()).filter(Boolean),
      assetUrls: (Array.isArray(e == null ? void 0 : e.asset_urls) ? e.asset_urls : Array.isArray(e == null ? void 0 : e.assetUrls) ? e.assetUrls : []).map((f) => `${f || ""}`.trim()).filter(Boolean),
      ...N(e)
    });
  }
  return s;
}
function k(r) {
  const t = `${r || ""}`.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return t.includes("formula") || t.includes("equation") ? "formula" : t.includes("table") ? "table" : t.includes("figure") || t.includes("image") || t.includes("chart") || t.includes("seal") ? "figure" : t.includes("text") || t.includes("title") || t.includes("paragraph") || t.includes("reference") || t.includes("caption") ? "text" : "region";
}
function M(r) {
  const t = k(r.regionType);
  if (t !== "region") return t;
  if (`${r.subType || ""}`.trim().toLowerCase() === "display_formula") return "formula";
  if (r.assetIds.length || r.assetUrls.length) return "figure";
  const n = `${r.markdown || r.source.text || r.translated.text || ""}`.trim();
  return /^<table(?:\s|>)/i.test(n) || /\n\s*\|?\s*:?-{3,}/.test(n) ? "table" : /^\$\$[\s\S]+\$\$$/.test(n) || /^\\\[[\s\S]+\\\]$/.test(n) || /^\\begin\{(?:equation|align|gather|multline)\*?\}/.test(n) ? "formula" : n ? "text" : t;
}
function F(r) {
  const t = M(r);
  return t === "formula" || t === "table" || t === "figure";
}
function B(r, t) {
  return `${R(r, t).text || r.markdown || ""}`.trim();
}
function U(r, t) {
  const n = B(r, t) || (t === "translated" ? `${r.source.text || ""}`.trim() : "");
  return M(r) === "formula" ? I(n) : n;
}
function I(r) {
  let t = `${r || ""}`.trim();
  if (!t) return "";
  const n = t.match(/^```(?:latex|tex|math)?\s*([\s\S]*?)\s*```$/i);
  n && (t = n[1].trim());
  const o = [
    ["$$", "$$"],
    ["\\[", "\\]"],
    ["\\(", "\\)"],
    ["$", "$"]
  ];
  for (const [s, a] of o)
    if (t.startsWith(s) && t.endsWith(a) && t.length > s.length + a.length)
      return t.slice(s.length, -a.length).trim();
  return t;
}
function w(r) {
  const t = p(r);
  if (!t) return null;
  const n = [];
  for (const s of Array.isArray(t.pages) ? t.pages : []) {
    const a = p(s), e = h(a == null ? void 0 : a.page), u = h(a == null ? void 0 : a.width), l = h(a == null ? void 0 : a.height);
    e == null || u == null || l == null || n.push({ page: Math.floor(e), width: u, height: l });
  }
  if (!n.length) return null;
  const o = h(t.page_count ?? t.pageCount);
  return {
    pageCount: o == null ? n.length : Math.floor(o),
    pages: n
  };
}
function O(r) {
  const t = p(m(r));
  return {
    source: w(t == null ? void 0 : t.source),
    translated: w(t == null ? void 0 : t.translated)
  };
}
function L(r, t) {
  const n = y(t);
  return n && r.find((o) => y(o.itemId) === n) || null;
}
function b(r) {
  return `${r || ""}`.normalize("NFKC").toLocaleLowerCase().replace(/[\p{P}\p{S}\s]+/gu, "").trim();
}
function T(r) {
  const t = `${r || ""}`.trim();
  if (!t) return [];
  const n = t.split(/\n\s*\n/g).map(b).filter(Boolean), o = t.split(">").map(b).filter(Boolean), s = [...n.reverse(), ...o.reverse(), b(t)];
  return [...new Set(s)].filter((a) => a.length >= 16);
}
function z(r, t) {
  if (!r || !t) return 0;
  if (r.includes(t)) return 1e4 + t.length;
  const n = Math.min(72, t.length);
  if (n < 24) return 0;
  const o = Math.min(32, Math.max(0, t.length - n));
  for (let s = 0; s <= o; s += 4) {
    const a = t.slice(s, s + n);
    if (a.length >= 24 && r.includes(a))
      return a.length * 100 - s;
  }
  return 0;
}
function v(r, t) {
  if (!t) return null;
  const n = L(r, t.block_id);
  if (n) return n;
  const o = T(t.snippet);
  if (!o.length) return null;
  const s = t.page_idx != null ? Number(t.page_idx) + 1 : t.page != null ? Number(t.page) : null, a = Number.isFinite(s) && Number(s) >= 1 ? r.filter((i) => i.source.page === Math.floor(Number(s)) || i.translated.page === Math.floor(Number(s))) : r;
  let e = null, u = 0, l = !1;
  for (const i of a) {
    const f = [i.source.text, i.translated.text, i.markdown].map(b).filter(Boolean);
    let c = 0;
    for (const g of o)
      for (const d of f)
        c = Math.max(c, z(d, g));
    c > u ? (e = i, u = c, l = !1) : c > 0 && c === u && (l = !0);
  }
  return u > 0 && !l ? e : null;
}
function _(r) {
  let t = `${r || ""}`.trim().replace(/\\/g, "/");
  if (!t) return "";
  try {
    t = decodeURIComponent(new URL(t, "http://retainpdf.local/").pathname);
  } catch {
    try {
      t = decodeURIComponent(t);
    } catch {
    }
  }
  for (const n of ["/files/output/ocr/images/", "/markdown/images/"]) {
    const o = t.toLowerCase().indexOf(n);
    if (o >= 0) {
      t = t.slice(o + n.length);
      break;
    }
  }
  return t.replace(/^\.?\/?(?:images\/)?/i, "").replace(/\/{2,}/g, "/");
}
function K(r, t, n) {
  const o = _(t);
  if (!o) return null;
  const s = Number(n);
  return (Number.isFinite(s) && s >= 1 ? r.filter((e) => e.source.page === Math.floor(s)) : r).find((e) => [...e.assetUrls, ...e.assetIds].some((u) => {
    const l = _(u);
    return !!l && (l === o || o.endsWith(`/${l}`) || l.endsWith(`/${o}`));
  })) || null;
}
function R(r, t) {
  return t === "translated" ? r.translated : r.source;
}
function P(r, t, n) {
  if (!r || !t) return null;
  const o = R(r, n), s = n === "translated" ? t.translated : t.source || t.translated, a = s == null ? void 0 : s.pages.find((e) => e.page === o.page);
  return a ? { itemId: r.itemId, region: r, box: o, pageSize: a } : null;
}
function Y(r, t, n) {
  if (!r || t <= 0 || n <= 0) return null;
  const { box: o, pageSize: s } = r;
  if (s.width <= 0 || s.height <= 0) return null;
  const [a, e, u, l] = o.bbox, i = o.origin === "bottom_left" ? s.height - l : e, f = o.origin === "bottom_left" ? s.height - e : l, c = Math.max(0, Math.min(t, a / s.width * t)), g = Math.max(c, Math.min(t, u / s.width * t)), d = Math.max(0, Math.min(n, i / s.height * n)), x = Math.max(d, Math.min(n, f / s.height * n));
  return g <= c || x <= d ? null : { left: c, top: d, width: g - c, height: x - d };
}
export {
  y as a,
  K as b,
  v as c,
  O as d,
  I as e,
  L as f,
  U as g,
  k as h,
  F as i,
  M as j,
  R as k,
  P as l,
  S as n,
  Y as p,
  B as r
};
//# sourceMappingURL=reader-regions-H_s1GroA.js.map

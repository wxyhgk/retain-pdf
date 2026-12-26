// 鼠标停在内容块上：白边里写「改」「放大」（2026-12-26 以前是框和三颗圆钮），对照时左右两栏同一块各一条细线；
// 复制一段在右键菜单里，手指点一下也有。4.1.x 旧引擎就有的交互，React 引擎替换时丢过一次。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  copyReaderText,
  hoverWords,
  projectReaderTextHoverTargets,
  ReaderTextHoverLayer,
  readerShowsItemIds,
} from "../../../../frontend/packages/reader/src/pdf/ReaderTextHoverLayer.tsx";
import { sourceBlockRect } from "../../../../frontend/packages/reader/src/pdf/SourceBlocks.tsx";
import { inWordsLane, placeHoverWords } from "../../../../frontend/packages/reader/src/pdf/hover-words-placement.ts";
import { normalizeReaderRegions, readerRegionCopyText } from "../../../../frontend/packages/reader/src/shared/data/reader-regions.ts";
import { shouldEnableLiveTranslation } from "../../../../frontend/packages/reader/src/hooks/use-reader-react-controller.ts";

const PLACE = { side: "left", left: 0, top: 0 };
const PAYLOAD = {
  code: 0,
  data: {
    items: [{
      item_id: "p001-b0003",
      source: { page: 1, bbox: [20, 40, 180, 100], unit: "pdf_point", origin: "top_left", text: "The vibration of a diatomic molecule" },
      translated: { page: 1, bbox: [20, 40, 180, 100], unit: "pdf_point", origin: "top_left", text: "双原子分子的振动" },
      markdown: "双原子分子的振动",
      region_type: "text",
      status: "translated",
      asset_ids: ["a1"],
      asset_urls: ["/a1.png"],
    }],
  },
};

test("内容块归一化是幂等的：宿主快照归一化过一次，session 再归一化不能清空", () => {
  const once = normalizeReaderRegions(PAYLOAD);
  assert.equal(once.length, 1);
  assert.deepEqual(normalizeReaderRegions(once), once, "第二次归一化（拿到数组）必须原样保留，含 assetIds");
});

function target(pane) {
  const [region] = normalizeReaderRegions(PAYLOAD);
  const box = pane === "translated" ? region.translated : region.source;
  const [t] = projectReaderTextHoverTargets([{
    itemId: region.itemId,
    region,
    box,
    pageSize: { page: 1, width: 200, height: 200 },
  }], 200, 200);
  return t;
}

test("阅读页地址带 ?debug=1 时白边里出翻译编号（点一下复制），排查翻译问题用", () => {
  assert.equal(readerShowsItemIds("?job_id=x&debug=1"), true);
  assert.equal(readerShowsItemIds("?debug=true"), true);
  assert.equal(readerShowsItemIds("?job_id=x"), false);
  assert.equal(readerShowsItemIds("?debug=0"), false);
  assert.deepEqual(hoverWords(target("source"), { pane: "source", touch: false, canEdit: false, canZoom: true, showId: true }), ["id"]);
  const html = renderToStaticMarkup(createElement(ReaderTextHoverLayer, { target: target("source"), pane: "source", words: ["id"], place: PLACE }));
  assert.match(html, /aria-label="复制翻译编号 p001-b0003"/);
  assert.match(html, />p001-b0003</);
});

test("停在一段上没有框、没有圆钮：只写几个字，停住约半秒才出来；对照时两栏各一条细线", () => {
  const html = renderToStaticMarkup(createElement(ReaderTextHoverLayer, { target: target("translated"), pane: "translated", words: ["edit"], place: PLACE }));
  assert.doesNotMatch(html, /<svg|frame/);
  assert.match(html, /reader-text-hover-line/);
  const css = readFileSync(new URL("../../../../frontend/packages/reader/styles/react-pdf.css", import.meta.url), "utf8");
  assert.match(css, /\.reader-text-hover-words\s*\{[^}]*animation: reader-text-hover-in 160ms ease-out 480ms both/);
  assert.match(css, /@keyframes reader-text-hover-in\s*\{\s*from \{ opacity: 0; visibility: hidden; \}/, "还没出来时点不到，不挡选字");
  assert.match(css, /\.reader-text-hover-line\s*\{[^}]*display: none/);
  assert.match(css, /\.reader-mode-compare \.reader-text-hover-line\s*\{\s*display: block/);
  assert.match(css, /\.reader-text-hover-layer\s*\{[^}]*z-index:\s*7/);
});

test("只看译文时多一个「原文」：盖住这一段的译文、写成「译文」再换回来；图和公式、原文在别的页的不换", () => {
  assert.deepEqual(hoverWords(target("translated"), { pane: "translated", touch: false, canSource: true, canEdit: true, canZoom: true }), ["source", "edit"]);
  const words = (sourceShown) => renderToStaticMarkup(createElement(ReaderTextHoverLayer, { target: target("translated"), pane: "translated", words: ["source"], place: PLACE, sourceShown }));
  assert.match(words(false), /aria-label="这一段换成原文看"[^>]*>原文</);
  assert.match(words(true), /aria-label="换回译文"[^>]*>译文</);
  const pages = [{ page: 1, width: 200, height: 200 }];
  const metadata = { source: { pages }, translated: { pages } };
  const page = { number: 1, width: 200, height: 200 };
  const on = target("translated");
  const rect = sourceBlockRect(on, metadata, page);
  assert.ok(rect.left < on.rect.left && rect.top < on.rect.top && rect.width > on.rect.width && rect.height > on.rect.height, "译文盖严");
  const other = (patch) => ({ ...on, highlight: { ...on.highlight, region: { ...on.highlight.region, ...patch } } });
  assert.equal(sourceBlockRect(other({ regionType: "image" }), metadata, page), null);
  assert.equal(sourceBlockRect(other({ source: { ...on.highlight.region.source, page: 2 } }), metadata, page), null);
});

test("复制：剪贴板可用就写进去；空文本不假装成功", async () => {
  const written = [];
  const original = globalThis.navigator;
  Object.defineProperty(globalThis, "navigator", { value: { clipboard: { writeText: async (text) => { written.push(text); } } }, configurable: true });
  try {
    assert.equal(await copyReaderText("双原子分子的振动"), true);
    assert.deepEqual(written, ["双原子分子的振动"]);
    assert.equal(await copyReaderText("   "), false);
  } finally {
    Object.defineProperty(globalThis, "navigator", { value: original, configurable: true });
  }
});

test("对照两栏共享悬停块；页里只把悬停 id 交给含这一块的页", () => {
  const grid = readFileSync(new URL("../../../../frontend/packages/reader/src/components/react-pdf/ReaderCompareGrid.tsx", import.meta.url), "utf8");
  assert.equal((grid.match(/hoveredRegionId=\{hoveredRegionId\}/g) || []).length, 2, "左右两个 PdfDocumentPane 都拿到同一个悬停块");
  const pane = readFileSync(new URL("../../../../frontend/packages/reader/src/pdf/PdfDocumentPane.tsx", import.meta.url), "utf8");
  assert.match(pane, /hoveredRegionId && hoveredPages\.has\(pageNumber\) \? hoveredRegionId : null/);
});

test("打开时就已成功且有最终译文的任务不跟实时译文", () => {
  assert.equal(shouldEnableLiveTranslation({
    jobId: "j", sourceUrl: "/s.pdf", translatedUrl: "/t.pdf", jobStatus: "succeeded", workflow: "book",
  }), false);
  const controller = readFileSync(new URL("../../../../frontend/packages/reader/src/hooks/use-reader-react-controller.ts", import.meta.url), "utf8");
  assert.match(controller, /enabled: liveTranslationTracked && \(liveTranslationAvailable \|\| sawRunningRef\.current\.running\)/);
});

// 行间公式：region_type 常是 unknown、保留原文（kept_origin），公式只在原文里，译文和 markdown 都空。
const FORMULA = {
  items: [{
    item_id: "p002-b0003",
    source: { page: 2, bbox: [60, 120, 160, 140], unit: "pdf_point", origin: "top_left", text: "$$ f=-k(l-l_{0})=-kx $$" },
    translated: { page: 2, bbox: [60, 120, 160, 140], unit: "pdf_point", origin: "top_left", text: "" },
    markdown: "",
    region_type: "unknown",
    status: "kept_origin",
  }],
};

test("行间公式也能悬停：两栏都复制 LaTeX（去掉 $$）；译文栏没有译文时退回原文", () => {
  const [formula] = normalizeReaderRegions(FORMULA);
  assert.equal(readerRegionCopyText(formula, "source"), "f=-k(l-l_{0})=-kx");
  assert.equal(readerRegionCopyText(formula, "translated"), "f=-k(l-l_{0})=-kx");
  const [t] = projectReaderTextHoverTargets([{
    itemId: formula.itemId, region: formula, box: formula.translated, pageSize: { page: 2, width: 200, height: 200 },
  }], 200, 200);
  assert.ok(t, "公式块是悬停目标（以前只有正文是）");
  const markup = renderToStaticMarkup(createElement(ReaderTextHoverLayer, { target: t, pane: "translated", words: ["copy"], place: PLACE }));
  assert.match(markup, /复制 LaTeX/);
});

test("正文里的行内公式原样保留 $…$", () => {
  const [region] = normalizeReaderRegions({ items: [{
    item_id: "p002-b0002",
    source: { page: 2, bbox: [1, 1, 9, 9], unit: "pdf_point", origin: "top_left", text: "Suppose no force acts on $m$" },
    translated: { page: 2, bbox: [1, 1, 9, 9], unit: "pdf_point", origin: "top_left", text: "设 $l_0$ 为平衡长度，位移 $x = l - l_0$" },
    markdown: "", region_type: "paragraph", status: "translated",
  }] });
  assert.equal(readerRegionCopyText(region, "translated"), "设 $l_0$ 为平衡长度，位移 $x = l - l_0$");
  assert.equal(readerRegionCopyText(region, "source"), "Suppose no force acts on $m$");
});

test("双击 / 三击留给浏览器选词选段：不再整块复制、不清选区（只有图片双击放大，图里没有字可选）", () => {
  const slot = readFileSync(new URL("../../../../frontend/packages/reader/src/pdf/PdfPageSlot.tsx", import.meta.url), "utf8");
  const handlers = slot.match(/onDoubleClick=\{[\s\S]*?\n      \}\}/g) || [];
  assert.ok(handlers.length <= 1, "页面上最多一处双击");
  for (const handler of handlers) {
    assert.match(handler, /!== "figure"\) return;/, "不是图片就不管，交给浏览器选词");
    assert.doesNotMatch(handler, /copy|Clipboard/i, "双击不复制");
  }
  assert.doesNotMatch(slot, /removeAllRanges/);
});

test("触屏：点一下块写出小字，滑动不换，抬手（pointerleave）不收", () => {
  const slot = readFileSync(new URL("../../../../frontend/packages/reader/src/pdf/PdfPageSlot.tsx", import.meta.url), "utf8");
  assert.match(slot, /onPointerDown=\{handlePointerDown\}/);
  assert.match(slot, /if \(event\.pointerType === "mouse"\) return;/, "点按只给触屏 / 笔");
  assert.match(slot, /if \(event\.pointerType === "touch"\) return;/, "触屏滑动不换");
  assert.match(slot, /if \(event\.pointerType === "mouse"\) setHoveredTextId\(null\)/, "只有鼠标离开才收");
});

test("小字写在哪：左边白边里、和第一行齐；左边有字写右边；都有字写在上面", () => {
  const place = (frame, others = [], glyphs = [], count = 1, pageWidth = 600) => placeHoverWords({ frame, others: [frame, ...others], glyphs, pageWidth, count });
  const para = { left: 100, top: 200, width: 400, height: 120 };
  assert.deepEqual(place(para), { side: "left", left: 62, top: 200 });
  // 双栏：右边那栏的左边是另一栏，中缝只有 20px。
  const rightColumn = { left: 320, top: 200, width: 230, height: 120 };
  const leftColumn = { left: 50, top: 100, width: 250, height: 400 };
  assert.deepEqual(place(rightColumn, [leftColumn]), { side: "right", left: 560, top: 200 });
  // 手机：白边只有 34px，挤一点照样写在里面。
  assert.deepEqual(place({ left: 34, top: 80, width: 300, height: 60 }, [], [], 3, 366), { side: "left", left: 2, top: 80 });
  // 竖排的页边印章不算字；页眉这种不在块里的字算。
  assert.equal(place(para, [], [{ left: 60, top: 0, width: 12, height: 800 }]).side, "left");
  assert.equal(place(para, [], [{ left: 60, top: 205, width: 30, height: 12 }]).side, "right");
  const full = { left: 6, top: 200, width: 588, height: 50 };
  assert.deepEqual(place(full), { side: "over", left: 6, top: 178 });
});

test("从字上斜着移到「改」：经过的白边算没离开；白边外面、上下别的段不算", () => {
  const frame = { left: 100, top: 200, width: 400, height: 120 };
  const left = { side: "left", left: 62, top: 200 };
  assert.equal(inWordsLane(frame, left, 80, 300), true);
  assert.equal(inWordsLane(frame, left, 40, 300), false);
  assert.equal(inWordsLane(frame, left, 80, 340), false);
  assert.equal(inWordsLane(frame, { side: "right", left: 510, top: 200 }, 520, 210), true);
  assert.equal(inWordsLane(frame, { side: "over", left: 100, top: 178 }, 80, 210), false);
});

test("范围贴着字：取中心落在块里的字的并集，留 3px，不超出原块；没有字、字太少照原块", async () => {
  const { tightenHoverRect } = await import("../../../packages/reader/src/pdf/hover-presentation.ts");
  const block = { left: 100, top: 100, width: 400, height: 300 };
  const lines = [
    { left: 110, top: 110, width: 380, height: 18 },
    { left: 104, top: 132, width: 200, height: 18 },
    { left: 600, top: 120, width: 50, height: 18 },
  ];
  assert.deepEqual(tightenHoverRect(block, lines), { left: 101, top: 107, width: 392, height: 46 }, "译文比原文短：框只到第二行底下");
  assert.deepEqual(tightenHoverRect(block, []), block);
  assert.deepEqual(tightenHoverRect(block, [{ left: 120, top: 120, width: 10, height: 10 }]), block, "一两个字的碎块不收");
});

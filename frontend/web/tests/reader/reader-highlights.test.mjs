/** 选中高亮（2026-12-03 用户：「增加选中高亮」，定了存数据库、只要黄色）：选区 → 每页几条比例矩形、哪几条画在这一页、点中哪一条、端口和演示数据、接线。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { bandsToPageRects } from "../../../packages/reader/src/pdf/selection-bands.ts";
import { findSameHighlight, highlightsOnPage, hitHighlight } from "../../../packages/reader/src/shared/content/reader-highlights.ts";
import { fromHighlightRecord, highlightFailure } from "../../src/features/reader/domain/reader-highlights-port.ts";
import { mockReaderHighlights } from "../../src/platform/mock/reader-highlights.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

test("选区色带按中心点分到页上、换成那一页宽高的比例；跨页一页一组，页外的丢掉", () => {
  const pages = [
    { page: 3, pane: "source", left: 100, top: 0, width: 600, height: 800 },
    { page: 4, pane: "source", left: 100, top: 820, width: 600, height: 800 },
  ];
  const bands = [
    { left: 160, top: 760, right: 640, bottom: 776 },
    { left: 160, top: 840, right: 400, bottom: 856 },
    { left: 20, top: 100, right: 60, bottom: 116 },
  ];
  const groups = bandsToPageRects(bands, pages);
  assert.deepEqual(groups.map((group) => [group.page, group.pane, group.rects.length]), [[3, "source", 1], [4, "source", 1]]);
  const [rect] = groups[0].rects;
  near(rect.x, 0.1);
  near(rect.y, 0.95);
  near(rect.w, 0.8);
  near(rect.h, 0.02);
  near(groups[1].rects[0].y, 0.025);
});

test("这一页画哪几条：栏要对上；译文上的只画正在读的那一版（没记版本的照画）；点中后划的那条；同一处同一段字算划过", () => {
  const list = [
    { id: "a", page: 2, pane: "source", versionId: null, rects: [{ x: 0.1, y: 0.1, w: 0.5, h: 0.02 }], text: "Ionic" },
    { id: "b", page: 2, pane: "translated", versionId: "v1", rects: [{ x: 0.1, y: 0.1, w: 0.5, h: 0.02 }], text: "离子" },
    { id: "c", page: 2, pane: "translated", versionId: null, rects: [{ x: 0.1, y: 0.3, w: 0.2, h: 0.02 }], text: "电导" },
    { id: "d", page: 2, pane: "source", versionId: null, rects: [{ x: 0.2, y: 0.1, w: 0.1, h: 0.02 }], text: "con" },
  ];
  assert.deepEqual(highlightsOnPage(list, 2, "source", "v2").map((h) => h.id), ["a", "d"]);
  assert.deepEqual(highlightsOnPage(list, 2, "translated", "v2").map((h) => h.id), ["c"], "换了版本不画别的版本的");
  assert.deepEqual(highlightsOnPage(list, 2, "translated", "v1").map((h) => h.id), ["b", "c"]);
  assert.deepEqual(highlightsOnPage(list, 2, "translated", null).map((h) => h.id), ["b", "c"], "宿主没给版本就照画");
  assert.equal(hitHighlight(highlightsOnPage(list, 2, "source", null), 0.25, 0.11)?.id, "d", "叠着的先认后划的");
  assert.equal(hitHighlight(highlightsOnPage(list, 2, "source", null), 0.5, 0.11)?.id, "a");
  assert.equal(hitHighlight(highlightsOnPage(list, 2, "source", null), 0.9, 0.5), null);
  assert.equal(findSameHighlight(list, 2, "source", " Ionic ")?.id, "a");
  assert.equal(findSameHighlight(list, 3, "source", "Ionic"), null);
});

test("后端的一条 → 阅读页的高亮；满了、版本不对、三种 404（旧后端没接口、书不在、高亮没了）各给中文", () => {
  const record = { highlight_id: "hl-1", document_id: "doc-1", pane: "translated", page: 5, translation_version_id: "v1", item_id: "p005-b0002", rects: [{ x: 0.1, y: 0.2, w: 0.3, h: 0.02 }], text: "离子电导", color: "yellow", created_at: "2026-12-03T01:00:00Z" };
  assert.deepEqual(fromHighlightRecord(record), { id: "hl-1", page: 5, pane: "translated", versionId: "v1", itemId: "p005-b0002", rects: [{ x: 0.1, y: 0.2, w: 0.3, h: 0.02 }], text: "离子电导", color: "yellow", important: false, createdAt: "2026-12-03T01:00:00Z" });
  assert.equal(fromHighlightRecord({ ...record, important: true }).important, true);
  assert.match(highlightFailure(405, {}).message, /后端版本太旧/);
  assert.match(highlightFailure(409, { error: { details: { reason: "highlight_limit" } } }).message, /满 5000 条/);
  assert.match(highlightFailure(400, { error: { details: { reason: "translation_version_not_in_document" } } }).message, /换到原文上/);
  assert.match(highlightFailure(404, {}).message, /不在了/);
  const oldBackend = highlightFailure(404, { code: 40400, message: "route not found", error: { code: "NOT_FOUND", http_status: 404, details: {} } });
  assert.match(oldBackend.message, /后端版本太旧/, "旧后端没有高亮接口，不该说「这条高亮不在了」");
  assert.equal(oldBackend.missing, "route");
  assert.match(highlightFailure(404, { message: "document not found: doc-1" }).message, /不在书库/);
  assert.equal(highlightFailure(404, { message: "highlight not found on document doc-1: hl-1" }).missing, "highlight");
  assert.equal(highlightFailure(500, { message: "炸了" }).status, 500);
});

test("演示数据：按页、高低排；字不能空、矩形 1–200 条；删没有的报错", async () => {
  const doc = `doc-${Date.now()}`;
  const base = { pane: "source", versionId: null, itemId: null, color: "yellow" };
  await mockReaderHighlights.create(doc, { ...base, page: 3, rects: [{ x: 0, y: 0.5, w: 0.1, h: 0.02 }], text: "后" });
  const first = await mockReaderHighlights.create(doc, { ...base, page: 3, rects: [{ x: 0, y: 0.1, w: 0.1, h: 0.02 }], text: " 先 " });
  assert.equal(first.text, "先");
  assert.deepEqual((await mockReaderHighlights.list(doc)).map((h) => h.text), ["先", "后"]);
  await assert.rejects(mockReaderHighlights.create(doc, { ...base, page: 1, rects: [{ x: 0, y: 0, w: 0.1, h: 0.1 }], text: "  " }), /不能空/);
  await assert.rejects(mockReaderHighlights.create(doc, { ...base, page: 1, rects: [], text: "字" }), /位置不对/);
  assert.equal(first.important, false);
  assert.equal((await mockReaderHighlights.update(doc, first.id, { important: true })).important, true);
  assert.deepEqual((await mockReaderHighlights.list(doc)).map((h) => h.important), [true, false]);
  await mockReaderHighlights.remove(doc, first.id);
  assert.equal((await mockReaderHighlights.list(doc)).length, 1);
  await assert.rejects(mockReaderHighlights.remove(doc, first.id), /没有这条/);
});

test("接线：高亮扩展排在提问前面（浮条「复制 · 高亮 · 批注 · 提问」）、浮条画扩展给的图标、宿主给端口、黄色不接鼠标", async () => {
  const { BUILTIN_READER_EXTENSIONS } = await import("../../../packages/reader/src/extensions/builtin.ts");
  const ids = BUILTIN_READER_EXTENSIONS.map((extension) => extension.id);
  assert.equal(ids.indexOf("highlights"), ids.indexOf("ask") - 1, `扩展顺序：${ids.join(", ")}`);
  const extension = read("../../../packages/reader/src/extensions/builtin/highlights.tsx");
  assert.match(extension, /inSelectionBar: done \? undefined : "高亮",\n\s+icon: HighlightIcon,/);
  assert.match(extension, /pane !== "compare"/, "对比版本的左栏不该画");
  assert.match(extension, /globalThis\.getSelection\?\.\(\)\?\.removeAllRanges\(\);/, "划完选区该收起");
  assert.match(read("../../../packages/reader/src/components/react-pdf/ReaderSelectionLayer.tsx"), /const Icon = action\.icon \?\? AskIcon;/);
  assert.match(read("../../../packages/reader/src/contracts/session.ts"), /highlights\?: ReaderHighlightsPort \| null;/);
  assert.match(read("../../src/features/reader/domain/host/data.ts"), /  highlights: hostReaderHighlightsPort\(\),/);
  assert.match(read("../../src/features/reader/domain/reader-highlights-port.ts"), /return isMockMode\(\) \? mockReaderHighlights : readerHighlightsPort;/);
  const css = read("../../../packages/reader/styles/selection.css");
  assert.match(css, /\.reader-highlight-layer \{[^}]*pointer-events: none;/, "高亮挡住了选字");
  assert.match(css, /\.reader-highlight \{[^}]*mix-blend-mode: multiply;/);
});

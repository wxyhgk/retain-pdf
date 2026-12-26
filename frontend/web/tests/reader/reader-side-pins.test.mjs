/** 左右两边钉住（2026-12-26 用户：「最好可以钉住左右侧边栏，方便学术用户」，要「类似之前的学术版」、不要浮窗）：
 * 目录、旁注直接写在书页两边；记在本机；书页大小不变，只往旁边让；对照时两栏的旁注都写在最右边。 */
import test from "node:test";
import assert from "node:assert/strict";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import { resolveReaderPageWidthBasis } from "../../../packages/reader/src/components/react-pdf/ReaderCompareGrid.tsx";
import { useSidePins } from "../../../packages/reader/src/hooks/use-side-pins.ts";
import { marginLayer } from "../../../packages/reader/src/margin/MarginNotes.tsx";
import { marginSpace } from "../../../packages/reader/src/margin/margin-place.ts";
import { notesFit, notesPad, NOTES_COLUMN_PX, TOC_COLUMN_PX } from "../../../packages/reader/src/pdf/notes-column.ts";
import { pageWidthFromShell } from "../../../packages/reader/src/pdf/reader-zoom.ts";
import { AnnotationToolbar } from "../../../packages/reader/src/annotations/AnnotationToolbar.tsx";
import { tocColumn } from "../../../packages/reader/src/shared/content/reader-toc.ts";
import { installReaderDom } from "../helpers/dom.mjs";

test("两边都钉住，书页和没钉时一样大，右边够写旁注；1280 到 1920 都是", () => {
  for (const window of [1280, 1440, 1680, 1920]) {
    const width = window - TOC_COLUMN_PX - NOTES_COLUMN_PX;
    const pages = pageWidthFromShell(resolveReaderPageWidthBasis(width, false, window, 0, TOC_COLUMN_PX + NOTES_COLUMN_PX), 0.5);
    assert.equal(pages, pageWidthFromShell(window, 0.5));
    const { pad, blank } = notesPad({ width, room: NOTES_COLUMN_PX, pages });
    assert.ok(blank >= NOTES_COLUMN_PX - 1 && marginSpace(blank).room === "wide", `${window}：右边空 ${blank}`);
    assert.ok(pages + pad <= width + NOTES_COLUMN_PX, "不撑出横向滚动");
  }
});

test("本来就空着一大截时书页不挪；放大到放不下，旁注把地方让回去", () => {
  assert.equal(notesPad({ width: 1140, room: 300, pages: 696 }).pad, 0);
  assert.deepEqual(notesPad({ width: 892, room: 300, pages: 1300 }), { pad: 0, blank: 0 });
  assert.deepEqual(notesPad({ width: 892, room: 0, pages: 696 }), { pad: 0, blank: 0 });
});

test("对照：两栏平分剩下的，右边那栏外面照样写得下", () => {
  const { pad, blank } = notesPad({ width: 892, room: 300, pages: 422, compare: true });
  assert.ok(pad <= 300 && blank >= 299);
  assert.ok((1192 - pad) / 2 >= 422, "每栏还放得下一页");
});

test("让出旁注以后书页区不到 560 就不让", () => {
  assert.equal(notesFit(860), true);
  assert.equal(notesFit(859), false);
  assert.equal(notesFit(0), false);
});

test("钉在左边的目录：只展开正读的那一章，只到节；读到更深的一条算在它那一节上", () => {
  const chapters = [
    { id: "1", title: "1 引言", page: 1, depth: 1, children: [{ id: "1.1", title: "1.1 背景", page: 2, depth: 2 }] },
    { id: "2", title: "2 方法", page: 5, depth: 1, children: [{ id: "2.1", title: "2.1 平均场", page: 6, depth: 2 }, { id: "2.1.1", title: "推导", page: 7, depth: 3 }, { id: "2.2", title: "2.2 修正", page: 9, depth: 2 }] },
  ];
  const ids = (page) => tocColumn(chapters, page).map(({ node, current }) => (current ? `*${node.id}` : node.id));
  assert.deepEqual(ids(7), ["1", "2", "*2.1", "2.2"]);
  assert.deepEqual(ids(5), ["1", "*2", "2.1", "2.2"]);
  assert.deepEqual(ids(2), ["1", "*1.1", "2"]);
});

test("对照时钉住：两栏的旁注都写在译文那一栏外面；没钉照旧各写各的", () => {
  const entry = (key, pane) => ({ key, page: 1, pane, y: 0.1, title: key, label: key, kind: "note", open: false, toggle() {}, body: () => null });
  const contributions = [{ id: "a", contribution: { margin: [entry("甲", "source"), entry("乙", "translated")], rulerNames: true } }];
  const drawn = (pinned, pane) => marginLayer(contributions, false, pinned)[0].render({ page: 1, pane, width: 400, height: 500 })?.props;
  assert.equal(drawn(true, "source"), undefined);
  assert.deepEqual(drawn(true, "translated").entries.map(({ key }) => key), ["甲", "乙"]);
  assert.equal(drawn(true, "translated").names, false, "整条都归旁注，尺子旁边不写名字");
  assert.deepEqual(drawn(false, "source").entries.map(({ key }) => key), ["甲"]);
});

test("笔记面板上有图钉：钉上、取消；放不下时不给", () => {
  const bar = (props) => renderToStaticMarkup(h(AnnotationToolbar, { total: 1, empty: false, filters: ["all"], query: "", filter: "all", onQuery() {}, onFilter() {}, onCopy() {}, onDownload() {}, copied: false, ...props }));
  assert.match(bar({ onPin() {} }), /aria-label="固定在右边"/);
  assert.match(bar({ onPin() {}, pinned: true }), /aria-label="取消固定"/);
  assert.doesNotMatch(bar({}), /固定/);
});

test("钉没钉记在本机，下次打开还在；窄屏上目录浮着钉住只管这一次", async () => {
  const dom = installReaderDom();
  const host = document.createElement("div");
  document.body.append(host);
  let pins;
  const Probe = () => { pins = useSidePins(); return null; };
  const open = async () => { const root = createRoot(host); await act(async () => root.render(h(Probe))); return root; };
  let root = await open();
  assert.deepEqual([pins.tocAt(true).pinned, pins.notes], [false, false]);
  await act(async () => { pins.tocAt(true).set(true); pins.setNotes(true); });
  await act(async () => root.unmount());
  root = await open();
  assert.deepEqual([pins.tocAt(true).pinned, pins.notes, pins.tocAt(false).pinned], [true, true, false]);
  await act(async () => pins.tocAt(false).set(true));
  await act(async () => root.unmount());
  root = await open();
  assert.equal(pins.tocAt(false).pinned, false);
  await act(async () => root.unmount());
  dom?.restore?.();
});

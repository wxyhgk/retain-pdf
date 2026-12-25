// 目录：书页区左缘的章节书签（ReaderChapterTabs.tsx、chapter-tabs.css），底下那条线叫出来的目录卡（ReaderToc.tsx、toc.css），
// 夹了书签的页顶上的红丝带（margin/PageRibbon.tsx）。数据在 packages/reader/src/shared/content/reader-toc.ts、chapter-label.ts。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  TOC_FILTER_MIN,
  filterToc,
  readerToc,
  tocCurrent,
  tocSize,
} from "../../../packages/reader/src/shared/content/reader-toc.ts";
import { chapterLabels, splitChapterTitle } from "../../../packages/reader/src/shared/content/chapter-label.ts";
import { chapterTabs, TABS_ALL_NAMED, TABS_MOST } from "../../../packages/reader/src/components/react-pdf/ReaderChapterTabs.tsx";
import { makeDom } from "../helpers/dom.mjs";

const node = (id, title, page, level, children = []) => ({ id, title, page, level, children });
/** 一本「大书」：12 章、每章 6 节（共 84 条）。 */
const BIG = Array.from({ length: 12 }, (_, c) => node(`${c}`, `第 ${c + 1} 章`, c * 30 + 1, 1,
  Array.from({ length: 6 }, (_, s) => node(`${c}.${s}`, `${c + 1}.${s + 1} 小节`, c * 30 + 2 + s * 4, 2))));

test("目录数据：有 PDF 书签用书签（只有一个书名根时拆开它，更深的层级摊进所在的章）；没书签用认出的标题，二级挂在前一个一级下", () => {
  const wrapped = [node("0", "整本书", 1, 1, [
    node("0.0", "第 1 章", 1, 2, [node("0.0.0", "1.1", 2, 3, [node("0.0.0.0", "1.1.1", 3, 4)])]),
    node("0.1", "第 2 章", 10, 2),
  ])];
  const toc = readerToc(wrapped, []);
  assert.deepEqual(toc.map((chapter) => chapter.title), ["第 1 章", "第 2 章"], "书名根拆开");
  assert.deepEqual(toc[0].children.map((child) => [child.title, child.depth]), [["1.1", 2], ["1.1.1", 3]], "更深的层级摊进章，深度照旧");
  const outline = [
    { itemId: "a", level: 2, page: 1, text: "前言" },
    { itemId: "b", level: 1, page: 2, text: "第 1 章" },
    { itemId: "c", level: 2, page: 3, text: "1.1" },
    { itemId: "d", level: 1, page: 9, text: "第 2 章" },
  ];
  const fromHeadings = readerToc([], outline);
  assert.deepEqual(fromHeadings.map((chapter) => [chapter.title, chapter.children.map((child) => child.title)]), [["前言", []], ["第 1 章", ["1.1"]], ["第 2 章", []]]);
  assert.equal(fromHeadings[1].itemId, "b", "按标题来的跳到那一块");
  assert.equal(tocSize(fromHeadings), 4);
  assert.deepEqual(readerToc([], []), []);
});

test("眼下在哪：页码不超过当前页的最后一条；章和它的第一节同页标那一节；一串都指向同一页时标第一条", () => {
  assert.deepEqual(tocCurrent(BIG, 1), { chapterId: "0", nodeId: "0" });
  assert.deepEqual(tocCurrent(BIG, 3), { chapterId: "0", nodeId: "0.0" });
  assert.deepEqual(tocCurrent(BIG, 95), { chapterId: "3", nodeId: "3.0" }, "第 4 章 91 页、4.1 在 92 页");
  const samePage = readerToc([node("0", "第 1 章", 5, 1, [node("0.0", "1.1", 5, 2), node("0.1", "1.2", 5, 2)]), node("1", "第 2 章", 5, 1)], []);
  assert.deepEqual(tocCurrent(samePage, 5), { chapterId: "0", nodeId: "0.0" });
  assert.deepEqual(tocCurrent(BIG, 0), { chapterId: null, nodeId: null });
});

test("PDF 书签是外文：书里认出的同一个标题有章号、有译文就用它；隔得远、对不上的照旧", () => {
  const outline = [
    { itemId: "a", level: 2, page: 9, text: "3 长程相互作用", original: "3 Can MLIPs really handle long-range" },
    { itemId: "b", level: 2, page: 10, text: "3.1 是什么？", original: "3.1 What is it?" },
    { itemId: "c", level: 2, page: 30, text: "致谢", original: "Thanks" },
  ];
  const toc = readerToc([
    node("0", "Can MLIPs really handle long-range interactions, and does it matter?", 9, 1, [node("0.0", "What is it?", 10, 2), node("0.1", "What", 10, 2)]),
    node("1", "Thanks", 12, 1),
  ], outline);
  assert.deepEqual(toc.map((chapter) => [chapter.title, chapter.children.map((child) => child.title)]), [["3 长程相互作用", ["3.1 是什么？", "What"]], ["Thanks", []]]);
});

test("没有 PDF 书签的论文：只有书名是一级时，按章号分出章和节，书名不当章；夹在中间没号的算节", () => {
  const entry = (itemId, text, level = 2) => ({ itemId, level, page: 1, text });
  const toc = readerToc([], [entry("t", "论文的名字", 1), entry("a", "摘要"), entry("1", "1 引言"), entry("1.1", "1.1 背景"), entry("x", "上述问题有望解决。"), entry("2", "2 方法"), entry("z", "致谢")]);
  assert.deepEqual(toc.map((chapter) => [chapter.title, chapter.children.map((child) => child.title)]), [["摘要", []], ["1 引言", ["1.1 背景", "上述问题有望解决。"]], ["2 方法", []], ["致谢", []]]);
});

test("章号：各种写法都认，小节号、普通开头不当章号", () => {
  const cases = {
    "3 长程相互作用": ["3", "长程相互作用"],
    "第三章 水": ["3", "水"],
    "第二十一章：火": ["21", "火"],
    "第 12 章": ["12", ""],
    "Chapter 4: Water": ["4", "Water"],
    "Part II Methods": ["II", "Methods"],
    "附录 A 数据": ["A", "数据"],
    "IV. Results": ["IV", "Results"],
    "二、方法": ["2", "方法"],
    "3.1 小节": ["", "3.1 小节"],
    "3D printing": ["", "3D printing"],
    "Part of the story": ["", "Part of the story"],
    "一个问题": ["", "一个问题"],
  };
  for (const [title, [number, name]] of Object.entries(cases)) assert.deepEqual(splitChapterTitle(title), { number, name }, title);
});

test("小签上写什么：有章号写章号，夹着的摘要写头一个字；一章都没号的按次序；只有章号没有章名的写整个标题", () => {
  assert.deepEqual(chapterLabels(["摘要", "1 引言", "2 方法"]).map(({ mark, name }) => [mark, name]), [["摘", "摘要"], ["1", "引言"], ["2", "方法"]]);
  assert.deepEqual(chapterLabels(["Water", "Fire"]).map(({ mark }) => mark), ["1", "2"]);
  assert.deepEqual(chapterLabels(["第 12 章"]), [{ mark: "12", name: "第 12 章" }]);
});

test("画哪几张：不多时张张写字；章多时只有眼下前后几张写字，薄片不超过上限，眼下这一章一定画", () => {
  const book = (count) => readerToc(Array.from({ length: count }, (_, c) => node(`${c}`, `第 ${c + 1} 章`, c + 1, 1)), []);
  assert.ok(chapterTabs(book(TABS_ALL_NAMED), "3").every((tab) => !tab.thin));
  const some = chapterTabs(book(30), "10");
  assert.equal(some.length, 30);
  assert.deepEqual(some.filter((tab) => !tab.thin).map((tab) => tab.mark), ["9", "10", "11", "12", "13"]);
  const many = chapterTabs(book(300), "101");
  assert.ok(many.length <= TABS_MOST + 5, `画了 ${many.length} 张`);
  assert.equal(many.find((tab) => tab.current).mark, "102");
});

test("过滤：章名中了列整章；只有节中了列这一章和中了的节；空的原样", () => {
  const big = readerToc(BIG, []);
  assert.equal(filterToc(big, " ").length, 12);
  assert.deepEqual(filterToc(big, "第 3 章").map((chapter) => [chapter.title, chapter.children.length]), [["第 3 章", 6]]);
  assert.deepEqual(filterToc(big, "5.2").map((chapter) => [chapter.title, chapter.children.map((child) => child.title)]), [["第 5 章", ["5.2 小节"]]]);
  assert.deepEqual(filterToc(big, "没有这个"), []);
});

async function mount() {
  const dom = makeDom("", { html: "<!doctype html><html><body><div id='root'></div></body></html>" });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { ReaderToc } = await import("../../../packages/reader/src/components/react-pdf/ReaderToc.tsx");
  const { ReaderProvider } = await import("../../../packages/reader/src/components/react-pdf/reader-context.tsx");
  const doc = dom.window.document;
  const root = createRoot(doc.getElementById("root"));
  const jumps = { pages: [], blocks: [], called: [] };
  const render = (props, regions = []) => React.act(async () => {
    root.render(React.createElement(ReaderProvider, { value: { regions }, hud: { currentPage: 95 } },
      React.createElement(ReaderToc, {
        onJumpPage: (page) => jumps.pages.push(page), onJumpBlock: (id) => jumps.blocks.push(id), onCalledChange: (next) => jumps.called.push(next), ...props,
      })));
  });
  const fire = (target, event) => React.act(async () => { target.dispatchEvent(event); });
  const click = (target) => fire(target, new dom.window.MouseEvent("click", { bubbles: true }));
  return { dom, doc, render, fire, click, jumps, done: () => { root.unmount(); dom.window.close(); } };
}

test("章节书签：眼下这一章标出来、写着章名；停上去出小条（全名和节），点节、点小签都跳；移开、按 Esc 收起；没有目录不画", async () => {
  const { dom, doc, render, fire, click, jumps, done } = await mount();
  await render({ bookmarks: BIG });
  const tabs = [...doc.querySelectorAll(".reader-chapter-tab")];
  assert.equal(tabs.length, 12);
  assert.equal(doc.querySelector('.reader-chapter-tab[aria-current="true"]').getAttribute("aria-label"), "第 4 章");
  assert.equal(doc.querySelector(".reader-toc-card"), null, "平时没有目录卡");
  assert.equal(doc.querySelector(".reader-chapter-slip"), null);
  await fire(tabs[1], new dom.window.MouseEvent("pointerover", { bubbles: true }));
  const slip = doc.querySelector(".reader-chapter-slip");
  assert.equal(slip.id, tabs[1].getAttribute("aria-describedby"));
  const rows = [...slip.querySelectorAll(".reader-chapter-slip-row")];
  assert.deepEqual(rows.map((row) => row.textContent).slice(0, 2), ["第 2 章31", "2.1 小节32"]);
  await click(rows[2]);
  await click(tabs[0]);
  assert.deepEqual(jumps.pages, [36, 1]);
  await fire(tabs[1], new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(doc.querySelector(".reader-chapter-slip"), null);
  await render({ bookmarks: [] }, [
    { itemId: "h1", source: { page: 1, text: "Intro" }, translated: { page: 1, text: "引言" }, markdown: "", regionType: "text", status: "translated", assetIds: [], assetUrls: [], subType: "title", headingLevel: 1 },
  ]);
  await click(doc.querySelector(".reader-chapter-tab"));
  assert.deepEqual(jumps.blocks, ["h1"], "按标题来的跳到那一块");
  await render({ bookmarks: [] });
  assert.equal(doc.querySelector(".reader-toc"), null, "没有目录不画");
  done();
});

test("目录卡：底下那条线叫出来；当前章展开、别的章收着；点一条跳过去就收；条目多时有过滤框；开着时不画书签", async () => {
  const { doc, render, click, jumps, done } = await mount();
  await render({ bookmarks: BIG, called: true });
  assert.equal(doc.querySelector(".reader-chapter-tab"), null);
  const nav = doc.querySelector(".reader-toc");
  assert.ok(nav.querySelector(".reader-toc-filter"), `超过 ${TOC_FILTER_MIN} 条有过滤框`);
  assert.match(nav.querySelector('.reader-toc-entry[aria-current="location"]').textContent, /4\.1 小节/);
  assert.ok(nav.querySelector('[aria-label="收起「第 4 章」"]'), "当前章展开");
  assert.ok(nav.querySelector('[aria-label="展开「第 2 章」"]'), "别的章收着");
  await click(nav.querySelector('[aria-label="展开「第 2 章」"]'));
  await click([...nav.querySelectorAll(".reader-toc-entry")].find((entry) => /2\.3 小节/.test(entry.textContent)));
  assert.deepEqual(jumps.pages, [31 + 1 + 8]);
  assert.deepEqual(jumps.called, [false]);
  await render({ bookmarks: BIG.slice(0, 1), called: true });
  assert.equal(doc.querySelector(".reader-toc-filter"), null, "条目少没有过滤框");
  done();
});

test("红丝带：夹了书签的页才有，对照时只在译文那一栏；点它取消书签", async () => {
  const { dom, doc, fire, click, done } = await mount();
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useRibbonLayer } = await import("../../../packages/reader/src/margin/PageRibbon.tsx");
  const { readReaderBookmarks, toggleReaderBookmark } = await import("../../../packages/reader/src/shared/state/reader-bookmarks.ts");
  globalThis.localStorage ??= dom.window.localStorage;
  toggleReaderBookmark("一本书", 7, "");
  const Pages = ({ single }) => {
    const layer = useRibbonLayer("一本书", single);
    return [[6, "translated"], [7, "translated"], [7, "source"]].map(([page, pane]) => React.createElement("div", { key: `${page}${pane}`, id: `${pane}-${page}` }, layer?.render({ page, pane, width: 100, height: 100, active: true })));
  };
  const host = doc.body.appendChild(doc.createElement("div"));
  const root = createRoot(host);
  const where = () => [...host.querySelectorAll(".reader-ribbon")].map((ribbon) => ribbon.parentElement.id);
  await React.act(async () => root.render(React.createElement(Pages, { single: true })));
  assert.deepEqual(where(), ["translated-7", "source-7"], "单栏时眼前是哪一栏就在哪一栏");
  await React.act(async () => root.render(React.createElement(Pages, { single: false })));
  assert.deepEqual(where(), ["translated-7"]);
  await click(host.querySelector(".reader-ribbon"));
  assert.deepEqual(where(), []);
  assert.deepEqual(readReaderBookmarks("一本书"), []);
  await React.act(async () => root.unmount());
  done();
});

test("摆在哪：书签贴着书页区左边、不占地方，手机上不画，书页挨着边和「书本」里收窄；目录卡固定成一栏时在中间工作区最左边", () => {
  const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");
  const toc = read("styles/toc.css");
  const tabs = read("styles/chapter-tabs.css");
  assert.match(toc, /\.reader-toc\s*\{[^}]*position:\s*absolute[^}]*left:\s*0[^}]*pointer-events:\s*none/s);
  assert.match(tabs, /@container reader-stage \(max-width: 600px\)\s*\{\s*\.reader-chapter-tabs\s*\{\s*display:\s*none/s);
  assert.match(tabs, /\[data-tight="true"\]:not\(:hover, :focus-within\) \.reader-chapter-tab\s*\{[^}]*width:\s*6px/s);
  assert.doesNotMatch(toc + tabs, /#[0-9a-f]{3,6}\b|--accent|--warn|--blue/i, "不用彩色");
  const app = read("src/ReaderAppReactPdf.tsx");
  const stage = app.slice(app.indexOf('<div className="reader-stage"'), app.indexOf("<ReaderCompareGrid"));
  assert.match(stage, /\{tocDocked \? null : <ReaderToc [^>]*called=\{tocCalled\} onCalledChange=\{setTocCalled\} tucked=\{book\.on\} tabs=\{book\.on \|\| room\.shape !== "wide"\} \/>\}/, "在书页区里（没固定成一栏时）；左边写着目录时不画书签");
  const workspace = app.slice(app.indexOf('<div className="reader-workspace">'), app.indexOf('<div className="reader-stage"'));
  assert.match(workspace, /\{tocDocked \? <ReaderToc [^>]*pinned docked onPinChange=\{pinToc\} \/> : null\}\s*<ReaderFinderArea/, "固定成一栏时在中间工作区最左边");
  assert.match(app, /const tocDocked = tocPinned && finderState\.pinned;/, "屏够宽才固定成一栏（和左栏同一条线）");
  assert.match(app, /compareFitsStage\(c\.shell\.shellWidth, sideDocked \|\| leftDocked \|\| tocDocked\)/, "固定的目录也算让位");
  assert.match(read("src/components/react-pdf/ReaderFinder.tsx"), /const TAB_TITLES: Record<ReaderFinderTab, string> = \{ search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" \};/, "左栏没有目录页签（2026-11-30 加了「去过」）");
});

test("固定目录（2026-11-28）：卡片顶上的图钉（顶栏的「目录」按钮同一天去掉了）；浮着固定时卡片一直开着、按 Esc 收起；固定成一栏时不画书签", async () => {
  const dom = makeDom("", { html: "<!doctype html><html><body><div id='root'></div></body></html>" });
  const React = await import("react");
  const { act } = React;
  const { createRoot } = await import("react-dom/client");
  const { ReaderToc } = await import("../../../packages/reader/src/components/react-pdf/ReaderToc.tsx");
  const { ReaderProvider } = await import("../../../packages/reader/src/components/react-pdf/reader-context.tsx");
  const root = createRoot(dom.window.document.getElementById("root"));
  const doc = dom.window.document;
  const pins = [];
  const render = async (pinned, docked = false, called = false) => {
    await act(async () => {
      root.render(React.createElement(ReaderProvider, { value: { regions: [] }, hud: { currentPage: 95 } },
        React.createElement(ReaderToc, { bookmarks: BIG, onJumpPage() {}, onJumpBlock() {}, pinned, docked, called, onPinChange: (next) => pins.push(next) })));
    });
  };
  await render(false, false, true);
  const nav = doc.querySelector(".reader-toc");
  const pin = nav.querySelector(".reader-toc-head .reader-toc-pin");
  assert.equal(pin.getAttribute("aria-label"), "固定在左边");
  await act(async () => { pin.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })); });
  assert.deepEqual(pins.splice(0), [true], "点图钉固定");
  await render(true);
  assert.ok(nav.querySelector(".reader-toc-card"), "没叫也开着");
  assert.ok(nav.querySelector('[aria-label="收起「第 4 章」"]'), "一钉住就展开当前章");
  assert.equal(nav.querySelector(".reader-toc-pin").getAttribute("aria-label"), "取消固定");
  await act(async () => { nav.querySelector(".reader-toc-entry").dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  assert.deepEqual(pins.splice(0), [false], "浮着固定时按 Esc 收起");
  await render(true, true);
  assert.equal(doc.querySelector(".reader-toc"), null, "固定成一栏时不画书签");
  const dock = doc.querySelector("nav.reader-toc-dock");
  assert.ok(dock.querySelector('[aria-label="收起「第 4 章」"]'), "一栏里也展开当前章");
  await act(async () => { dock.querySelector(".reader-toc-pin").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })); });
  assert.deepEqual(pins.splice(0), [false], "一栏里点图钉取消固定");
  root.unmount();
  dom.window.close();
  const css = readFileSync(new URL("../../../packages/reader/styles/toc.css", import.meta.url), "utf8");
  assert.match(css, /\.reader-toc-dock\s*\{[^}]*flex:\s*none;[^}]*width:\s*var\(--reader-sidebar-width, 248px\)/s, "一栏和左栏一样宽、实占");
});

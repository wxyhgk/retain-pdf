/** 双页阅读（2026-12-03 用户：「增加双页阅读」「双页只能非对照阅读中用」）：分行、翻页按行、对照和窄屏不排、存设置、当前页认左页、接线。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  effectiveSpread,
  normalizeReaderSpread,
  SPREAD_MIN_STAGE_PX,
  spreadRowOf,
  spreadRowStart,
  stepSpreadPage,
} from "../../../packages/reader/src/shared/state/reader-spread.ts";
import { loadReaderViewState, saveReaderViewState } from "../../../packages/reader/src/shared/state/reader-view-state.ts";
import { pickPageAtFocus } from "../../../packages/reader/src/pdf/scroll-to-page.ts";
import { matchReaderKeyBinding } from "../../../packages/reader/src/hooks/reader-keyboard-map.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("分行：cover 第 1 页单独、然后 2-3、4-5；pairs 1-2、3-4；off 一页一行", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((p) => spreadRowOf(p, "cover")), [0, 1, 1, 2, 2]);
  assert.deepEqual([0, 1, 2].map((r) => spreadRowStart(r, "cover")), [1, 2, 4]);
  assert.deepEqual([1, 2, 3, 4].map((p) => spreadRowOf(p, "pairs")), [0, 0, 1, 1]);
  assert.deepEqual([0, 1, 2].map((r) => spreadRowStart(r, "pairs")), [1, 3, 5]);
  assert.deepEqual([1, 2, 3].map((p) => spreadRowOf(p, "off")), [0, 1, 2]);
});

test("翻页键按行走，落在下一行左边那页；在右页上往回也不会原地不动；两头钳住", () => {
  assert.equal(stepSpreadPage(1, 1, "cover", 10), 2);
  assert.equal(stepSpreadPage(2, 1, "cover", 10), 4);
  assert.equal(stepSpreadPage(3, 1, "cover", 10), 4, "当前认成右页时下一行也是 4");
  assert.equal(stepSpreadPage(3, -1, "cover", 10), 1);
  assert.equal(stepSpreadPage(5, -1, "cover", 10), 2);
  assert.equal(stepSpreadPage(1, -1, "cover", 10), 1);
  assert.equal(stepSpreadPage(10, 1, "cover", 10), 10);
  assert.equal(stepSpreadPage(9, 1, "cover", 9), 9, "最后一行只有一页");
  assert.equal(stepSpreadPage(2, 1, "pairs", 10), 3);
  assert.equal(stepSpreadPage(4, 1, "off", 10), 5);
  assert.equal(stepSpreadPage(4, -1, "off", 10), 3);
});

test("对照里不排双页；阅读区窄了照单页排（宽度还没量出来时不收）", () => {
  assert.equal(effectiveSpread("cover", true, 1600), "off");
  assert.equal(effectiveSpread("cover", false, SPREAD_MIN_STAGE_PX - 1), "off");
  assert.equal(effectiveSpread("cover", false, SPREAD_MIN_STAGE_PX), "cover");
  assert.equal(effectiveSpread("pairs", false, 0), "pairs");
  assert.equal(effectiveSpread("off", false, 1600), "off");
});

test("按书存双页；旧存档没有这一项当关、乱写的值丢掉", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  assert.equal(loadReaderViewState("doc:spread", storage), null);
  saveReaderViewState("doc:spread", { zoom: 0.5 }, storage);
  assert.equal(loadReaderViewState("doc:spread", storage).spread, undefined);
  saveReaderViewState("doc:spread", { spread: "cover" }, storage);
  assert.equal(loadReaderViewState("doc:spread", storage).spread, "cover");
  assert.equal(loadReaderViewState("doc:spread", storage).zoom, 0.5, "存双页不冲掉缩放");
  assert.equal(normalizeReaderSpread("four"), undefined);
});

test("当前页：同一高度的两页（双页的一行）认左边、页码小的那页", () => {
  const page = (n, top, left) => ({
    getAttribute: (name) => (name === "data-reader-page" ? String(n) : null),
    dataset: { readerPage: String(n) },
    getBoundingClientRect: () => ({ top, bottom: top + 800, left, right: left + 600, width: 600, height: 800 }),
  });
  const row = [page(2, 0, 0), page(3, 0, 620), page(4, 820, 0), page(5, 820, 620)];
  assert.equal(pickPageAtFocus(row, 100)?.page, 2);
  assert.equal(pickPageAtFocus(row, 900)?.page, 4);
});

test("接线：S 开关双页；开关在底栏（12-03 用户：「双页阅读是放在底部的」），对照时变灰、顶上页签不放；对照时网格给 off；页列表换两列网格、第 1 页靠右", () => {
  assert.equal(matchReaderKeyBinding("s")?.action, "spread");
  assert.equal(matchReaderKeyBinding("S")?.action, "spread");
  const display = read("../../../packages/reader/src/components/react-pdf/ReaderDisplayTools.tsx");
  assert.match(display, /className="reader-react-hud-btn reader-react-hud-spread"[\s\S]*?disabled=\{!props\.spread\.available\}/);
  const app = read("../../../packages/reader/src/ReaderAppReactPdf.tsx");
  assert.match(app, /available: visiblePdfMode !== "compare", onToggle: toggleSpread/);
  assert.match(app, /if \(!book\.on \|\| c\.spread === "off"\) c\.toggleSpread\(\);/, "开着书本时点双页：先合上书，再保证双页开着");
  const tabs = read("../../../packages/reader/src/components/react-pdf/ReaderWorkspaceTabs.tsx");
  assert.doesNotMatch(tabs, /spread/i, "顶上只放模式切换");
  const grid = read("../../../packages/reader/src/components/react-pdf/ReaderCompareGrid.tsx");
  assert.match(grid, /const spread: ReaderSpread = compareMode \? "off" : props\.spread \?\? ctx\?\.spread \?\? "off";/);
  assert.match(grid, /&& !presentation\.compareMode && spread === "off",/, "双页时 50% 是一页占书页区一半");
  const keyboard = read("../../../packages/reader/src/hooks/use-reader-keyboard.ts");
  assert.match(keyboard, /if \(!toggleSpread \|\| mode === "compare" \|\| event\.repeat\) return;/);
  const controller = read("../../../packages/reader/src/hooks/use-reader-react-controller.ts");
  assert.match(controller, /mode: layoutKey,/, "开关双页、窄了退单页时锚点照换模式那样滚回去");
  const css = read("../../../packages/reader/styles/react-pdf.css");
  assert.match(css, /\.reader-react-pdf-wrap\[data-reader-spread\] \.reader-react-pdf-document \{[^}]*grid-template-columns: repeat\(2, var\(--reader-spread-page-width, 480px\)\);/);
  assert.match(css, /\[data-reader-spread="cover"\] \.reader-react-pdf-document > :first-child \{\s*grid-column: 2;/);
});

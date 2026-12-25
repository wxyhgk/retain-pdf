/** 图标都在 @retainpdf/icons，一个图形一个用途（2026-12-25 照 logo 画过一套，用户又要回十二月初的细线图标：名字没变，图形换回 lucide）。
 * 起因：「对照」「双页」「对照 PDF」是同一个 Columns2，「Markdown」「批注」两个本子分不清。 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import * as pack from "../../../packages/icons/src/index.ts";

const PACKAGES = new URL("../../../packages/", import.meta.url);
const icons = Object.entries(pack).filter(([name]) => name.endsWith("Icon"));
const sources = (dir) => readdirSync(new URL(`${dir}/src/`, PACKAGES), { recursive: true })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => [`${dir}/src/${file}`, readFileSync(new URL(`${dir}/src/${file}`, PACKAGES), "utf8")]);
// 白板包里讲解脚本的演示播放器不在阅读页里，不算。
const users = [...sources("reader"), ...sources("ask"), ...sources("ui"), ...sources("whiteboard").filter(([file]) => file.startsWith("whiteboard/src/reading/"))];
const lucide = (list) => list.flatMap(([file, text]) => (text.match(/import (?:type )?\{[^}]*\} from "lucide-react"/g) ?? []).map((line) => [file, line.match(/\{([^}]*)\}/)[1].split(",").map((name) => name.trim()).filter(Boolean).sort()]));

/** 箭头共用：▾ ▸、上一个、返回、以前的。 */
const ARROWS = ["BackIcon", "PrevIcon", "NextIcon", "UpIcon", "DownIcon", "CaretIcon", "CaretRightIcon"];

test("一个图形只给一个用途（箭头除外）；都是细线：线宽 1.75", () => {
  assert.ok(icons.length > 60);
  const seen = new Map();
  for (const [name, Icon] of icons) {
    const shape = renderToStaticMarkup(createElement(Icon));
    assert.match(shape, /^<svg[^>]*viewBox="0 0 24 24"[^>]*stroke-width="1\.75"/, name);
    if (ARROWS.includes(name)) continue;
    assert.ok(!seen.has(shape), `${name} 和 ${seen.get(shape)} 是同一个图形`);
    seen.set(shape, name);
  }
});

test("接口和以前一样：size、className、读屏的字、ref 都接；加过书签的是涂实的", () => {
  const html = renderToStaticMarkup(createElement(pack.CompareIcon, { ...pack.BAR_ICON, className: "mine", "aria-hidden": true }));
  assert.match(html, /^<svg[^>]*width="16" height="16"/);
  assert.match(html, /class="[^"]*mine"/);
  assert.match(html, /aria-hidden="true"/);
  assert.equal(typeof pack.CompareIcon.render, "function", "forwardRef");
  assert.deepEqual([pack.BAR_ICON, pack.ITEM_ICON, pack.SMALL_ICON, pack.CARET_ICON].map(({ size }) => size), [16, 14, 12, 12]);
  const fill = (Icon) => renderToStaticMarkup(createElement(Icon)).match(/^<svg[^>]* fill="([^"]*)"/)[1];
  assert.deepEqual([fill(pack.BookmarkIcon), fill(pack.BookmarkedIcon)], ["none", "currentColor"]);
});

test("图标包只引 react 和 lucide", () => {
  for (const [file, text] of sources("icons")) {
    for (const [, from] of text.matchAll(/from "([^"]+)"/g)) assert.ok(["react", "lucide-react"].includes(from) || from.startsWith("./"), `${file} 引了 ${from}`);
  }
});

test("画了的都有人用；还没换的只有这几处，只许减", () => {
  const used = new Set(users.flatMap(([, source]) => [...source.matchAll(/import (?:type )?\{([^}]*)\} from "@retainpdf\/icons"/g)]
    .flatMap(([, names]) => names.split(",").map((name) => name.trim().split(" as ")[0]))));
  assert.deepEqual(icons.map(([name]) => name).filter((name) => !used.has(name)), []);
  assert.deepEqual(lucide(users).sort(([a], [b]) => a.localeCompare(b)), [
    // 照搬 assistant-ui 的：语音、点赞、音视频文件、暂停这些我们没开。
    ["ask/src/ui/elements/agent-status.tsx", ["CheckIcon", "PauseIcon", "RotateCcwIcon", "XIcon"]],
    ["ask/src/ui/elements/file.tsx", ["BracesIcon", "MusicIcon", "VideoIcon"]],
    ["ask/src/ui/elements/image.tsx", ["ImageOffIcon", "ShieldAlertIcon"]],
    ["ask/src/ui/elements/media-player.tsx", ["PauseIcon", "PlayIcon"]],
    ["ask/src/ui/elements/thread.aui.tsx", ["AudioLinesIcon", "MicIcon", "PhoneIcon", "ThumbsDownIcon", "ThumbsUpIcon"]],
  ]);
  assert.ok(!existsSync(new URL("reader/src/shared/react/reader-icons.ts", PACKAGES)));
});

test("阅读页、问答窗里图标的大小用包里的几档，不写数字", () => {
  for (const [file, text] of users) {
    // BrandIcon、AgentIcon 画的是厂商的标，另有尺寸。
    assert.doesNotMatch(text, /<(?!Brand|Agent)\w+Icon[^>\n]* size=\{\d/, file);
  }
});

/** 白板打进网页时去掉的东西（scripts/whiteboard-bundle.mjs），和编出来的产物：不开白板不下载，开了不向外面的网站要东西。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cssAsScript, withoutFontFaces, withoutFontFallback, withoutRequire } from "../../scripts/whiteboard-bundle.mjs";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(WEB, "dist");

const text = (file) => readFileSync(file, "utf8");

/** 从 entry 出发 import 得到的全部文件；lazy 时按需加载的也算；known 里的不再往下走。 */
function reach(entry, { lazy = false, known = new Set(), seen = new Set() } = {}) {
  if (seen.has(entry) || known.has(entry)) return seen;
  seen.add(entry);
  const pattern = lazy ? /(?:from|import)\s*\(?\s*"(\.[^"]+\.js)"/g : /(?:from|import)\s*"(\.[^"]+\.js)"/g;
  for (const match of text(entry).matchAll(pattern)) reach(path.resolve(path.dirname(entry), match[1]), { lazy, known, seen });
  return seen;
}

test("样式变成插 <style> 的 JS，自带字体的 @font-face 去掉", () => {
  const css = withoutFontFaces('@font-face { font-family: X; src: url("x.woff2"); }\n.a { color: "`\\"" }');
  assert.doesNotMatch(css, /font-face/);
  const styles = [];
  new Function("document", cssAsScript(css))({ createElement: () => ({ dataset: {} }), head: { append: (style) => styles.push(style.textContent) } });
  assert.deepEqual(styles, [css]);
});

test("字体兜底地址换成本站；换了版本认不出来就报错，不悄悄漏", () => {
  assert.equal(withoutFontFallback("let a=1"), "let a=1");
  assert.equal(withoutFontFallback("x=`https://esm.sh/${n}@${v}/dist/prod/`;"), "x=document.baseURI;");
  assert.throws(() => withoutFontFallback('x="https://esm.sh/new"'), /esm\.sh/);
});

test("typeof require 的垫片不带进公共运行时（带进去几千个产物文件跟着改名）", () => {
  assert.equal(withoutRequire("let a=1"), "let a=1");
  assert.match(withoutRequire('typeof require<"u"?require:0'), /^var require;/);
});

test("Excalidraw 锁在 0.18.1，产物带着它的许可声明", () => {
  const manifest = JSON.parse(readFileSync(path.join(WEB, "../packages/whiteboard/package.json"), "utf8"));
  assert.equal(manifest.dependencies["@excalidraw/excalidraw"], "0.18.1");
  assert.match(readFileSync(path.join(DIST, "THIRD_PARTY_LICENSES.txt"), "utf8"), /Excalidraw[\s\S]*MIT/);
});

test("产物：阅读页首屏不带白板；白板那几块里没有外面的网址（esm.sh）、Mermaid 引擎", () => {
  const chunks = path.join(DIST, "chunks/reader");
  const panel = readdirSync(chunks).find((name) => /^ReaderWhiteboardPanel.*\.js$/.test(name));
  assert.ok(panel, "白板没有单独成块");
  const first = reach(path.join(DIST, "reader.bundle.js"));
  const holding = (files, pattern) => [...files].filter((file) => pattern.test(text(file))).map((file) => path.basename(file));
  assert.deepEqual(holding(first, /excalidraw/i), [], "首屏带进了白板");
  assert.deepEqual(holding(first, /Dynamic require of/), [], "公共运行时又多了 require 垫片，看 withoutRequire");
  const board = reach(path.join(chunks, panel), { lazy: true, known: first });
  assert.ok(holding(board, /excalidraw/i).length > 0, "没走到 Excalidraw，这条测试看错了地方");
  assert.deepEqual(holding(board, /esm\.sh|flowchart-v2|langium/), []);
});

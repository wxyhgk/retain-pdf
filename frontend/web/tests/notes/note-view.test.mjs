/** 笔记的显示（@retainpdf/notes 的 drawNote）：和编辑器同一套写法；不安全的不放行，不认识的原样露出来。 */
import test from "node:test";
import assert from "node:assert/strict";
import { installNoteDom } from "./editor-dom.mjs";

async function drawn(markdown, check) {
  const { restore } = installNoteDom();
  try {
    const { drawNote } = await import("../../../packages/notes/dist/view/render-note.js");
    const host = document.createElement("div");
    host.append(drawNote(markdown));
    await check(host);
  } finally {
    restore();
  }
}

test("换行就是换行；行内、行间、\\(…\\) 公式都画；裸的 LaTeX 也认", () => drawn("一\n二 $x^2$ \\(y\\)\n\n$$\nE\n$$\n\n设 \\frac{a}{b} 为", (host) => {
  assert.ok(host.querySelector("p br"));
  assert.equal(host.querySelectorAll(".note-inline-math .katex").length, 3);
  assert.equal(host.querySelectorAll(".note-display-math .katex-display").length, 1);
  assert.equal(host.querySelector(".note-inline-math").getAttribute("aria-label"), "x^2", "读屏听到源码");
}));

test("画坏的公式露出源码，不影响别的", () => drawn("$\\frac{a$ 后面 **粗**", (host) => {
  assert.ok(host.querySelector(".note-inline-math.is-error"));
  assert.equal(host.querySelector("strong").textContent, "粗");
}));

test("待办、提示块、表格、脚注、空行", () => drawn("- [ ] 甲\n- [x] 乙\n\n> [!NOTE]\n> 字\n\n|a|b|\n|--|:-:|\n|1|2|\n\n话[^1]\n\n<br />\n\n[^1]: 注", (host) => {
  assert.deepEqual([...host.querySelectorAll("li")].map((item) => item.dataset.checked), ["false", "true"]);
  assert.equal(host.querySelector(".note-callout").dataset.label, "说明");
  assert.equal(host.querySelectorAll("th").length, 2);
  assert.equal(host.querySelectorAll("td")[1].style.textAlign, "center");
  assert.equal(host.querySelector(".note-footnote").textContent, "1");
  assert.ok([...host.children].some((child) => child.tagName === "BR"));
}));

test("出处按先后编号，同一处同一个号；行内代码里的不动", () => drawn("见[[p012-b0003#2]]和[[p013-b0001]]，又见[[p012-b0003#2]]；`[[p1-b1]]`", (host) => {
  assert.deepEqual([...host.querySelectorAll("sup.note-cite")].map((mark) => mark.textContent), ["1", "2", "1"]);
  assert.equal(host.querySelector("code").textContent, "[[p1-b1]]");
}));

test("链接只放行网页、邮件、retainpdf:；外站的图不去下，自带的图画出来", () => drawn("[a](https://example.com) [b](retainpdf://open?page=3) [c](javascript:alert(1)) ![图](https://example.com/a.png) ![己](data:image/png;base64,iVBORw0KGgo=)", (host) => {
  assert.deepEqual([...host.querySelectorAll("a")].map((link) => link.getAttribute("href")), ["https://example.com", "retainpdf://open?page=3", null]);
  assert.deepEqual([...host.querySelectorAll("img")].map((image) => image.alt), ["己"]);
  assert.match(host.querySelector(".note-image-away").textContent, /图/);
}));

test("写进来的 HTML 是字，不是标签", () => drawn("a <img src=x onerror=alert(1)> b\n\n<script>alert(1)</script>\n\n<f1-e32/>", (host) => {
  assert.equal(host.querySelector("img, script, f1-e32"), null);
  assert.match(host.textContent, /<img src=x onerror=alert\(1\)>/);
  assert.match(host.textContent, /<f1-e32\/>/);
}));

test("选一段复制：公式是 TeX，出处角标不带，折行用的那份藏着的公式不重复", () => drawn("势 $x^2$ [[p1-b1]]。\n\n$$\na+b\n$$", async (host) => {
  const { copyOf } = await import("../../../packages/ui/src/lib/clean-copy.ts");
  const spare = host.querySelector(".katex-display").cloneNode(true);
  spare.hidden = true;
  host.querySelector(".note-display-math-formula").append(spare);
  const range = document.createRange();
  range.selectNodeContents(host);
  assert.equal(copyOf(range, "sup.note-cite").text, "势 $x^2$。\n$$\na+b\n$$");
}));

/** 笔记编辑器（@retainpdf/notes）：打开不改一个字不变、改一处只动一处、边打边排版、公式、中文输入法、Esc 和 ⌘Enter。 */
import test from "node:test";
import assert from "node:assert/strict";
import { withEditor, pause } from "./editor-dom.mjs";

/** 以前存下来的各种写法：手写的、从回答存的、别处粘来的。 */
const OLD_NOTES = {
  纯文字: "和第 3 节矛盾",
  软换行: "第一行\n第二行\n\n第二段",
  行尾两个空格: "第一行  \n第二行",
  引用原文: "> 离子电导率随温度\n> 升高\n\n这里不对",
  出处: "见 [[p012-b0003#2]] 和 [[p013-b0001]]。",
  retainpdf链接: "回到 [第 3 页](retainpdf://open?page=3)",
  图片: "![图 1](https://example.com/a.png)\n\n![](data:image/png;base64,iVBORw0KGgo=)",
  各种列表: "* 甲\n    * 乙\n+ 丙\n\n1) 一\n2) 二\n\n- [ ] 没做\n- [x] 做了",
  表格: "|材料|值|\n|--|:-:|\n|LiPS|12|\n",
  代码: "~~~python\nprint(1)\n~~~\n\n    缩进的代码",
  公式: "行内 $\\sigma$、\\(x\\)，\n\n$$\nE=mc^2 \\tag{1}\n$$\n\n\\[\na+b\n\\]",
  提示块: "> [!WARNING] 当心\n> 会炸",
  不认识的HTML: "a <f1-e32/> b\n\n<details>\n<summary>x</summary>\n</details>",
  下标标记: "Tm<sup>3+</sup>、H<sub>2</sub>O，==高亮==",
  定义行: "见 [文献][1]。\n\n[1]: https://example.com/x",
  标题两种写法: "标题\n===\n\n### 小标题 ###",
  带回车: "一\r\n\r\n二\r\n",
  前后空白: "\n\n  正文  \n\n\n",
  美元和下划线: "花了 $5 到 $10，a_b_c，3 * 4 * 5",
  分隔线: "一\n\n* * *\n\n二",
  脚注: "话[^1]。\n\n[^1]: 注",
};

for (const [name, source] of Object.entries(OLD_NOTES)) {
  test(`打开不改，一个字不变：${name}`, () => withEditor(source, async ({ editor, changes }) => {
    editor.focus();
    await pause();
    assert.equal(editor.markdown(), source);
    assert.deepEqual(changes, [], "没改就不报改动");
  }));

  test(`前面加一段，原来的一个字节不动：${name}`, () => withEditor(source, async ({ editor, view, changes }) => {
    view.dispatch(view.state.tr.insert(0, view.state.schema.nodes.paragraph.create(null, view.state.schema.text("新加的"))));
    assert.ok(changes.length >= 1);
    assert.equal(editor.markdown().replace(/\r\n/g, "\n").replace(/^\s*新加的\n\n/, "").trim(), source.replace(/\r\n/g, "\n").trim());
  }));
}

test("改一处只动那一处：中间一段改了字，前后的表格、列表、公式照旧", () => {
  const source = "|a|b|\n|--|:-:|\n|1|2|\n\n中间\n\n* 甲\n* 乙\n\n\\[\nx\n\\]\n";
  return withEditor(source, ({ editor, view }) => {
    let at = 0;
    view.state.doc.descendants((node, pos) => { if (node.isText && node.text === "中间") at = pos + 2; });
    view.dispatch(view.state.tr.insertText("改了", at));
    assert.equal(editor.markdown(), source.replace("中间", "中间改了"));
  });
});

test("改待办里的字，前面的框还在；点框打勾只动那一个", () => withEditor("- [ ] 复核图 3\n- [x] 读完", ({ editor, view, host, type }) => {
  editor.focus();
  type("了");
  assert.equal(editor.markdown(), "- [ ] 复核图 3\n- [x] 读完了");
  const box = host.querySelector("li");
  box.getBoundingClientRect = box.firstElementChild.getBoundingClientRect = () => ({ left: 20 });
  box.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0, clientX: 4 }));
  assert.equal(editor.markdown(), "- [x] 复核图 3\n- [x] 读完了");
}));

test("边打边排版：标题、列表、待办、引用、代码、粗体", () => withEditor("", ({ editor, type, press }) => {
  editor.focus();
  type("## 题\n- 一\n二\n\n[] 复核\n\n> 引\n\n字 **粗**后\n```js\na\n");
  press("Enter", { metaKey: true });
  assert.equal(editor.markdown().replace(/^\* \[ \]/m, "- [ ]"), "## 题\n\n- 一\n- 二\n\n- [ ] 复核\n\n> 引\n\n字 **粗**后\n\n```js\na\n\n```");
}));

test("表格：打一行表头回车就成表，Tab 走格子，最后一格再 Tab 加一行", () => withEditor("", ({ editor, type, press }) => {
  editor.focus();
  type("| 材料 | 值 |\nLiPS");
  assert.ok(press("Tab"));
  type("12");
  assert.ok(press("Tab"));
  type("LGPS");
  const rows = editor.markdown().split("\n").map((row) => row.split("|").map((cell) => cell.trim()).filter((cell) => cell && !/^-+$/.test(cell)));
  assert.deepEqual(rows, [["材料", "值"], [], ["LiPS", "12"], ["LGPS"]]);
}));

test("Tab 只在列表、表格里留住；写普通的字时照常走到下一个控件", async () => {
  await withEditor("一句话", ({ editor, press }) => { editor.focus(); assert.equal(press("Tab"), false); });
  await withEditor("- 甲", ({ editor, press }) => { editor.focus(); assert.equal(press("Tab"), true, "第一项没得缩进，也不离开"); });
  await withEditor("- 甲\n- 乙", ({ editor, press }) => { editor.focus(); assert.equal(press("Tab"), true); assert.equal(editor.markdown(), "- 甲\n  - 乙"); });
});

test("行内公式：打 $…$ 原处画出来，存的是写的 LaTeX；行间公式打 $$ 回车", () => withEditor("", async ({ editor, host, type, press }) => {
  editor.focus();
  type("能量 $E=mc^2");
  assert.ok(host.querySelector(".note-math-capsule .katex"), "写着的时候就画");
  type("$");
  assert.ok(host.querySelector(".note-inline-math .katex"));
  type(" 成立\n$$\n");
  await pause();
  const source = host.querySelector(".note-display-math textarea");
  assert.ok(source, "源码长在公式块里面");
  source.value = "a+b";
  source.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(editor.markdown(), "能量 $E=mc^2$ 成立\n\n$$\na+b\n$$");
}));

test("写坏的公式不丢：原样存着，能接着改", () => withEditor("$\\frac{a$ 和 $\\nosuch$", ({ editor, host, type }) => {
  assert.ok(host.querySelector(".note-inline-math.is-error"));
  editor.focus();
  type("！");
  assert.equal(editor.markdown(), "$\\frac{a$ 和 $\\nosuch$！");
}));

test("提示块、出处、外站图：画得出来，改旁边的字它们不动", () => {
  const source = "> [!TIP] 标题\n> 字 [[p1-b2#3]]\n\n![图](https://example.com/a.png) 后";
  return withEditor(source, ({ editor, host, type }) => {
    assert.equal(host.querySelector(".note-callout").dataset.label, "标题");
    assert.equal(host.querySelector(".note-cite").dataset.n, "1");
    assert.equal(host.querySelector("img[src]"), null, "外站的图不去下");
    assert.match(host.querySelector(".note-image-away").textContent, /图/);
    editor.focus();
    type("面");
    assert.equal(editor.markdown(), `${source}面`);
  });
});

test("中文输入法：拼字时的回车、Esc、⌘Enter 归输入法，不算写完", () => {
  const done = [];
  return withEditor("字", ({ editor, view, press }) => {
    editor.focus();
    view.dom.dispatchEvent(new window.CompositionEvent("compositionstart", { bubbles: true }));
    assert.equal(editor.composing(), true);
    for (const [key, init] of [["Enter", {}], ["Escape", {}], ["Enter", { metaKey: true }]]) press(key, { isComposing: true, keyCode: 229, ...init });
    assert.deepEqual(done, []);
    assert.equal(editor.markdown(), "字");
  }, { onSubmit: () => done.push("submit"), onEscape: () => done.push("escape") });
});

test("Esc、⌘Enter 是写完；正写着公式时 Esc 先收公式", () => {
  const done = [];
  return withEditor("", ({ editor, press, type }) => {
    editor.focus();
    type("$x");
    press("Escape");
    assert.deepEqual(done, [], "先收公式");
    assert.equal(editor.markdown(), "$x$");
    press("Escape");
    press("Enter", { ctrlKey: true });
    assert.deepEqual(done, ["escape", "submit"]);
  }, { onSubmit: () => done.push("submit"), onEscape: () => done.push("escape") });
});

test("换一份内容（存完清空）：不报改动，撤销退不回上一份", () => withEditor("旧的", ({ editor, changes, press, type }) => {
  editor.focus();
  type("字");
  assert.equal(changes.length, 1);
  editor.replace("");
  assert.equal(editor.markdown(), "");
  assert.equal(changes.length, 1);
  press("z", { metaKey: true });
  press("z", { ctrlKey: true });
  assert.equal(editor.markdown(), "");
}));

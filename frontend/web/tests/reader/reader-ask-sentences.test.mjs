/** 提问只带那几句（2026-12-02，用户：AI 问答带的都是一整段，不是框里那一小处）：
 * 选了字带选的字所在的句子、没选字带点到的那一句，前后各多一句；切句用后端 reader/citations 的 段号#n；拿不到就照旧整块。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { FOCUS_WAIT_MS, askSentences, focusAnchor, locateSelection, narrowAnchor, pickSentences, sentenceAtPoint } from "../../../packages/reader/src/ask/anchor-sentences.ts";
import { anchorPreamble, extraPreamble } from "../../../packages/reader/src/ask/ask-context.ts";

// 五句原文、五句译文；每句一行，块框 [100, 200, 500, 300]，一行 20 点高。
const SOURCE = ["First we define the Hamiltonian.", "It has two parts.", "The kinetic part is local.", "The potential is not.", "This makes the problem hard."];
const TRANSLATED = ["首先定义哈密顿量。", "它有两部分。", "动能部分是局域的。", "势能部分不是。", "这让问题变难。"];
const join = (parts, sep) => parts.join(sep);
const ranges = (parts, sep) => {
  let at = 0;
  return parts.map((part) => {
    const range = [at, at + part.length];
    at += part.length + sep.length;
    return range;
  });
};
const SRC = ranges(SOURCE, " ");
const TR = ranges(TRANSLATED, "");
const BLOCK = [100, 200, 500, 300];
const cite = (index) => ({
  ref: `p003-b0001#${index}`, found: true, itemId: "p003-b0001", sentences: [index, index], sentenceCount: 5, page: 3, blockBox: BLOCK,
  sentenceBoxes: [[100, 200 + (index - 1) * 20, 500, 220 + (index - 1) * 20]], boxPrecision: "line",
  sourceText: join(SOURCE, " "), sourceRange: SRC[index - 1], translatedText: join(TRANSLATED, ""), translatedRange: TR[index - 1],
});
const SENTENCES = askSentences([1, 2, 3, 4, 5].map(cite), 5);
const ANCHOR = { pane: "source", page: 3, itemId: "p003-b0001", selection: "", sourceText: join(SOURCE, " "), translatedText: join(TRANSLATED, ""), section: "", point: null };

test("逐句查回来的 → 每句的位置；缺一句就当拿不到", () => {
  assert.equal(SENTENCES.length, 5);
  assert.deepEqual(SENTENCES[2], { index: 3, source: SRC[2], translated: TR[2], boxes: [[100, 240, 500, 260]] });
  assert.deepEqual(askSentences([1, 2, 4, 5].map(cite), 5), [], "第 3 句没查到");
});

test("选的字在段里的位置：断行、空格、软连字符不看；整段对不上就找开头结尾；跨出这一块的从块头或块尾算", () => {
  const text = ANCHOR.sourceText;
  const span = (words) => [text.indexOf(words), text.indexOf(words) + words.length];
  assert.deepEqual(locateSelection(text, "kinetic   part\nis"), span("kinetic part is"));
  assert.deepEqual(locateSelection(text, "ki\u00adnetic part"), span("kinetic part"), "软连字符");
  const head = locateSelection(text, "The potential is not. And then the next block starts here");
  assert.deepEqual(head, [text.indexOf("The potential"), text.length], "开头在块里，算到块尾");
  assert.equal(locateSelection(text, "完全不相干的一段话完全不相干"), null);
});

test("点到哪一句：原文栏看每句的框（先比上下）；译文栏按译文字数的比例", () => {
  assert.equal(sentenceAtPoint(SENTENCES, BLOCK, "source", 0.5, 0.5), 3, "块正中是第 3 行");
  assert.equal(sentenceAtPoint(SENTENCES, BLOCK, "source", 0.9, 0.05), 1);
  assert.equal(sentenceAtPoint(SENTENCES, BLOCK, "translated", 0.5, 0.99, ANCHOR.translatedText.length), 5);
  assert.equal(sentenceAtPoint(SENTENCES, BLOCK, "translated", 0.5, 0.0, ANCHOR.translatedText.length), 1);
});

test("收窄：选的句子前后各多一句，原文译文都换成那几句；已经是整块就原样", () => {
  const picked = pickSentences({ ...ANCHOR, selection: "kinetic part" }, SENTENCES, { blockBox: BLOCK, rect: null });
  assert.deepEqual(picked, [3, 3]);
  const narrow = narrowAnchor(ANCHOR, SENTENCES, picked);
  assert.equal(narrow.sourceText, "It has two parts. The kinetic part is local. The potential is not.");
  assert.equal(narrow.translatedText, "它有两部分。动能部分是局域的。势能部分不是。");
  assert.deepEqual(narrow.sentences, { from: 2, to: 4, count: 5 });
  assert.equal(narrowAnchor(ANCHOR, SENTENCES, [2, 4]), ANCHOR, "前后一扩就是整块");
  // 在译文栏选的字：按译文的位置认句子。
  assert.deepEqual(pickSentences({ ...ANCHOR, pane: "translated", selection: "势能部分" }, SENTENCES, { blockBox: BLOCK, rect: null }), [4, 4]);
  // 没选字：点（占整页）换成占块框的比例再认。
  const rect = { left: 0.1, top: 0.2, width: 0.4, height: 0.1 };
  assert.deepEqual(pickSentences({ ...ANCHOR, point: { x: 0.3, y: 0.285 } }, SENTENCES, { blockBox: BLOCK, rect }), [5, 5]);
  assert.equal(pickSentences(ANCHOR, SENTENCES, { blockBox: BLOCK, rect }), null, "没选字也没点");
  // 译文对不上（后端那份译文和出处里的不是同一份）：只收窄原文，不带译文。
  const noTranslation = narrowAnchor(ANCHOR, SENTENCES.map((sentence) => ({ ...sentence, translated: null })), [1, 1]);
  assert.equal(noTranslation.translatedText, "");
  assert.equal(noTranslation.sourceText, "First we define the Hamiltonian. It has two parts.");
});

test("问后端：先问整块几句，再逐句问；块短、公式表格、没端口、原文对不上、请求失败都照旧整块", async () => {
  const calls = [];
  const citations = async (_job, refs) => {
    calls.push(refs);
    return refs.map((ref) => (ref.includes("#") ? cite(Number(ref.split("#")[1])) : { ...cite(1), ref, sentences: [1, 5], sourceRange: [0, 1] }));
  };
  const region = { itemId: "p003-b0001", regionType: "text", source: { page: 3, text: ANCHOR.sourceText }, translated: { text: "" }, markdown: "", assetIds: [], assetUrls: [] };
  const deps = { citations, jobId: "job-1", regions: [region], metadata: null };
  // 这一块只有 130 来字：短块整块带，不问后端。
  const short = { ...ANCHOR, selection: "kinetic" };
  assert.equal(await focusAnchor(short, deps), short);
  assert.equal(calls.length, 0, "短块不问");

  const longer = SOURCE.map((part) => `${part} ${"Padding words go here to make it long.".repeat(1)}`);
  const text = longer.join(" ");
  const sourceRanges = ranges(longer, " ");
  const longCite = (index) => ({ ...cite(index), sourceText: text, sourceRange: sourceRanges[index - 1] });
  const longCitations = async (_job, refs) => {
    calls.push(refs);
    return refs.map((ref) => (ref.includes("#") ? longCite(Number(ref.split("#")[1])) : { ...longCite(1), ref, sentences: [1, 5] }));
  };
  const longAnchor = { ...ANCHOR, sourceText: text, selection: "kinetic part" };
  const longRegion = { ...region, source: { ...region.source, text } };
  const narrowed = await focusAnchor(longAnchor, { ...deps, citations: longCitations, regions: [longRegion] });
  assert.deepEqual(calls, [["p003-b0001"], ["p003-b0001#1", "p003-b0001#2", "p003-b0001#3", "p003-b0001#4", "p003-b0001#5"]]);
  assert.deepEqual(narrowed.sentences, { from: 2, to: 4, count: 5 });
  assert.ok(narrowed.sourceText.startsWith("It has two parts.") && narrowed.sourceText.endsWith("The potential is not. Padding words go here to make it long."));

  assert.equal(await focusAnchor(longAnchor, { ...deps, citations: null, regions: [longRegion] }), longAnchor, "没端口");
  assert.equal(await focusAnchor(longAnchor, { ...deps, citations: async () => { throw new Error("down"); }, regions: [longRegion] }), longAnchor, "请求失败");
  const table = { ...longRegion, regionType: "table" };
  assert.equal(await focusAnchor(longAnchor, { ...deps, citations: longCitations, regions: [table] }), longAnchor, "表格整块带");
  const otherText = async (_job, refs) => refs.map(() => ({ ...longCite(1), sourceText: "别的原文", sentences: [1, 5] }));
  assert.equal(await focusAnchor(longAnchor, { ...deps, citations: otherText, regions: [longRegion] }), longAnchor, "后端原文和这里不是同一份");
});

test("出处的字：写明第几句、共几句，块号带句号（和回答的出处一个写法），告诉 agent 整块能按块号去读", () => {
  const narrow = narrowAnchor(ANCHOR, SENTENCES, [3, 3]);
  const preamble = anchorPreamble(narrow, "job-1");
  assert.match(preamble, /这一块原文的第 2–4 句（共 5 句，只带了这几句）：\nIt has two parts\./);
  assert.match(preamble, /这几句的译文：\n它有两部分。/);
  assert.match(preamble, /任务 job-1，块 p003-b0001#2-4（整块要看就按块号 p003-b0001 去读），第 3 页/);
  assert.doesNotMatch(preamble, /This makes the problem hard/, "第 5 句不带");
  assert.match(extraPreamble([narrowAnchor(ANCHOR, SENTENCES, [1, 1])]), /这一块原文的第 1–2 句（共 5 句，只带了这几句）：[\s\S]*（块 p003-b0001#1-2（整块要看就按块号 p003-b0001 去读））/);
  assert.match(anchorPreamble(ANCHOR, "job-1"), /这一块的原文：[\s\S]*块 p003-b0001，第 3 页/, "整块照旧");
});

test("接线：右键 / 选字提问先收窄再打开（等不到就整块），连点只认最后一次", () => {
  const wiring = readFileSync(new URL("../../../packages/reader/src/ask/use-reader-ask.tsx", import.meta.url), "utf8");
  assert.match(wiring, /void focusAnchorWithin\(whole, \{ citations: port\?\.citations, jobId, regions, metadata \}\)\.then\(\(anchor\) => \{\n      if \(serial === focusSerial\.current\) openFocused\(anchor\);/);
  assert.equal(FOCUS_WAIT_MS, 1200, "最多等 1.2 秒");
});

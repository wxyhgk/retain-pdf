/** 学习版：块上的 study_words 怎么读、书页上标哪些词、点的是哪一处、在哪句话里；点过见过的词怎么攒、怎么送；译文和学习版怎么换。 */
import test from "node:test";
import assert from "node:assert/strict";
import { act, createElement } from "react";

import { placeMeaning } from "../../../packages/reader/src/extensions/builtin/study.tsx";
import { normalizeReaderRegions } from "../../../packages/reader/src/shared/data/reader-regions.ts";
import { buildStudyIndex, studyPattern, studyPlaceAt, studySentence, studyTextMarks } from "../../../packages/reader/src/study/study-words.ts";
import { queueStudyWords, sendStudyWords } from "../../../packages/reader/src/study/study-outbox.ts";
import { localDay, sightingsOn } from "../../../packages/reader/src/study/use-study-sightings.ts";
import { rememberBeforeStudy, versionBeforeStudy } from "../../../packages/reader/src/contracts/study.ts";
import { isReadingStudy, useStudyVersion } from "../../../packages/reader/src/study/use-study-version.ts";
import { installReaderDom } from "../helpers/dom.mjs";

const word = (text, zh, range, extra = {}) => ({ word: text, lemma: text.toLowerCase(), zh, kind: "general", range, ...extra });
const block = (id, top, text, words) => ({
  item_id: id, status: "translated", region_type: "text",
  source: { page: 3, bbox: [50, top, 550, top + 100], text: "x" }, translated: { page: 3, bbox: [50, top, 550, top + 100], text },
  translated_block_text: text, study_words: words,
});
const TEXT = "先说一句。这里的 diffusion 很慢，再看 Diffusion 一次！完了。";
const regions = normalizeReaderRegions({ items: [
  block("a", 100, TEXT, [word("diffusion", "扩散", [9, 18]), word("Diffusion", "扩散过程", [25, 34], { lemma: "diffusion" }), { word: "坏的" }]),
  block("b", 600, "另一段 diffusion 和 molecular dynamics。", [word("diffusion", "弥散", [4, 13]), word("molecular dynamics", "分子动力学", [16, 34], { kind: "term" }), word("molecular", "分子的", [16, 25])]),
  block("c", 750, "没有换词", undefined),
] });
const metadata = { source: null, translated: { pages: [{ page: 3, width: 600, height: 1000 }] } };
const index = buildStudyIndex(regions);
const page = index.get(3);

test("块上的 study_words：缺字的丢掉、没有的不带；再归一一遍还在", () => {
  assert.deepEqual(regions.map(({ studyWords }) => studyWords?.map((one) => one.zh)), [["扩散", "扩散过程"], ["弥散", "分子动力学", "分子的"], undefined]);
  assert.deepEqual(normalizeReaderRegions(regions)[1].studyWords, regions[1].studyWords);
  assert.equal(page.length, 5);
  assert.equal(buildStudyIndex([]).size, 0);
});

test("标词：整个词才算（复数、别的词里的一截不算），长的先认，隔行的空白照认", () => {
  const pattern = studyPattern(page);
  const marks = (text) => studyTextMarks(text, pattern).map(({ start, end, attrs }) => [text.slice(start, end), attrs["data-study-word"]]);
  assert.deepEqual(marks("diffusion 和 Molecular  dynamics、molecular 与diffusion的"), [["diffusion", "diffusion"], ["Molecular  dynamics", "molecular dynamics"], ["molecular", "molecular"], ["diffusion", "diffusion"]]);
  assert.deepEqual(marks("diffusions superdiffusion"), []);
  assert.equal(studyPattern([]), null);
});

test("点的是哪一处：按落在哪一块；同一块里两处按高低；离得远不认；那句话是它所在的一句", () => {
  const at = (text, x, y) => studyPlaceAt(page, metadata, text, { x, y });
  assert.equal(at("diffusion", 0.5, 0.65).word.zh, "弥散");
  assert.equal(at("diffusion", 0.5, 0.11).word.zh, "扩散");
  assert.equal(at("diffusion", 0.5, 0.195).word.zh, "扩散过程");
  assert.equal(at("diffusion", 0.5, 0.4), null, "两块中间，都够不着");
  assert.equal(at("别的", 0.5, 0.15), null);
  assert.equal(studySentence(at("diffusion", 0.5, 0.11)), "这里的 diffusion 很慢，再看 Diffusion 一次！");
});

test("意思写在词的上面、对着正中；上面放不下放下面，不伸出窗口", () => {
  assert.deepEqual(placeMeaning({ left: 200, right: 260, top: 100, bottom: 120 }, { width: 80, height: 30 }, { width: 800 }), { left: 190, top: 64 });
  assert.deepEqual(placeMeaning({ left: 0, right: 20, top: 10, bottom: 30 }, { width: 80, height: 30 }, { width: 800 }), { left: 8, top: 36 });
  assert.equal(placeMeaning({ left: 780, right: 800, top: 100, bottom: 120 }, { width: 80, height: 30 }, { width: 800 }).left, 712);
});

test("见过：一页里同一块同一个原形只算一处；日期是用户这边的", () => {
  const seen = sightingsOn(index, 3, "2026-12-25");
  assert.deepEqual(seen.map(({ block_id, lemma }) => `${block_id}:${lemma}`), ["a:diffusion", "b:diffusion", "b:molecular dynamics", "b:molecular"]);
  assert.deepEqual(sightingsOn(index, 9, "2026-12-25"), []);
  assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("攒着送：同一处同一天只攒一条；一批最多 200 次点击；断网留着下次送，后端说不对（4xx）的丢掉，401 留着", async () => {
  const env = installReaderDom();
  const warn = console.warn;
  console.warn = () => {};
  try {
    localStorage.clear();
    const seen = sightingsOn(index, 3, "2026-12-25");
    queueStudyWords("d1", { seen });
    queueStudyWords("d1", { seen, clicks: Array.from({ length: 201 }, (_, k) => ({ click_id: `c${k}` })) });
    const got = [];
    const fail = (status) => ({ record: async () => { throw Object.assign(new Error("x"), { status }); } });
    await sendStudyWords(fail(undefined));
    await sendStudyWords(fail(503));
    await sendStudyWords(fail(401));
    await sendStudyWords({ record: async (id, { clicks, seen: s }) => { got.push([id, clicks.length, s.length]); if (got.length === 1) queueStudyWords("d1", { clicks: [{ click_id: "后来的" }] }); } });
    assert.deepEqual(got, [["d1", 200, 4], ["d1", 2, 0]], "送的当口又点的也送出去");
    assert.equal(localStorage.getItem("retainpdf:reader:study-words:v1"), null);
    queueStudyWords("d1", { clicks: [{ click_id: "z" }] });
    await sendStudyWords(fail(400));
    assert.equal(localStorage.getItem("retainpdf:reader:study-words:v1"), null);
    localStorage.setItem("retainpdf:reader:study-words:v1", "坏的");
    await sendStudyWords(fail(500));
  } finally {
    console.warn = warn;
    env.restore();
  }
});

test("换到学习版：先问到能读的任务，再设成它、换地址；换回来读原来那一份；没生成好说原因、设置不动", async () => {
  const env = installReaderDom();
  try {
    const { setReaderAdapters } = await import("../../../packages/reader/src/adapters.ts");
    const { createRoot } = await import("react-dom/client");
    localStorage.clear();
    env.dom.window.history.replaceState(null, "", "/reader.html?job_id=job-a&page_idx=4");
    const did = [];
    let ready = true;
    setReaderAdapters({ sessionData: { translationVersions: {
      resolveJob: async (_doc, id) => { did.push(["问", id]); return id === "tv-s" ? (ready ? "job-s" : "") : `job-of-${id}`; },
      select: async (_doc, id) => { did.push(["设", id]); },
    } } });
    let toggle;
    const Probe = (props) => { toggle = useStudyVersion(props); return null; };
    const root = createRoot(env.dom.window.document.body.appendChild(env.dom.window.document.createElement("div")));
    const study = { versionId: "tv-s", jobIds: ["job-s"] };
    const draw = (jobId, currentVersionId, extra = {}) => act(async () => root.render(createElement(Probe, { documentId: "d", jobId, page: 12, versions: { versions: [], readingVersionId: "", currentVersionId, study, ...extra } })));
    await draw("job-a", "tv-a", { study: null });
    assert.equal(toggle, null);
    await draw("job-a", "tv-a");
    assert.equal(toggle.on, false);
    ready = false;
    await act(async () => toggle.choose(true));
    assert.deepEqual([did.splice(0), toggle.error, toggle.busy], [[["问", "tv-s"]], "学习版还没生成好。", false]);
    ready = true;
    await act(async () => toggle.choose(true));
    assert.deepEqual(did.splice(0), [["问", "tv-s"], ["设", "tv-s"]]);
    assert.match(env.dom.window.location.search, /job_id=job-s&page_idx=11/, "停在现在读的页，不是地址里的旧页");
    assert.equal(versionBeforeStudy("d"), "tv-a");
    await draw("job-s", "tv-s");
    assert.equal(toggle.on, true);
    await act(async () => toggle.choose(true));
    assert.deepEqual(did, [], "已经在读就不动");
    await act(async () => toggle.choose(false));
    assert.deepEqual(did.splice(0), [["问", "tv-a"], ["设", "tv-a"]]);
    rememberBeforeStudy("d", null);
    await draw("job-s", "tv-s");
    await act(async () => toggle.choose(false));
    assert.deepEqual(did.splice(0), [["问", null], ["设", null]], "原来是自动，换回自动");
    assert.equal(isReadingStudy({ study, readingVersionId: "tv-s" }, "doc:x"), true);
    await act(async () => root.unmount());
  } finally {
    env.restore();
  }
});

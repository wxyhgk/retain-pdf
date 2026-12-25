// 模型出的题先过这里才给用户看：格式对、恰好一个正确项、选项不重复、空数对得上、题干和提示不漏答案、
// 出处的块在材料里、引文逐字在那一块里、公式排得出来。没过的每条原因都写成模型看得懂的一句，退回去重出。
import type { Material } from "./material.js";
import { MAX_QUESTIONS } from "./prompt.js";
import { splitMath, squash } from "./text.js";
import type { Question, QuestionKind } from "./types.js";

/** 公式排得出来吗：排不出回原因，排得出回空的。用界面上画公式的同一个引擎。 */
export type MathCheck = (tex: string, display: boolean) => Promise<string>;

/** 过了检查、还没有编号的题。 */
export type DraftQuestion = Pick<Question, "kind" | "stem" | "options" | "blanks" | "answer" | "steps" | "rubric" | "hints" | "explain" | "sources">;

const KINDS: readonly QuestionKind[] = ["choice", "fill", "judge", "short", "derive"];
export const BLANK = /_{3,}/g;

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const str = (value: unknown): string => (typeof value === "string" || typeof value === "number" ? `${value}`.trim() : "");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const strings = (value: unknown): string[] => list(value).map((entry) => str(isObject(entry) ? entry.text : entry)).filter(Boolean);

/** 公式里只写了一个反斜杠的（"$\frac…$"）补成两个：不补的话 \f、\n、\t、\b 会被 JSON 悄悄当成控制字符。 */
function doubleSlashes(json: string): string {
  return json
    .replace(/\$[^$"]*\$/g, (math) => math.replace(/(?<!\\)\\(?![\\"])/g, "\\\\"))
    .replace(/(?<!\\)\\(?!["\\/bfnrtu])/g, "\\\\");
}

/** 从回答里取出题目；读不出来抛错（消息是原因）。 */
export function readQuestions(answer: string): unknown[] {
  const fenced = [...answer.matchAll(/```(?:json)?[ \t]*\n([\s\S]*?)\n[ \t]*```/g)].at(-1)?.[1];
  const from = answer.indexOf("{");
  const text = fenced ?? (from >= 0 ? answer.slice(from, answer.lastIndexOf("}") + 1) : answer);
  let value: unknown;
  try {
    value = JSON.parse(doubleSlashes(text));
  } catch {
    throw new Error("没有按格式回答：输出不是能读的 JSON");
  }
  const questions = Array.isArray(value) ? value : isObject(value) ? list(value.questions) : [];
  if (!questions.length) throw new Error("回答里一道题都没有（JSON 里要有 questions）");
  return questions.slice(0, MAX_QUESTIONS);
}

/** 这么短的答案（「2」「是」）在别处出现不算漏答案。 */
function givesAway(text: string, answer: string): boolean {
  const key = squash(answer);
  const long = /[\u3400-\u9fff]/.test(key) ? key.length >= 2 : key.length >= 4;
  return long && squash(text).includes(key);
}

function toDraft(raw: Json, material: Material): DraftQuestion {
  const pages = new Map(material.blocks.map((block) => [block.ref, block.page]));
  const kind = str(raw.kind) as QuestionKind;
  return {
    kind,
    stem: str(raw.stem),
    options: kind === "choice" ? list(raw.options).filter(isObject).map((option) => ({ text: str(option.text), correct: option.correct === true, why: option.correct === true ? "" : str(option.why) })) : [],
    blanks: kind === "fill" ? list(raw.blanks).map((blank) => ({ accept: strings(isObject(blank) ? blank.accept : blank) })) : [],
    answer: kind === "judge" ? (typeof raw.answer === "boolean" ? raw.answer : null) : kind === "short" || kind === "derive" ? str(raw.answer) : null,
    steps: kind === "derive" ? strings(raw.steps) : [],
    rubric: kind === "short" ? strings(raw.rubric) : [],
    hints: strings(raw.hints).slice(0, 3),
    explain: str(raw.explain),
    sources: list(raw.sources).filter(isObject).map((source) => {
      const ref = str(source.ref).replace(/^\[|\]$/g, "");
      return { ref, page: pages.get(ref) ?? 0, quote: str(source.quote), pane: material.pane };
    }),
  };
}

function checkChoice({ stem, options, hints }: DraftQuestion): string[] {
  const bad: string[] = [];
  const right = options.filter((option) => option.correct);
  const wrong = options.filter((option) => !option.correct);
  if (options.length < 3 || options.length > 5) bad.push(`选项要 3 到 5 个，现在 ${options.length} 个`);
  if (options.some((option) => !option.text)) bad.push("有空的选项");
  if (right.length !== 1) bad.push(`要恰好一个正确选项，现在 ${right.length} 个`);
  if (new Set(options.map((option) => squash(option.text))).size !== options.length) bad.push("有重复的选项");
  if (options.some((option) => /以上[都皆全均]|[都均]不对|all of the above|none of the above/i.test(option.text))) bad.push("不要「以上都对」「以上都不对」这种选项");
  if (wrong.some((option) => !option.why)) bad.push("每个错的选项都要用 why 写错在哪");
  if (right.length !== 1) return bad;
  const answer = right[0].text;
  if (givesAway(stem, answer)) bad.push("题干里漏了正确选项的字");
  // 错的选项本身就带着正确选项那几个字（「过压缩」和「过压缩比」）时，why 里难免提到，不算。
  if (wrong.some((option) => !givesAway(option.text, answer) && givesAway(option.why, answer)) || hints.some((hint) => givesAway(hint, answer))) bad.push("why 或 hints 里说出了正确答案");
  const longest = Math.max(...wrong.map((option) => squash(option.text).length));
  if (squash(answer).length > 20 && squash(answer).length > 2 * longest) bad.push("正确选项比别的长太多，一眼就能看出来");
  return bad;
}

function checkFill({ stem, blanks, hints }: DraftQuestion): string[] {
  const bad: string[] = [];
  const count = (stem.match(BLANK) ?? []).length;
  if (!count) bad.push("题干里没有空（空写成 ____）");
  else if (count !== blanks.length) bad.push(`题干里有 ${count} 个空，blanks 里有 ${blanks.length} 个`);
  if (blanks.some((blank) => !blank.accept.length)) bad.push("有的空没有答案");
  if (splitMath(stem).math.some(({ tex }) => /_{3,}/.test(tex))) bad.push("空要写在公式外面");
  const accepted = blanks.flatMap((blank) => blank.accept);
  if (accepted.some((answer) => givesAway(stem, answer))) bad.push("题干里漏了空的答案");
  if (accepted.some((answer) => hints.some((hint) => givesAway(hint, answer)))) bad.push("hints 里说出了空的答案");
  return bad;
}

function checkSources(sources: DraftQuestion["sources"], material: Material): string[] {
  if (!sources.length) return ["没有出处（sources）"];
  const texts = new Map(material.blocks.map((block) => [block.ref, squash(block.text)]));
  return sources.flatMap(({ ref, quote }) => {
    const text = texts.get(ref);
    if (text === undefined) return [`出处 ${ref || "（空的）"} 不在材料里，块号要照抄`];
    // 整块都不到 8 个字的（一条短公式）就要整块。
    if (squash(quote).length < Math.min(8, text.length)) return [`${ref} 的引文太短，要 8 个字以上`];
    return text.includes(squash(quote)) ? [] : [`引文不是 ${ref} 里的原话，要一字不差地抄`];
  });
}

/** 一道题：过了给整理好的，没过给原因。 */
export async function checkQuestion(raw: unknown, material: Material, mathError: MathCheck): Promise<{ question: DraftQuestion | null; problems: string[] }> {
  if (!isObject(raw)) return { question: null, problems: ["这一道不是一个 JSON 对象"] };
  const question = toDraft(raw, material);
  const { kind, stem, hints, explain } = question;
  if (!KINDS.includes(kind)) return { question: null, problems: [`kind 只能是 ${KINDS.join("、")}`] };
  const problems: string[] = [];
  if (!stem) problems.push("没有题干（stem）");
  if (!explain) problems.push("没有解释（explain）");
  if (kind !== "judge" && !hints.length) problems.push("没有提示（hints）");
  if (/(文中|上文|本文|该段|这一段|材料[里中]|如图|[上下]图)/.test(stem)) problems.push("题干提到了「文中」「如图」这类字，答题的人看不见材料");
  if (kind === "choice") problems.push(...checkChoice(question));
  if (kind === "fill") problems.push(...checkFill(question));
  if (kind === "judge" && question.answer === null) problems.push("判断题的 answer 要是 true 或 false");
  if (kind === "short" && !question.rubric.length) problems.push("简答题要有评分要点（rubric）");
  if (kind === "derive" && !question.steps.length) problems.push("推导题要有步骤（steps）");
  if ((kind === "short" || kind === "derive") && !question.answer) problems.push("没有参考答案（answer）");
  problems.push(...checkSources(question.sources, material));
  const shown = [stem, explain, ...hints, ...question.options.flatMap((option) => [option.text, option.why]), ...question.steps, ...question.rubric, typeof question.answer === "string" ? question.answer : ""];
  for (const text of shown) {
    const { math, rest } = splitMath(text);
    if (rest.includes("$")) problems.push(`「${text.slice(0, 20)}…」里的 $ 没有成对`);
    for (const { tex, display } of math) {
      const reason = await mathError(tex, display);
      if (reason) problems.push(`公式 $${tex.slice(0, 60)}$ 排不出来：${reason}`);
    }
  }
  return problems.length ? { question: null, problems: [...new Set(problems)] } : { question, problems: [] };
}

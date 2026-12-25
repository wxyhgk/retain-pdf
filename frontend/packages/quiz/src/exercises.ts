// 认书里的习题：只看块的种类、开头的字、编号连不连着，不用模型。
// 两种：每道自己写着「Exercise 2.1」「习题 3」；或者一个「Problems」「习题」标题底下连着编号。
// 在 12 本书上试过，10 本认得出；认不出就是没有，不猜。
import { contentHash } from "./generate.js";
import { newId, squash } from "./text.js";
import type { Question, QuizPane } from "./types.js";

export type ExerciseBlock = {
  ref: string;
  page: number;
  /** document.v1 的 sub_type。 */
  sub: string;
  /** 原文（认习题只看原文）。 */
  text: string;
};

export type Exercise = { no: string; page: number; refs: string[] };

const LABEL = /^\W{0,3}(?:Exercise|Problem|Question|习题|练习|例题)\s*(\d+(?:\s?[.-]\s?\d+){0,3}[a-z]?)(?![A-Za-z\d])/iu;
const ZONE = /^\W*(?:[\dA-Z]+(?:[.-]\d+)*(?:\.?[A-Z])?\.?\s+)?(?:\w+\s+){0,2}(?:problems|exercises|questions)\b[\s$^{}\d*]*$|^[\s\d.§]*(?:习题|练习题?|思考题)[\s\d.]*$/iu;
const NOT_ZONE = /suggested|solution|answer|hint|optimization|dft|eigen|variational|electronic|答案/i;
const ANSWERS = /^\W*(?:\w+\s+){0,3}(?:answers|solutions?|hints)\s+(?:to|for)\b|^(?:参考)?答案/i;
const NUMBER = /^[^\w[\]\u3400-\u9fff]{0,2}(\d{1,3}(?:\s?[.-]\s?\d{1,3}){0,2})[.)]?\s*(?=\S)/;
const OPTION = /^\(?[a-hA-H][.)]\s/;
const SKIP = new Set(["metadata", "table_of_contents", "reference_entry", "footnote", "page_number", "header", "footer", "page_header", "page_footer", "aside_text"]);
const NOT_TEXT = /formula|image|figure|chart|table|code/;
/** 一道题最多占这么多块：再长就是把后面的正文吞进来了。 */
const MAX_BLOCKS = 25;

const digits = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);

/** 编号只许往后走一点：正文里的「3 个电子」「1998 年」不会被当成题号。 */
function follows(previous: number[] | null, current: number[]): boolean {
  if (!previous) return current.length > 1 || current[current.length - 1] <= 3;
  const step = current[current.length - 1] - previous[previous.length - 1];
  return current.length === previous.length && current.slice(0, -1).every((value, index) => value === previous[index]) && step > 0 && step <= 3;
}

export function findExercises(blocks: readonly ExerciseBlock[]): Exercise[] {
  const isHead = (block: ExerciseBlock) => block.sub === "heading" || block.sub === "title" || block.sub === "doc_title" || block.sub === "paragraph_title";
  const isText = (block: ExerciseBlock) => !NOT_TEXT.test(block.sub);
  const repeated = new Map<string, number>();
  for (const block of blocks) if (isHead(block)) repeated.set(block.text.trim(), (repeated.get(block.text.trim()) ?? 0) + 1);

  const found: Exercise[] = [];
  let current: (Exercise & { labelled: boolean; end: string }) | null = null;
  let inZone = false;
  let previous: number[] | null = null;
  const close = () => {
    if (current) found.push({ no: current.no, page: current.page, refs: current.refs });
    current = null;
  };
  const open = (block: ExerciseBlock, no: string, labelled: boolean) => {
    close();
    current = { no, page: block.page, refs: [block.ref], labelled, end: block.text.trim() };
  };
  for (const block of blocks) {
    const text = block.text.trim();
    const head = isHead(block);
    // 反复出现的标题是页眉。
    if (head && (repeated.get(text) ?? 0) >= 3 && !ZONE.test(text)) continue;
    // 习题区里的条目有时被标成参考文献，那里照看。
    if (SKIP.has(block.sub) && !(block.sub === "reference_entry" && inZone)) continue;
    if (head && ANSWERS.test(text)) {
      close();
      inZone = false;
      continue;
    }
    const upper = text === text.toUpperCase() && text !== text.toLowerCase();
    if (text.length < 60 && ZONE.test(text) && !NOT_ZONE.test(text) && (head || upper)) {
      close();
      inZone = true;
      previous = null;
      continue;
    }
    const label = LABEL.exec(text);
    if (label) {
      open(block, label[1].replace(/\s/g, "").replace(/-/g, "."), true);
      continue;
    }
    if (inZone) {
      const number = isText(block) ? NUMBER.exec(text) : null;
      const no = number ? digits(number[1]) : [];
      if (no.length && follows(previous, no)) {
        previous = no;
        open(block, no.join("."), false);
        continue;
      }
      if (head) {
        close();
        // 区里的小标题（Section 6.2 …）留在区里，别的标题就是新的一节了。
        if (!/^\W*(?:section|sec\.|part|general)/i.test(text)) inZone = false;
        continue;
      }
    } else if (head) {
      close();
      continue;
    }
    const doing = current as (Exercise & { labelled: boolean; end: string }) | null;
    if (!doing) continue;
    // 自己写着题号的那种没有区：一段说完了（句号收尾）、后面又是一段正文，就到头了。
    if (doing.labelled && isText(block) && /[.?!)。？！）]$/.test(doing.end) && !OPTION.test(text)) {
      close();
      continue;
    }
    doing.refs.push(block.ref);
    doing.end = text;
    if (doing.refs.length > MAX_BLOCKS) close();
  }
  close();
  return found;
}

export type PageRange = { title: string; from: number; to: number };

/** 正读的这一节（ranges 从小节到章）里的习题；这一节没有就往上找一层。都没有是 null。 */
export function exercisesNear(exercises: readonly Exercise[], ranges: readonly PageRange[], page: number): { title: string; exercises: Exercise[] } | null {
  for (const range of ranges) {
    if (page < range.from || page > range.to) continue;
    const inside = exercises.filter((exercise) => exercise.page >= range.from && exercise.page <= range.to);
    if (inside.length) return { title: range.title, exercises: inside };
  }
  return null;
}

/** 一道习题 → 题库里的一道：书里没有答案，做完自己评。textOf 给那一块要显示的字（译文或原文）。 */
export function exerciseQuestion(exercise: Exercise, { documentId, pane, textOf, pageOf, now = new Date() }: {
  documentId: string;
  pane: QuizPane;
  textOf: (ref: string) => string;
  pageOf: (ref: string) => number;
  now?: Date;
}): Question | null {
  const stem = exercise.refs.map((ref) => textOf(ref).trim()).filter(Boolean).join("\n\n");
  if (!squash(stem)) return null;
  const base = { kind: "short" as const, stem, options: [], blanks: [], answer: "" };
  return {
    ...base,
    id: newId("q"),
    documentId,
    steps: [],
    rubric: [],
    hints: [],
    explain: "",
    sources: exercise.refs.map((ref) => ({ ref, page: pageOf(ref), quote: "", pane })),
    origin: "book",
    generator: null,
    contentHash: contentHash(base),
    focus: exercise.refs,
    createdAt: now.toISOString(),
  };
}

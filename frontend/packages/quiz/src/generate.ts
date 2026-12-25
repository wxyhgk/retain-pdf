// 出题：问一次、过检查，没过的连原因退回重出，最多 3 轮。过了的马上交出去，不等没过的。
import type { Material } from "./material.js";
import { PROMPT_VERSION, quizPrompt, retryPrompt, type RejectedQuestion } from "./prompt.js";
import { fingerprint, newId, squash } from "./text.js";
import type { Question } from "./types.js";
import { checkQuestion, readQuestions, type DraftQuestion, type MathCheck } from "./validate.js";

export const MAX_ROUNDS = 3;

/** 问一次模型，回整段文字和用的模型。取消、超时、连不上由它抛错。 */
export type QuizAsk = (prompt: string) => Promise<{ text: string; model: string }>;

/** 题干和答案一样就是同一道题。 */
export function contentHash(question: Pick<Question, "kind" | "stem" | "options" | "blanks" | "answer">): string {
  const answer = question.kind === "choice"
    ? question.options.map((option) => `${option.correct ? "+" : "-"}${squash(option.text)}`).sort().join("|")
    : question.kind === "fill" ? question.blanks.map((blank) => blank.accept.map(squash).sort().join("/")).join("|") : squash(question.answer);
  return fingerprint([question.kind, squash(question.stem), answer].join("\n"));
}

/** 模型爱把对的写在第一个：按指纹换个位置，存下来以后就不再动。 */
function placeOptions(question: DraftQuestion, hash: string): DraftQuestion["options"] {
  const right = question.options.findIndex((option) => option.correct);
  if (right < 0) return question.options;
  const options = question.options.filter((_, index) => index !== right);
  options.splice(parseInt(hash.slice(-6), 16) % question.options.length, 0, question.options[right]);
  return options;
}

export type GenerateOptions = {
  material: Material;
  documentId: string;
  ask: QuizAsk;
  mathError: MathCheck;
  /** 已经有的题：不出重的，也写进提示词。 */
  known?: readonly Pick<Question, "stem" | "contentHash">[];
  /** 第几轮开始了（1 起）。 */
  onRound?: (round: number) => void;
  /** 又过了几道。 */
  onAccepted?: (questions: Question[]) => void;
  now?: () => Date;
};

/** 回过了检查的题；一道都没过时是空的，problems 是最后一轮的原因。第一轮之后问不成了，有几道算几道。 */
export async function generateQuestions({ material, documentId, ask, mathError, known = [], onRound, onAccepted, now = () => new Date() }: GenerateOptions): Promise<{ questions: Question[]; problems: string[] }> {
  const questions: Question[] = [];
  const seen = new Set(known.map((question) => question.contentHash));
  let rejected: RejectedQuestion[] = [];
  for (let round = 1; round <= MAX_ROUNDS; round += 1) {
    onRound?.(round);
    const avoid = [...known, ...questions].map((question) => question.stem);
    let answer: Awaited<ReturnType<QuizAsk>>;
    try {
      answer = await ask(round === 1 ? quizPrompt(material, avoid) : retryPrompt(material, rejected, avoid));
    } catch (error) {
      if (questions.length) break;
      throw error;
    }
    let raws: unknown[];
    try {
      raws = readQuestions(answer.text);
    } catch (error) {
      const problems = [error instanceof Error ? error.message : String(error)];
      rejected = rejected.some(({ raw }) => raw !== null) ? rejected.map((entry) => ({ ...entry, problems })) : [{ raw: null, problems }];
      continue;
    }
    const wanted = rejected.some(({ raw }) => raw !== null) ? rejected.length : raws.length;
    rejected = [];
    const accepted: Question[] = [];
    for (const raw of raws.slice(0, wanted)) {
      const { question, problems } = await checkQuestion(raw, material, mathError);
      const hash = question ? contentHash(question) : "";
      if (!question || seen.has(hash)) {
        rejected.push({ raw, problems: question ? ["和已经出过的题一样"] : problems });
        continue;
      }
      seen.add(hash);
      accepted.push({
        ...question,
        options: placeOptions(question, hash),
        id: newId("q"),
        documentId,
        origin: "ai",
        generator: { model: answer.model, promptVersion: PROMPT_VERSION },
        contentHash: hash,
        focus: material.focus,
        createdAt: now().toISOString(),
      });
    }
    if (accepted.length) {
      questions.push(...accepted);
      onAccepted?.(accepted);
    }
    if (!rejected.length) break;
  }
  return { questions, problems: [...new Set(rejected.flatMap(({ problems }) => problems))] };
}

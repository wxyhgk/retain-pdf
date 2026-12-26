// 一条回答里哪些算「过程」（思考、翻书、中途那句「我先翻一下」）：正文写起来以后收成一行（process-group.tsx）。纯函数。
// 不收的：要用户拿主意的（反问、改译文的对照）、计划、子 agent；中途写了一大段的也不收——那可能就是回答。
import { toolQuestions } from "./question-tool.js";

type ToolArtifact = { title?: string; kind?: string; status?: string; diffs?: readonly unknown[] };
export type ProcessPart = {
  type: string;
  text?: string;
  toolName?: string;
  args?: unknown;
  argsText?: string;
  artifact?: unknown;
  timing?: { startedAt: number; completedAt?: number };
};

/** 中途说的一句最多这么长。 */
export const ASIDE_LIMIT = 80;

const artifactOf = (part: ProcessPart) => (part.artifact ?? {}) as ToolArtifact;
const lengthOf = (text: string | undefined) => (text ?? "").trim().length;

export function isWork(part: ProcessPart): boolean {
  if (part.type === "reasoning") return true;
  return part.type === "tool-call" && !artifactOf(part).diffs?.length && !toolQuestions(part.args, part.argsText);
}

/** 最后一次思考、用工具在第几条；没有是 -1。 */
const lastWork = (parts: readonly ProcessPart[]) => parts.reduce((found, part, index) => (isWork(part) ? index : found), -1);

/** 最后一次思考、用工具之后写的字。 */
const answerOf = (parts: readonly ProcessPart[]): string => parts.slice(lastWork(parts) + 1).map(({ type, text }) => (type === "text" ? text ?? "" : "")).join("\n\n").trim();

/** 开始答了：写到第二段，或者写了一句多。早点收，别等人读起来了页面才跳；太早会把「我先翻一下」当成回答。 */
export function answerStarted(parts: readonly ProcessPart[]): boolean {
  const answer = answerOf(parts);
  return answer.length > 40 || answer.includes("\n");
}

export function processParts(parts: readonly ProcessPart[], running: boolean): ReadonlySet<ProcessPart> {
  const last = lastWork(parts);
  const answer = answerOf(parts).length;
  return new Set(parts.slice(0, last + 1).filter((part) => {
    if (part.type !== "text") return isWork(part);
    const said = lengthOf(part.text);
    // 最后写的还没它长：它才是回答（答完又记了一笔、只补一句「记下了」）。
    return said <= ASIDE_LIMIT && !part.text?.trim().includes("\n") && (running || answer > said);
  }));
}

function spell(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${Math.max(1, seconds)} 秒` : `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
}

/** 收起来的那一行：「想了 12 秒，翻书 5 次」。 */
export function processSummary(parts: readonly ProcessPart[]): string {
  const thoughts = parts.filter(({ type }) => type === "reasoning");
  const tools = parts.filter(({ type }) => type === "tool-call").map((part) => ({ ...artifactOf(part), title: artifactOf(part).title || part.toolName || "" }));
  const thought = thoughts.reduce((sum, { timing }) => sum + (timing?.completedAt === undefined ? 0 : timing.completedAt - timing.startedAt), 0);
  const book = tools.filter(({ title }) => /页|书|目录/.test(title)).length;
  const failed = tools.filter(({ status }) => status === "failed").length;
  return [
    thoughts.length ? (thought >= 500 ? `想了 ${spell(thought)}` : "想了一下") : "",
    book ? `翻书 ${book} 次` : "",
    tools.length > book ? `用工具 ${tools.length - book} 次` : "",
    failed ? `${failed} 次没成` : "",
  ].filter(Boolean).join("，");
}

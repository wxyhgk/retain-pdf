// 出题接到阅读页上：问用户在提问窗里选的那个 AI，公式用题卡上画公式的同一个引擎检查。
import { generateQuestions, type GenerateOptions } from "@retainpdf/quiz";

import { askOnce } from "../ask/ask-once.js";
import type { ReaderAskPort } from "../contracts/ask.js";
import { mathFailureStats, renderTexToSvg } from "../shared/content/markdown-math.js";

async function mathError(tex: string, display: boolean): Promise<string> {
  if (await renderTexToSvg(tex, display) !== null) return "";
  const reason = mathFailureStats.lastReason;
  // 引擎自己没加载成（断网）不怪题：题卡上会退回显示原文。
  return await renderTexToSvg("x", false) === null ? "" : reason || "有认不出的写法";
}

export function makeQuestions({ port, jobId, signal, ...options }: Omit<GenerateOptions, "ask" | "mathError"> & { port: ReaderAskPort; jobId: string; signal: AbortSignal }): ReturnType<typeof generateQuestions> {
  return generateQuestions({ ...options, mathError, ask: (prompt) => askOnce({ port, jobId, prompt, signal }) });
}

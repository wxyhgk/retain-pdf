// 「在白板上讲」：让 AI 把书上的一段写成讲解脚本（types.ts），和从它的回答里取出脚本。
// 提示词是照本包的脚本格式和校验上限自己写的。
import type { BoardScript } from "./types.js";
import { validateScript } from "./validate.js";

const EXAMPLE: BoardScript = {
  version: 1,
  title: "总能量为什么不等于轨道能之和",
  steps: [
    { id: "s1", say: "每个占据轨道的能量里，都有它和所有占据轨道的排斥。", ops: [{ op: "write", id: "eps", math: "\\varepsilon_a = h_{aa} + \\sum_b (2J_{ab} - K_{ab})" }] },
    { id: "s2", say: "全部加起来，每一对电子的排斥就算了两遍。", ops: [{ op: "write", id: "sum", math: "2\\sum_a \\varepsilon_a" }, { op: "note", target: "sum", text: "排斥算了两遍", tone: "wrong" }] },
    { id: "s3", say: "把多算的一份减回去，才是总能量。", ops: [{ op: "write", id: "e0", math: "E_0 = 2\\sum_a \\varepsilon_a - \\sum_{ab} (2J_{ab} - K_{ab})" }, { op: "arrow", from: "sum", to: "e0", label: "减一份" }, { op: "mark", target: "e0", tone: "correct" }] },
  ],
};

export function lessonPrompt({ text, page, title }: { text: string; page: number; title?: string }): string {
  return `你在一块白板前给读者讲书上的一段。${title ? `书名：${title}。` : ""}选中的是第 ${page} 页的这段：

<<<
${text.trim()}
>>>

先弄清这段最难懂的是哪一处，只讲那一处：为什么这样、怎么一步步得到。不要把原文抄一遍，也不要面面俱到。拿不准的不写；书上没给的数字不要编。

只回一段 JSON，前后不要别的字，格式是「讲解脚本」：
- {"version":1,"title":"不超过 16 个字","steps":[…]}，4 到 8 步。
- 每步 {"id":"s1","say":"这一步说的话，一两句，简体中文","ops":[…]}，一步只添一两样东西。
- ops 里能用的：
  - {"op":"write","id":"名字","math":"LaTeX"} 或 {"op":"write","id":"名字","text":"一行短字"}，可加 "size":"s|m|l"、"below":"已有的 id"、"right_of":"已有的 id"；不加就往下排。math 里不带 $，也不要用 \\text 写中文长句。
  - {"op":"mark","target":"id","style":"box|underline|highlight","tone":"focus|correct|wrong"}
  - {"op":"arrow","from":"id","to":"id","label":"几个字"}
  - {"op":"note","target":"id","text":"旁边的小字","tone":"focus|correct|wrong"}
  - {"op":"erase","target":"id"}、{"op":"focus","target":"id"}
  - {"op":"levels","id":"名字","axis":"纵轴","levels":[{"label":"名字","energy":数字,"electrons":0|1|2}]}（只在讲能级时用）
- target、from、to、below、right_of 只能指前面已经写过的 id。板子窄，一行公式不要太长，长的拆成两行写。

例子：
${JSON.stringify(EXAMPLE)}`;
}

const CONTROL = /[\u0000-\u001f]/;

/** 模型写 LaTeX 常少写一道反斜杠（"\\frac" 写成 "\frac"）：要么不是合法 JSON，要么悄悄变成换页符。认出来就把反斜杠补上再读。 */
function readJson(text: string): unknown {
  const doubled = () => JSON.parse(text.replace(/(?<!\\)((?:\\\\)*)\\(?=[a-zA-Z]{2,}|[^"\\/bfnrtu])/g, "$1\\\\"));
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return doubled();
  }
  const steps = (raw as { steps?: Array<{ ops?: Array<{ math?: unknown }> }> } | null)?.steps;
  const broken = Array.isArray(steps) && steps.some((step) => Array.isArray(step?.ops) && step.ops.some((op) => typeof op?.math === "string" && CONTROL.test(op.math)));
  return broken ? doubled() : raw;
}

/** 从回答里取脚本：可能包在 ```json 里，前后可能有话。取不出、一步能画的都没有就抛错，message 是给用户看的。 */
export function parseLesson(answer: string): BoardScript {
  let raw: unknown;
  try {
    raw = readJson(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1));
  } catch {
    throw new Error("AI 没按讲解的格式写");
  }
  const { script } = validateScript(raw);
  const steps = script.steps.map((step) => ({ ...step, ops: step.ops.filter((op) => op.op !== "unknown") })).filter((step) => step.ops.length || step.say);
  if (!steps.some((step) => step.ops.some((op) => op.op === "write" || op.op === "levels"))) throw new Error("AI 写的讲解里没有能画的东西");
  return { ...script, steps };
}

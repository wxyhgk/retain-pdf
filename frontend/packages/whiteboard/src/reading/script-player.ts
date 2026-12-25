// 讲解脚本（script/types.ts）→ 一步一步放到板上的 Excalidraw 元素。校验、排版用包里原有的，这里只换「画」的那一层。
// 放完就是普通的东西：能拖、能改、能擦；指着公式的箭头两头绑着，拖公式箭头跟着走。
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

import { LAYOUT, layoutScript, opKey, type Box } from "../layout/layout.js";
import { FONT_SIZE } from "../layout/measure.js";
import { cachedMath, prepareMath } from "../math/engine.js";
import { levelYs } from "../render/levels.js";
import type { BoardScript, LevelsOp, Tone } from "../script/types.js";
import type { BoardElement, SourceRef } from "./board-doc.js";
import { BOARD_FONT, bumped, CaptureUpdateAction, make, sourceLabel } from "./elements.js";
import { INK, renderFormula, type FormulaImage } from "./formula.js";

const TONE: Record<Tone, string> = { focus: INK, correct: "#2b7a3f", wrong: "#c0392b" };
const HIGHLIGHT = "#ffe58a";
const HEAD = 56;

export type PlayStep = {
  say: string;
  add: BoardElement[];
  /** 这一步擦掉的（编号）。 */
  erase: string[];
  /** 镜头看向哪几样；没有就看这一步新加的。 */
  look: string[];
};
export type CompiledLesson = { steps: PlayStep[]; files: FormulaImage["file"][] };

type LessonHead = { id: string; title: string; source: SourceRef };

/** 能级图：一根轴、几条线、线上的电子（↑↓）、右边的名字。 */
function levelsElements(op: LevelsOp, box: Box, id: string): BoardElement[] {
  const line = (key: string, x: number, y: number, dx: number, dy: number, more: object = {}) => ({
    type: "arrow", id: `${id}-${key}`, x, y, width: Math.abs(dx), height: Math.abs(dy), points: [[0, 0], [dx, dy]],
    strokeColor: INK, strokeWidth: 1.5, roughness: 0, startArrowhead: null, endArrowhead: null, ...more,
  });
  const words = (key: string, x: number, y: number, text: string, fontSize: number) => ({ type: "text", id: `${id}-${key}`, x, y, text, fontSize, fontFamily: BOARD_FONT, strokeColor: INK });
  const left = box.x + 56;
  const right = box.x + 150;
  const middle = (left + right) / 2;
  const ys = levelYs(op.levels.map((level) => level.energy), box.y + 52, box.y + box.h - 20);
  return make([
    line("axis", box.x + 28, box.y + box.h - 12, 0, -(box.h - 26), { endArrowhead: "arrow" }),
    ...(op.axis ? [words("caption", box.x + 36, box.y + 4, op.axis, FONT_SIZE.s - 2)] : []),
    ...op.levels.flatMap((level, index) => [
      line(`l${index}`, left, ys[index], right - left, 0, { strokeWidth: 2 }),
      words(`n${index}`, right + 10, ys[index] - 10, level.label, FONT_SIZE.s),
      ...((level.electrons ?? 0) >= 1 ? [line(`u${index}`, middle - 9, ys[index] - 1, 0, -22, { endArrowhead: "arrow" })] : []),
      ...((level.electrons ?? 0) >= 2 ? [line(`d${index}`, middle + 9, ys[index] - 23, 0, 22, { endArrowhead: "arrow" })] : []),
    ]),
  ]);
}

export async function compileLesson(script: BoardScript, head: LessonHead, origin: { x: number; y: number }, prefix: string): Promise<CompiledLesson> {
  await prepareMath(script.steps.flatMap((step) => step.ops).flatMap((op) => (op.op === "write" && op.math !== undefined ? [{ tex: op.math, size: op.size ?? "m" as const }] : [])));
  // 写错的公式没有尺寸：按字放 TeX 原文，留一行的地方。
  const layout = layoutScript(script, (tex, size) => { const math = cachedMath(tex, size); return math?.svg ? math : { w: tex.length * FONT_SIZE[size] * 0.6, h: FONT_SIZE[size] }; });
  const base = { x: origin.x, y: origin.y + HEAD };
  const at = (box: Box): Box => ({ ...box, x: base.x + box.x - LAYOUT.margin, y: base.y + box.y - LAYOUT.margin });
  const files: FormulaImage["file"][] = [];
  const steps: PlayStep[] = [];
  /** 脚本里的一样东西 → 画它的元素、指着它的标记箭头批注（擦的时候一起擦）。 */
  const parts = new Map<string, string[]>();
  const all = new Map<string, BoardElement>();
  const attach = (target: string, elements: BoardElement[]) => parts.set(target, [...(parts.get(target) ?? []), ...elements.map((element) => element.id)]);
  const mainId = (id: string) => `${prefix}-${id}`;

  for (const [stepIndex, step] of script.steps.entries()) {
    const out: BoardElement[] = [];
    const erase: string[] = [];
    let look: string[] = [];
    if (stepIndex === 0) {
      const group = `${prefix}-head`;
      out.push(...make([
        { type: "text", id: `${prefix}-title`, x: origin.x, y: origin.y, text: `▷ ${head.title}`, fontSize: 18, fontFamily: BOARD_FONT, strokeColor: INK, groupIds: [group], customData: { kind: "lesson", lesson: head.id } },
        sourceLabel(head.source, origin.x, origin.y + 26, group),
      ]));
    }
    for (const [opIndex, op] of step.ops.entries()) {
      const key = `${prefix}-s${stepIndex}o${opIndex}`;
      if (op.op === "write") {
        const box = at(layout.boxes.get(op.id)!);
        const size = op.size ?? "m";
        const image = op.math !== undefined ? await renderFormula(op.math, size).catch(() => null) : null;
        if (image) files.push(image.file);
        const made = make([image
          ? { type: "image", id: mainId(op.id), x: box.x, y: box.y, width: image.w, height: image.h, fileId: image.file.id, customData: { kind: "formula", tex: op.math, size, color: INK } }
          : { type: "text", id: mainId(op.id), x: box.x, y: box.y, text: op.text ?? op.math ?? "", fontSize: FONT_SIZE[size], fontFamily: BOARD_FONT, strokeColor: INK }]);
        attach(op.id, made);
        out.push(...made);
      } else if (op.op === "levels") {
        const made = levelsElements(op, at(layout.boxes.get(op.id)!), mainId(op.id)).map((element) => ({ ...element, groupIds: [mainId(op.id)] }));
        attach(op.id, made);
        out.push(...made);
      } else if (op.op === "mark") {
        const target = layout.boxes.get(op.target);
        if (!target) continue;
        const box = at(target);
        const style = op.style ?? "box";
        const color = TONE[op.tone ?? "focus"];
        const made = make([style === "underline"
          ? { type: "line", id: key, x: box.x, y: box.y + box.h + 5, width: box.w, height: 0, points: [[0, 0], [box.w, 0]], strokeColor: color, strokeWidth: 2, roughness: 0 }
          : {
            type: "rectangle", id: key, x: box.x - 8, y: box.y - 6, width: box.w + 16, height: box.h + 12, strokeWidth: 2, roughness: 0, roundness: { type: 3 },
            ...(style === "highlight" ? { strokeColor: "transparent", backgroundColor: HIGHLIGHT, fillStyle: "solid", opacity: 60 } : { strokeColor: color }),
          }]);
        attach(op.target, made);
        out.push(...made);
      } else if (op.op === "note") {
        const note = layout.notes.get(opKey(stepIndex, opIndex));
        if (!note) continue;
        const box = at(note);
        const made = make([{ type: "text", id: key, x: box.x, y: box.y, text: note.lines.join("\n"), fontSize: FONT_SIZE.s, fontFamily: BOARD_FONT, strokeColor: TONE[op.tone ?? "focus"] }]);
        attach(op.target, made);
        out.push(...made);
      } else if (op.op === "arrow") {
        const fromBox = layout.boxes.get(op.from);
        const toBox = layout.boxes.get(op.to);
        if (!fromBox || !toBox) continue;
        const from = at(fromBox);
        const to = at(toBox);
        // 上下排着的从底边指到顶边，左右排着的从右边指到左边。
        const down = to.y >= from.y + from.h;
        const up = from.y >= to.y + to.h;
        const x = down || up ? Math.max(from.x, to.x) + Math.min(from.w, to.w) / 2 : to.x > from.x ? from.x + from.w + 6 : from.x - 6;
        const y = down ? from.y + from.h + 6 : up ? from.y - 6 : from.y + from.h / 2;
        const dx = down || up ? 0 : to.x > from.x ? to.x - 6 - x : to.x + to.w + 6 - x;
        const dy = down ? to.y - 6 - y : up ? to.y + to.h + 6 - y : to.y + to.h / 2 - y;
        const made = make([{
          type: "arrow", id: key, x, y, width: Math.abs(dx), height: Math.abs(dy), points: [[0, 0], [dx, dy]],
          strokeColor: op.tone ? TONE[op.tone] : INK, strokeWidth: 1.5, roughness: 0, endArrowhead: "arrow",
          ...(op.label ? { label: { text: op.label, fontSize: 16, fontFamily: BOARD_FONT } } : {}),
        }]);
        for (const [end, id] of [["startBinding", op.from], ["endBinding", op.to]] as const) {
          const bound = all.get(mainId(id)) ?? out.find((element) => element.id === mainId(id));
          if (!bound) continue;
          made[0][end] = { elementId: bound.id, focus: 0, gap: 6 };
          bound.boundElements = [...((bound.boundElements as unknown[]) ?? []), { id: key, type: "arrow" }];
        }
        attach(op.from, made);
        attach(op.to, made);
        out.push(...made);
      } else if (op.op === "erase") {
        erase.push(...(parts.get(op.target) ?? []));
        parts.delete(op.target);
      } else if (op.op === "focus") {
        look = parts.get(op.target) ?? [];
      }
    }
    for (const element of out) {
      element.customData = { ...element.customData, play: head.id };
      all.set(element.id, element);
    }
    // 高亮垫在字下面。
    steps.push({ say: step.say ?? "", add: [...out].sort((a, b) => Number(b.backgroundColor === HIGHLIGHT) - Number(a.backgroundColor === HIGHLIGHT)), erase, look });
  }
  return { steps, files };
}

/** 画一步：新的淡入（箭头从起点长出来），要擦的淡出。中间几帧不进撤销，最后记一笔：⌘Z 一次撤一整步。 */
export async function playStep(api: ExcalidrawImperativeAPI, step: PlayStep, still = false, ms = 350): Promise<void> {
  const mine = new Set(step.add.map((element) => element.id));
  const gone = new Set(step.erase);
  if (!mine.size && !gone.size) return;
  const scene = () => (api.getSceneElementsIncludingDeleted() as unknown as BoardElement[]).filter((element) => !mine.has(element.id));
  const set = (elements: BoardElement[], captureUpdate: typeof CaptureUpdateAction[keyof typeof CaptureUpdateAction]) => api.updateScene({ elements: elements as never, captureUpdate });
  const under = step.add.filter((element) => element.backgroundColor === HIGHLIGHT);
  const over = step.add.filter((element) => element.backgroundColor !== HIGHLIGHT);
  const before = new Map(scene().filter((element) => gone.has(element.id)).map((element) => [element.id, element]));
  const start = performance.now();
  for (let frame = 1; !still; frame += 1) {
    const t = Math.min(1, (performance.now() - start) / ms);
    if (t >= 1) break;
    const part = (element: BoardElement): BoardElement => ({
      ...bumped(element, { opacity: Math.round((element.opacity as number) * t) }),
      version: element.version + frame,
      ...(element.type === "arrow" ? { points: (element.points as number[][]).map(([x, y]) => [x * t, y * t]), width: (element.width as number) * t, height: (element.height as number) * t } : {}),
    });
    set([...under.map(part), ...scene().map((element) => (before.has(element.id) ? bumped(element, { opacity: Math.round((before.get(element.id)!.opacity as number) * (1 - t)) }) : element)), ...over.map(part)], CaptureUpdateAction.NEVER);
    await new Promise(requestAnimationFrame);
  }
  // NEVER 的更新会并进撤销的底稿，直接记最后一帧的话撤销时撤不掉：先悄悄放回这一步之前的样子，再一次放好、记一笔。
  const settled = scene().map((element) => (before.has(element.id) ? bumped(element, { opacity: before.get(element.id)!.opacity }) : element));
  if (!still) set(settled, CaptureUpdateAction.NEVER);
  const final = (element: BoardElement) => ({ ...element, version: element.version + 1000 });
  set([...under.map(final), ...settled.map((element) => (gone.has(element.id) ? bumped(element, { isDeleted: true }) : element)), ...over.map(final)], CaptureUpdateAction.IMMEDIATELY);
}

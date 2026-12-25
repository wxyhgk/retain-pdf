// @retainpdf/whiteboard —— 学习系统的白板讲解板（docs/ops/planning/learning-system/20261125-白板讲解板.md）。
// 讲解脚本的格式、校验、排版、播放器和写公式的框；阅读页的白板（连 Excalidraw）是另一个入口 @retainpdf/whiteboard/reading。

export type {
  ArrowOp,
  BoardOp,
  BoardScript,
  BoardStep,
  EraseOp,
  FocusOp,
  KnownOp,
  LevelsOp,
  MarkOp,
  NoteOp,
  Placement,
  Tone,
  UnknownOp,
  WriteOp,
} from "./script/types.js";
export { KNOWN_OPS } from "./script/types.js";
export { SCRIPT_LIMITS, validateScript, type ValidatedScript } from "./script/validate.js";
export { layoutScript, LAYOUT, type Box, type BoardLayout, type MathSizer } from "./layout/layout.js";
export { FONT_SIZE, textWidth, wrapText, type RenderedMath, type Size } from "./layout/measure.js";
export { frameAt, opDuration, stepTimeline, TIMING, type Frame, type FrameItem } from "./render/frame.js";
export {
  cachedMath,
  prepareMath,
  sanitizeMathSvg,
  loadMathEngine,
  mathEngineReady,
  mathHtmlNow,
  setWhiteboardMathEngine,
  type MathHtml,
  type WhiteboardMathEngine,
  type WhiteboardMathEngineLoader,
} from "./math/engine.js";
export { BoardSvg, type MathLookup } from "./react/BoardSvg.js";
export { Whiteboard, type WhiteboardProps } from "./react/Whiteboard.js";
export {
  applyCompletion,
  backslashesBefore,
  completeLatex,
  completionQuery,
  deleteBracePair,
  latexCommands,
  nextSlot,
  typeBrace,
  type LatexCommand,
  type LatexEdit,
} from "./math/latex-assist.js";
export { FormulaEditor, type FormulaEditorProps } from "./formula/FormulaEditor.js";

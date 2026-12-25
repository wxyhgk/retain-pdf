// @retainpdf/whiteboard —— 学习系统的白板讲解板（docs/ops/planning/learning-system/20261125-白板讲解板.md）。
// 讲解脚本的格式、校验、排版、播放器和写公式的框；阅读页的白板（连 Excalidraw）是另一个入口 @retainpdf/whiteboard/reading。
export { KNOWN_OPS } from "./script/types.js";
export { SCRIPT_LIMITS, validateScript } from "./script/validate.js";
export { layoutScript, LAYOUT } from "./layout/layout.js";
export { FONT_SIZE, textWidth, wrapText } from "./layout/measure.js";
export { frameAt, opDuration, stepTimeline, TIMING } from "./render/frame.js";
export { cachedMath, prepareMath, sanitizeMathSvg, loadMathEngine, mathEngineReady, mathHtmlNow, setWhiteboardMathEngine, } from "./math/engine.js";
export { BoardSvg } from "./react/BoardSvg.js";
export { Whiteboard } from "./react/Whiteboard.js";
export { applyCompletion, backslashesBefore, completeLatex, completionQuery, deleteBracePair, latexCommands, nextSlot, typeBrace, } from "./math/latex-assist.js";
export { FormulaEditor } from "./formula/FormulaEditor.js";

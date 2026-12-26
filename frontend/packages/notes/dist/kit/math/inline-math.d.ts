import type { MilkdownPlugin } from '@milkdown/ctx';
/**
 * Inline formulas (`$…$`): while the caret is in one, it stays drawn in its line and its source is written in a bar
 * under it (the capsule, after ArcMD); drawn as a formula once the caret leaves. The parts are in `inline/`: the marks
 * and the plugin's state (`state.ts`, `schema.ts`), reading a formula out of the text (`source.ts`), what typing does
 * (`typing.ts`, `keys.ts`), paste (`paste.ts`), the steps dispatched (`edits.ts`), the capsule (`capsule.ts`), the
 * drawn formula (`view.ts`) and the LaTeX completions (`completion.ts`). This file wires them into the editor; the
 * names other files use are exported from here.
 */
export { insertInlineFormula } from './inline/edits.js';
export { INLINE_FORMULA_KEY } from './inline/keys.js';
export { expandInlineMathSlice, splitInlineMath, type InlineMathPiece } from './inline/paste.js';
export { formulaSourceAt, mathCommandSpans, openMathAround, readMathSource } from './inline/source.js';
export { literalDollarMarkName, mathPendingMarkName } from './inline/state.js';
export { inlineMathKeyAction, dollarState, openEmptyMathPair, planArmedFormula, planDollarBlock, planDollarEscape, planDollarMath, planDollarPair, planExpandInlineMath, planLiteralDollarChar, planMathSource, planPromoteInlineMath, type DollarPlan, type InlineMathKeyAction, type MathSourcePlan, } from './inline/typing.js';
export declare const inlineMathPlugins: MilkdownPlugin[];

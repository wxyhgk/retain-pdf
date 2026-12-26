import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { type EditorState } from '@milkdown/prose/state';
import { type LiveRange } from './state.js';
/**
 * Reading a formula's source out of the text: which `$` count (not after an odd run of backslashes, not typed as
 * `\$`), what can be a formula's body, the `$…$` around the caret, and the formula being typed.
 */
export declare function escapingBackslash(parent: ProseMirrorNode, offset: number): number | null;
export declare function markAtOffset(parent: ProseMirrorNode, offset: number, markName: string): boolean;
/** Text in the run that ends at the caret. An inline atom starts a new run, so a pair cannot cross a formula. */
export declare function textBeforeCaret(parent: ProseMirrorNode, offset: number): {
    text: string;
    fromOffset: number;
};
/**
 * Whether typed text can be a formula's body: ASCII, but for the arguments
 * of text commands. Chinese elsewhere is prose between two dollars.
 */
export declare function formulaText(value: string): boolean;
/** Body of a formula. A space after the opening `$` stays text. Spaces before the closing `$` are removed. */
export declare function formulaValue(raw: string): string | null;
/** The `$value$` covered by [from, to), when it is a real inline formula. */
export declare function readMathSource(doc: ProseMirrorNode, from: number, to: number): {
    value: string;
} | null;
export declare function dollarIndex(parent: ProseMirrorNode, runFrom: number, text: string, index: number): boolean;
/**
 * The `$value$` already surrounding a caret, including a pair loaded as text.
 * This does not mark the pair live, so leaving it does not render or save it.
 */
export declare function openMathAround(doc: ProseMirrorNode, pos: number): {
    from: number;
    to: number;
    value: string;
} | null;
/** `\sin` inside a visible formula source. Offsets are into `text`, which includes the dollars. */
export declare function mathCommandSpans(text: string): {
    from: number;
    to: number;
}[];
/** The text of the formula the caret is in, between its dollars; `start` is where that text begins in the document. */
export type FormulaSource = {
    start: number;
    text: string;
    caret: number;
};
/**
 * The formula the caret is typing in: an open formula's source, or the
 * text after a `$` that does not close yet (`$\fr|`). Null in prose.
 */
export declare function formulaSourceAt(state: EditorState, live: LiveRange | null): FormulaSource | null;

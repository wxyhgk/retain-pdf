import type { ResolvedPos } from '@milkdown/prose/model';
import type { EditorState } from '@milkdown/prose/state';
/** What the conversions (smart-typing.ts) and the pairs (auto-pairs.ts) both ask: the line at the caret, whether it is prose. */
export type SmartTypingOptions = {
    /** Brackets and quotes paired as typed (设置 › 编辑). */
    pairs?(): boolean;
    /** A space put between Chinese and Latin as typed (设置 › 编辑; off unless asked). */
    autoSpace?(): boolean;
};
/** Marks inside which nothing typed is converted or paired: code, keys, a formula's source being typed. */
export declare const VERBATIM: Set<string>;
/** The line the caret is on, up to it (inline nodes one character each, so offsets are positions); and after it. */
export type CaretLine = {
    start: number;
    before: string;
    after: string;
};
/** The text of the line at `$pos`: where it starts in the document, what is before the caret and after it. */
export declare function caretLine($pos: ResolvedPos): CaretLine | null;
/** Whether what is typed at [from, to) is prose: a text block that is no code, out of code marks and formulas. */
export declare function inProse(state: EditorState, from: number, to: number): boolean;
export declare const plain: (event: KeyboardEvent) => boolean;

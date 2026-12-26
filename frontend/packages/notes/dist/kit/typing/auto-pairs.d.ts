import { Plugin, PluginKey, type EditorState, type Transaction } from '@milkdown/prose/state';
import { type SmartTypingOptions } from './caret-line.js';
/** A bracket or quote pair typed: where its opener and closer are, and what they are. */
export type Pair = {
    open: number;
    close: number;
    openText: string;
    closeText: string;
};
type PairState = {
    pairs: Pair[];
};
export declare const autoPairKey: PluginKey<PairState>;
/**
 * `pair` after `tr`: kept while each change is between its opener and closer (typing in it) or clear of both (a long
 * article's next part put in far away), and both are still there; a change touching either lets it go.
 */
export declare function mapPair(tr: Transaction, pair: Pair): Pair | null;
/** The pair the caret is in (the innermost), when nothing is selected. */
export declare function activePair(state: EditorState): Pair | null;
/** Typing an opener: the pair, the caret between; over selected text, the text wrapped and still selected. Null to type it as it is. */
export declare function pairInput(state: EditorState, from: number, to: number, text: string): Transaction | null;
export declare function autoPairsPlugin(options: SmartTypingOptions): Plugin<PairState>;
/** ⌫ in an empty pair: both go. */
export declare function deleteEmptyPair(state: EditorState, dispatch?: (tr: Transaction) => void): boolean;
export {};

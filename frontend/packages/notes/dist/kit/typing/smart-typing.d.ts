import { Plugin, PluginKey, type EditorState, type Transaction } from '@milkdown/prose/state';
import { type SmartTypingOptions } from './caret-line.js';
/**
 * Typing as ArcMD has it: Markdown's inline delimiters taken as soon as they close (`**粗**`), `--` a dash, `...` an
 * ellipsis, a third `-` on a line of its own a divider, a pipe row and ↩ a table; brackets and quotes paired (the pair
 * the caret is in drawn as a soft capsule with a ⇥ badge: Tab jumps out of it). ⌫ right after any of these, or after
 * an input rule's (`# `, `- `, `[] `), gives back what was typed and the caret where it was.
 *
 * Two plugins: `smartRules` is an input-rules plugin in ProseMirror's sense (its state the last conversion, so
 * ProseMirror's own `undoInputRule` and the RetainNote's history steps treat it as one), `autoPairs` (auto-pairs.ts) keeps the pairs.
 */
/**
 * What ⌫ takes back: as ProseMirror's input rules keep it (the change, and the text typed over [from, to)), where the
 * caret goes, and what other plugins appended to the change at once (a list's labels set, a table's view): taken back
 * first.
 */
type Undoable = {
    transform: Transaction;
    from: number;
    to: number;
    text: string;
    caret: number;
    dash?: boolean;
    extra?: Transaction[];
};
export declare const smartRulesKey: PluginKey<Undoable | null>;
/** What `text` typed at [from, to) converts to, if anything: a transaction (made undoable), or null. */
export declare function smartInput(state: EditorState, from: number, to: number, text: string, options?: SmartTypingOptions): Transaction | null;
/**
 * ⌫ right after a conversion: ours, or another input rule's (`# `, `- `, `[] `, a link; the editor's and the RetainNote's,
 * kept by `smartRules` too): what was typed, back as typed, the caret after it.
 */
export declare function undoSmartInput(state: EditorState, dispatch?: (tr: Transaction) => void): boolean;
export declare function smartRulesPlugin(options: SmartTypingOptions): Plugin<Undoable | null>;
/**
 * ⌫ right after a conversion (ours, or another input rule's), or in an empty pair. Asked before the editor's other
 * keys (put first among its plugins): those at a block's edge would otherwise take ⌫ after `# `, `- ` or a divider.
 */
export declare function smartBackspacePlugin(): Plugin;
export {};

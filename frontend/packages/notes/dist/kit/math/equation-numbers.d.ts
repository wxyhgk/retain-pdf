import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { type EditorState } from '@milkdown/prose/state';
import { Decoration } from '@milkdown/prose/view';
import { type EquationLabel } from '../../math/equations.js';
/** What the article's labels stand for now. */
export declare function equationLabels(state: EditorState): Map<string, EquationLabel>;
/** A formula block's source with its number, from its decorations; the block's own text without them. */
export declare function numberedSource(node: ProseMirrorNode, decorations: readonly Decoration[]): string;
/** What the references a formula shows stand for, as one string to compare. */
export declare function referencesKey(decorations: readonly Decoration[]): string;
export declare const equationNumbers: import("@milkdown/utils").$Prose;

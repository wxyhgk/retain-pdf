import type { Ctx } from '@milkdown/ctx';
import type { EditorView } from '@milkdown/prose/view';
import { Slice } from '@milkdown/prose/model';
export type PlacePasted = (view: EditorView, slice: Slice) => boolean;
export declare function setClipboardPlace(ctx: Ctx, place: PlacePasted | null): void;
export declare const clipboard: import("@milkdown/utils").$Prose;

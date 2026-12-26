import { type LatexCommand } from './latex-assist.js';
type Caret = {
    left: number;
    top: number;
    bottom: number;
};
/**
 * The list of commands that complete what is typed after a backslash, each
 * with what it draws. It floats under the caret; the field it serves keeps
 * the focus and sends it the keys (`move`, `chosen`).
 */
export declare class LatexCompletionMenu {
    readonly root: HTMLElement;
    private items;
    private index;
    private readonly pick;
    /** Where the caret is now: it moves with scrolling and with the editor's own scroll to the caret. */
    private caret;
    private frame;
    constructor(pick: (command: LatexCommand) => void);
    get open(): boolean;
    /**
     * Offers the commands that complete `prefix`, under the caret (`caret`
     * says where it is in the viewport); hides when there are none.
     */
    show(prefix: string, caret: () => Caret): void;
    hide(): void;
    /** ↑ or ↓. */
    move(delta: number): void;
    /** What Enter or Tab takes. */
    chosen(): LatexCommand | null;
    destroy(): void;
    /** Placed once the page has settled, after the editor scrolls to the caret. */
    private follow;
    private draw;
    private mark;
    private place;
}
export {};

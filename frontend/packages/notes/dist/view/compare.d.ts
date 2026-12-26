export { mergeNote } from '../markdown/three-way-merge.js';
/** `now` 和 `old` 差在哪，还没放进页面。 */
export declare function drawDiff(old: string, now: string): DocumentFragment;
export declare function renderDiff(host: HTMLElement, old: string, now: string): () => void;
